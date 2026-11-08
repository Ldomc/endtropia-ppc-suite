# Mapa de Arquitectura y Lógica del Sistema
**Endtropia PPC Suite — Autonomous Multi-Tenant Google Ads AI Agent, Closed-Loop Attribution & Multichannel P&L**

---

## 1. Visión General de la Arquitectura

El sistema está diseñado para resolver la complejidad, la ceguera de atribución y el descontrol financiero de Google Ads y canales publicitarios en negocios de e-commerce (WooCommerce), permitiendo gestionar **múltiples tiendas y marcas** de forma profesional, autónoma, segura y con cero sobrecarga en el hosting.

```
┌────────────────────────────────────────────────────────────────────────┐
│                        TIENDA WOOCOMMERCE                              │
│                                                                        │
│  [ Endtropia Consent & Pixel Manager ]                                 │
│   • Consent Mode v2 nativo (localStorage sin plugins externos)         │
│   • Google Ads (Enhanced Conversions +34) + Meta CAPI + GA4            │
│                                                                        │
│  [ Endtropia Traffic & Attribution Tracker (v2.7) ]                    │
│   • First & Last Touch (Click IDs: gclid, fbclid; Motores IA: ChatGPT) │
│   • Detección dinámica de pasarelas (Redsys, Bizum, SeQura, Cetelem)   │
│   • Datos de facturación e identidad del cliente en claro              │
│   • Webhooks asíncronos no bloqueantes (creación y cambios de estado)  │
│                                                                        │
│  [ Endtropia Fast Catalog & Sales Feed Endpoint (v2.7) ]               │
│   • /wp-json/endtropia/v1/catalog-feed (Stock en vivo SQL < 50ms)      │
│   • /wp-json/endtropia/v1/orders-feed (Feed paginado hasta 250/batch)  │
└───────────────────┬──────────────────────────────────┬─────────────────┘
                    │                                  │
                    │ HTTP POST /webhook/order-attr    │ Paginación Lotes (Secret Key)
                    ▼                                  ▼
┌──────────────────────────────────────┐  ┌──────────────────────────────┐
│    ORQUESTADOR n8n (test.drxo.es)    │  │ MOTOR DE BACKFILL HISTÓRICO  │
│                                      │  │ (scripts/import_history.py)  │
│  [ Ruta A: Atribución en Tiempo Real]│  │  • 2.502 pedidos importados  │
│   Webhook ──► Preservar Origen (IIFE)│  │  • 0% sobrecarga en hosting  │
│   ──► Upsert seguro en Supabase      │  │  • Lotes 250 con 400ms pause │
│   ──► Retorno GCLID a Google Ads API │  └──────────────┬───────────────┘
│                                      │                 │
│  [ Ruta B: Vigilante Diario (09:00)] │                 │
│   GAQL v26 (7d + 14d + Oro 365d)     │                 │
│   ──► Cruce Catálogo Stock en Vivo   │                 │
│   ──► Agente Gemini 2.5 Flash Lite   │                 │
│   ──► Telegram Bot con Botón Mutador │                 │
│                                      │                 │
│  [ Ruta C: Mutador Universal & GAQL] │                 │
│   Descubrimiento Autónomo Resources  │                 │
│   ──► Budgets, Keywords, Negativas   │                 │
└───────────────────┬──────────────────┘                 │
                    │                                    │
                    ▼                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                        SUPABASE (PostgreSQL Multi-Tenant)              │
│                                                                        │
│  • clients (Tenants, metas CPA/ROAS, Telegram, Customer IDs)           │
│  • orders_attribution (2.733 pedidos reales, click IDs, pasarelas)     │
│  • client_channel_expenses (Facturas mensuales de marketplaces)        │
│  • campaign_daily_metrics (Snapshots de gasto y cuota de impresiones)  │
│  • search_terms_audit (Fugas, Oportunidades y Core Protegido)          │
│  • google_ads_bidding_keywords (10 keywords con Quality Score)         │
│  • google_ads_assets (Recursos creativos RSA y calificaciones Google)  │
│  • agent_recommendations & mutations_audit_log (Pista inmutable)       │
└───────────────────┬────────────────────────────────────────────────────┘
                    │
                    ▼  Route Handlers & Server Components (< 1s latency)
┌────────────────────────────────────────────────────────────────────────┐
│               DASHBOARD NEXT.JS 14 (http://localhost:3000)             │
│                                                                        │
│  [ Pestaña 1: Términos & Ganadoras ] ──► Auto-Auditoría Semántica IA   │
│  [ Pestaña 2: Palabras Clave ]      ──► 10 Keywords + Pausar/Reanudar │
│  [ Pestaña 3: Recursos & Objetivos ]──► RSA Copys + PMax Listings      │
│  [ Pestaña 4: Campañas ]            ──► Presupuestos GAQL + NightShield│
│  [ Pestaña 5: Atribución & Ventas ] ──► Centinela, Pasarelas, Rescate  │
│  [ Pestaña 6: P&L Anual & Markets ] ──► MER Global, Matriz & Comisiones│
└────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Componentes y Flujos de Datos Detallados

### A. Capa de WooCommerce y WordPress (Protección Absoluta 0% Overhead)
1. **`Endtropia Consent & Pixel Manager`:**
   * Garantiza el **Consent Mode v2** en `denied` hasta la aceptación del usuario mediante almacenamiento en `localStorage`.
   * En el evento `purchase`, despacha las **Conversiones Avanzadas** con SHA-256 de email, teléfono con prefijo internacional (`+34`) y dirección limpia.
2. **`Endtropia Traffic & Attribution Tracker` (v2.7):**
   * Persiste la procedencia original (`First-Touch` vs `Last-Touch`) registrando `gclid`, `fbclid`, UTMs y motores de inteligencia artificial (`chatgpt.com`, `perplexity.ai`, `claude.ai`).
   * **Detección Dinámica de Pasarelas:** Captura nativa de `$order->get_payment_method()` (`redsys`, `bizum_redsys`, `sequra`, `cetelem`, `aplazame`, `bacs`, `stripe`, `paypal`) y `$order->get_payment_method_title()`.
   * **Identidad en Claro:** Captura nombre completo, teléfono, DNI, dirección, código postal e IP para alimentar el Centinela Antifraude y el Centro Comercial de Rescate.
   * Envía webhooks asíncronos (`blocking => false`, timeout 5s) en creación (`woocommerce_checkout_order_processed`) y en sincronización de estados (`woocommerce_order_status_changed`).
3. **`Endtropia Fast Catalog & Sales Feed Endpoint` (v2.7):**
   * `/wp-json/endtropia/v1/catalog-feed`: Consulta SQL directa sin instanciar objetos pesados de WC, devolviendo stock y precios en < 50ms.
   * `/wp-json/endtropia/v1/orders-feed`: Endpoint paginado (hasta 250 pedidos por bloque) con autenticación por cabecera secreta `x-feed-secret` para importaciones históricas completas y sincronización nocturna.

---

### B. Capa de Integración, Mutación y Descubrimiento Autónomo (n8n)
1. **Receptor de Atribución en Tiempo Real:**
   * Resuelve el cliente en Supabase por su slug identificador.
   * Ejecuta lógica IIFE condicional para **preservar de forma estricta la plataforma y canal de origen**, impidiendo que un cambio de estado posterior sobrescriba los datos con valores genéricos.
   * Cierre de ciclo offline: si el pedido cobrado contiene `gclid`, despacha la conversión oficial a `googleads:uploadClickConversions`.
2. **Motor de Descubrimiento Autónomo GAQL (GAQL Discovery Engine):**
   * Elimina cualquier ID técnico hardcodeado.
   * Ante una mutación de presupuesto (`UPDATE_CAMPAIGN_BUDGET`), consulta en vivo:
     `SELECT campaign.id, campaign.name, campaign.campaign_budget FROM campaign WHERE campaign.id = ${campaignId}`
   * Resuelve dinámicamente el Resource Name canónico (`customers/{cid}/campaignBudgets/{budget_id}`) antes de emitir `campaignBudgets:mutate`.
3. **Mutador Universal Multi-Operación:**
   * Admite `ADD_NEGATIVE`, `SCALE_WINNER_EXACT`, `PAUSE_KEYWORD`, `ENABLE_KEYWORD`, `PAUSE_CAMPAIGN`, `ENABLE_CAMPAIGN` y `SET_DEVICE_BID_MODIFIER`.
4. **Vigilante Diario con Gemini 2.5 Flash Lite (09:00 AM):**
   * Extrae métricas de campañas de los últimos 7 días con cuota de impresiones perdida por presupuesto y ranking.
   * Cruza términos de búsqueda recientes con las existencias en `/catalog-feed`.
   * Genera recomendaciones ejecutivas y despacha informe al Telegram Bot `@Gads_tracker_bot` con botones de mutación en 1 clic.

---

### C. Capa de Base de Datos y Almacenamiento (Supabase PostgreSQL Multi-Tenant)
* **`clients`:** Registro de subcuentas multi-inquilino con Customer ID de Google Ads, credenciales, CPA/ROAS target y canal de Telegram.
* **`orders_attribution`:** Historial de ventas reales (2.733 pedidos) con Click IDs, canales de origen, datos de identidad y columnas indexadas `payment_method` y `payment_method_title`.
* **`client_channel_expenses`:** Registro de facturas mensuales y costes de marketplaces (Idealo, Miravia, Amazon, etc.) con restricción única `unique(client_id, channel_slug, period_year, period_month)`.
* **`campaign_daily_metrics`:** Snapshot histórico del gasto publicitario, clics, CTR y conversiones reportadas.
* **`search_terms_audit`:** Catálogo de términos de búsqueda clasificados como `OPPORTUNITY`, `flagged_negative` o `PROTECTED`.
* **`google_ads_bidding_keywords`:** Inventario de palabras clave en puja con Quality Score y CPA histórico.
* **`google_ads_assets`:** Banco de recursos RSA con calificación oficial de Google (`LOW`, `GOOD`, `BEST`).
* **`agent_recommendations`:** Cola de propuestas de optimización con trazabilidad de estado (`PENDING`, `APPLIED`).
* **`mutations_audit_log`:** Registro inmutable de cambios con valores previos, valores aplicados y respuesta devuelta por Google Ads API.

---

### D. Capa de Frontend y Panel de Control (Next.js 14 App Router)
Construido bajo diseño oscuro prémium (*Dark-Tech Luxury UI*) y regla estricta de modularidad (< 300 líneas por archivo):

1. **Pestaña 1: Términos & Ganadoras (`TermsAuditTab.tsx`):**
   * Ordenación multimodal en tiempo real: Más Conversiones, Mejor CPA, Más Gasto, Menor Gasto y Alfabético.
   * Motor de Auditoría Semántica con IA (`/api/terms/ai-audit`): protege automáticamente términos clave del Core Business (`PROTECTED` con escudo verde) y extrae palabras raíz tóxicas a negativizar en Frase.
   * Botones de acción directa: Escalar ganadora a `[EXACT]` y Bloqueo Directo en 1 clic.
2. **Pestaña 2: Palabras Clave (`KeywordsInventoryTab.tsx`):**
   * Control y supervisión de las 10 keywords activas de puja con desglose de Quality Score (Relevancia de anuncio, Experiencia de página, CTR esperado).
   * Botones interactivos `Pausar` y `Reanudar` en vivo conectados a `adGroupCriteria:mutate`.
   * Biblioteca de 33 palabras negativas aplicadas a nivel de campaña.
3. **Pestaña 3: Recursos & Objetivos (`AssetsAndGoalsTab.tsx`):**
   * Auditoría de recursos RSA con calificación de rendimiento Google.
   * Asistente de IA para sustituir copys de bajo rendimiento (`LOW`) por textos persuasivos ajustados al stock.
   * Auditoría de listing groups de Google Merchant Center para campañas Performance Max (`PMaxAuditTable.tsx`).
4. **Pestaña 4: Campañas (`CampaignsTab.tsx`):**
   * Métricas individuales y comparativas de campañas Search (`SEM Movilines.com`) y Performance Max.
   * Ajuste de presupuesto diario interactivo mediante modal con validación previa.
   * Escudo Nocturno (`DaypartingShield.tsx`): recorte de -50% de 01:00 a 07:00 en 1 clic.
   * Modificadores de puja por dispositivo (`DeviceBiddingTable.tsx`): ajustes porcentuales para Móvil, Ordenador y Tablet.
5. **Pestaña 5: Atribución & Ventas (`AttributionTab.tsx`):**
   * Filtros temporales flexibles (`7d`, `30d`, `90d`, `Este Mes`, `Mes Anterior`, `Todo`).
   * **Barra Analítica de Pasarelas (`GatewayAnalyticsBar.tsx`):** Visualización interactiva de pasarelas con desglose de aprobaciones, rechazos y capital atrapado.
   * **Centinela Antifraude & Rescate Comercial (`FraudAnomalyMonitor.tsx`, `customerMatching.ts`):** Detección en vivo de ráfagas de bots / card-testing por IP (≥4 fallos), discrepancias multi-identidad y candidatos a rescate comercial por reintentos de cliente (≥2 fallos sin compra completada), eliminando sesgos artificiales de importe.
   * **Calculador de CPA Dual & Idealo (`IdealoCpaCalculator.tsx`):** Reconciliación First-Touch vs Last-Touch y ventas asistidas.
   * **Tabla de Pedidos (`OrdersTable.tsx`):** Listado completo con badges visuales de pasarela (`SeQura`, `Bizum`, `Redsys`, `Cetelem`) y estado de envío a Google Ads.
   * **Centro Forense & Matriz de Identidad (`OrderForensicModal.tsx`, `IdentityAuditMatrix.tsx`, `identityAuditor.ts`):** Desacoplado en `OrderCommercialTab.tsx` (contacto directo por WhatsApp y llamada con plantillas adaptadas) y `OrderSecurityTab.tsx` (auditoría multi-dato en 6 vectores: DNI, titular, teléfono, email, dirección, IP y Trust Score).
6. **Pestaña 6: P&L Anual & Marketplaces (`ExecutiveAnnualTab.tsx`):**
   * **4 KPIs Macro Consolidados:** Facturación Real WooCommerce, Inversión Publicitaria Blended (Google Ads + Facturas Marketplaces), MER Global (Marketing Efficiency Ratio) y CPA Blended.
   * Selector interactivo anual (2026 / 2025) y trimestral (Q1, Q2, Q3, Q4 o Todo el Año).
   * **Matriz Comparativa Multicanal (`MultichannelPnLTable.tsx`):** Comparación de rendimiento entre canales de pago (PPC y Marketplaces con facturas registradas) vs canales 100% margen neto (Google Orgánico, Motores IA como ChatGPT/Perplexity, y Directo).
   * **Modal de Registro de Facturas (`NewInvoiceModal.tsx`):** Registro mensual de facturas con el endpoint `/api/expenses`.
   * **Radiografía Anual de Pasarelas & Coste Bancario (`GatewayAnnualBreakdown.tsx`):** Volumen anual procesado por cada método de pago con estimación de comisiones bancarias soportadas (~0,5% tarjeta, ~0,8% Bizum, ~3,0% financieras).

---

## 3. Modelo de Seguridad y Buenas Prácticas

| Vector | Medida Implementada |
| :--- | :--- |
| **Aislamiento de Secretos** | Las claves de servicio de Supabase (`sb_secret_...`) y credenciales OAuth de Google Ads solo existen en el backend de n8n y en variables de entorno del servidor Next.js. WordPress jamás las almacena. |
| **Protección contra Bloqueos de Seguridad** | Las peticiones del servidor a n8n y webhooks protegidos por WAF incorporan cabeceras de navegador autorizadas, mientras que las peticiones administrativas a Supabase PostgREST emplean `User-Agent: supabase-admin-service` para evitar bloqueos de falsos navegadores. |
| **Inyección SQL (SQLi)** | Cero queries crudas `$wpdb->query` en WordPress. Utilización exclusiva de APIs nativas de WooCommerce (`$order->get_payment_method()`, `$order->update_meta_data()`) y sentencias preparadas en feeds REST. |
| **Cross-Site Scripting (XSS)** | Todo output en el dashboard está tipado y saneado en React. En WordPress se emplea `esc_html`, `esc_attr` y `esc_js`. |
| **Denegación de Servicio (DoS)** | Webhooks salientes de WooCommerce son asíncronos (`blocking => false`). Si n8n o la red se desconectan, el checkout del comprador jamás se bloquea ni ralentiza. |
| **Cumplimiento Legal (GDPR / LSSI / AEPD)** | Consent Mode v2 arranca en `denied` de forma estricta. El rastreador first-party no emplea cookies de terceros, operando bajo la figura legal de datos de primera parte. |
| **Aislamiento Multi-Tenant (RLS)** | Supabase Row-Level Security activado en todas las tablas (`orders_attribution`, `client_channel_expenses`, `search_terms_audit`) garantizando que cada cliente solo acceda a sus propios registros. |

---

## 4. Lógica y Motor Forense de Identidad, Antifraude y Rescate Comercial

```mermaid
flowchart TD
    subgraph Ingesta["1. Ingesta de Pedidos WooCommerce"]
        P["Evento de Pedido (Checkout / Feed)"] --> D["Extracción de Datos de Facturación\n(IP, Email, Teléfono, DNI, Titular, Dirección)"]
    end

    subgraph Matching["2. Motor Determinista (customerMatching.ts)"]
        D --> M{"¿Comparte al menos 1 Identificador Fiable?"}
        M -- "Misma IP (no proxy)\nMismo Email limpio\nMismo Teléfono (9 dígitos)\nMismo DNI (≥6 car.)\nMismo Titular (sin tildes)" --> C["Agrupación en Cluster de Identidad"]
        M -- "Ningún dato en común" --> U["Pedido Aislado / No Vinculado"]
    end

    subgraph Auditoria["3. Matriz de Coherencia (identityAuditor.ts)"]
        C --> V["Auditoría en 6 Vectores:\n1. DNI (Legal)\n2. Titular (areNamesSubstantiallyDifferent)\n3. Teléfono\n4. Email\n5. Dirección & CP\n6. Conexión IP"]
        V --> S{"Cálculo de Trust Score & Riesgo"}
        S -- "1 DNI + 1 Titular + 1 Dirección" --> Safe["🟢 100% Confianza (Riesgo Mínimo)\nFricción Bancaria / Límites Pasarela"]
        S -- "≥2 DNIs o Titulares dispares" --> Fraud["🚨 15% Confianza (Riesgo Crítico)\nMulti-Identidad / Card-Testing"]
        S -- "Mismo DNI + Distintas Provincias" --> Rev["🟡 60% Confianza (Revisión Manual)"]
    end

    subgraph Accion["4. Decisión Comercial y Antifraude"]
        Safe --> W{"¿Completó compra posterior?"}
        W -- Sí --> Rec["✅ Venta Ya Recuperada en #ID\nDesactiva contacto innecesario"]
        W -- No (≥2 fallos) --> Resc["💼 Rescate Comercial Prioritario\nContacto WhatsApp / Pasarela Alternativa"]
        Fraud --> Block["🛡️ Retención de Envío / Alerta Forense"]
    end
