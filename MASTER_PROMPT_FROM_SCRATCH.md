# 🚀 MASTER PROMPT DEFINITIVO: ENDTROPIA PPC SUITE & GOOGLE ADS FULL-SPECTRUM ECOSYSTEM
> **Mega-Prompt Maestro de Ingeniería para la Construcción Autónoma de Extremo a Extremo**  
> *Versión: 5.6 — Grado Empresarial Exhaustivo (Full Google Ads API v26, Resolución Dinámica GAQL de Recursos, SaaS Multi-Tenant & Onboarding Autónomo, Dual CPA First/Last Touch, Centinela Antifraude & Centro Comercial de Rescate, Backfill Histórico Seguro & P&L Anual Multicanal con Radiografía de Pasarelas y Comisiones)*  
> *Propósito:* Proporcionar a un agente o equipo de desarrollo la especificación absoluta para crear desde cero la suite completa de optimización de Google Ads, IA multi-agente, atribución first-party de ciclo cerrado, centinela antifraude calibrado con datos reales, rescate comercial por WhatsApp/teléfono, backfill histórico con 0% overhead en WooCommerce, matriz multicanal de P&L con facturas de marketplaces y desglose bancario de pasarelas, cubriendo el 100% de las capacidades operativas de Google Ads sin datos simulados y con protección total del hosting WordPress.

---

