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
* **`M11-FTP-FEEDS`**: Generación y entrega segura de feeds para comparadores (KuantoKusta, Idealo):
  - Almacén de credenciales FTP/SFTP por tienda en `store_integrations`.
  - Exportación periódica de feeds XML/CSV paginados con marcado de comisión KuantoKusta MKP/DUO (+10%, +12.1%).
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

## 4. Fase 5A — Piloto PcComponentes & Motor Base Mirakl `[ESPECIFICACIÓN COMPLETA PARA AUDITORÍA EGM]`

**Objetivo:** Publicar y sincronizar automáticamente el catálogo maestro de Endtropia Hub con **PcComponentes** mediante la API de Mirakl MMP Seller, con panel visual de configuración por tienda (mapeo de estados, cascada de EANs y reglas de márgenes).

### Especificación Técnica de Entregables
1. **Modelo de Datos en InsForge (`migrations/..._phase5a-mirakl-pccomponentes.sql`):**
   - Tabla `public.store_marketplace_configs`:
     - `store_id uuid REFERENCES public.stores(id)`
     - `channel_key text NOT NULL` (ej. `'pccomponentes'`)
     - `enabled boolean DEFAULT false`
     - `environment text NOT NULL DEFAULT 'test' CHECK (environment IN ('test', 'prod'))`
     - `api_key text` (encriptada o protegida bajo RLS sin acceso a miembros estándar)
     - `shop_id text`
     - `condition_attribute text DEFAULT 'pa_estado'`
     - `condition_mappings jsonb DEFAULT '{}'::jsonb` (ej: `{"Nuevo": 11, "Como nuevo": 1, "Excelente": 2, "Bueno": 3}`)
     - `ean_priority text[] DEFAULT ARRAY['ean_pccomponentes', 'ean', 'global_unique_id']`
     - `require_valid_ean boolean DEFAULT true`
     - `price_markup_pct numeric(5,2) DEFAULT 10.00`
     - `price_strategy text DEFAULT 'prefer_sale' CHECK (price_strategy IN ('prefer_sale', 'regular_only', 'dual_strike'))`
     - `round_strategy text DEFAULT 'exact' CHECK (round_strategy IN ('exact', '95', '99'))`
     - `min_stock_threshold integer DEFAULT 1`
     - `leadtime_to_ship integer DEFAULT 1`
     - `last_sync_at timestamptz`
     - `last_sync_status text DEFAULT 'idle'`
     - `last_error_report text`
   - RLS estricta: Solo `owner` y `admin` pueden leer y modificar credenciales y mapeos de su tienda.
2. **Generador de Ofertas Mirakl CSV (`src/lib/marketplaces/mirakl/`):**
   - Generación de CSV formateado con delimitador `;` y codificación UTF-8.
   - Columnas requeridas: `sku`, `product-id`, `product-id-type` (`EAN`), `price`, `quantity`, `state_code`, `update-delete` (`update`), `leadtime-to-ship`.
   - Aplicación matemática de márgenes y redondeo.
   - Regla de seguridad de stock: `quantity = Math.max(0, product.stock_quantity - override.safety_stock)`. Si `quantity < min_stock_threshold`, se publica con stock `0` para desactivar compra sin eliminar la oferta.
3. **Cliente HTTP Mirakl MMP (`src/lib/marketplaces/mirakl/client.ts`):**
   - `OF01 /api/offers/imports`: Subida multipart del fichero CSV.
   - `OF02 /api/offers/imports/{id}`: Polling de estado de importación (`WAITING`, `RUNNING`, `COMPLETE`, `FAILED`).
   - `OF03 /api/offers/imports/{id}/error_report`: Descarga de informe de rechazos en caso de errores.
   - Manejo de timeouts (15s) y headers de autenticación `Authorization: <apiKey>`.
4. **UI de Configuración y Panel de Canal en el Hub:**
   - Nueva sección `/marketplaces` o `/stores/marketplaces` accesible desde el Menú Lateral.
   - Mapeador visual interactivo: detecta los valores únicos de `pa_estado` existentes en el catálogo de la tienda y permite asociarlos con los códigos numéricos oficiales de PcComponentes mediante desplegables.
   - Formulario de credenciales (API Key, Shop ID, Selector Test/Producción).
   - Botón de "Publicar Ofertas Ahora" con feedback en vivo y visor de errores rechazados por PcComponentes.

### Criterios de Aceptación (DoD)
- [ ] Tests unitarios nativos con `node --test` para el mapeo de estados, resolución de EAN en cascada y cálculo de precios con margen y redondeo.
- [ ] RLS verificada en `store_marketplace_configs` sin exposición de API keys a usuarios no autorizados.
- [ ] Todos los archivos en `src/` respetan estrictamente $\le 300$ líneas.
- [ ] `npm run check` verde (typecheck, lint, tests, build).

---

## 5. Fases Posteriores

* **Fase 5B — Expansión Mirakl (MediaMarkt, Worten, Carrefour) & Feeds FTP (KuantoKusta, Idealo):**
  - Soporte de header `strike-price-type` para ofertas en MediaMarkt.
  - Generador de feeds XML/CSV periódicos para Idealo y KuantoKusta con entrega FTP automatizada.
* **Fase 6 — Radar de Conciliación Semántica de Stock y Títulos:**
  - Detección automática de discrepancias de inventario entre WooCommerce y marketplaces.
  - Alertas en tiempo real por reservas temporales no consumidas (`stock_reservations`).
* **Fase 7 — Centro Unificado de Incidencias y Mensajería:**
  - Inbox unificado de mensajes y reclamaciones de clientes de marketplaces sin tener que entrar a los paneles individuales.
