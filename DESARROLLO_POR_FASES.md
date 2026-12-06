# DESARROLLO_POR_FASES.md — Endtropia Hub
## Master Architecture Roadmap & EGM Specification ("The Elephant")

Documento maestro de arquitectura modular y roadmap para Endtropia Hub.
Diseñado para la auditoría y certificación continua de la suite de agentes **EGM (Elephant & Goldfish Model)** antes de la implementación de cada fase.

**Regla de gobernanza estricta:** En cada ciclo se ejecuta **SOLO una fase (Fase N)** y se detiene tras completar su checklist de cierre y verificación `npm run check`.

---

## 1. Taxonomía de Arquitectura Modular

El sistema está estrictamente dividido en **Módulos Globales** (núcleo SaaS compartido y gobernado) y **Módulos Individuales** (capacidades independientes por tienda y marketplace activables mediante feature-flags en `store_modules`).

```mermaid
flowchart TD
  subgraph Globales["Módulos Globales (Core SaaS Engine)"]
    M01["M01: Core Auth & RLS Multi-Tenant"]
    M02["M02: Gobernanza Modular (store_modules)"]
    M03["M03: Atribución & P&L Multicanal (CPA/ROAS)"]
    M04["M04: Centinela Antifraude & Rescate CRM"]
    M05["M05: Catálogo Maestro PIM (WooCommerce v3.3.0)"]
    M06["M06: Cola Transaccional Asíncrona (system_jobs)"]
  end

  subgraph Individuales["Módulos Individuales por Tienda (Plug & Play)"]
    M10["M10: Motor Mirakl (PcComponentes / MediaMarkt)"]
    M11["M11: Comparadores FTP (KuantoKusta / Idealo)"]
    M12["M12: Motor BackMarket (API + Category Map)"]
  end

  M02 -.->|Activa / Desactiva| M10
  M02 -.->|Activa / Desactiva| M11
  M02 -.->|Activa / Desactiva| M12

  M05 -->|Sincroniza Ofertas| M10
  M05 -->|Genera Feeds XML/CSV| M11
  M05 -->|Publica Ofertas| M12
```

### A. Módulos Globales (Plataforma)
* **`M01-AUTH`**: Sesión SSR segura con `@insforge/sdk/ssr`, middleware de cookies `httpOnly`, RLS multi-tenant al 100% en Postgres con `has_store_role(store_id, ARRAY[...])`.
* **`M02-MODULES`**: Consola Super Admin (`/admin`) con tabla `store_modules` para activar o revocar módulos individuales por tienda (`marketplace_pccomponentes`, `marketplace_mediamarkt`, `woo_sync`, etc.).
* **`M03-METRICS`**: KPIs de pedidos, cálculo de atribución First/Last Touch, pasarelas de pago, P&L multicanal y CPA/ROAS/MER.
  - **Ventana temporal predeterminada:** «Este mes» (`this_month`) por defecto en `/` (Rendimiento) y `/operations` (Operaciones) para garantizar tiempos de respuesta ultrarrápidos (<100ms) y máxima relevancia operativa diaria.
  - **Caché en memoria:** 25s TTL por tienda y periodo para eliminar roundtrips repetitivos a la base de datos.
* **`M04-FRAUD`**: Centinela Antifraude & Rescate Comercial CRM:
  - **Rescate Comercial Caliente (Hot Window):** Acotado estrictamente al periodo activo («Este mes» o últimos 14 días). En e-commerce un cliente con pago fallido o cancelado hace meses está comercialmente muerto (ya compró en la competencia o desistió). Enfocar el CRM en la ventana caliente maximiza la conversión y evita fatiga de soporte.
  - **Alertas & Ráfagas Forenses Bajo Demanda (Lazy Forensics):** Aunque la detección de redes de carding y granjas de bots requiere cruzar históricos amplios (correlación determinista por IP, teléfono y DNI), esta consulta pesada (~2.500 filas) NO se ejecuta en la carga inicial de `/operations`. Se activa exclusivamente bajo demanda cuando el usuario pulsa en la tarjeta «Alertas & Ráfagas (N)» o abre la auditoría forense, manteniendo la app 100% fluida.