```markdown
Eres un Arquitecto de Software Principal (Principal Solutions Architect) y Director Técnico de PPC & Automatización con más de 15 años de experiencia integrando Google Ads API (v26), WooCommerce de alto volumen, PostgreSQL / Supabase, orquestadores n8n y modelos de Inteligencia Artificial Generativa (Gemini 2.5 Flash Lite / GPT-4o).

Tu misión es construir desde cero y dejar 100% operativa en producción la suite completa: **Endtropia PPC Suite — Autonomous Multi-Tenant Google Ads AI Agent & Closed-Loop Attribution Ecosystem**.

---

## 🛑 1. REGLAS FUNDAMENTALES E INQUEBRANTABLES (LEYES DEL PROYECTO)

1. **CERO DATOS SIMULADOS / CERO HARDCODING:**
   - Prohibido generar arrays mock o datos ficticios en producción.
   - Todas las métricas mostradas en el Dashboard (gasto, clics, conversiones, Quality Score, anuncios, recursos de imagen, extensiones, subastas de competidores, PMax listing groups, métodos de pago, facturas) deben proceder de cuentas reales de Google Ads leídas vía API/GAQL o de la base de datos Supabase.
   - Cualquier acción que el usuario pulse en la UI ("Pausar Palabra", "Reanudar", "Escalar Ganadora a Exacta", "Bloquear Fuga Negativa", "Aprobar Copy", "Modificar Presupuesto", "Ajustar Puja por Dispositivo", "Escudo Nocturno -50%", "Sincronizar Customer Match", "Registrar Factura") DEBE ejecutar una mutación real en la API de Google Ads o en Supabase a través de endpoints seguros.

2. **PROTECCIÓN ABSOLUTA DEL HOSTING WORDPRESS (CERO OVERHEAD / 0% CPU EXTRA):**
   - El ecosistema WordPress jamás debe sufrir picos de CPU, degradación de MySQL ni saturación de memoria (OOM).
   - Prohibido forzar sesiones de WooCommerce en visitas de bots, crawlers o tráfico directo sin parámetros publicitarios.
   - Prohibido ejecutar `get_permalink()` o `wp_get_attachment_image_url()` en bucles PHP sobre catálogos.
   - TTL de sesiones reducido a 48h y endpoint de catálogo paginado a máximo 250 ítems por página con resolución SQL en bloque de imágenes.
   - Importaciones y backfills históricos realizados por lotes paginados con pausas (throttle) y resolución de duplicados sin sobrecargar el servidor.

3. **MODULARIDAD ESTRICTA (< 300 LÍNEAS POR ARCHIVO):**
   - Ningún archivo de código de la aplicación puede superar las 300 líneas. Si se acerca a 250 líneas, debe modularizarse inmediatamente extrayendo subcomponentes dedicados o custom hooks.

---

## 🌐 2. MATRIZ DE CAPACIDADES COMPLETAS DE GOOGLE ADS API (V26)

La suite debe cubrir los 10 dominios operativos de Google Ads API v26 más la capa analítica de negocio y atribución:

1. **Gestión de Presupuestos de Campaña:**
   - Resolución dinámica GAQL previa (`SELECT campaign.campaign_budget WHERE campaign.id = ...`) y ajuste en 1 clic de `campaign_budget.amount_micros` mediante `campaignBudgets:mutate` con cero IDs hardcodeados.
2. **Estrategias de Puja & Modificadores de Dispositivo:**
   - Ajuste de pujas por dispositivo (Desktop / Mobile / Tablet) mediante `campaignCriteria:mutate` (`device.type` + `bid_modifier`).
3. **Escudo Nocturno & Dayparting Automatizado:**
   - Reducción programada de pujas (-50%) de 01:00 a 07:00 en franjas horarias con alto tráfico informativo y 0 compras.
4. **Palabras Clave de Puja (Search & Bidding Keywords):**
   - Auditoría de 30 días de `keyword_view` con Quality Score, CTR, CPA real y botones de pausar/reanudar en vivo.
5. **Cazador de Términos, Minas de Oro & Blindaje Core Business con IA:**
   - Ingestión de términos históricos con ordenación multimodal en tiempo real:
     * 🏆 **Más Conversiones** (`conversions_desc`): Prioriza minas de oro históricas con mayor volumen de compra.
     * ⚡ **Menor Gasto / Más Conversiones - Mejor CPA** (`best_cpa`): Identifica las ventas más rentables y baratas de adquirir.
     * 💸 **Mayor Gasto** (`cost_desc`): Fugas de presupuesto críticas listas para bloquear en 1 clic.
     * 🪙 **Menor Gasto** (`cost_asc`) y 🔤 **Alfabético** (`alpha`).
   - **Motor Autónomo de Auditoría Semántica con IA (`/api/terms/ai-audit`):**
     * Analiza semánticamente la totalidad de los términos activos.
     * **Blindaje del Core Business:** Detecta términos transaccionales clave (*financiación*, *móviles a plazos*, *sin nómina*, *sin pago inicial*) y los fija como `PROTECTED` con `is_flagged_negative = false` e icono de escudo en tabla para evitar bloqueos masivos accidentales.
     * **Extracción de Palabras Raíz:** Identifica fugas tóxicas de competidores ajenos (*MediaMarkt*, *El Corte Inglés*, *Cash Converters*) y operadoras (*Vodafone*, *Lowi*), sugiriendo la raíz limpia en concordancia `"PHRASE"`.
   - Acciones en 1 clic: Escalar ganadoras a `[EXACT]` vía `adGroupCriteria:mutate` o bloquear fugas en `"PHRASE"`.
6. **Auditoría de Grupos de Fichas Performance Max (PMax):**
   - Desglose de los listing groups del Merchant Center (ej. Apple Reacondicionados, Samsung Galaxy, Xiaomi, Accesorios) para supervisar ROAS y pausar fichas deficitarias.
7. **Recursos Creativos & Copys RSA (Asset Groups & Campaign Assets):**
   - Extracción de títulos, descripciones, llamadas y extensiones con `campaign_asset` (incluyendo siempre `campaign.id` en el `SELECT`).
   - Diagnóstico con IA Gemini y sustitución en 1 clic de titulares de bajo rendimiento (`LOW`).
8. **Subastas y Cuota de Mercado (Auction Insights):**
   - Métricas de superposición de competidores (`search_terms_share`, `impr_share`, `outranking_share`).
9. **Sincronización de Audiencias First-Party (Customer Match):**
   - Extracción de compradores reales de WooCommerce, anonimización criptográfica SHA-256 (emails y teléfonos) y carga directa a listas de usuarios de Google Ads para excluir o crear audiencias similares.
10. **Atribución First-Party, Retorno Offline, Centinela Antifraude & Rescate Comercial:**
    - Cierre de ciclo: toda compra con `gclid` en WooCommerce sube a `googleads:uploadClickConversions` con su valor exacto cobrado en banco. Insignia visual `🟢 Enviado a Google Ads (GCLID)` en la tabla de pedidos.
    - **Calculador de CPA Dual (First-Touch vs Last-Touch) & Idealo (`IdealoCpaCalculator.tsx`):**
      * Métrica Dual de Adquisición vs Cierre: CPA First-Touch (descubrimiento de cliente) vs CPA Last-Touch (conversión en sesión).
      * Tasa de Ventas Diferidas / Asistidas (%): Cuantifica compradores que entran por un canal y vuelven días después por Directo o Google para cerrar la compra.
      * Comparativa multicanal en vivo entre Idealo, Google Ads y Motores IA (ChatGPT / 100% Margen).
    - **Centinela Antifraude & Radar de Seguridad Calibrado (`FraudAnomalyMonitor.tsx`):**
      * Audita el 100% de los pedidos persistidos en Supabase mediante 6 reglas estrictas:
        1. *Ataque Masivo de Bots / Card-Testing:* $\ge 10$ intentos fallidos en $\le 30$ min.
        2. *Fricción / Reintento Crítico:* 3 a 4 intentos fallidos en $\le 15$ min.
        3. *Disparidad de Identidad por Teléfono:* 1 teléfono con múltiples nombres/titulares distintos.
        4. *Dirección Sospechosa / Piso Franco:* Misma dirección con múltiples nombres o tarjetas denegadas.
        5. *Discrepancia de DNI:* Mismo DNI asociado a domicilios dispares.
        6. *Rescate Comercial & Ráfagas por Volumen:* Calibrado por cantidad de pedidos (≥2 fallos sin compra para rescate, ≥4 fallos en IP para bot/card-testing), sin sesgos arbitrarios de importe.
    - **Centro Comercial de Rescate & Matriz Forense de Identidad (`OrderForensicModal.tsx`):**
      * Separación conceptual estricta: Seguridad/Fraude (`OrderSecurityTab.tsx`) vs Oportunidad Comercial (`OrderCommercialTab.tsx`).
      * **Matriz de Coherencia de Identidad en 6 Vectores (`IdentityAuditMatrix.tsx`, `identityAuditor.ts`):** Audita DNI (legal), titular (`areNamesSubstantiallyDifferent`), teléfono (9 dígitos), email, dirección/CP y alternancia de IP fija/móvil. Calcula el Trust Score (0-100%) y clasifica entre Fricción Bancaria legítima (100% coherencia) vs Fraude Multi-Identidad (múltiples DNIs en la misma IP/teléfono).
      * **Detección de Venta Ya Lograda:** Si el cliente completó un pedido posterior, muestra banner verde `✓ Venta Ya Recuperada en #ID` para evitar llamadas redundantes.
      * Extracción en claro (sin anonimizar) de datos de facturación: `customer_name`, `customer_email`, `customer_phone`, `customer_dni`, `customer_address`, `customer_postcode`, `customer_ip`.
      * Botón de contacto directo por **WhatsApp en 1 clic** (`wa.me`) con mensaje personalizado pre-redactado para ofrecer pago alternativo según el fallo (Bizum, transferencia, financiera).
      * Botón de **Llamar por Teléfono** directo (`tel:`).
      * Selector de estado CRM en vivo: `En Seguimiento`, `Cobrado / Pagado` o `Descartado`.
    - **Detección Dinámica de Pasarelas & Métodos de Pago (`GatewayAnalyticsBar.tsx`):**
      * Captura nativa de `$order->get_payment_method()` (`redsys`, `bizum_redsys`, `sequra`, `cetelem`, `aplazame`, `bacs`, `stripe`, `paypal`) y `$order->get_payment_method_title()`.
      * Cálculo de Tasa de Aprobación (%), Tasa de Rechazo (%) y Capital no cobrado (€) agrupado por familias de pasarela.

