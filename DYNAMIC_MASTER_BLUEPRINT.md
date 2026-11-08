# Master Blueprint & Plan de Acción Dinámico — Endtropia Ads Suite

> **Documento Maestro de Arquitectura, Replicación y Operación Autónoma**  
> *Versión 4.0 — Noviembre 2026*  
> Este documento permite montar la suite completa desde cero para cualquier cliente o tienda sin depender de desarrolladores ni de asistencia externa.

---

## 1. Visión y Objetivos del Sistema

**Endtropia PPC Suite** es una plataforma multitienda de auditoría y gestión de Google Ads con **atribución first-party de ciclo cerrado (Closed-Loop Attribution)**, centinela antifraude, rescate comercial y matriz de P&L multicanal.

### Los Dolores Fundamentales que Resuelve:
1. **La Ceguera de Google Ads:** Google reporta conversiones infladas o estimadas. Endtropia cruza el gasto de Google Ads con los **pedidos reales cobrados en el banco a través de WooCommerce**.
2. **Fugas de Presupuesto en Términos Inútiles:** El 20-30% del gasto de Google Ads se pierde en búsquedas informativas (`foto`, `manual`, `reparar`), servicios no ofrecidos (`renting`) o competidores ajenos.
3. **Decisiones Manuales Lentas:** Un gestor humano tarda horas en analizar cientos de keywords y términos. Endtropia audita 24/7 y propone decisiones con **1 clic de aprobación humana (Human-in-the-Loop)** o **Piloto Automático**.
4. **Falta de Visión Financiera Global (P&L):** Las marcas invierten en múltiples canales (Google Ads, Idealo, Amazon, Miravia) sin conocer su **MER Global** (Marketing Efficiency Ratio) ni el peaje bancario de sus pasarelas de pago (Bizum, Redsys, financieras BNPL).

---

## 2. Arquitectura del Equipo de Agentes Especializados (Director + 5 Subagentes)

El cerebro de Endtropia opera como un **gabinete de especialistas de Google Ads** coordinados por un Agente Director:

```mermaid
flowchart TD
    D["👔 Agente Director General\n(Estrategia Macro, Presupuestos, MER Global y Reconciliación ROAS Real)"]
    
    Sub1["🚀 Subagente 1: Cazador de Oportunidades\n(Detecta términos ganadores como 'iphone 17 pro a plazos' a 0,93 € y los inyecta en Exacta)"]
    Sub2["🛡️ Subagente 2: Cazador de Fugas\n(Detecta clics quemados, búsquedas informativas 'foto' o 'renting' y las bloquea en Frase)"]
    Sub3["🎨 Subagente 3: Optimizador de Recursos y Copys\n(Lee títulos y descripciones de Google Ads, detecta copys flojos y redacta con IA usando el stock)"]
    Sub4["🎯 Subagente 4: Guardián de Objetivos y Conversiones\n(Supervisa la salud de conversion_action, valida CPA/ROAS objetivo y alerta de caídas)"]
    Sub5["📦 Subagente 5: Guardián de Inventario y Horarios\n(Protege búsquedas de modelos agotados y recorta pujas móviles nocturnas -50%)"]
    
    D --> Sub1
    D --> Sub2
    D --> Sub3
    D --> Sub4
    D --> Sub5
```

---

## 3. Capa 1: WordPress Snippets (Tracking First-Party v2.7)

Los snippets residen en el `functions.php` del tema hijo o como plugin `mu-plugins/endtropia-suite.php`:

### A. `Endtropia Consent & Pixel Manager`
* **Consent Mode v2:** Activa `analytics_storage` y `ad_storage` bajo normativa europea mediante `localStorage` nativo.
* **Enhanced Conversions (+34):** Inyecta SHA-256 de email, teléfono con prefijo y dirección en el evento `purchase`.

### B. `Endtropia Traffic & Attribution Tracker` (v2.7)
* **Captura Doble (Entrada y Compra):** First-Touch vs Last-Touch, Click IDs (`gclid`, `fbclid`), UTMs y motores IA (ChatGPT, Claude, Perplexity).
* **Detección Dinámica de Pasarelas:** Captura `$order->get_payment_method()` (`redsys`, `bizum_redsys`, `sequra`, `cetelem`, `aplazame`, `bacs`, `stripe`, `paypal`) y título.
* **Identidad en Claro:** Captura datos de facturación (nombre, teléfono, DNI, dirección, IP) para antifraude y rescate comercial.
* **Webhooks Asíncronos:** Despacho no bloqueante (`blocking: false`, 5s timeout) en creación y cambios de estado.