* **`M05-PIM`**: Catálogo Maestro PIM con hashing SHA-256 anti-bucles, sincronización pull progresiva multi-lote (200 refs/página) desde WooCommerce con conector oficial v3.3.0 (categorías jerárquicas `product_cat`, atributos taxonómicos `pa_*` y EANs multicanal).
  - **Edición Centralizada y Enriquecimiento (`/catalog`):**
    - Soporte para editar **Título maestro** y **Títulos por canal** (`product_channel_overrides.channel_title`), además de stock y precios.
    - Ficha de detalle (drawer/modal) para inspeccionar y editar descripciones, atributos dinámicos (`pa_*` y locales) y metadatos comerciales.
    - Ingesta de metadatos limpios: filtrado estricto de metadatos basura de WordPress (`_edit_lock`, `_edit_last`, transients temporales) para almacenar únicamente datos de negocio útiles (EANs, REBU, SEO, etc.).
  - **Arquitectura Futura: PIM Offload & Media Vault (Cloudflare R2 BYOS):** *(Planificado)*
    - Ciclo de vida: Importar $\to$ Archivar en Hub $\to$ Purgar de WooCommerce (para reducir drásticamente el tamaño de `wp_posts`/`wp_postmeta` y acelerar la tienda) $\to$ Republicar en 1 clic recuperando slug y referencias sin duplicar.
    - Almacenamiento descentralizado R2 BYOS (10 GB gratis, 0 € egress por tienda) con firma S3v4 pura en PHP sin dependencias de AWS SDK.
* **`M06-JOBS`**: Cola asíncrona transaccional en PostgreSQL (`system_jobs`) con patrón `FOR UPDATE SKIP LOCKED` para cron jobs y sincronizaciones pesadas desacopladas del hilo web.

> [!NOTE]
> **Propuestas Técnicas en Estado "CONGELADO":**
> - **Tracking JS remoto (`s.js`):** Servir script de atribución desde CDN externo queda formalmente registrado como opción de arquitectura futura, pero **congelado** en esta etapa para priorizar la estabilidad del conector actual y no interferir con bloqueadores de anuncios de terceros.

### B. Módulos Individuales / Canales (Marketplaces)
* **`M10-MIRAKL`**: Motor de sincronización Mirakl MMP Seller (PcComponentes, MediaMarkt, Worten, Carrefour):
  - **Mapeo visual de estados:** Selector del atributo condición de la tienda (ej. `pa_estado`) y tabla dinámica de correspondencias hacia códigos Mirakl (ej: `11`, `1`, `2`, `3` en PcComponentes vs `11`, `10`, `8`, `7` en MediaMarkt).
  - **Cascada de EANs:** Prioridad 1 (`_ean_pccomponentes`), Prioridad 2 (`_global_unique_id` / `ean`), con regla de exclusión si el EAN está vacío para evitar penalizaciones de Mirakl.
  - **Reglas de precios y márgenes:** Margen `+X%` aplicado de forma inteligente (si existe oferta activa $\to$ sobre oferta; si no $\to$ sobre base), soporte de precio tachado (`strike-price-type` para MediaMarkt) y redondeo comercial (`.95` / `.99`).
  - **Ciclo de ofertas Mirakl:** Exportación CSV delimitado por `;` (`OF01 /api/offers/imports`), polling asíncrono (`OF02`) y captura de reporte de errores (`OF03 error_report`) visible en la app.
  - **Filtros de catálogo:** Stock mínimo de seguridad (ignorar stock negativo o $\le 0$) y exclusión de categorías/marcas no deseadas.
  - **Tiempos de envío:** Parámetro `leadtime-to-ship` configurable por canal (1 o 2 días).
* **`M11-FEEDS-XML`**: Generación y entrega segura en tiempo real de feeds XML para comparadores y marketplaces de feed (Idealo, KuantoKusta):
  - Capability URL privada obligatoria `/api/feeds/<canal>/<storeSlug>_<hash32>.xml` (token de 32 chars hex en `store_marketplace_credentials`, `timingSafeEqual`, rotación en 1 clic, 0 dependencias FTP).
  - **Estándar Universal de Comisión Neta (aplicable a toda integración futura):** cobertura íntegra `PVP / (1 - tasaEfectiva / 100)` (tope `95%`) vía `calculateOfferPrice()` (`src/lib/marketplaces/shared/pricing.ts`, re-exportado en `mirakl/pricing.ts`), donde `tasaEfectiva = (tasaBase + recargos) * (1 + ivaComision / 100)` (ej. MKP/DUO + recargo BNPL +1% + IVA sobre comisión) y herencia jerárquica Padre → Subcategorías (`% Nuevo` vs `% Reacondicionado`).
* **`M12-BACKMARKET`**: Adaptador API específico para BackMarket con diccionario de mapeo de categorías numéricas (`CATEGORY_MAP`) y comisiones diferenciadas (+12% / +17%).

---

## 2. Historial de Fases Ejecutadas