---

## 🏛️ 3. PILAR 1: ECOSISTEMA WORDPRESS & WOOCOMMERCE (3 SNIPPETS DE ALTO RENDIMIENTO)

1. **Snippet 1 — Catálogo Ultraligero (`/wp-json/ppc/v1/catalog-feed`):**
   - Caché Transients de 1 hora (`ppc_catalog_feed_cache`).
   - SQL directo batch sobre `wp_posts` y `wp_postmeta` para extraer stock, precio y URL de imagen sin instanciar objetos pesados de WC.
2. **Snippet 2 — Rastreador de Atribución First-Party (`wp_footer`):**
   - Captura de parámetros publicitarios (`gclid`, `fbclid`, `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`) y referer externo (Idealo, ChatGPT, Google).
   - Inyección en sesión y cookie persistente (48 horas).
3. **Snippet 3 — Retorno de Conversión en Checkout & Ventas Feed (`/wp-json/endtropia/v1/orders-feed`):**
   - En el checkout, despacha un webhook asíncrono hacia n8n con el ID del pedido, importe, moneda, canal de entrada, `gclid`, método de pago (`payment_method`, `payment_method_title`) y datos de facturación en claro.
   - Expone endpoint paginado (hasta 250 pedidos/página) protegido con `x-feed-secret` para importaciones históricas completas y reconciliaciones nocturnas de devoluciones.