### C. `Endtropia Fast Catalog & Sales Feed Endpoint` (v2.7)
* **`/wp-json/endtropia/v1/catalog-feed`:** Devuelve stock en vivo, ID, precios y EAN por SQL directo en < 50ms.
* **`/wp-json/endtropia/v1/orders-feed`:** Feed paginado (hasta 250 pedidos por bloque) con cabecera `x-feed-secret` para importaciones históricas completas (2.502+ pedidos procesados con 0% impacto de CPU).

---

## 4. Capa 2: Base de Datos Supabase (PostgreSQL Multi-Tenant)

### Estructura de Tablas:
1. **`clients`:** Datos de la tienda (ID, nombre, customer_id, cpa_target, roas_target, telegram_chat_id).
2. **`orders_attribution`:**  
   `order_id`, `revenue`, `first_platform`, `first_detail`, `last_platform`, `last_detail`, `days_to_purchase`, `device_type`, `click_id`, `estado`, `payment_method`, `payment_method_title`, datos de facturación e identidad en claro.  
   *Restricción:* `unique(client_id, order_id)`. Índice B-tree en `payment_method`.
3. **`client_channel_expenses`:**  
   `client_id`, `channel_slug`, `period_year`, `period_month`, `amount_eur`, `invoice_reference`, `notes`.  
   *Restricción:* `unique(client_id, channel_slug, period_year, period_month)`.
4. **`campaign_daily_metrics`:**  
   `campaign_id`, `campaign_name`, `metrics_date`, `cost`, `clicks`, `conversions_reported`, `conversions_value_reported`, `ctr`, `avg_cpc`.  
   *Restricción:* `unique(client_id, campaign_id, metrics_date)`.
5. **`search_terms_audit`:**  
   `search_term`, `campaign_name`, `cost`, `clicks`, `is_flagged_negative`, `ai_reason`, `status` (`PENDING`, `PROTECTED`, `APPLIED`).  
   *Restricción:* `unique(client_id, search_term)`.
6. **`google_ads_bidding_keywords`:**  
   Keywords activas con Quality Score (anuncio, landing, CTR esperado), estado (`ENABLED`, `PAUSED`) y CPA histórico.
7. **`google_ads_assets`:**  
   Recursos RSA con calificación oficial Google (`LOW`, `GOOD`, `BEST`).
8. **`agent_recommendations` & `mutations_audit_log`:**  
   Cola de propuestas y pista inmutable de mutaciones aplicadas con rollback en 24h.

---

## 5. Capa 3: Flujo Autónomo en n8n (`google ads agent.json`)

1. **Cron Diario 09:00 (Director PPC con Gemini 2.5 Flash Lite):**
   * Descarga métricas de Google Ads API v26 (Search 7d, PMax, fugas 14d y oro histórico 365d).
   * Cruza términos de búsqueda con el catálogo de WooCommerce para detectar desajustes de stock.
   * Ejecuta el Agente IA de Gemini para emitir diagnósticos y alerta a Telegram con botones interactivos.
2. **Webhook de Atribución de Ventas & Cierre Offline:**
   * Recibe eventos de WooCommerce, preserva la atribución de origen (IIFE condicional) y si contiene `gclid`, envía la conversión offline a `googleads:uploadClickConversions`.
3. **Mutador Universal con Descubrimiento Autónomo GAQL:**
   * Resuelve automáticamente los Resource Names canónicos de presupuestos (`campaign.campaign_budget`), criterios y grupos antes de mutar (`campaignBudgets:mutate`, `campaignCriteria:mutate`, `adGroupCriteria:mutate`, `campaigns:mutate`).

---

## 6. Capa 4: Panel Next.js 14 (Dashboard de Agencia en Puerto 3000)

100% modular, TypeScript estricto, sin `any` y archivos < 300 líneas. Organizado en 6 pestañas ejecutivas:

1. **Pestaña 1: Términos & Ganadoras (`TermsAuditTab.tsx`):**  
   Auditoría de términos con ordenación multimodal, auto-auditoría semántica con IA, blindaje de términos Core Business (`PROTECTED` con escudo verde) y bloqueo directo en 1 clic.
2. **Pestaña 2: Palabras Clave (`KeywordsInventoryTab.tsx`):**  
   Control de keywords activas en puja con Quality Score y 33 negativas, con botones interactivos `Pausar` / `Reanudar`.
3. **Pestaña 3: Recursos & Objetivos (`AssetsAndGoalsTab.tsx`):**  
   Diagnóstico de títulos RSA (`LOW`, `GOOD`, `BEST`), copys de IA y listing groups de Google Merchant Center para PMax (`PMaxAuditTable.tsx`).