### Fase 0 — Cimientos, Limpieza Total, InsForge, Auth/RLS y Gobernanza `[COMPLETADA]`
- [x] Purga total del legado (Google Ads, Supabase, secretos en código).
- [x] Conexión InsForge y `.env.local` fuera de Git.
- [x] Migración `20261118130920_multitenant-core.sql` con RLS estricta.
- [x] Runtime Next.js 15 App Router + Tailwind 3.4 + Zod + `@insforge/sdk/ssr`.
- [x] Documentos base (`AGENTS.md`, `MEMORY.md`, `CHANGELOG.md`, `DESARROLLO_POR_FASES.md`) y primer grafo `/graphify`.

### Fase 1 — Métricas KPI de Pedidos, Plataformas, Pasarelas y CPA `[COMPLETADA]`
- [x] Ingesta `POST /api/ingest/orders` con merge parcial idempotente.
- [x] Sincronizador histórico paginado `POST /api/stores/[id]/sync-orders`.
- [x] Motor de métricas puro (KPIs, Atribución First/Last Touch, pasarelas de pago, P&L, CPA/ROAS/MER).
- [x] UI Dashboard con cards Bento, desglose de pasarelas, tabla de atribución y tabla de pedidos.

### Fase 2 — Centinela Antifraude y Rescate Comercial `[COMPLETADA]`
- [x] Motor de matching y normalización NFD (`identityMatching.ts`).
- [x] Radar global de 4 reglas (multi-identidad por teléfono e IP pública) y Trust Score forense de 7 vectores.
- [x] UI Centinela Antifraude y modal forense `OrderForensicDialog` con doble pestaña (Comercial y Seguridad).
- [x] Pipeline CRM con bitácora y botones directos 1-clic a WhatsApp y llamada.

### Fase 3 — Onboarding Multitienda Rápido (< 2 Minutos) `[COMPLETADA]`
- [x] RPCs de aprovisionamiento de tiendas y gestión de miembros.
- [x] Modal de alta de tienda con generación criptográfica de secretos de integración.
- [x] Generador descargable de plugin WordPress configurado (`pluginGenerator.ts`).
- [x] Test de conexión con protección anti-SSRF (`urlSafety.ts`).

### Fase 4 — Catálogo Maestro PIM y Gobernanza Modular `[COMPLETADA]`
- [x] Migración `20261121131807_phase4-catalog-pim.sql`: `store_modules`, `products`, `product_channel_overrides`, `stock_reservations`, `system_jobs` y RPC `upsert_products_batch`.
- [x] Migración `20261121150144_fix-products-sku-index.sql` (índice no único de SKU para tiendas reales).
- [x] Migración `20261121165715_fix-products-update-grant.sql` (permisos UPDATE completos en RLS).
- [x] Sincronización progresiva multi-lote (200 refs/página) con barra reactiva en tiempo real (4.400+ productos importados sin timeout).
- [x] Menú lateral plegable persistente (`AppSidebar.tsx`) y tarjetas móviles táctiles (`CatalogMobileCard.tsx`).
- [x] Conector WooCommerce v3.3.0 con categorías jerárquicas `product_cat`, taxonomías `pa_*` y EANs multicanal.
- [x] Optimizaciones de rendimiento: `loading.tsx` con streaming instantáneo, desacople de consultas pesadas y caché en memoria (25s TTL).

---

## 3. Hoja de Ruta Pendiente

```mermaid
flowchart LR
  F5A["Fase 5A: Piloto PcComponentes & Motor Mirakl"] --> F5B["Fase 5B: Expansión Mirakl & Feeds FTP"]
  F5B --> F6["Fase 6: Radar Conciliación Stock"]
  F6 --> F7["Fase 7: Centro Incidencias & Mensajería"]

  classDef active fill:#4f46e5,stroke:#3730a3,color:#fff,font-weight:bold;
  classDef pending fill:#f3f4f6,stroke:#d1d5db,color:#374151;
  class F5A active;
  class F5B,F6,F7 pending;
```

---

## 4. Fase 5A — Piloto PcComponentes & Motor Base Mirakl `[ESPECIFICACIÓN CERTIFICADA TRAS AUDITORÍA EGM]`

**Objetivo:** Publicar y sincronizar automáticamente el catálogo maestro de Endtropia Hub con **PcComponentes** mediante la API de Mirakl MMP Seller, con panel visual de configuración por tienda (mapeo de estados, cascada de EANs y reglas de márgenes), blindaje total de secretos y prevención de sobreventa.

### Especificación Técnica de Entregables (Incorporadas Directrices EGM)

