# Roadmap de Desarrollo — Endtropia Ads Suite

Este documento define la hoja de ruta estratégica por hitos para el desarrollo y despliegue del ecosistema **Endtropia Ads Suite** (Agente de Google Ads + Atribución First-Party Multi-Tienda).

---

## 🎯 Objetivo General
Construir una solución de agencia multitienda que supere la gestión de un media buyer humano tradicional mediante:
1. **Atribución Reconciliada (Cero Ceguera):** Cruce en tiempo real del gasto de Google Ads con los pedidos reales cobrados en WooCommerce.
2. **Director de PPC Automatizado con IA (Gemini 2.5 Flash Lite en n8n):** Auditoría continua 24/7 de fugas de presupuesto, cuota de impresiones perdida, reasignación inteligente de presupuesto y minería de palabras ganadoras.
3. **Escuadrón de 5 Subagentes Especializados:** Minería de oro en Exacta, bloqueo de fugas en Frase, auditoría de creatividades/recursos, control de inventario de keywords y guardián de objetivos de conversión.
4. **Control Híbrido de Agencia (Panel Next.js + Telegram):** La máquina propone diagnósticos de alto impacto y el gestor humano confirma y ejecuta con 1 clic.

---

## 🗺️ Hitos de Desarrollo

### 🟢 Hito 1: Cimientos de Datos & Tracking (Completado)
* [x] **Suite de Snippets WordPress Endtropia v2.5 instalados y activos en `movilines.com`:**
  - `endtropia-pixel-manager.php`: Consent Mode v2 nativo, Google Ads Enhanced Conversions (+34), Meta CAPI, GA4.
  - `endtropia-traffic-tracker.php`: Captura First-Touch y Last-Touch de Click IDs (`gclid`, `gbraid`, `wbraid`, `fbclid`) y motores de IA (ChatGPT, Perplexity, Claude). Webhook en tiempo real a n8n.
  - `endtropia-catalog-feed.php`: Endpoints REST seguros para stock en vivo (`/catalog-feed`), categorías (`/categories`) y pedidos históricos/reconciliación (`/orders-feed`).
* [x] **Base de datos Supabase Multitienda:**
  - Tablas: `clients`, `orders_attribution`, `campaign_daily_metrics`, `search_terms_audit`, `agent_recommendations`.
  - Vista de reconciliación en tiempo real: `vw_daily_client_reconciliation`.
* [x] **Flujo n8n Base Operativo:**
  - Conexión oficial a Google Ads API v26 (MCC `1460335029` y cuenta `4884058808`).
  - Webhooks de atribución de pedidos y aprobación de acciones con 1 clic.

---