4. **Pestaña 4: Campañas (`CampaignsTab.tsx`):**  
   Comparativa de campañas (Search vs PMax), ajuste de presupuesto diario interactivo con descubrimiento GAQL, Escudo Nocturno (-50% de 01:00 a 07:00) y modificadores de puja por dispositivo.
5. **Pestaña 5: Atribución & Ventas (`AttributionTab.tsx`):**  
   Analítica de pasarelas con tasa de rechazo (`GatewayAnalyticsBar.tsx`), Centinela Antifraude calibrado por volumen sin umbrales arbitrarios (`FraudAnomalyMonitor.tsx`), panel de alertas depuradas de falsos positivos (`FraudRecentAlerts.tsx`), Calculador de CPA Dual (`IdealoCpaCalculator.tsx`), Tabla de Pedidos con agrupación jerárquica de clusters (`OrdersTable.tsx`), y Centro Comercial & Forense (`OrderForensicModal.tsx`) con la Matriz de Coherencia de Identidad en 6 vectores (`IdentityAuditMatrix.tsx`, `identityAuditor.ts`).
6. **Pestaña 6: P&L Anual & Marketplaces (`ExecutiveAnnualTab.tsx`):**  
   4 KPIs Macro (Facturación Real, Inversión Blended, MER Global, CPA Blended), matriz multicanal de rentabilidad cruzando Google Ads con facturas registradas (`MultichannelPnLTable.tsx`), modal de facturas (`NewInvoiceModal.tsx`) y radiografía anual de pasarelas con estimación de comisiones bancarias (`GatewayAnnualBreakdown.tsx`).

---

## 7. Capa 5: Inteligencia Forense de Identidad, Matriz Multi-Vector & Rescate Comercial

### A. El Motor Determinista de Identidad (`dashboard/lib/customerMatching.ts`)
* **Por qué se abolió la ventana temporal simple:** Agrupar pedidos por proximidad en el tiempo (ej. ±15 min) genera graves falsos positivos al mezclar compras simultáneas de clientes completamente distintos en la tienda.
* **Algoritmo de 5 Identificadores Fiables:** Dos pedidos solo se vinculan si comparten al menos un vector inequívoco:
  1. **IP Coincidente:** `customer_ip` idéntica (excluyendo proxies locales `127.0.0.1` o vacíos).
  2. **Email Normalizado:** `normalizeEmail(email)` en minúsculas y sin espacios.
  3. **Teléfono Normalizado:** `normalizePhone(phone)` extrayendo solo dígitos y comparando los 9 dígitos finales (estándar nacional sin prefijo +34).
  4. **DNI / NIF Legal:** `normalizeDni(dni)` limpio de espacios y guiones con longitud $\ge 6$ caracteres.
  5. **Titular Completo Coincidente:** Nombre y apellidos coincidentes tras normalizar tildes y diacríticos con `normalizeName(name)`.

### B. Matriz de Coherencia de Identidad en 6 Vectores (`dashboard/lib/identityAuditor.ts`)
Para cualquier cluster de pedidos asociados a una IP o cliente, el sistema audita automáticamente:
1. **Vector DNI / NIE:** Si todos los pedidos tienen el mismo DNI oficial, la titularidad legal es de la misma persona. Si hay $\ge 2$ DNIs distintos, se emite alerta crítica.
2. **Vector Titular:** Evalúa mediante `areNamesSubstantiallyDifferent` si los nombres son sustancialmente dispares (conflicto) o si son la misma persona con un segundo apellido omitido o errata ortográfica.
3. **Vector Teléfono:** Detecta si la línea de contacto es idéntica o si se utilizan números desechables.
4. **Vector Email:** Confirma coincidencia de cuenta de correo.
5. **Vector Dirección & CP:** Comprueba si la entrega se destina al mismo domicilio físico o a diferentes destinos territoriales.
6. **Vector Conexión IP:** Evalúa si es una IP fija o si existe alternancia legítima entre red móvil (4G/5G) y WiFi de fibra.
7. **Vector Cadencia Temporal ($\Delta t$):** Audita el intervalo de tiempo entre intentos consecutivos ($\min \Delta t$ en segundos y $\text{avg } \Delta t$ en minutos) para discernir entre ataques automatizados de bots / card-testing ($\Delta t < 60\text{ s}$) y reintentos humanos de clientes insistentes.