1. **Modelo de Datos en InsForge (`migrations/..._phase5a-mirakl-pccomponentes.sql`):**
   - **Tabla `public.store_marketplace_configs` (Configuración comercial pública para el tenant):**
     - `store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE`
     - `channel_key text NOT NULL` (ej. `'pccomponentes'`)
     - `enabled boolean DEFAULT false`
     - `environment text NOT NULL DEFAULT 'test' CHECK (environment IN ('test', 'prod'))`
     - `shop_id text`
     - `condition_attribute text DEFAULT 'pa_estado'`
     - `condition_mappings jsonb DEFAULT '{}'::jsonb` (ej: `{"Nuevo": 11, "Como nuevo": 1, "Excelente": 2, "Bueno": 3}`)
     - `ean_priority text[] DEFAULT ARRAY['ean_pccomponentes', 'ean', 'global_unique_id']`
     - `require_valid_ean boolean DEFAULT true`
     - `price_markup_pct numeric(5,2) DEFAULT 10.00`
     - `price_strategy text DEFAULT 'prefer_sale' CHECK (price_strategy IN ('prefer_sale', 'regular_only', 'dual_strike'))`
     - `round_strategy text DEFAULT 'exact' CHECK (round_strategy IN ('exact', '95', '99'))`
     - `min_stock_threshold integer DEFAULT 1 CHECK (min_stock_threshold >= 0)`
     - `leadtime_to_ship integer DEFAULT 1 CHECK (leadtime_to_ship >= 1)`
     - `last_sync_at timestamptz`
     - `last_sync_status text DEFAULT 'idle' CHECK (last_sync_status IN ('idle', 'running', 'success', 'failed'))`
     - `last_sync_summary jsonb DEFAULT '{}'::jsonb` (métricas de importación y muestra de errores, evitando bloat TOAST)
     - `extra_settings jsonb NOT NULL DEFAULT '{}'::jsonb` (extensibilidad futura: MediaMarkt, Worten, Carrefour)
     - `created_at timestamptz NOT NULL DEFAULT now()`
     - `updated_at timestamptz NOT NULL DEFAULT now()`
     - `CONSTRAINT store_marketplace_configs_pk PRIMARY KEY (store_id, channel_key)`
     - Triggers: `trg_store_marketplace_configs_immutable_store` (`prevent_store_id_change()`) y `system.update_updated_at()`.
     - RLS: `SELECT` permitido a `store_members` de la tienda; `INSERT`/`UPDATE` solo a roles `owner` y `admin`.
   - **Tabla `public.store_marketplace_credentials` (Desacoplamiento seguro de secretos):**
     - `store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE`
     - `channel_key text NOT NULL`
     - `api_key text NOT NULL`
     - `created_at timestamptz NOT NULL DEFAULT now()`
     - `updated_at timestamptz NOT NULL DEFAULT now()`
     - `CONSTRAINT store_marketplace_credentials_pk PRIMARY KEY (store_id, channel_key)`
     - RLS: `REVOKE ALL ON public.store_marketplace_credentials FROM anon, authenticated;` (CERO exposición al cliente web; acceso exclusivamente privilegiado en servidor vía `createAdminClient`).

2. **Generador de Ofertas Mirakl CSV (`src/lib/marketplaces/mirakl/`):**
   - **Cabeceras oficiales Mirakl MMP:** `sku;product-id;product-id-type;price;quantity;state-code;update-delete;leadtime-to-ship` (en kebab-case estricto `state-code`).
   - **Formato:** Delimitador `;`, codificación UTF-8, escape de texto conforme a RFC 4180 (`"`) y saltos de línea CRLF (`\r\n`).
   - **Filtrado jerárquico:** Omitir estrictamente productos padre variables (`product_type != 'variable'`); publicar únicamente referencias comprables (`simple` y `variation`).
   - **Prevención de sobreventa (Sustracción de Reservas):**
     $$\text{stock\_disponible} = \text{stock\_físico} - \text{reservas\_activas} - \text{safety\_stock}$$
     Si $\text{stock\_disponible} < \text{min\_stock\_threshold}$ o el producto está pausado/excluido, se publica con `quantity = 0` (evitando ofertas zombi y apagando la compra de inmediato).
   - **Cascada y validación de EAN:**
     - Búsqueda en `attributes.channel_eans[key]` con fallback a columna `ean`.
     - Validación estricta con regex `/^(?:\d{8}|\d{12}|\d{13}|\d{14})$/`. Si `require_valid_ean = true` y no cumple, la oferta se omite del feed y se contabiliza en `skipped_invalid_ean`.
   - **Precios y Redondeo Comercial:**
     - Precedencia: `product_channel_overrides.custom_price` (si está fijado) > Fórmula con margen sobre precio base.
     - Fórmula: $\text{precio} = \text{base} \times (1 + \frac{\text{markup}}{100})$. En España los precios de WooCommerce ya incluyen IVA (PVP).
     - Redondeo: `'exact'` (`Math.round`), `'95'` (`Math.ceil(p - 0.95) + 0.95`), `'99'` (`Math.ceil(p - 0.99) + 0.99`). Separador decimal siempre punto `.` a dos decimales.