### 🟢 Hito 2: Reconciliación Completa & Historial de 3 Meses (Completado)
* [x] **Verificación de Captura en Vivo:** Pedido real capturado (#83081 por 1.093,00 €, fuente Idealo).
* [x] **Sincronizador Resiliente de Estados:**
  - Actualizado `endtropia-traffic-tracker.php` (`sync_estado`) para enviar siempre `revenue` y `moneda` en eventos `conversion_update`.
* [x] **Backfill Histórico de 3 Meses (90 Días) Ejecutado:**
  - **699 pedidos** procesados y reconciliados en `orders_attribution`.
  - **824.568,32 € de facturación real** vinculada a fuentes de tráfico (Idealo: 294, Google Orgánico: 215, Directo: 86, ChatGPT: 14 pedidos, Google Ads: 9 pedidos).
  - La vista `vw_daily_client_reconciliation` ya compara ingresos reales vs gasto de Google Ads.

---

### 🟢 Hito 3: Cerebro IA de Élite (Google Gemini 2.5 Flash Lite en n8n) (Completado)
* [x] **Integración con Google Gemini REST API:**
  - Configurado modelo `gemini-2.5-flash-lite` con clave nativa gratuita y `response_mime_type: application/json`.
  - Tiempo de respuesta ultra-rápido (~3.2s) con razonamiento PPC estructurado.
* [x] **Prompt PPC Multi-Agente:**
  - Inyección de métricas 7d de campañas, cuota perdida por presupuesto, 100 términos de búsqueda y muestra de catálogo en stock.
  - Generación de resumen ejecutivo, recomendaciones de presupuesto, minas de oro para añadir en exacta y fugas en frase.
* [x] **Consolidación en Supabase & Mutaciones en Google Ads:**
  - Mutaciones automáticas validadas contra Google Ads API (`campaignCriteria:mutate` para negativas y `adGroupCriteria:mutate` para positivas).

---

### 🟢 Hito 4: Panel de Control de Agencia (Dashboard Next.js) (Completado)
* [x] **Conexión Directa a Supabase & API Segura:**
  - Auditoría de Términos en vivo desde `search_terms_audit`.
  - Desglose de Campañas en vivo desde `campaign_daily_metrics`.
  - Reconciliación de ROAS Real en vivo desde `vw_daily_client_reconciliation`.
  - Visualización de pedidos reales con filtro por compras cobradas (`processing` y `completed`).
* [x] **Mesa de Trabajo de Términos (Human-in-the-Loop) & Bloqueo Directo:**
  - Checkboxes interactivos y extracción automática de raíz (`renting`, `neksus`, `foto`).
  - Formulario desplegable `+ Bloquear Palabra Directa` para inyecciones instantáneas.
* [x] **Minería de Palabras Clave Ganadoras (Keyword Scaler):**
  - Identificación visual de minas de oro con CPA rentable (`iphone 17 pro max a plazos`, `comprar iphone 17 pro 256gb`).
  - Botón de 1 clic `+ Añadir a Google Ads [EXACT]` conectado al route handler `/api/keywords/add-positive`.
* [x] **Pestaña de Inventario de Palabras Clave & Negativas:**
  - Monitorización de las 10 palabras clave activas en pujas con alertas de Quality Score y CPA elevado (`iphone 14 pro max`).
  - Biblioteca de las 12 palabras negativas aplicadas a nivel campaña y grupo de anuncios.
* [x] **Pestaña de Recursos Creativos & Objetivos de Conversión:**
  - Auditoría de títulos y descripciones RSA con calificación oficial de Google (`BEST`, `GOOD`, `LOW`).
  - Copys sugeridos por la IA para reemplazar activos de bajo rendimiento.
  - Auditoría de objetivos primarios vs secundarios de Smart Bidding.
* [x] **Arquitectura Modular Limpia & Rendimiento:**
  - Cumplimiento estricto de la regla de menos de 300 líneas por archivo.
  - Cero dependencias innecesarias, TypeScript estricto sin `any`.
  - `npm run build` verificado con 0 errores (código de salida 0).

---

### 🟢 Hito 5: El Escuadrón de Agentes Especializados & Minería de Oro Dual (Completado)
* [x] **Subagente 1: Minero de Oro Histórico (Keyword Scaler 365 Días):**
  - Consulta GAQL de todo el año (`segments.date BETWEEN '2025-11-01' AND '2026-11-05' AND metrics.conversions > 0`) ordenada por conversiones para extraer cada término ganador histórico que tenga estado `NONE`.
  - Inyección en 1 clic: `+ Añadir a Google Ads en Exacta [EXACT]` vía `/api/keywords/add-positive`.
* [x] **Subagente 2: Cazador de Fugas Semanales (Negative Hunter 14 Días):**
  - Consulta GAQL de reacción rápida (`DURING LAST_14_DAYS`) filtrando gasto sin compras (`metrics.cost_micros > 500000 AND metrics.conversions = 0`).
  - Extracción automática de palabras raíz en Frase (`renting`, `neksus`, `foto`) y bloqueo directo desde el panel.
* [x] **Subagente 3: Optimizador de Recursos y Copys (Creative & Asset Optimizer):**
  - Auditoría de títulos y descripciones desde `ad_group_ad_asset_view` para detectar textos con calificación `LOW`.
  - Sustitución por textos con ventajas competitivas reales (Financiación en 24h, sin entrada, Cetelem).
* [x] **Subagente 4: Guardián de Objetivos y Conversiones (Goals & Conversion Health):**
  - Verificación de que `Compra (Purchase)` es la única acción primaria para Smart Bidding sin interferencia de carritos abandonados.
* [x] **Subagente 5: Guardián de Stock y Catálogo WooCommerce:**
  - Protección de búsquedas de productos en stock (`samsung flip 8`, `iphone 17 pro`) manteniendo siempre activas las campañas generales.

---

### 🟢 Hito 6: Control Bidireccional de Pujas por Dispositivo, Presupuesto & Audiencias VIP (Completado)
* [x] **Modificadores Interactivos de Puja por Dispositivo (`DeviceBiddingTable.tsx`):**
  - Ajustes directos en móvil, ordenador y tablet (-100% a +50%) mutando `campaignCriteria` en Google Ads API v26.
* [x] **Ajuste Dinámico de Presupuesto Diario (`BudgetModal.tsx`):**
  - Selector y modal para aumentar o reducir presupuestos diarios según la recomendación del Director IA de Gemini.
* [x] **Sincronizador First-Party de Audiencias VIP (Customer Match):**
  - Extracción de compradores reales desde `orders_attribution`, hash SHA-256 de identificadores y envío a Google Ads API para optimización de Smart Bidding y retargeting.
* [x] **Modularidad Estricta (< 300 Líneas / Archivo):**
  - Extracción de `useDashboardActions.ts`, `DeviceBiddingTable.tsx` y `BudgetModal.tsx`. 100% de los archivos del frontend certificados bajo el límite reglamentario.

---

### 🟢 Hito 7: Full-Suite Mastery: PMax, Escudo Nocturno, Exportación CSV y Telegram (Completado)
* [x] **Auditoría de Listing Groups en Performance Max (`PMaxAuditTable.tsx`):**
  - Desglose por categorías del catálogo de Merchant Center para PMax `18142444760` (iPhones, Samsung, Xiaomi y Accesorios) identificando motores rentables y fugas de stock.
* [x] **Escudo Nocturno Automatizado & Dayparting (`DaypartingShield.tsx` & `/api/campaigns/night-shield`):**
  - Control de franjas horarias con botón de 1 clic para aplicar recorte de -50% a madrugadas (01:00-07:00).
* [x] **Centro de Exportación de Informes de Agencia en CSV (`exportReport.ts`):**
  - Descarga instantánea de informes ejecutivos con BOM UTF-8 para Excel con reconciliación de ROAS Real, campañas, palabras clave y auditoría de términos.
* [x] **Motor de Notificaciones y Simulación en Vivo de Telegram (`/api/telegram/test`):**
  - Botón en Navbar conectado a la API de Telegram Bot con entrega certificada de mensajes en tiempo real al chat `6018496106`.
* [x] **Modularización Rigurosa:**
  - Extraídos `useTermAuditActions.ts` y `AuctionInsightsTable.tsx`. Cero archivos por encima de 270 líneas. Build de producción verificado con éxito (código 0).

---

### 🟢 Hito 8: Reconciliador Multicanal Idealo, Ordenación Multimodal & Master Prompt v5.0 (Completado)
* [x] **Importación & Reconciliación de 156 Términos Históricos del CSV:**
  - Ingestión completa de minas de oro y fugas en Supabase `search_terms_audit`.
* [x] **Ordenación Multimodal Inteligente en Cazador de Términos:**
  - 5 criterios de ordenación: 🏆 Más Conversiones, ⚡ Menor Gasto / Más Conv (Mejor CPA), 💸 Mayor Gasto (Fugas), 🪙 Menor Gasto y 🔤 Alfabético.
  - Cabeceras interactivas con rotación con un clic sobre `Gasto / Rendimiento`.
* [x] **Calculadora de CPA Multicanal & Idealo (`IdealoCpaCalculator.tsx`):**
  - Input interactivo para el gasto mensual de Idealo con cálculo de CPA y ROAS en tiempo real.
  - Comparativa cruzada en vivo: Idealo Marketplace vs Google Ads (GCLID) vs ChatGPT / Motores IA (100% margen neto).
* [x] **Filtros Temporales por Meses y Retorno Offline:**
  - Selector de rangos (7d, 30d, 90d, Este Mes, Mes Anterior, Todo) en Atribución.
  - Insignia `🟢 Enviado a Ads (GCLID)` en la tabla de pedidos.
* [x] **Actualización de `MASTER_PROMPT_FROM_SCRATCH.md` a v5.0:**
  - Especificación de los 10 dominios operativos de Google Ads API v26 y arquitectura completa del sistema.

---

### 🟢 Hito 9: Blindaje del Core Business & Auditor Autónomo de Términos con IA (Completado)
* [x] **Motor Autónomo de Auditoría Semántica (`/api/terms/ai-audit`):**
  - Análisis semántico automatizado de intenciones transaccionales vs competidores y operadoras.
  - Blindaje automático de los 18 términos Core (*moviles a plazos*, *financiado*, etc.) en estado `PROTECTED`.
  - Extracción y sugerencia de palabras raíz para las 41 fugas tóxicas reales (*mediamarkt*, *vodafone*, *corte ingles*, etc.).
* [x] **Botón `🤖 Auto-Auditar con Agente IA` en `TermsAuditTab.tsx`:**
  - Ejecución en 1 clic desde el Dashboard con actualización optimista y feedback visual.
* [x] **Protección en Tabla (`TermsTable.tsx`):**
  - Insignia verde `🛡️ Core Protegido` e icono de escudo en lugar de casilla de exclusión.

---

### 🟢 Hito 10: Centinela Antifraude & Radar de Anomalías First-Party (Completado)
* [x] **Centinela Antifraude & Radar de Anomalías (`FraudAnomalyMonitor.tsx`, `customerMatching.ts`):**
  - Monitor continuo sobre el 100% de los pedidos persistidos en Supabase (con y sin GCLID).
  - Detección de ráfagas de prueba de tarjetas (*card testing*) calibrado por volumen en la misma IP (≥4 fallos).
  - Candidatos prioritarios de rescate comercial (clientes con ≥2 fallos sin compra completada, independiente del importe).
  - Agrupación determinista por identificadores compartidos (IP, Email, Teléfono, DNI, Titular).
  - Métricas de Tasa de Rechazo, Capital no cobrado, Alertas Críticas y panel forense de incidentes recientes con filtrado directo en tabla.
* [x] **Filtro de Seguridad & Agrupación en Registro de Pedidos (`AttributionTab.tsx`, `OrdersTable.tsx`):**
  - Selector `🛡️ Riesgo / Fraude` para aislar incidentes sospechosos en un clic con agrupación consecutiva por clusters.
  - Conectores visuales en tabla (`↳`, `border-l-2 border-indigo-500`) indicando el motivo de vinculación.
* [x] **Matriz de Coherencia de Identidad (`IdentityAuditMatrix.tsx`, `identityAuditor.ts`):**
  - Auditoría multi-dato en 6 vectores (DNI, Nombre, Teléfono, Email, Dirección, IP).
  - Cálculo de Score de Confianza (0-100%) y clasificación de riesgo (Mínimo, Revisión Manual, Crítico).
  - Depuración de falsos positivos en el radar de incidentes para variaciones de nombres con mismo DNI.
* [x] **Verificación Integral de Producción:**
  - Cero errores en `npm run lint`, build estricto con salida 0, dashboard activo en `http://localhost:3000`.

---

### 🟢 Hito 11: Doble Métrica CPA First/Last Touch, Centro Comercial de Rescate & Calibración Antifraude (Completado)
* [x] **Doble Métrica CPA en Calculadora & Comparativa (`IdealoCpaCalculator.tsx`):**
  - **CPA First-Touch (Adquisición):** Mide el coste de captar al cliente cuando entra por primera vez por el canal (50,44 € en Idealo).
  - **CPA Last-Touch (Cierre Directo):** Mide el coste considerando solo los que compran en la misma sesión.
  - **Tasa de Ventas Diferidas / Asistidas (%):** Refleja que más del 50% de compradores que conocieron la tienda por Idealo vuelven días después por Directo o Google para cerrar la compra.
* [x] **Separación Conceptual: Fraude vs Rescate Comercial (`OrderForensicModal.tsx`):**
  - **Pestaña 1: Atención / Ventas (Oportunidad de Rescate):** Ficha de cliente con botón directo de **WhatsApp en 1 clic** (`wa.me`) con mensaje personalizado pre-redactado, botón de **Llamar por teléfono**, y selector de seguimiento comercial (`En Seguimiento`, `Cobrado / Pagado`, `Descartar`).
  - **Pestaña 2: Reglas de Fraude (Seguridad):** Diagnóstico del Centinela Antifraude con las 6 reglas de seguridad del negocio.
* [x] **Calibración Antifraude en Tiempo Real (`FraudAnomalyMonitor.tsx`):**
  - Umbral de fricción calibrado a 3-4 intentos en <= 15 min.
  - Umbral de bot calibrado a >= 10 intentos en <= 30 min.
  - Correlación de identidad cruzada (mismo teléfono o dirección física con múltiples nombres).
* [x] **Captura de Identidad en Claro en WordPress (`Endtropia Traffic & Attribution Tracker.php`):**
  - Extracción de datos reales sin anonimizar (nombre, email, teléfono, DNI, dirección, CP e IP) con webhook asíncrono no bloqueante y 0% CPU overhead.
* [x] **Sincronización End-to-End:**
  - `supabase_schema.sql` y `google ads agent.json` actualizados con los nuevos campos de facturación e identidad.
  - Dashboard compilado con 0 errores y servidor daemon activo en `http://localhost:3000`.

---

### 🟢 Hito 12: Resolución Dinámica GAQL en n8n & Preservación Estricta de Atribución (Completado)
* [x] **Subflujo de Resolución Dinámica de Presupuesto en n8n (`google ads agent.json`):**
  - Eliminación total de IDs estáticos/hardcodeados (`8847192938`) para mutaciones de presupuesto.
  - Nuevo nodo de decisión `¿Es Update Budget sin Resource Name?` (IF node).
  - Nuevo nodo `Buscar Budget ID en Google Ads` (HTTP Request) que ejecuta consulta GAQL en vivo contra Google Ads API v26:
    `SELECT campaign.id, campaign.name, campaign.campaign_budget FROM campaign WHERE campaign.id = ${campaignId}`
  - Nuevo nodo `Asignar Real Budget ID` (Code node) que extrae el `resourceName` canónico del presupuesto y lo inyecta en el payload de mutación.
* [x] **Soporte Nativo de Pausa de Campaña (`PAUSE_CAMPAIGN` y `ENABLE_CAMPAIGN`):**
  - Integrada la mutación de estado de campaña hacia `https://googleads.googleapis.com/v26/customers/${customerId}/campaigns:mutate`.
* [x] **Preservación Estricta de Atribución e Identidad en n8n (`Guardar Pedido en Supabase`):**
  - Construcción dinámica condicional (IIFE) del JSON de pedido para PostgREST.
  - Si un webhook de cambio de estado (`conversion_update`) no envía canales de origen, no se sobreescriben con `'Directo'` ni se borran nombres de clientes con `''`, preservando la atribución de origen para siempre.
* [x] **Sincronización de Identidad en Cambios de Estado (`Endtropia Traffic & Attribution Tracker.php`):**
  - La función `sync_estado` ahora extrae y envía los campos de facturación e identidad en claro si se rellenaron tras la creación inicial del pedido.
* [x] **Modularización del Frontend (< 300 Líneas / Archivo):**
  - Desacoplado `OrderForensicModal.tsx` en `OrderCommercialTab.tsx` (144 líneas) y `OrderSecurityTab.tsx` (135 líneas).
  - Pasada la prop `allOrders` a `OrdersTable.tsx` para no perder el contexto de clusters al filtrar.

---

### 🚀 Hito 13: Visión SaaS Multi-Tenant & Portal de Onboarding Autónomo (Especificado y en Curso)
* [x] **Especificación Arquitectónica Completa SaaS & Auto-Onboarding (`DEPLOY_AND_ONBOARDING.md`):**
  - Documentada la Sección 6 completa con la matriz de responsabilidad (qué introduce el cliente vs qué descubre el motor GAQL).
  - Especificado el modelo de tenancy con Supabase Auth y políticas RLS para aislamiento estricto por `client_id`.
  - Diseñado el Asistente de Onboarding de 4 pasos para la futura app web.
  - Documentado el modelo de auditoría inmutable (`mutations_audit_log`), rollback en 24h y guardrails financieros (+30% max/día).
* [x] **Motor de Descubrimiento Dinámico de Recursos en n8n (`google ads agent.json`):**
  - Validación en producción de la resolución automática de `campaign_budget` resource names mediante GAQL, eliminando la necesidad de que el cliente conozca o introduzca IDs técnicos.
* [ ] **Desarrollo del Asistente de Auto-Onboarding en Frontend Next.js:**
  - Componente de Wizard en 4 pasos: (1) Perfil & Moneda, (2) Vinculación Google Ads (10 dígitos / OAuth), (3) Descarga plugin WordPress personalizado, (4) Guardrails y alertas.
* [ ] **Activación de Row Level Security (RLS) en Supabase con Roles Multi-Tenant:**
  - Implementar tabla `tenant_users` y políticas RLS por JWT de Supabase Auth (`owner`, `admin`, `viewer`).
* [ ] **Generador de Paquetes ZIP de Plugin al Vuelo (`/api/tenant/download-plugin`):**
  - Endpoint que inyecta el `client_id` único y empaqueta el plugin WooCommerce listo para instalar en 1 clic.
* [ ] **Gestión de Planes y Facturación SaaS (Stripe Billing):**
  - Cobro por porcentaje de inversión publicitaria auditada o suscripción mensual fija por tienda conectada.

---

### 🟢 Hito 14: Detección Dinámica de Métodos de Pago & Analítica de Pasarelas (Completado)
* [x] **Captura Dinámica en WooCommerce (`Endtropia Traffic & Attribution Tracker.php` v2.7):**
  - Extracción nativa de `$order->get_payment_method()` y `$order->get_payment_method_title()`.
  - Transmisión en webhooks de creación (`conversion_insert`) y sincronización de estados (`conversion_update`).
* [x] **Mapeo en Webhook de n8n (`google ads agent.json`):**
  - Mapeo de `payment_method` y `payment_method_title` hacia Supabase en `Guardar Pedido en Supabase`.
* [x] **Migración y Esquema Supabase (`supabase_schema.sql`):**
  - Columnas `payment_method` y `payment_method_title` añadidas con índice B-Tree en `public.orders_attribution`.
* [x] **Subcomponente de Analítica en Dashboard (`GatewayAnalyticsBar.tsx`):**
  - Desglose por pasarela con Tasa de Aprobación (%), Tasa de Rechazo (%) y Capital Atrapado por pasarela.
  - Insignias visuales en la tabla de pedidos (`OrdersTable.tsx`) e inteligencia contextual en `OrderCommercialTab.tsx`.
* [x] **Validación de Rendimiento y Modularity Rule:**
  - `npm run lint` y `npm run build` con código 0. 100% de los componentes bajo el límite de 300 líneas. Servidor Next.js de producción activo.

---

### 🟢 Hito 15: Importación Masiva de 2.502 Pedidos & P&L Anual Multicanal (Completado)
* [x] **Importación Histórica WooCommerce Ejecutada (`scripts/import_woocommerce_history.py`):**
  - Conexión al endpoint seguro `/wp-json/endtropia/v1/orders-feed` de `movilines.com`.
  - 2.502 pedidos procesados desde el 14 de Junio de 2026 sin sobrecarga de CPU. Base de datos Supabase elevada a **2.733 pedidos reales**.
  - Enriquecimiento masivo con métodos de pago reales (`Redsys`, `SeQura`, `Bizum`, `Cetelem`, `Stripe`).
* [x] **Módulo de Gastos y Facturas de Marketplaces (`client_channel_expenses`):**
  - Tabla Supabase con RLS e índices por periodo, y Route Handler `/api/expenses` en Next.js.
* [x] **Pestaña Ejecutiva P&L Anual & Marketplaces (`ExecutiveAnnualTab.tsx`):**
  - KPIs de Facturación Real, Inversión Blended, MER Global y CPA Blended.
  - Matriz multicanal con ROAS y CPA cruzados (`MultichannelPnLTable.tsx`).
  - Modal interactivo de registro de facturas mensuales (`NewInvoiceModal.tsx`).
  - Radiografía de pasarelas con comisiones bancarias estimadas (`GatewayAnnualBreakdown.tsx`).
* [x] **Alineación de Rendimiento y Modularity Rule:**
  - Límite de carga ampliado a 3.000 pedidos en `/api/client-data`.
  - Compilación de producción con código 0 (`17/17 páginas estáticas y dinámicas`). Servidor activo en `http://localhost:3000`.