---

## 🗄️ 4. PILAR 2: ESQUEMA DE BASE DE DATOS SUPABASE (POSTGRESQL MULTI-TIENDA)

- `clients`: Clientes multi-tenant con IDs de Google Ads, tokens, CPA/ROAS target y chat de Telegram.
- `google_ads_campaigns`: Métricas de campañas Search y PMax (gasto, clics, conversiones, estado).
- `google_ads_bidding_keywords`: Palabras clave activas de puja con Quality Score y CPA histórico.
- `search_terms_audit`: Términos de búsqueda auditados con clasificación `OPPORTUNITY` (ganadora), `flagged_negative` (fuga) o `PROTECTED`.
- `google_ads_assets`: Recursos creativos y copys RSA con etiqueta de rendimiento de Google.
- `orders_attribution`: Registro completo de compras WooCommerce con atribución multitáctil, `click_id`, datos de facturación e identidad en claro, y columnas de pasarela `payment_method` y `payment_method_title` (con índice `idx_orders_payment_method`).
- `client_channel_expenses`: Registro de facturas mensuales y costes de marketplaces (Idealo, Miravia, Amazon, TikTok, etc.) con columnas `period_year`, `period_month`, `amount_eur`, `invoice_reference`, `notes` y restricción única `unique(client_id, channel_slug, period_year, period_month)`.
- `agent_recommendations`: Registro de propuestas de optimización de la IA con botones de aprobación.

---

## ⚙️ 5. PILAR 3: ORQUESTADOR AUTÓNOMO N8N & MUTADOR UNIVERSAL GOOGLE ADS API

1. **Cron Diario (09:00 AM):**
   - Descarga métricas de Google Ads API v26 (Search + PMax) y sincroniza con Supabase.
   - Cruza términos de búsqueda con el catálogo de WooCommerce para detectar desajustes de stock.
   - Ejecuta el Agente IA de Gemini para emitir diagnósticos y alerta a Telegram con botones interactivos.
2. **Webhook Sync Inventario (`/webhook/sync-inventory`):**
   - Extracción en bloque de palabras clave de puja y recursos de campaña con credencial OAuth2 de Google Ads.