3. **Cliente HTTP y Flujo Asíncrono Desacoplado (`src/lib/marketplaces/mirakl/`):**
   - `OF01 /api/offers/imports`: Subida multipart del fichero CSV con `mode = 'NORMAL'`. Responde de inmediato con `202 Accepted` (`import_id`).
   - `OF02 /api/offers/imports/{id}`: Sondeo asíncrono con control de frecuencia (intervalo prudente de 15s para respetar el límite de 1 req/minuto de Mirakl).
   - `OF03 /api/offers/imports/{id}/error_report`: Descarga de informe de rechazos, extracción del resumen a `last_sync_summary` y proxy de descarga CSV bajo demanda.

4. **Rutas API en Next.js App Router:**
   - `GET /api/stores/[id]/marketplaces/pccomponentes/config`: configuración pública enmascarada (`has_api_key`, `api_key_last4`).
   - `PUT /api/stores/[id]/marketplaces/pccomponentes/config`: mutación Zod de credenciales y reglas comerciales (solo `owner`/`admin`).
   - `POST /api/stores/[id]/marketplaces/pccomponentes/sync`: inicio de exportación y subida asíncrona.
   - `GET /api/stores/[id]/marketplaces/pccomponentes/status`: consulta de estado de importación.
   - `GET /api/stores/[id]/marketplaces/pccomponentes/conditions`: catálogo de condiciones únicas existentes en la tienda.

5. **Panel UI de Marketplaces (`/marketplaces`):**
   - Sección en menú lateral con selector PcComponentes (piloto activo).
   - Mapeador interactivo de estados: cruza los valores reales de `pa_estado` de la tienda con los códigos Mirakl (`11`, `1`, `2`, `3`).
   - Controles de margen (+X%), redondeo y stock de seguridad.
   - Botón reactivo "Publicar Ofertas Ahora" con feedback en tiempo real y visor de resumen de sincronización.

### Criterios de Aceptación (DoD) — Fase 5A + Bloque 0 Plug-and-Play
- [x] Tests unitarios nativos con `node --test` para comisión neta (`pricing.test.ts`), cascada EAN (`eanWaterfall.test.ts`), formateo CSV + errores de estado (`offerCsv.test.ts`), herencia jerárquica de categorías (`categoryTree.test.ts`) y diff de configuración UX (`configDiff.test.ts`).
- [x] RLS y seguridad de credenciales certificada (cero fugas de API key en navegador, aislamiento `.eq("store_id", storeId)` en overrides/reservas, `timingSafeEqual` en cron).
- [x] Desacople plug-and-play mediante `src/lib/marketplaces/registry.ts` y rutas dinámicas `/api/stores/[id]/marketplaces/[channel]/*`.
- [x] Comisiones por categoría (Nuevo vs Reacondicionado) con cobertura de comisión neta (`PVP / (1 - %)`) y herencia Padre → Subcategorías.
- [x] Endpoint cron automatizado `/api/cron/sync-marketplaces` listo para disparo periódico desde n8n con auto-recuperación `OF02`.
- [x] Rediseño UX escalable de `/marketplaces` en 3 niveles (`v0.8.0`): Hub de Canales SSR (`MarketplaceHubView`), Workspace unificado por canal con pestañas ARIA y barra sticky de guardado (`ChannelWorkspaceShell`, `MiraklChannelWorkspace`, `IdealoChannelWorkspace`) y Catálogo + modal `<dialog>` nativo de solicitud (`channelCatalog.ts`, `MarketplaceCatalogView`, `ChannelRequestDialog`), preservando el 100% de la funcionalidad actual.
- [x] Todos los archivos en `src/` respetan estrictamente $\le 300$ líneas y `npm run check` verde.
- [ ] Validación operativa final con API Key real/eval de PcComponentes (tras activar `marketplace_pccomponentes` en `/admin` y ejecutar Volcado Completo `📦`).

---

## 5. Fases Posteriores (Ejecución por Islas Independientes)