```

### A. Algoritmos de Normalización de Identidad (`dashboard/lib/customerMatching.ts`)
1. **Teléfonos (`normalizePhone`):** Extrae exclusivamente caracteres numéricos (`\D`) y extrae los 9 dígitos finales (`.slice(-9)`). Esto permite equiparar prefijos internacionales dispares (`+34667638328`, `0034667638328`, `667638328`) a un único identificador canónico.
2. **DNI / NIE (`normalizeDni`):** Limpia espacios y guiones, transformando a mayúsculas (`trim().toUpperCase().replace(/[\s-]/g, '')`). Solo se utiliza como identificador si posee al menos 6 caracteres válidos.
3. **Emails (`normalizeEmail`):** Limpia espacios iniciales/finales y normaliza a minúsculas (`trim().toLowerCase()`).
4. **Nombres & Titulares (`normalizeName`):** Aplica descomposición canónica Unicode `normalize('NFD')` y elimina marcas diacríticas (`replace(/[\u0300-\u036f]/g, '')`), convirtiendo cadenas como `Adolfo Fernández Borche` y `Adolfo Fernandez Borche` en un mismo valor de comparación.
5. **Detector de Conflictos de Titular (`areNamesSubstantiallyDifferent`):**
   * Si ambos pedidos poseen el mismo DNI oficial, **se garantiza legalmente que es la misma persona física**, descartando cualquier conflicto de nombre (ej. omisión de segundo apellido como `Miriam Ramos` vs `Miriam Ramos Marín`).
   * Si no hay DNI o son distintos, tokeniza las palabras del nombre. Si comparten el 50% de las palabras o al menos 2 términos clave, se considera una variación menor.
   * Si no comparten términos clave (ej. `Steve Carrieri` vs `Jordi Francesc Meste`), se determina **conflicto sustancial de titularidad**.

### B. Matriz de Coherencia de Identidad (`dashboard/lib/identityAuditor.ts`)
Audita el cluster completo generando una estructura tipada `IdentityCoherenceAudit`:
* **`trustScore`:** Número del 0 al 100%.
* **`riskLevel`:** `'LOW' | 'MEDIUM' | 'HIGH'`.
* **Vectores Auditados:** Cada vector (`dni`, `name`, `phone`, `email`, `address`, `ip`) reporta `status: 'match' | 'mismatch' | 'none'`, etiqueta legible y detalle en claro.
* **Diagnóstico Generado:** Redacta automáticamente el veredicto para el panel de administración, diferenciando problemas de límites de tarjeta de ataques de suplantación.

### C. Calibración Antifraude y Descarte de Sesgos Monetarios
* **Por qué se eliminó el filtro de ticket alto (`rev >= 800`):** En comercio electrónico de telefonía y electrónica de consumo, un importe de 800 € o 1.200 € es habitual en terminales de gama alta. Catalogarlo como fraude por su valor distorsiona los informes, mientras que carritos fallidos de 250 € o 400 € tienen idéntico valor comercial de rescate.
* **Calibración 100% Volumétrica:**
  * **Ráfaga Bot / Card-Testing:** $\ge 4$ pedidos fallidos desde la misma IP.
  * **Fricción de Cliente:** $\ge 3$ fallos consecutivos de un mismo comprador sin compra completada.
  * **Multi-Identidad:** Misma IP o teléfono con $\ge 2$ DNIs o nombres radicalmente diferentes.
  * **Rescate Comercial:** Todo cliente con $\ge 2$ intentos fallidos sin compra completada (cualquier importe). Si el cliente logra pagar más tarde, el sistema lo marca automáticamente como `✓ Venta Ya Recuperada en #ID`.