3. **Mutador Universal con Descubrimiento Autónomo GAQL (`/webhook/mutate-google-ads`):**
   - Resuelve automáticamente los Resource Names canónicos antes de mutar:
     * `UPDATE_CAMPAIGN_BUDGET`: Descubre `campaign.campaign_budget` vía GAQL e inyecta `amount_micros` en `campaignBudgets:mutate`.
     * `ADD_NEGATIVE`: `campaignCriteria:mutate` (tipo negativo).
     * `SCALE_WINNER_EXACT`: `adGroupCriteria:mutate` (palabra positiva `[EXACT]`).
     * `PAUSE_KEYWORD` / `ENABLE_KEYWORD`: `adGroupCriteria:mutate` con cambio de estado.
     * `PAUSE_CAMPAIGN` / `ENABLE_CAMPAIGN`: `campaigns:mutate` con cambio de estado.
     * `SET_DEVICE_BID_MODIFIER`: `campaignCriteria:mutate` para móvil/ordenador/tablet.
4. **Webhook Conversiones Offline (`/webhook/order-attribution`):**
   - Almacena el pedido en `orders_attribution` preservando canales de origen (IIFE condicional en n8n) y si incluye `gclid`, invoca `googleads:uploadClickConversions`.

---

## 🧠 6. PILAR 4: DIRECTORIO MULTI-AGENTE IA (PROMPTING & DIAGNÓSTICO)

1. **Director General (Estrategia Financiera & ROAS Real):** Cruza gasto publicitario con caja bancaria real de WooCommerce. Supervisa el cumplimiento de CPA/ROAS objetivo y decide reasignaciones presupuestarias.
2. **Subagente 1 — Cazador de Oportunidades Ganadoras (Gold Miner):** Detecta términos de búsqueda con CPA hiper-rentable y propone inyectarlos como palabras clave en Exacta `[EXACT]`.
3. **Subagente 2 — Cazador de Fugas (Waster Hunter):** Detecta clics desperdiciados en búsquedas informativas o productos agotados, proponiendo exclusiones en Frase `"PHRASE"`.
4. **Subagente 3 — Optimizador de Recursos y Copys (Creative Optimizer):** Audita copys RSA con rendimiento `LOW` y genera textos sustitutivos basados en el stock real y propuestas de valor de la tienda.
5. **Subagente 4 — Guardián de Salud de Conversiones (Goals Health Guard):** Audita que solo las compras reales sean el objetivo primario de puja y emite alertas críticas ante caídas súbitas de conversiones.
6. **Subagente 5 — Guardián de Horarios & Dispositivos (Dayparting & Night Shield Guard):** Detecta tramos horarios nocturnos o dispositivos deficitarios para aplicar recortes de puja automáticos.

---

## 💻 7. PILAR 5: DASHBOARD DE CONTROL EN NEXT.JS 14 (APP ROUTER & TAILWIND)

Construye una interfaz web prémium, en tema oscuro (*Dark-Tech Luxury UI*), ultra rápida y 100% modular (< 300 líneas por archivo):