* **Fase 5B — Expansión de Canales por Islas (1 isla / 1 conversación por bloque):**
  - **Isla 5B-1 (MediaMarkt Mirakl) `[COMPLETADA — v0.8.2 · Reforzada v0.14.7]`:** Activado `mediamarkt` en `registry.ts` (`https://mediamarktsaturn.mirakl.net`, códigos `11 Nuevo / 10 Excelente / 8 Muy bueno / 7 Bueno`, `leadtime-to-ship` por defecto `2`, `defaultConditionMappings: {}`) y `channelCatalog.ts`; perfil CSV oficial MediaMarktSaturn (`state`, `canon` configurable por canal/categoría con exención reacondicionados, `tipo-iva` automático REBU/`default_vat_rate`, `strike-price-type` por defecto `lowest-prior-price-according-to-state-law` para España/Ómnibus), soporte `discount-price` en `dual_strike` con `offerHelpers.ts`, URLs editables por entorno (`prod_api_url` / `test_api_url`), selector `csv_profile` (`pccomponentes` → `es_fiscal`, `carrefour`/`phonehouse` → `standard`), `OF01` `import_mode` multipart, simulador para `prefer_sale` + `dual_strike`, control `moduleKeys` en `/admin`/cron y suite nativa `mediamarktCsv.test.ts` sin alterar el resto de canales.
  - **Isla 5B-2 (Idealo Feed + Click Tracker) `[COMPLETADA — v0.7.9]`:** Generador de feed XML protegido con Capability URL `/api/feeds/idealo/<slug>_<hash32>.xml`, mapeador dinámico de `pa_estado` + recorte de título tras `" - "`, Click Tracker `/c/idealo/[storeSlug]/[productId]` (`HTTP 307` no bloqueante vía `after()`, anti-Open-Redirect) y Auditoría Forense CPC 100% en PostgreSQL (`get_channel_click_audit`, fuga stock 0, ráfagas click-fraud, desglose diario, ROAS/sangradores y CSV).
  - **Isla 5B-3 (KuantoKusta Feed XML `hash32` + MKP/DUO + KMS `v0.14.3`) `[COMPLETADA — v0.14.3]`:** Generador de feed XML UTF-8 `<products><product>` servido en tiempo real en `/api/feeds/kuantokusta/<slug>_<hash32>.xml` (`timingSafeEqual`, 0 FTP), cobertura de comisión neta `PVP / (1 - tasaEfectiva/100)` con planes `MKP`/`DUO`, recargo opcional `+1% BNPL`, `IVA comisión %`, herencia Padre → Subcategorías (`% Nuevo` vs `% Reacondicionado`), `id_suffix` opcional (vacío por defecto), cascada EAN (`ean_kuantokusta` → `ean`), mapeo dinámico estricto de `pa_estado`, diagnóstico en vivo en `/marketplaces` (`preview`), test KMS (`orders/count`), selector Producción/Sandbox, protección `HTTP 429`, normalización `WaitingApproval`/`servicePoint`/`commission` y rechazo manual desde `/marketplace-orders` (`cancellation-reasons` + `cancel`).
  - **Isla 5B-4 (Overrides por Producto en UI) `[COMPLETADA — v0.8.4]`:** Pestaña *"Marketplaces"* con carga perezosa dentro de `ProductDetailDialog.tsx` (`ProductMarketplacesTab.tsx` + `ChannelOverrideCard.tsx`), dominio puro `src/lib/marketplaces/productOverrides.ts` (+ `productOverrides.test.ts`) y API RLS-scoped `GET/PUT /api/stores/[id]/products/[productId]/overrides` para editar `custom_title` (solo canales que lo consumen), `custom_price`, `safety_stock` (con vista previa de stock neto descontando `stock_reservations`) y `publish_status` sobre `product_channel_overrides` (borrado limpio al restablecer a defaults PIM).