---

## 5. Visualización Colapsable de Clusters y Biblioteca Técnica (`docs/`)

### A. Acordeón Jerárquico en la Tabla de Atribución (`OrdersTable.tsx` & `OrderTableRow.tsx`)
Para garantizar máxima legibilidad en listas con clientes que acumulan 5, 10 o 17 intentos (como Ismail Benhammou o Steve Carrieri):
1. **Fila Maestra de Cliente:** Agrupa todos los intentos bajo la orden más reciente, mostrando la suma total de capital en juego, el número de intentos y un botón toggle interactivo: `[ ▾ Desplegar X intentos anteriores ]` / `[ ▴ Contraer ]`.
2. **Filas Secundarias Ocultables:** Ocultas por defecto hasta que el usuario hace clic en desplegar, revelando el historial detallado con su indentación visual (`↳ #...`).
3. **Conmutador Maestro:** Permite alternar globalmente entre la vista compacta (1 fila por cliente único) y la vista expandida (todos los pedidos) en un solo clic.

### B. Suite de Documentación Técnica Modular
Se ha formalizado la documentación técnica en el directorio [`docs/`](file:///c:/Users/LeoDo/Documents/antigravity/google%20ads%20n8n/docs/README.md) cubriendo el 100% de la arquitectura para permitir la reconstrucción del sistema desde cero:
- `01_WORDPRESS_WOOCOMMERCE_INTEGRATION.md`
- `02_SUPABASE_DATABASE_ARCHITECTURE.md`
- `03_N8N_AUTOMATION_AND_GAQL.md`
- `04_NEXTJS_DASHBOARD_ARCHITECTURE.md`
- `05_IDENTITY_AND_FRAUD_ENGINE.md`
- `06_COMMERCIAL_RESCUE_AND_PNL.md`
- `07_ZERO_KNOWLEDGE_STARTUP_GUIDE.md`