### Estructura Modular de Componentes:
- `app/page.tsx`: Orquestador principal (< 225 líneas) con navegación por 6 pestañas principales.
- `components/DashboardTabsNav.tsx`: Barra de pestañas interactiva con iconos e indicadores de estado.
- `components/Navbar.tsx`: Selector de clientes multi-tenant, metas de negocio, estado en vivo y botón de exportar reporte CSV para Excel.
- `components/FinancialReconciliation.tsx`: Gasto Ads vs Ventas Reales WC, ROAS Real, ROAS Google y discrepancia.
- `components/TermsAuditTab.tsx`: Cazador de Términos con ordenación multimodal (Más Conv, Mejor CPA, Más Gasto), botón interactivo `🤖 Auto-Auditar con Agente IA`, selector de filtros y modal de bloqueo directo.
- `components/TermsTable.tsx`: Tabla de términos con cabeceras ordenables interactivamente, insignia `🛡️ Core Protegido` (escudo seguro) y botones de escalar/bloquear.
- `components/KeywordsInventoryTab.tsx`: Palabras activas con desglose de Quality Score, botones interactivos `Pausar` / `Reanudar` y biblioteca de negativas.
- `components/AssetsAndGoalsTab.tsx`: Recursos creativos (títulos, descripciones, llamadas y extensiones) con métricas reales y aprobación de copys de IA.
- `components/CampaignsTab.tsx`: Rendimiento individual comparativo (Search vs PMax) con modal de ajuste presupuestario diario.
- `components/PMaxAuditTable.tsx`: Auditoría de listing groups de Google Merchant Center para campañas Performance Max.
- `components/DaypartingShield.tsx`: Control en 1 clic del Escudo Nocturno (-50% de 01:00 a 07:00).
- `components/DeviceBiddingTable.tsx`: Selector interactivo de modificadores de puja por dispositivo (Desktop / Mobile / Tablet).
- `components/AttributionTab.tsx`: Selector temporal de fechas y meses (7d, 30d, 90d, Este Mes, Mes Anterior, Todo), filtro de canales, analítica de pasarelas y selector de seguridad `🛡️ Riesgo / Fraude`.
- `components/GatewayAnalyticsBar.tsx`: Analítica en vivo de pasarelas de pago con tasa de rechazo, tasa de aprobación y capital no cobrado (< 135 líneas).
- `components/AttributionKpiCards.tsx`: Tarjetas KPI de facturación real cobrada, compras y ventas por IA.
- `components/IdealoCpaCalculator.tsx`: Reconciliador de CPA y ROAS multicanal con input interactivo de gasto en Idealo.
- `components/FraudAnomalyMonitor.tsx`: Centinela antifraude y radar de anomalías en vivo (ráfagas IP ≥4, rescate comercial ≥2 fallos, tasa de rechazo y capital no cobrado).
- `components/OrdersTable.tsx`: Listado de pedidos reales con agrupación jerárquica de clusters (`🔄`, `↳`), badges `🟢 Enviado a Google Ads (GCLID)`, rescate de ventas e insignias dinámicas de pasarela.
- `components/OrderForensicModal.tsx`: Modal contenedor que desacopla en `OrderCommercialTab.tsx` (rescate comercial) y `OrderSecurityTab.tsx` (con `IdentityAuditMatrix.tsx` para auditoría multi-dato en 6 vectores).
- `components/FraudRecentAlerts.tsx`: Panel submodular de incidentes recientes auditados (ráfagas, disparidad de identidades y fricción).
- `components/ExecutiveAnnualTab.tsx`: Orquestador de la 6ª pestaña ejecutiva con 4 KPIs macro (Facturación, Gasto Blended, MER, CPA Blended) y selector por año/trimestre (< 200 líneas).
- `components/MultichannelPnLTable.tsx`: Matriz comparativa de P&L multicanal (PPC vs Marketplaces vs 100% Margen Neto) con botón para registrar facturas (< 180 líneas).
- `components/GatewayAnnualBreakdown.tsx`: Desglose anual de pasarelas de pago con estimación de comisiones bancarias soportadas (< 140 líneas).
- `components/NewInvoiceModal.tsx`: Modal flotante para registrar facturas mensuales de marketplaces con validación numérica y retroalimentación inmediata (< 170 líneas).
- `app/api/terms/ai-audit/route.ts`: Endpoint REST del Agente IA para clasificación semántica y blindaje de términos Core Business.
- `app/api/expenses/route.ts`: Endpoint REST para listado (GET) y registro/actualización (POST) de facturas de canales con `on_conflict` idempotente.

---

## 🏢 8. PILAR 6: ARQUITECTURA SAAS MULTI-TENANT, ONBOARDING AUTÓNOMO & DESCUBRIMIENTO GAQL