* **Fase 5C — Escalado Masivo de Canales (Plug-and-Play por Familia):**
  - [x] **Isla 5C-2 Feeds de Catálogo & Comercio IA (`M11B`, `v0.14.2`):** Extraídos `shared/feedParsing.ts` + `shared/feedLoader.ts` (`loadStoreFeedContext`, `scanStoreConditions`) y motor `catalogFeeds/` con renderizadores dedicados por canal: **Google Shopping** (`feedFormatters.ts`, XML RSS 2.0 `g:*` sin Google Ads API), **Meta Catalog** (`metaFormatter.ts`, XML conforme a `doc_meta/` con `in stock`, `ES::Estandar:...` y galería por comas) y **OpenAI Product Feed** (`openaiFormatter.ts`, JSONL conforme a `doc_openia/`), todos con PVP exacto sin márgenes (`0%`), Capability URL `hash32`, accesos a portales oficiales, reservas de stock y mapeo estricto de `pa_estado` (seed PG16 `enabled = false` en `movilines`).
  - **Familia Mirakl MMP (`M10`, registro en `registry.ts`):**
    - [x] **Isla 5C-1 Verificada (`v0.10.1`):** Activados `carrefour` (`https://carrefoures-prod.mirakl.net`, estados `11/10`) y `phonehouse` (`https://phonehousespain-prod.mirakl.net`, estados `11/1/2/3`) con nuevo perfil CSV `"es_fiscal"` (10 columnas `state`/`canon`/`tipo-iva`), guarda fail-closed cuando falta URL sandbox verificada, `MIRAKL_CHANNEL_META` (`OR11`/`OR21`), seed `store_modules` (`enabled = false`) y suite `esFiscalCsv.test.ts`.
    - [x] **Isla 5C-1b Completada (`v0.11.1`):** Activados `worten`, `elcorteingles`, `conforama`, `decathlon` y `pixmania` en `registry.ts` + `channelCatalog.ts` + `miraklChannelMeta.ts` (`OR11/OR21`, seed PG16 `enabled = false`), URL API personalizada SSRF-safe (`validateCustomMiraklUrl()`) y autodescubrimiento oficial Mirakl **`OF61`/`AF01`** (`platformDiscovery.ts`, `POST .../discover`, `MiraklDiscoveryPanel.tsx`, suite `platformDiscovery.test.ts`). `fnac` queda diferido hasta confirmar si la cuenta entra por Mirakl o API nativa Fnac Darty.
  - **Familia APIs Propias (`M12+`, 1 adaptador aislado por canal):**
    - [x] **Isla 5C-3a (`M12`) BackMarket `[COMPLETADA — v0.13.1]`:** Módulo aislado en `src/lib/marketplaces/backmarket/` con `csvBuilder.ts` (20 columnas, 13 mercados UE, `CATEGORY_MAP` + `category_id_overrides`, enums localizados, mapeo estricto `pa_estado` `9/0/1/2/3`, comisión neta `PVP / (1 - pct/100)` con tarifa `rate_refurbished` en grado `9`), cliente `/ws/listings` + polling `/ws/tasks/{id}`, soporte cron `/api/cron/sync-marketplaces` (`cronSync.ts` fail-closed), adaptador de pedidos `/ws/orders` (`new_state: 2`) integrado en Fase 6A, 4 endpoints REST, Workspace de 4 pestañas y seed PG16 `marketplace_backmarket` con `enabled = false` en `movilines`.
    - [ ] **Pendientes `M12+`:** Wallapop (`Isla 5C-3b`), Amazon (SP-API), Temu, AliExpress, Shein (reutilizando el estándar universal de comisión neta en `shared/pricing.ts`).
* **Auditoría Bloques 1 & 2 — Gobernanza SaaS, Visibilidad `/marketplaces`, Cron BackMarket & Desacoplamiento `shared/` `[COMPLETADA — v0.13.1]`:**
  - [x] **Super Admin `/admin`:** módulos categorizados (`Base`, `Marketplaces`, `Feeds & Marketing`, `Operaciones`), contadores por tienda, búsqueda/filtros, 7 módulos no implementados deshabilitados en gris (`Próximamente`) en UI y API (`Object.hasOwn` + preservación de `settings` JSONB en `PATCH`).
  - [x] **Hub `/marketplaces`:** visibilidad estricta en «Tus canales» (`implementedInHub && moduleEnabled === true`), expansión con «Solicitar activación», filtros por 3 familias (`Mirakl`, `Feeds XML/IA`, `APIs Propias`) + buscador, guarda `?channel=` / «Cambiar canal» y puentes operativos `/marketplaces` ↔ `/marketplace-orders` ↔ `/reconciliation`.
  - [x] **Desacoplamiento `shared/` y contratos locales:** `pricing.ts`, `eanWaterfall.ts`, `categoryTree.ts` y `offerHelpers.ts` en `src/lib/marketplaces/shared/` con re-exports en `mirakl/` (`sharedReexports.test.ts`), `6` `README.md` locales de marketplaces + `src/lib/modules/README.md` (`<= 50` líneas, 5 bloques) y grafo `graphify-out/` actualizado.