### C. Algoritmo de Trust Score & Semáforo de Riesgo:
```
Confianza 100% (RIESGO MÍNIMO):
  Condición: DNI Idéntico (1) + Mismo Titular (sin conflictos) + Mismo Email.
  Diagnóstico: Cliente real con fricción técnica de pasarela (3D-Secure o límites bancarios). CERO FRAUDE.
  Ejemplo real: Caso María Trinidad (#83290): 8 pedidos idénticos, Redsys falló por importe >1.000€, venta recuperada en SeQura #83295 (1.069 €).

Confianza 15% (RIESGO CRÍTICO / ALTO):
  Condición: Mismo teléfono o IP compartida con ≥2 DNIs distintos o titulares dispares, o cadencia automatizada en ráfaga.
  Diagnóstico: Multi-Identidad detectada. Patrón de card-testing, intermediación o suplantación con datos de terceros.
  Ejemplo real: Teléfono 651771028 con 3 DNIs (Y9888..., 40924..., Y9828...) y 3 nombres (Steve vs Jordi vs Kevin).

Confianza 60% (REVISIÓN MANUAL):
  Condición: Mismo cliente pero con entregas solicitadas en direcciones físicas de provincias distintas.
  Diagnóstico: Confirmar domicilio con el comprador antes de expedir terminal.
```

### D. Rescate Comercial con Vista Colapsable de Clusters
* **Criterio de Inclusión:** Clientes con $\ge 2$ intentos fallidos (`failed` o `cancelled`) y 0 compras completadas. Se aplica a carritos de cualquier importe (200 €, 450 €, 850 €).
* **Visualización Colapsable (Acordeón):** Para no saturar la pantalla con clientes de 5 a 17 intentos (como Ismail Benhammou con 17), la tabla muestra 1 fila maestra por cliente con un botón interactivo `[ ▾ Desplegar X intentos anteriores ]` / `[ ▴ Contraer ]`, más un conmutador maestro en la barra superior.
* **Neutralización Automática:** Si el cliente reintenta y completa un pedido posterior (`processing`/`completed`), el expediente desactiva las recomendaciones comerciales mostrando el badge `✓ Pagó en #ID`.

---

## 8. Biblioteca Técnica Modular y Guía Zero-Knowledge (`docs/`)

Toda la documentación técnica se encuentra modularizada y sincronizada en el directorio [`docs/`](file:///c:/Users/LeoDo/Documents/antigravity/google%20ads%20n8n/docs/README.md):
- **01. WordPress & WooCommerce:** [`docs/01_WORDPRESS_WOOCOMMERCE_INTEGRATION.md`](file:///c:/Users/LeoDo/Documents/antigravity/google%20ads%20n8n/docs/01_WORDPRESS_WOOCOMMERCE_INTEGRATION.md)
- **02. Supabase PostgreSQL:** [`docs/02_SUPABASE_DATABASE_ARCHITECTURE.md`](file:///c:/Users/LeoDo/Documents/antigravity/google%20ads%20n8n/docs/02_SUPABASE_DATABASE_ARCHITECTURE.md)
- **03. Automatización n8n & GAQL:** [`docs/03_N8N_AUTOMATION_AND_GAQL.md`](file:///c:/Users/LeoDo/Documents/antigravity/google%20ads%20n8n/docs/03_N8N_AUTOMATION_AND_GAQL.md)
- **04. Dashboard Next.js:** [`docs/04_NEXTJS_DASHBOARD_ARCHITECTURE.md`](file:///c:/Users/LeoDo/Documents/antigravity/google%20ads%20n8n/docs/04_NEXTJS_DASHBOARD_ARCHITECTURE.md)
- **05. Motor Forense & Fraude:** [`docs/05_IDENTITY_AND_FRAUD_ENGINE.md`](file:///c:/Users/LeoDo/Documents/antigravity/google%20ads%20n8n/docs/05_IDENTITY_AND_FRAUD_ENGINE.md)
- **06. Rescate Comercial & P&L:** [`docs/06_COMMERCIAL_RESCUE_AND_PNL.md`](file:///c:/Users/LeoDo/Documents/antigravity/google%20ads%20n8n/docs/06_COMMERCIAL_RESCUE_AND_PNL.md)
- **07. Reconstrucción Zero-Knowledge:** [`docs/07_ZERO_KNOWLEDGE_STARTUP_GUIDE.md`](file:///c:/Users/LeoDo/Documents/antigravity/google%20ads%20n8n/docs/07_ZERO_KNOWLEDGE_STARTUP_GUIDE.md)

Para clonar la solución completa con cualquier modelo de IA o equipo técnico, utiliza el archivo maestro:
👉 [MASTER_PROMPT_FROM_SCRATCH.md](file:///c:/Users/LeoDo/Documents/antigravity/google%20ads%20n8n/MASTER_PROMPT_FROM_SCRATCH.md)