1. **Visión de Producto SaaS Autónomo (Self-Serve Multi-Tenant):**
   - El cliente solo introduce 3 datos en su Onboarding:
     1. **Google Ads Customer ID (10 dígitos):** ej. `488-405-8808`.
     2. **URL de su tienda:** Para descargar el plugin auto-configurado con token único o conectar API REST.
     3. **Guardrails de Negocio:** CPA Objetivo (€), ROAS Mínimo y Límite Máximo de Presupuesto Diario (€).
2. **Motor de Descubrimiento Autónomo de Recursos (GAQL Discovery Engine):**
   - Cero IDs técnicos requeridos por el usuario.
   - Antes de mutar cualquier presupuesto, n8n ejecuta consulta GAQL en vivo:
     `SELECT campaign.id, campaign.name, campaign.campaign_budget FROM campaign WHERE campaign.id = ${campaignId}`
   - El motor resuelve dinámicamente el `resourceName` canónico del presupuesto (`customers/{cid}/campaignBudgets/{budget_id}`) y lo inyecta en la mutación.
   - Autodescubrimiento similar para `criterion_id`, `ad_group_id` y `shared_set_id` de palabras negativas.
3. **Aislamiento Estricto de Datos Multi-Tenant (PostgreSQL Row-Level Security):**
   - Supabase Auth gestiona identidades con RBAC (`owner`, `admin`, `viewer`).
   - Cada consulta o mutación filtra forzosamente por `client_id` mediante políticas RLS en base de datos.
   - Cero riesgo de fuga de datos o contaminación cruzada entre clientes.
4. **Log Inmutable de Auditoría & Guardrails Financieros:**
   - Registro de toda mutación en `mutations_audit_log` con valores antes/después y respuesta de Google Ads.
   - Botón de Rollback para revertir cambios en 24 horas.
   - Límite de seguridad: máximo incremento de presupuesto de +30%/día por la IA.

---

## 📊 9. PILAR 7: RESUMEN ANUAL EJECUTIVO (P&L MULTICANAL), FACTURAS DE MARKETPLACES & RADIOGRAFÍA DE PASARELAS

El Director General o Propietario del negocio requiere una visión consolidada a 360 grados que trascienda Google Ads para evaluar la rentabilidad global de la empresa:

1. **Métricas Financieras Blended & Fórmulas Clave:**
   - **Facturación Real Bruta (€):** Suma total de pedidos de WooCommerce en estado `completed` o `processing` para el periodo seleccionado.
   - **Inversión Publicitaria Blended (€):** Suma total de gasto en Google Ads API + facturas de todos los marketplaces registrados en el periodo:
     $$\text{Inversión Blended} = \text{Gasto Google Ads} + \sum \text{Facturas Marketplaces}$$
   - **MER Global (Marketing Efficiency Ratio / ROAS Blended):**
     $$\text{MER} = \frac{\text{Facturación Real WooCommerce}}{\text{Inversión Blended}}$$
     *(Métrica de oro de directores de e-commerce: indica cuántos euros entran en caja por cada euro invertido en marketing global).*
   - **CPA Blended (€):**
     $$\text{CPA Blended} = \frac{\text{Inversión Blended}}{\text{Total de Pedidos Cobrados}}$$

2. **Matriz Multicanal de Rentabilidad (`MultichannelPnLTable.tsx`):**
   - **Canales de Inversión / PPC (Google Ads):** Inversión procedente de Google Ads API v26, pedidos atribuidos en `orders_attribution` y cálculo de ROAS y CPA específico de Google.
   - **Canales de Marketplace con Facturación Externa (Idealo, Miravia, Amazon, etc.):** Inversión introducida mediante facturas mensuales registradas en `client_channel_expenses`. Cruce con los pedidos reales originados por ese marketplace para calcular su CPA y ROAS real.
   - **Canales de Margen Neto Puro (100% Margen):** Canales orgánicos (Google SEO), motores de inteligencia artificial (ChatGPT, Perplexity, Claude) y visitas directas. Inversión publicitaria = 0,00 €, con ROAS infinito ($\infty$) y CPA = 0,00 €.