* **Fase 6 — Motor Unificado de Pedidos & Conciliación de Stock:**
  - **Isla 6A — Motor Unificado de Pedidos & Auto-Aceptación de Marketplaces (`order_auto_accept`) `[COMPLETADA — v0.9.0]`:** Migración `20261126163335_phase6a-marketplace-orders.sql` (`public.marketplace_orders`, `reserve_stock_for_marketplace_order()` con bloqueo `FOR UPDATE`, `secondary_api_key` para KuantoKusta KMS y `telegram_bot_token` opcional por tienda); adaptadores Mirakl (`OR11`/`OR21`, host producción PcC `pccomponentes-prod.mirakl.net`) y KuantoKusta KMS; motor secuencial multi-pedido `src/lib/marketplaces/orders/` (reserva atómica previa, rollback si falla API, rechazo siempre manual si falta stock + alerta en app/Telegram, inyección idempotente vía conector WooCommerce v3.6.0 `POST /wp-json/endtropia/v1/order-create` y cierre `committed` de reservas); cron `/api/cron/process-orders`, API `/api/stores/[id]/marketplaces/orders`, panel `MarketplaceOrdersCard` y suites `orderNormalizer.test.ts` + `orderEngineCore.test.ts`. *Mejora futura anotada:* tras `acceptOrder()`, disparar re-consulta/inyección inmediata a WooCommerce para cerrar a cero la ventana entre aceptación y siguiente cron.
  - [x] **Isla 6B — Radar de Conciliación Semántica de Stock y Títulos `[COMPLETADA — v0.12.0]`:**
    - Detección automática pasiva (`src/lib/reconciliation/semanticAudit.ts` + `reconciliationService.ts` + `semanticAudit.test.ts`): descuadres `stock_quantity`/`stock_status`, riesgo de sobreventa, reservas caducadas, contradicciones semánticas entre título/`custom_title` y ficha (`GB`/`TB` y condición `"nuevo"` vs `"como nuevo"`/`"reacondicionado"`), SKU/EAN faltante y errores de sincronización.
    - Ruta `/reconciliation` + `/api/stores/[id]/reconciliation{,/release}` para auditar bajo demanda y liberar `stock_reservations` caducadas en BD sin llamadas externas (`migración 20261127173500_phase6b-stock-reconciliation-module.sql`).
* **Fase 7 — Centro Unificado de Incidencias y Mensajería `[COMPLETADA — v0.14.0 · Reforzada v0.14.11]`:**
  - [x] Inbox unificado `/incidents` con `marketplace_threads` y `marketplace_messages` (RLS estricto, `migrations/20261129140000_phase7-incident-center.sql`), gating fail-closed `incident_center`, CSRF + actor real, adaptadores aislados Mirakl (`M11`/`M12`/`M13`/`OR43`/`OR64`) + BackMarket SAV (`/ws/sav*`, `/msg`, `/note`), cron `/api/cron/sync-incidents` y tickets internos (`src/lib/incidents/`).
* **Fase 8 — Almacenamiento R2 BYOS (`M08`) & Soporte Web Email-First (`M07B`):**
  - [x] **Isla 8A — Cloudflare R2 BYOS (`M08`, `v0.15.0`):** `migrations/20261206100000_phase8a-store-storage-r2.sql` (`store_storage_configs` aislada `REVOKE ALL`), firmador S3v4 puro con `node:crypto` (`src/lib/storage/`), `x-amz-checksum-sha256` obligatorio en `presigned PUT`, bloqueo SVG/HTML, límites `10 MB`/`80 MB`, auto-CORS + lifecycle `tmp/` 24h en `/stores` (`StoreStorageR2Card`) y suite `r2Signer.test.ts`.
  - [ ] **Isla 8B — Soporte Web Email-First (`M07B`):** Resend/SMTP transaccional por tienda (tracking *Delivered/Bounced* + Inbound Webhook hacia `M07`) + enlace ligero dedicado para subida directa de vídeos/fotos (`<= 80 MB`) a R2 BYOS y descarga `nosniff`.
* **Arquitectura de Escala SaaS 1.000+ Tiendas (Consolidación de Blueprint) `[COMPLETADA — v0.13.6]`:**
  - [x] **Bloque 1 (Worker Transaccional `system_jobs`, v0.13.4):** Encolador asíncrono con `claim_system_jobs()` (`FOR UPDATE SKIP LOCKED`), backoff exponencial y endpoint `/api/cron/process-jobs`.
  - [x] **Bloque 2 (Estado Aislado por Canal `product_channel_states`, v0.13.5):** Tabla `public.product_channel_states` que aísla precio, stock y errores de sincronización por canal sin sobrescribir `products`.
  - [x] **Bloque 3 (Mirakl Deep-Links Contables, v0.13.2):** 8 accesos directos dinámicos en `MiraklBackofficeLinksCard` (extractos, facturas, documentos contables y calificaciones).
  - [x] **Bloque 4 (Pre-agregados `store_daily_kpis` + Redis REST, v0.13.6):** Tabla agregada diaria + RPC `refresh_store_daily_kpis()`, cliente `storeCache` (L1 Map + Redis REST opcional fail-open) y job asíncrono tras ingesta de pedidos.
  - [x] **UX Catálogo Maestro (v0.14.1):** Columna única compacta `Canales` con pills por canal (`Pc`, `MM`, `BM`, ...) alimentados por `product_channel_states` (error > omitido > publicado, motivo en tooltip); el clic abre la ficha existente con su pestaña *Marketplaces*. Pendiente menor: pills en la tarjeta móvil y filtro rápido por canal/error.