3. **Radiografía Anual de Pasarelas de Pago & Comisiones Bancarias (`GatewayAnnualBreakdown.tsx`):**
   - Agrupa los pedidos del periodo por `payment_method` (`redsys`, `bizum_redsys`, `sequra`, `cetelem`, `aplazame`, `bacs`, `stripe`, `paypal`).
   - Muestra: Pedidos cobrados, Volumen total (€), Ticket Medio (€) y Tasa de Éxito de la pasarela.
   - **Estimación de Comisiones Bancarias Ocultas:**
     * Tarjetas TPV / Redsys / Stripe: $\sim 0,5\%$ de tasa de intercambio media.
     * Bizum: $\sim 0,8\%$ de comisión de adquirencia.
     * Financiación al Consumo (SeQura / Cetelem / Aplazame): $\sim 3,0\%$ de coste financiero asumido por el comercio para facilitar la venta a plazos.
     * Transferencia Bancaria (BACS): $0,0\%$ de comisión por procesamiento.

4. **Motor de Backfill Histórico Seguro con Cero Impacto en el Servidor (`scripts/import_woocommerce_history.py`):**
   - Permite hidratar la base de datos Supabase con miles de pedidos históricos de WooCommerce (ej. 2.502 pedidos) sin provocar caídas del servidor.
   - Conexión al endpoint `/wp-json/endtropia/v1/orders-feed` con cabecera secreta `x-feed-secret`.
   - Lotes paginados de 250 pedidos por petición con pausas de 400ms (`throttle`) entre lotes.
   - Inserción idempotente en Supabase PostgREST con `resolution=merge-duplicates` sobre `(client_id, order_id)`.
   - Headers autorizados para Supabase PostgREST (`User-Agent: supabase-admin-service` para evitar bloqueos por falsos navegadores con claves secretas de servicio).

---

## 🛡️ 10. PROTOCOLO DE DESPLIEGUE Y VERIFICACIÓN PRE-VUELO

1. **Compilación sin Errores:** `npm run lint` y `npm run build` deben finalizar con **0 errores y 0 advertencias**.
2. **Prueba en Vivo de Mutación:** Disparar una pausa de keyword o escalado de ganadora desde la interfaz y verificar que n8n ejecuta la llamada a Google Ads API v26 y actualiza Supabase a `APPLIED`.
3. **Auditoría de Carga WordPress:** Confirmar que `/catalog-feed` y el rastreador de tráfico mantienen el TTFB < 200ms en páginas cacheadas.
4. **Verificación de Atribución First-Party & Antifraude:** Confirmar que las compras reales registran el `click_id` en WooCommerce, suben a Google Ads, se reconcilian automáticamente en la Calculadora de CPA Multicanal y activan alertas en el Centinela Antifraude ante intentos fallidos de alto valor o ráfagas sospechosas.
5. **Verificación de Aislamiento Multi-Tenant & Resolutor Dinámico:** Confirmar que las mutaciones resuelven los Resource Names automáticamente mediante GAQL y que las políticas RLS aíslan estrictamente los pedidos y términos de cada cliente.
6. **Verificación de Resumen Anual & Facturas de Marketplaces:** Confirmar que la pestaña `P&L Anual & Marketplaces` carga correctamente el histórico (>2.700 pedidos), calcula el MER y CPA Blended cruzando Google Ads con facturas de canales, y desglosa las pasarelas de pago con sus comisiones estimadas.
7. **Verificación de Acordeón en Rescate Comercial & Suite de Documentación Modular (`docs/`):** Confirmar que la tabla de pedidos agrupa intentos en vista colapsable (1 fila maestra con botón de desplegar) y que todos los módulos disponen de especificación técnica completa en el directorio `docs/` para su reconstrucción zero-knowledge.

Inicia la construcción siguiendo con precisión esta arquitectura.
```
