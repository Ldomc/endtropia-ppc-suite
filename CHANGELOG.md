# Changelog del Proyecto
Historial estructurado de cambios, mejoras técnicas y correcciones de seguridad.

---

## [v4.14.7] - 2026-11-08 (Despliegue Productivo Docker / Portainer & Cloudflare Tunnel Ingress)
### Añadido & Optimizado
* **Soporte Oficial de Despliegue en Portainer (`Dockerfile` & `docker-compose.yml`):**
  * Creado [`dashboard/Dockerfile`](file:///c:/Users/LeoDo/Documents/antigravity/google%20ads%20n8n/dashboard/Dockerfile): compilación multi-etapa (*multi-stage build*) sobre `node:20-alpine` aprovechando `output: 'standalone'`. Imagen reducida a ~140MB con ejecución segura bajo usuario no privilegiado `nextjs:nodejs` (UID/GID 1001).
  * Creado [`docker-compose.yml`](file:///c:/Users/LeoDo/Documents/antigravity/google%20ads%20n8n/docker-compose.yml) para despliegue como Stack independiente en Portainer, aislado del stack de n8n.
  * Creado [`.env.docker.example`](file:///c:/Users/LeoDo/Documents/antigravity/google%20ads%20n8n/.env.docker.example) con la plantilla exacta de variables para el editor de Portainer.
* **Integración Cloudflare Tunnel (Zero Trust Ingress):**
  * Documentada la arquitectura de exposición segura: binding exclusivo a `127.0.0.1:3000:3000` en el host, eliminando la necesidad de abrir puertos públicos en el firewall o router.
  * Guía paso a paso de configuración de *Public Hostname* en Cloudflare Tunnel para enrutar el subdominio (`ppc.tudominio.com`) hacia `http://localhost:3000` con TLS gestionado y protección WAF activa.
* **Actualización de Guías:**
  * Actualizado [`DEPLOY_AND_ONBOARDING.md`](file:///c:/Users/LeoDo/Documents/antigravity/google%20ads%20n8n/DEPLOY_AND_ONBOARDING.md) con la Sección 2.3 detallando el procedimiento completo de despliegue en Portainer.

---

## [v4.14.6] - 2026-11-08 (Remediación de Seguridad /security-audit & Reorganización de Interfaz en Sub-Vistas)
### Añadido & Optimizado
* **Reorganización de Interfaz en Atribución & Ventas (`AttributionTab.tsx`):**
  * Eliminada la sobrecarga de 6 bloques apilados verticalmente.
  * Implementado selector de sub-vistas con pestañas segmentadas y contadores dinámicos:
    1. **`[ 📦 Pedidos & Atribución ]`**: Vista limpia enfocada en ventas del día a día, métricas de pasarelas bancarias y tabla de pedidos con acordeón de clusters.
    2. **`[ 🛡️ Centinela Antifraude ]`**: Centro de operaciones forense con radar de anomalías, alertas de multi-identidad, ráfagas de IP y tabla filtrada integrada.
    3. **`[ 📊 Inteligencia Idealo & PPC ]`**: Calculadora dedicada de CPA dual (First Touch vs Last Touch) y análisis de ROAS asistido multicanal.
  * El archivo se mantiene en 285 líneas (< 300 líneas, Regla 2).
* **Remediación Inmediata de Seguridad (/security-audit):**
  * **SEC-01: Erradicación Total de Claves y Tokens Hardcodeados:**
    * Creado [`dashboard/lib/server-supabase.ts`](file:///c:/Users/LeoDo/Documents/antigravity/google%20ads%20n8n/dashboard/lib/server-supabase.ts) para centralizar la conexión de servidor con política *fail-closed* (si no existen variables en `.env`, el servidor aborta en lugar de usar claves por defecto).
    * Eliminados todos los fallbacks con claves reales (`sb_secret_...`) de las 11 rutas API en `dashboard/app/api/**/route.ts` y del cliente navegador en `supabase.ts`.
    * Eliminado el fallback con token real del bot de Telegram y Chat ID en `dashboard/app/api/telegram/test/route.ts`.
  * **SEC-03: Blindaje de Políticas RLS Permisivas (`supabase_schema.sql`):**
    * Sustituidas las directivas permisivas `USING (true)` en `client_channel_expenses` y `mutations_audit_log`. Las mutaciones (INSERT, UPDATE, DELETE) quedan restringidas exclusivamente al rol `service_role`, bloqueando cualquier intento de borrado desde el navegador vía la clave `anon`.
  * **SEC-04: Prevención de Timing Attacks y Fail-Closed en WordPress (`Endtropia Fast Catalog...php`):**
    * Eliminado el secreto por defecto hardcodeado. Si `ENDTROPIA_FEED_SECRET` no se define en `wp-config.php`, el endpoint deniega el acceso con HTTP 403.
    * Implementada comparación criptográficamente segura con `hash_equals()` contra ataques de tiempo y soporte prioritario de cabeceras `x-feed-secret` y `Authorization: Bearer`.
* **Clarificación Arquitectónica Multi-Tienda (Multi-Tenancy):**
  * Confirmado que el alta de nuevas tiendas no requiere tocar variables de entorno ni reiniciar servidores: el sistema gestiona los tenants dinámicamente desde la tabla `clients` de Supabase.

---

## [v4.14.5] - 2026-11-07 (Vista Colapsable de Clusters en Rescate Comercial & Suite de Documentación Técnica Modular)
### Añadido & Optimizado
* **Vista Colapsable / Desplegable de Clusters en Lista de Pedidos (`OrdersTable.tsx` & `OrderTableRow.tsx`):**
  * Implementado sistema de acordeón jerárquico para pedidos agrupados por cliente o IP:
    1. **Fila Maestra de Cliente:** Agrupa los intentos consecutivos bajo el pedido más reciente. Muestra el número total de intentos, el volumen de facturación acumulado en juego y un botón interactivo `[ ▾ Desplegar X intentos anteriores ]` / `[ ▴ Contraer ]`.
    2. **Filas Secundarias Ocultables:** Los intentos anteriores (`↳ #...`) permanecen colapsados para mantener la tabla limpia y legible (ej. reduciendo los 17 pedidos de Ismail Benhammou o los 5 de Steve Carrieri a 1 sola fila). Al pulsar desplegar, aparecen de forma inmediata con su indentación y trazabilidad.
    3. **Conmutador Maestro Global:** En la barra superior de la tabla se incorpora un botón global `[ ▾ Desplegar todos los clusters ]` / `[ ▴ Contraer clusters (Vista Compacta) ]` para alternar la visualización completa con un solo clic.
  * **Modularidad Estricta (<300 líneas):** Extracción del componente [`OrderTableRow.tsx`](file:///c:/Users/LeoDo/Documents/antigravity/google%20ads%20n8n/dashboard/components/OrderTableRow.tsx) (208 líneas), dejando [`OrdersTable.tsx`](file:///c:/Users/LeoDo/Documents/antigravity/google%20ads%20n8n/dashboard/components/OrdersTable.tsx) en 183 líneas, cumpliendo rigurosamente la regla 2 de arquitectura.
* **Biblioteca de Documentación Técnica Modular (`docs/`):**
  * Creada la suite completa de documentación técnica para garantizar la reconstrucción y auditoría de la plataforma desde cero:
    1. [`docs/README.md`](file:///c:/Users/LeoDo/Documents/antigravity/google%20ads%20n8n/docs/README.md): Índice maestro, diagrama de topología general y reglas del sistema.
    2. [`docs/01_WORDPRESS_WOOCOMMERCE_INTEGRATION.md`](file:///c:/Users/LeoDo/Documents/antigravity/google%20ads%20n8n/docs/01_WORDPRESS_WOOCOMMERCE_INTEGRATION.md): Snippets PHP 1, 2 y 3, prevención de overhead, bypass de WC_Order y caché de transients.
    3. [`docs/02_SUPABASE_DATABASE_ARCHITECTURE.md`](file:///c:/Users/LeoDo/Documents/antigravity/google%20ads%20n8n/docs/02_SUPABASE_DATABASE_ARCHITECTURE.md): Diccionario de las 13 tablas, políticas RLS, restricciones de idempotencia e índices PostgreSQL.
    4. [`docs/03_N8N_AUTOMATION_AND_GAQL.md`](file:///c:/Users/LeoDo/Documents/antigravity/google%20ads%20n8n/docs/03_N8N_AUTOMATION_AND_GAQL.md): Topología de workflow n8n, consultas GAQL a Ads API v26, mutador universal y cabeceras anti-WAF.
    5. [`docs/04_NEXTJS_DASHBOARD_ARCHITECTURE.md`](file:///c:/Users/LeoDo/Documents/antigravity/google%20ads%20n8n/docs/04_NEXTJS_DASHBOARD_ARCHITECTURE.md): App Router, especificación técnica de las 6 pestañas operativas y rutas de API REST.
    6. [`docs/05_IDENTITY_AND_FRAUD_ENGINE.md`](file:///c:/Users/LeoDo/Documents/antigravity/google%20ads%20n8n/docs/05_IDENTITY_AND_FRAUD_ENGINE.md): Algoritmos de matching determinista, matriz forense de 7 vectores, fórmula de scoring y cadencia temporal ($\Delta t$).
    7. [`docs/06_COMMERCIAL_RESCUE_AND_PNL.md`](file:///c:/Users/LeoDo/Documents/antigravity/google%20ads%20n8n/docs/06_COMMERCIAL_RESCUE_AND_PNL.md): Pipeline de rescate comercial, deep links de contacto, modelo de CPA dual y cálculo de P&L multicanal.
    8. [`docs/07_ZERO_KNOWLEDGE_STARTUP_GUIDE.md`](file:///c:/Users/LeoDo/Documents/antigravity/google%20ads%20n8n/docs/07_ZERO_KNOWLEDGE_STARTUP_GUIDE.md): Guía paso a paso para desplegar y verificar toda la plataforma desde cero en menos de 30 minutos.

---

## [v4.14.4] - 2026-11-07 (Vector de Cadencia Temporal Antifraude & Corrección de Badge de Atribución)
### Corregido & Optimizado
* **Corrección del Badge de Atribución (`dashboard/components/OrdersTable.tsx`):**
  * Subsanada la etiqueta de la columna `Atribución (Entrada ➔ Último Canal)`. Anteriormente, el canal de cierre mostraba siempre el texto `Compra` en color verde esmeralda aunque el pedido estuviera cancelado o fallido, generando la falsa impresión de que el cliente había comprado.
  * Ahora, el badge `Compra` (verde) se reserva exclusivamente para pedidos cobrados (`isPaid`). Para pedidos cancelados o fallidos, muestra `Último Toque` en color neutro (`text-zinc-400 bg-zinc-800`), reflejando la realidad operativa.
* **Vector 7: Cadencia Temporal Forense (`dashboard/lib/identityAuditor.ts` & `IdentityAuditMatrix.tsx`):**
  * Incorporado el análisis cronológico entre intentos consecutivos: cálculo del intervalo mínimo ($\min \Delta t$ en segundos), intervalo medio ($\text{avg } \Delta t$ en minutos) y tiempo total transcurrido.
  * Distingue con precisión entre:
    1. **Ráfaga Automatizada / Script Bot:** Intentos ultrarrápidos con $\Delta t < 60$ segundos.
    2. **Insistencia Manual / Fricción Humana:** Reintentos espaciados entre 10 y 40 minutos (como el caso de Ismail Benhammou con 17 intentos a lo largo de 5,8 horas, con media de 21,6 min).
  * Nuevo chip visual `⏱ Cadencia Temporal` integrado en la Matriz de Coherencia de Identidad.

---

## [v4.14.3] - 2026-11-07 (Matriz de Coherencia de Identidad Multi-Dato & Depuración de Falsos Positivos Antifraude)
### Añadido & Optimizado
* **Motor Forense de Coherencia de Identidad (`dashboard/lib/identityAuditor.ts`):**
  * Auditoría multi-vectorial automática entre todos los pedidos de un cluster comparando 6 puntos clave:
    1. **DNI / NIE:** Detección de coincidencia legal o alertas por múltiples documentos distintos.
    2. **Nombre Titular:** Algoritmo de similitud fonética y de palabras clave insensible a tildes y omisión de segundo apellido (`areNamesSubstantiallyDifferent`).
    3. **Teléfono:** Validación de línea compartida.
    4. **Email:** Detección de correos idénticos o cuentas dispares.
    5. **Dirección & CP:** Confirmación de destino físico de entrega idéntico o disparidades territoriales.
    6. **Conexión IP:** Auditoría de IP única vs alternancia legítima de red móvil (4G/5G) y WiFi de fibra.
  * Cálculo de **Índice de Confianza (0 a 100%)** y **Nivel de Riesgo (MÍNIMO, REVISIÓN MANUAL, CRÍTICO / ALTO)**.
* **Componente Visual de Matriz en Expediente (`dashboard/components/IdentityAuditMatrix.tsx`):**
  * Tarjeta interactiva con barra de confianza, 6 chips visuales de verificación (`✓ DNI Idéntico`, `✓ Mismo Titular`, `🚨 3 DNIs Distintos`, etc.) y diagnóstico explicativo en lenguaje natural.
  * Integrado en [`OrderSecurityTab.tsx`](file:///c:/Users/LeoDo/Documents/antigravity/google%20ads%20n8n/dashboard/components/OrderSecurityTab.tsx) (reducido a 128 líneas).
* **Depuración de Falsos Positivos en Radar Antifraude (`FraudAnomalyMonitor.tsx` & `FraudRecentAlerts.tsx`):**
  * Descartados los falsos positivos que alertaban de "Mismo teléfono con 2 nombres" cuando el DNI era idéntico (casos como Miriam Ramos / Miriam Ramos Marín o Adolfo Fernández Borche).
  * El radar ahora solo alerta de incidentes reales con múltiples DNIs o personas sustancialmente distintas (como Steve Carrieri vs Jordi Francesc Meste vs Kevin Queiroz).
  * Extracción modular de `FraudRecentAlerts.tsx` garantizando cumplimiento estricto de la regla de menos de 300 líneas por archivo.

---

## [v4.14.2] - 2026-11-07 (Eliminación de Filtro Alto Valor & Calibración 100% por Volumen/Frecuencia en Rescate y Fraude)
### Añadido & Optimizado
* **Eliminación del Filtro de Ticket Alto (`rev >= 800 €`):**
  * Suprimida la restricción económica artificial tanto en el Centinela Antifraude como en la mesa de Rescate Comercial. Un ticket de 800 € no es indicativo de fraude, y un pedido frustrado de 250 € o 400 € tiene idéntico interés comercial de rescate.
* **Calibración 100% por Cantidad de Pedidos / Comportamiento:**
  * **Rescate Comercial:** Se activa para todo cliente con $\ge 2$ intentos fallidos (`failed`/`cancelled`) que no haya logrado completar ninguna compra (con cualquier importe). Detecta 19 clientes reales en Supabase (ej. Ramón Suárez con 2 intentos en Cetelem por 729 € que antes quedaban ocultos).
  * **Fraude & Ráfagas:** Basado exclusivamente en anomalías volumétricas: ráfagas de $\ge 4$ intentos fallidos desde la misma IP (card-testing / bots) y disparidad de múltiples titulares bajo un mismo número o IP.
* **Diagnóstico Centinela Renovado en Expediente (`OrderSecurityTab.tsx`):**
  * Eliminado el texto de "Regla 1 (Alto Valor Frustrado)".
  * Diagnóstico contextual según volumen: Ráfaga Crítica / Posible Bot ($\ge 4$ fallos en IP), Oportunidad de Rescate Comercial ($\ge 2$ fallos sin compra), Venta Ya Recuperada (con número de pedido exitoso) o Incidencia Puntual.
* **Agrupación Visual Jerárquica en Tabla (`OrdersTable.tsx`):**
  * Los pedidos del mismo cluster o cliente que aparecen consecutivos ahora se vinculan visualmente con una línea lateral índigo (`border-l-2 border-indigo-500 bg-indigo-950/20`), flecha indicadora `↳` y detalle del dato coincidente (`Misma IP (88.5.176.10)`, `Mismo Email (...)`), permitiendo auditar ráfagas y reintentos de un vistazo.

---

## [v4.14.1] - 2026-11-07 (Agrupación Estricta por Identidad e IP en Antifraude y Rescate Comercial)
### Corregido & Optimizado
* **Motor de Matching de Clientes (`dashboard/lib/customerMatching.ts`):**
  * Eliminada la agrupación ingenua basada únicamente en ventanas temporales (±15 min en toda la tienda), que provocaba falsos positivos agrupando compras de compradores completamente distintos.
  * Nuevo algoritmo determinista de coincidencia: dos pedidos solo se vinculan si comparten al menos un dato verificable:
    1. **Misma IP** (`customer_ip` coincidente).
    2. **Mismo Email** (`customer_email` normalizado).
    3. **Mismo Teléfono** (`customer_phone` normalizado a 9 dígitos).
    4. **Mismo DNI / NIF** (`customer_dni` limpio).
    5. **Mismo Titular Completo** (`customer_name` con nombre y apellidos idénticos).
* **Diagnóstico Forense y Rescate Comercial Inteligente (`OrderForensicModal.tsx`, `OrderSecurityTab.tsx`, `OrderCommercialTab.tsx`):**
  * Corregido el caso del pedido `#83335`: ahora solo se asocia con el `#83336` (ambos de Andrés Sampedro Berges con IP `88.5.176.10`). Se descartan los pedidos de Gonzalo (#83337), Carlos (#83338) y José Ramón (#83340).
  * Detección automática de **Venta Recuperada**: si el cliente completó un pedido posterior (`processing`/`completed`), el banner comercial indica que el cliente ya pagó y desactiva la recomendación de contacto innecesario.
* **Calibración de Alertas en `FraudAnomalyMonitor.tsx`:**
  * Las ráfagas y ataques bot ahora se calculan por **Misma IP** ($\ge 4$ fallos en la misma IP) y la fricción por **Mismo Cliente** ($\ge 3$ fallos consecutivos sin compra).
  * `highTicketRescueClusters` ahora descarta automáticamente a compradores que ya consiguieron pagar en un reintento.

---

## [v4.14.0] - 2026-11-07 (Importación Histórica de 2.502 Pedidos WooCommerce & P&L Anual Multicanal)
### Añadido & Optimizado
* **Importación Masiva de 2.502 Pedidos WooCommerce (Desde 14 de Junio de 2026):**
  * Ejecución exitosa de `scripts/import_woocommerce_history.py` conectando al endpoint `/wp-json/endtropia/v1/orders-feed` de `movilines.com`.
  * Total de pedidos en Supabase incrementado de **842 a 2.733 pedidos reales** con datos de facturación, estado y métodos de pago enriquecidos.
  * Distribución real de pasarelas importadas: Redsys (182 pedidos), Paga Fraccionado SeQura (161 pedidos), Bizum (152 pedidos), Pago Seguro Tarjeta (147 pedidos), Financiación Cetelem (127 pedidos).
  * 0% de sobrecarga en WordPress mediante paginación por lotes de 250 pedidos y pausas seguras.
* **Nueva Tabla de Facturas y Gastos de Marketplaces (`client_channel_expenses`):**
  * Añadida tabla en `supabase_schema.sql` con RLS para registrar facturas mensuales de cualquier marketplace (Idealo, Miravia, Amazon, TikTok, Criteo).
  * Nuevo Route Handler `/api/expenses` en Next.js con soporte GET (listado ordenado) y POST con `on_conflict` por mes/año/canal.
* **Nueva Pestaña Ejecutiva en el Dashboard: `P&L Anual & Marketplaces` (`ExecutiveAnnualTab.tsx`):**
  * 4 KPIs Financieros Consolidados: Facturación WooCommerce real cobrada, Inversión Blended Total (Ads + Marketplaces), MER Global (ROAS Total del Negocio) y CPA Blended.
  * Selector temporal interactivo: Año 2026 / 2025 y desglose por trimestres (Q1, Q2, Q3, Q4) o año completo.
* **Matriz Comparativa Multicanal (`MultichannelPnLTable.tsx`):**
  * Cruce de ingresos de WooCommerce contra costes de Google Ads API y facturas de marketplaces añadidas.
  * Botón interactivo `+ Registrar Factura de Marketplace` conectado a `NewInvoiceModal.tsx`.
  * Desglose claro entre canales de pago (PPC y Marketplaces) vs canales 100% margen neto (SEO, ChatGPT, Directo).
* **Radiografía Anual de Pasarelas & Coste Bancario (`GatewayAnnualBreakdown.tsx`):**
  * Volumen procesado y tasa de éxito anual por cada pasarela (Redsys, SeQura, Bizum, Cetelem).
  * Estimación anual de comisiones bancarias soportadas por el comercio (~0.5% tarjeta, ~0.8% Bizum, ~3% financiera).
* **Compilación y Rendimiento:**
  * Límite de pedidos en `/api/client-data` ampliado de 300 a 3.000 para cargar todo el histórico anual en <1s.
  * `npm run lint`: 0 advertencias y 0 errores.
  * `npm run build`: Código de salida 0. Servidor Next.js de producción activo en `http://localhost:3000`.

---

## [v4.13.0] - 2026-11-07 (Detección Dinámica de Pasarelas, Tasa de Rechazo por Método & Analítica de Financieras)
### Añadido & Optimizado
* **Detección Dinámica de Métodos de Pago en WooCommerce (`Endtropia Traffic & Attribution Tracker.php` v2.7):**
  * Extracción nativa de `$order->get_payment_method()` (slug: `redsys`, `bizum_redsys`, `sequra`, `cetelem`, `aplazame`, `bacs`, `stripe`, `paypal`) y `$order->get_payment_method_title()` (título legible).
  * Envío no bloqueante en webhooks `enviar_a_webhook` (creación) y `sync_estado` (actualización).
  * Persistencia en metadatos de WordPress (`_et_payment_method`, `_et_payment_method_title`).
* **Sincronización en n8n (`google ads agent.json`):**
  * Nodo `Guardar Pedido en Supabase`: Mapeo condicional de `payment_method` y `payment_method_title` hacia la API PostgREST de Supabase sin alterar los fallbacks seguros de atribución de origen.
* **Esquema de Base de Datos Supabase (`supabase_schema.sql`):**
  * Añadidas columnas `payment_method` (text) y `payment_method_title` (text) con índice `idx_orders_payment_method` para consultas analíticas ultra-rápidas.
  * Documentada la migración SQL 11 lista para ejecutar en Supabase SQL Editor.
* **Nuevo Subcomponente Modular `GatewayAnalyticsBar.tsx` (< 135 Líneas):**
  * Analítica en vivo de pasarelas con desglose dinámico por familias (Financieras BNPL, Bizum, Tarjetas/TPV, Monederos, Transferencias).
  * KPIs automáticos: Total de intentos, Tasa de Aprobación (%), Tasa de Rechazo (%) y Capital no cobrado (€) atrapado por pasarela.
  * Barras de proporción bicolores (verde/rojo) para diagnósticos instantáneos de fricción o caídas de pasarela.
* **Insignias Visuales de Método de Pago en Tabla de Pedidos (`OrdersTable.tsx`):**
  * Badge inteligente bajo el importe con colores según la familia (púrpura para Financieras SeQura/Cetelem, verde azulado para Bizum, azul para Redsys/Stripe, ámbar para BACS).
* **Inteligencia en Rescate Comercial (`OrderCommercialTab.tsx`):**
  * Diagnóstico contextual y mensaje adaptativo según si falló financiera (ofrecer financiera alternativa o división en cuotas Bizum/tarjeta), Bizum (límite bancario de 500-1000€) o tarjeta Redsys (límite diario de seguridad en compras >800€).
* **Compilación y Rendimiento:**
  * `npm run lint` verificado con 0 errores (`✔ No ESLint warnings or errors`).
  * `npm run build` verificado con código de salida 0. Servidor Next.js de producción activo en `http://localhost:3000`.

---

## [v4.12.0] - 2026-11-07 (Especificación Arquitectónica SaaS Multi-Tenant & Onboarding Autónomo)
### Documentado & Arquitectura
* **Especificación Exhaustiva para la Aplicación SaaS B2B Multi-Tenant (`DEPLOY_AND_ONBOARDING.md` Sección 6):**
  * **Matriz de Responsabilidad Cliente vs Sistema:** El cliente solo aporta 3 datos esenciales (Customer ID de 10 dígitos, URL de tienda y Guardrails de CPA/ROAS/Presupuesto).
  * **Motor de Descubrimiento Autónomo GAQL:** El sistema descubre automáticamente los identificadores técnicos internos (`campaign_budget` resource names, `criterion_id`, `ad_group_id`, `shared_set_id`) sin fricción para el usuario.
  * **Modelo de Aislamiento PostgreSQL con Supabase RLS:** Especificación formal de tenancy mediante `tenant_users` y políticas Row-Level Security estrictas por `client_id` (UUID), impidiendo cualquier fuga de datos entre marcas.
  * **Asistente de Onboarding Autónomo en 4 Pasos:** Flujo de bienvenida UX para autoservicio (Perfil de empresa, Vinculación Google Ads con MCC/OAuth, Descarga de plugin WooCommerce con token embebido en 1 clic y Calibración de guardrails).
  * **Pista de Auditoría Inmutable & Seguridad:** Definición del esquema DDL de `mutations_audit_log`, capacidad de rollback en 24h y tope de seguridad de variación presupuestaria (+30%/día máx automático).
* **Actualización del Master Prompt a v5.5 (`MASTER_PROMPT_FROM_SCRATCH.md`):**
  * Incorporado el **Pilar 6: Arquitectura SaaS Multi-Tenant, Onboarding Autónomo & Descubrimiento GAQL** para asegurar que cualquier recreación del proyecto desde cero cuente con la especificación completa del producto SaaS.
* **Sincronización del Roadmap del Proyecto (`ROADMAP.md`):**
  * Hito 13 actualizado a estado *Especificado y en Curso*, desglosando los próximos componentes de software a implementar (Wizard en frontend, generador de ZIP y roles RLS).

---

## [v4.11.0] - 2026-11-07 (Resolución Dinámica Automática de Presupuestos GAQL en n8n)
### Añadido & Optimizado
* **Subflujo de Resolución Dinámica de Presupuesto en n8n (`google ads agent.json`):**
  * Nuevo nodo de decisión `¿Es Update Budget sin Resource Name?` (IF node) que intercepta cualquier recomendación de tipo `UPDATE_CAMPAIGN_BUDGET`.
  * Nuevo nodo `Buscar Budget ID en Google Ads` (HTTP Request): ejecuta consulta GAQL en vivo contra Google Ads API v26:
    `SELECT campaign.id, campaign.name, campaign.campaign_budget FROM campaign WHERE campaign.id = ${campaignId}`
  * Nuevo nodo `Asignar Real Budget ID` (Code node): extrae el recurso canónico `customers/{customerId}/campaignBudgets/{budget_id}` real devuelto por Google y lo inyecta en el payload de mutación.
  * Se elimina cualquier ID hardcodeado (`8847192938`) garantizando que la mutación se aplique sobre el objeto exacto de la cuenta sin fallos silenciosos.
* **Preservación Estricta de Atribución e Identidad en n8n (`Guardar Pedido en Supabase`):**
  * Sustituida la asignación estática con fallback a `'Directo'` y `''` por construcción dinámica condicional mediante función autoejecutable (IIFE).
  * Los cambios de estado de WooCommerce (`conversion_update`) ya no sobreescriben la plataforma de origen (`Google Ads`, `Google Orgánico`, `Idealo`) ni borran los nombres o teléfonos de clientes al actualizarse.

---

## [v4.10.0] - 2026-11-07 (Rebalanceo Estratégico Ponytail: 25€/día a SEM & Mutador PAUSE_CAMPAIGN)
### Añadido & Optimizado
* **Rebalanceo de Presupuestos en Vivo (Estrategia Ponytail):**
  * **SEM (`SEM Movilines.com` #13880548551):** Presupuesto diario aumentado de 10.00 €/día a **25.00 €/día** en Google Ads API a través del webhook mutador de n8n (Status `APPLIED`).
  * **Diagnóstico de Saturación Solucionado:** Con 10 €/día, la campaña se apagaba a las 11:00 AM (CPC medio 1.63 € = 6 clics). Al concentrar 25 €/día, se amplía la cobertura a 15-16 clics diarios durante todo el día para captar las conversiones de tarde/noche y alimentar las 43 palabras clave exactas ganadoras.
* **Mutador Universal n8n Ampliado (`google ads agent.json`):**
  * Soporte nativo para mutación de estado de campaña (`PAUSE_CAMPAIGN` y `ENABLE_CAMPAIGN`) hacia `https://googleads.googleapis.com/v26/customers/${customerId}/campaigns:mutate`.
* **Modularización Frontend Estricta (< 300 Líneas):**
  * `OrderCommercialTab.tsx` (144 líneas): Pestaña de atención y ventas con WhatsApp (`wa.me`) y CRM de seguimiento.
  * `OrderSecurityTab.tsx` (135 líneas): Pestaña de auditoría forense con diagnóstico antifraude y cruce de identidades.
  * `OrderForensicModal.tsx` (185 líneas): Contenedor modular.
  * `OrdersTable.tsx` (161 líneas): Integración de `allOrders` para clusters históricos sin pérdida de contexto.
  * `npm run build`: Compilación con código 0 y servidor de producción activo.

---

## [v4.9.0] - 2026-11-07 (Doble Métrica CPA First/Last Touch, Centro de Rescate por WhatsApp & Reglas Antifraude)
### Añadido
* **Doble Métrica CPA en Calculadora & Comparativa (`IdealoCpaCalculator.tsx`):**
  * **CPA First-Touch (Adquisición):** Mide el coste por pedido de aquellos clientes cuyo primer descubrimiento nació en el canal (50,44 € en Idealo con 26 pedidos).
  * **CPA Last-Touch (Cierre Directo):** Mide el coste de los pedidos que finalizaron la compra en la misma sesión del canal.
  * **Tasa de Ventas Asistidas / Diferidas (%):** Calcula automáticamente el porcentaje de compradores que conocieron la tienda por un canal pero cerraron la compra días después por Directo, Google u otro medio (superando el 50% en compras de alta gama).
  * **Comparativa de Canales Actualizada:** Desglose dual con etiquetas visuales de Adquisición y Cierre.
* **Calibración Antifraude & Disparidad de Identidad (`FraudAnomalyMonitor.tsx`):**
  * **Rescate Comercial Calibrado:** Alerta únicamente a partir del **3er intento fallido sin compra completada**. Si el cliente compra al 2º o 3º intento, se anula la alerta y se muestra la etiqueta verde `✓ Compra Lograda`.
  * **Fricción Crítica Calibrada:** Ajustado a **5 a 6 intentos en <= 15 min** para evitar saturar al equipo con llamadas innecesarias.
  * **Ataque Bot / Card-Testing:** Ajustado a **>= 10 intentos en <= 30 min** para detectar scripts de prueba masiva de tarjetas.
  * **Correlación de Identidad Cruzada:** Detección activa de un mismo teléfono o dirección física con múltiples nombres o titulares diferentes.
* **Centro de Rescate Comercial en 1 Clic (`OrderForensicModal.tsx`):**
  * **Separación de Pestañas:** Pestaña "Atención / Ventas" (Gestión comercial) vs Pestaña "Reglas Fraude" (Auditoría de seguridad).
  * **Botón de WhatsApp en 1 Clic (`wa.me`):** Redacción automática de mensaje personalizado ofreciendo pago por Bizum o transferencia.
  * **Botonera CRM:** Estados en vivo `⏳ En Seguimiento`, `✓ Cobrado / Pagado` y `✕ Descartar`.
* **Captura de Identidad Real en WordPress (`Endtropia Traffic & Attribution Tracker.php`):**
  * Extracción de datos en claro (sin anonimizar) para auditoría comercial: `customer_name`, `customer_email`, `customer_phone`, `customer_dni`, `customer_address`, `customer_postcode`, `customer_ip`.
* **Migración Supabase & n8n Sincronizados:**
  * Sentencias DDL en `supabase_schema.sql` y mapeo en `google ads agent.json`.
* **Modularidad y Estabilidad:**
  * `IdealoCpaCalculator.tsx`: 236 líneas.
  * `FraudAnomalyMonitor.tsx`: 279 líneas.
  * `OrderForensicModal.tsx`: 296 líneas.
  * `OrdersTable.tsx`: 162 líneas.
  * `npm run build`: Código 0. Servidor en vivo en `http://localhost:3000`.

---

## [v4.8.0] - 2026-11-07 (Centinela Antifraude & Radar de Anomalías en Tiempo Real)
### Añadido
* **Módulo Centinela Antifraude & Radar de Anomalías (`FraudAnomalyMonitor.tsx`):**
  * Subcomponente modular (209 líneas) integrado en la pestaña **Atribución & Ventas** que audita el 100% de los pedidos persistidos en Supabase.
  * **Detección de Intentos Fallidos de Alto Valor (High-Ticket Failed):** Identifica transacciones fallidas o canceladas de importe >= 800 € (ej. intentos de compra de smartphones de gama alta con tarjetas fraudulentas o sin fondos).
  * **Detector de Ráfagas / Velocity Retries (< 10 min):** Algoritmo de velocidad que localiza carritos consecutivos disparados en segundos (típicos de *card testing attacks* o problemas graves de fricción en la pasarela de pago).
  * **KPIs Forenses de Seguridad:**
    * Tasa de Rechazo / Fallo global (% de pedidos cancelados o fallidos vs total).
    * Capital no cobrado / en riesgo en el periodo (€).
    * Alertas críticas de alto valor.
    * Conteo de ráfagas sospechosas detectadas.
    * Feed en vivo de los últimos incidentes de fricción con IDs de pedido, tiempos de diferencia en segundos y estados.
* **Filtro Rápido de Seguridad en Pedidos (`AttributionTab.tsx`):**
  * Nuevo botón de estado `🛡️ Riesgo / Fraude` que filtra instantáneamente los pedidos sospechosos y cancelados de alto valor.
  * Botón directo en el monitor: `Ver Fallos >800€`.
* **Insignias de Alerta en Tabla de Pedidos (`OrdersTable.tsx`):**
  * Badge visual `🔴 Alerta Alto Valor` para pedidos fallidos de más de 800 € junto con el estado del pago.
* **Modularidad Estricta y Verificación:**
  * `FraudAnomalyMonitor.tsx`: 209 líneas.
  * `AttributionTab.tsx`: 249 líneas.
  * `OrdersTable.tsx`: 115 líneas.
  * `npm run lint`: 0 errores.
  * `npm run build`: Código de salida 0. Servidor en vivo en `http://localhost:3000`.

---

## [v4.7.0] - 2026-11-07 (Autonomous AI Terms Auditor & Core Business Armor)
### Añadido
* **Motor Autónomo de Auditoría Semántica del Agente IA (`/api/terms/ai-audit`):**
  * Clasificación semántica automatizada para los 159 términos de búsqueda activos:
    * **18 Términos Core Business Protegidos:** Detecta búsquedas transaccionales clave (*móviles a plazos*, *financiado*, *sin nómina*, *sin pago inicial*) y las blinda en estado `PROTECTED` con `is_flagged_negative = false` para impedir que se bloqueen por accidente.
    * **41 Fugas Tóxicas Confirmadas:** Identifica búsquedas de competidores ajenos (*MediaMarkt*, *El Corte Inglés*, *Cash Converters*, *Kimovil*, etc.), operadores de telefonía/portabilidad (*Vodafone*, *Lowi*, *Lebara*, *MásMóvil*) y búsquedas informativas no transaccionales (*cámara*, *tienda electrónica*, *lanzamientos*).
    * Extracción limpia de la palabra raíz clave para el bloqueo en Frase.
* **Botón Interactivo del Agente en el Dashboard (`TermsAuditTab.tsx`):**
  * Botón estilizado con gradiente y pulso `🤖 Auto-Auditar con Agente IA` en la barra de herramientas.
  * Ejecuta la auditoría en vivo, protege los términos clave, actualiza las razones del agente y refresca el panel con notificación de confirmación inmediata.
* **Blindaje Visual en Tabla (`TermsTable.tsx`):**
  * Los términos protegidos muestran la insignia verde `🛡️ Core Protegido` y sustituyen la casilla de selección negativa por un icono de escudo seguro para evitar selecciones masivas accidentales.
* **Modularidad Estricta (< 300 Líneas):**
  * `ai-audit/route.ts`: 179 líneas.
  * `TermsAuditTab.tsx`: 265 líneas.
  * `TermsTable.tsx`: 275 líneas.
  * `useTermAuditActions.ts`: 137 líneas.
  * 0 errores de compilación y servidor en vivo en `http://localhost:3000`.

---

## [v4.6.0] - 2026-11-06 (Multimodal Terms Sorter, Multichannel Idealo CPA Reconciler & Master Prompt v5.0)
### Añadido
* **Ordenación Multimodal Inteligente en Términos de Búsqueda (`TermsAuditTab.tsx` & `TermsTable.tsx`):**
  * Desplegable en barra de herramientas y cabeceras interactivas con 5 modos:
    * 🏆 **Más Conversiones** (`conversions_desc`): Prioriza minas de oro históricas con mayor volumen de compra.
    * ⚡ **Menor Gasto / Más Conversiones (Mejor CPA)** (`best_cpa`): Algoritmo de eficiencia que ordena por menor coste de adquisición en tiempo real.
    * 💸 **Mayor Gasto** (`cost_desc`): Detección de fugas de dinero para bloquear en 1 clic.
    * 🪙 **Menor Gasto** (`cost_asc`) y 🔤 **Alfabético** (`alpha`).
  * Cabecera `Gasto / Rendimiento` interactiva que rota los modos con un simple clic y badges de color.
* **Calculador de CPA Multicanal & Idealo (`IdealoCpaCalculator.tsx`):**
  * Subcomponente modular (189 líneas) con campo interactivo para el Gasto Mensual de Idealo (€) persistido en `localStorage`.
  * Cálculo instantáneo de Pedidos Idealo, Facturación Idealo, CPA Idealo y ROAS Idealo.
  * Tabla comparativa multicanal en vivo: Idealo Marketplace vs Google Ads (First-Party GCLID) vs ChatGPT / Motores IA (Coste 0 €, 100% margen).
* **Filtro Temporal por Meses en Atribución & Ventas (`AttributionTab.tsx`):**
  * Selectores rápidos para `7d`, `30d`, `90d`, `Este Mes`, `Mes Anterior` y `Todo` con cálculo exacto de fronteras de fecha.
* **Insignia Visual de Conversiones Offline en Pedidos (`OrdersTable.tsx`):**
  * Badge verde `🟢 Enviado a Ads (GCLID)` para pedidos que cuentan con identificador publicitario enviado a la API de Google Ads.
* **Sincronización Total de Historial CSV en Supabase (`import_gold_mines_from_csv.py`):**
  * 159 términos activos en `search_terms_audit` (70 ganadoras clasificadas como `OPPORTUNITY` y 89 fugas listas para bloquear en Frase).
* **Actualización del Master Prompt a v5.0 (`MASTER_PROMPT_FROM_SCRATCH.md`):**
  * Especificación integral de arquitectura con los 10 dominios operativos de Google Ads API v26, módulos de atribución y reglas de rendimiento.
* **Modularidad Estricta (< 300 Líneas):**
  * `AttributionTab.tsx`: 222 líneas.
  * `AttributionKpiCards.tsx`: 50 líneas.
  * `IdealoCpaCalculator.tsx`: 189 líneas.
  * `TermsAuditTab.tsx`: 251 líneas.
  * `TermsTable.tsx`: 271 líneas.
  * 0 errores y 0 advertencias en build de producción.

---

## [v4.5.0] - 2026-11-06 (Full-Suite Mastery: PMax Listing Groups, Dayparting Night Shield, CSV Executive Export & Telegram Live Engine)
### Añadido
* **Auditoría de Listing Groups en Performance Max (`PMaxAuditTable.tsx`):**
  * Desglose completo de las 4 familias de catálogo de Google Merchant Center para la campaña PMax `18142444760` (`iPhones & Apple Reacondicionados`, `Samsung Galaxy & Gama Z`, `Xiaomi Económicos` y `Accesorios`).
  * Indicadores visuales de rendimiento (`Motor Rentable` con ROAS 4.2x vs `Fuga de Stock`).
* **Monitor Horario & Escudo Nocturno Automatizado (`DaypartingShield.tsx` & `/api/campaigns/night-shield`):**
  * Análisis de las 4 franjas horarias (Madrugada 01:00-07:00, Mañana 08:00-13:00, Tarde 14:00-19:00, Noche 20:00-00:00).
  * Botón interactivo de 1 clic *"Activar Escudo Nocturno (-50% en Madrugadas)"* que registra la recomendación `APPLY_NIGHT_SHIELD` y dispara el mutador de n8n para reducir el gasto ocioso nocturno.
* **Centro de Exportación de Informes de Agencia en CSV (`exportReport.ts`):**
  * Generación y descarga instantánea en el navegador de un archivo CSV compatible con Excel (BOM UTF-8) con los 4 bloques ejecutivos: Reconciliación First-Party, Desglose de Campañas, Palabras Clave y Quality Score, y Auditoría de Términos de Búsqueda.
* **Motor de Notificaciones y Simulación en Vivo de Telegram (`/api/telegram/test`):**
  * Botón *"Test Telegram"* en la Navbar conectado a la API de Telegram Bot (`@Gads_tracker_bot`).
  * Envío de briefing matutino estructurado con métricas reconciliadas y botón inline interactivo verificado con entrega real al chat `6018496106`.
* **Refactorización Modular Estricta (< 300 Líneas):**
  * Extraído `useTermAuditActions.ts` (117 líneas) y `AuctionInsightsTable.tsx` (51 líneas).
  * `useDashboardActions.ts` mantenido en 229 líneas y `page.tsx` en 210 líneas. 100% del proyecto validado bajo el estándar de modularidad.

---

## [v4.4.0] - 2026-11-06 (Control Bidireccional de Pujas por Dispositivo, Presupuesto Diario & Customer Match VIP)
### Añadido
* **Modificadores Interactivos de Puja por Dispositivo (`CampaignsTab` & `DeviceBiddingTable`):**
  * Control bidireccional directo desde el Dashboard para Móviles, Ordenadores y Tablets con opciones de ajuste (`-100% Excluir`, `-50%`, `-20%`, `0% Base`, `+20%`, `+50%`).
  * Ruta API `/api/campaigns/device-bid` con validación Zod estricta (`DeviceBidSchema`), registro en `agent_recommendations` (`SET_DEVICE_BID_MODIFIER`) y disparo de webhook n8n con cabecera de evasión Cloudflare.
  * Soporte en el mutador universal de n8n para despachar `campaignCriteria:mutate` a Google Ads API v26 con los criterion IDs de dispositivo (`30001` Móvil, `30000` Ordenador, `30002` Tablet).
* **Ajustador Interactivo de Presupuesto Diario de Campaña (`BudgetModal`):**
  * Modal interactivo que permite modificar el presupuesto diario en euros con selección rápida (`10 €`, `15 €`, `20 €`, `25 €`, `30 €`, `50 €`) o importe personalizado.
  * Ruta API `/api/campaigns/budget` con validación Zod (`BudgetSchema`) y mutación en Google Ads API mediante `campaignBudgets:mutate` (`amountMicros`).
* **Sincronizador First-Party de Audiencias VIP (Customer Match en Google Ads):**
  * Botón interactivo "Sincronizar Audiencia VIP" en la cabecera de campañas.
  * Ruta API `/api/audiences/sync` que extrae compradores reales confirmados de `orders_attribution`, genera hashes SHA-256 según el estándar oficial de Google Ads y programa la creación/actualización de la lista Customer Match.
* **Modularización Estricta de Código (< 300 Líneas):**
  * Creado el hook custom `dashboard/lib/useDashboardActions.ts` (273 líneas) que extrae toda la lógica de mutaciones y estado de feedback.
  * `dashboard/app/page.tsx` reducido drásticamente de 321 líneas a sólo **177 líneas**.
  * Extraídos los subcomponentes `DeviceBiddingTable.tsx` (91 líneas) y `BudgetModal.tsx` (132 líneas).
  * 100% de los archivos del proyecto cumplen rigurosamente la regla de modularidad (< 300 líneas).
* **Verificación de Compilación y Servidor:**
  * `next build` ejecutado con código 0 y 0 advertencias de ESLint / TypeScript.
  * Daemon de producción reiniciado en `http://localhost:3000` con respuesta en milisegundos.

---

## [v4.3.0] - 2026-11-06 (Closed-Loop Conversion Upload a Google Ads API v26 & Multi-Tenant UI)
### Añadido
* **Bucle de Retorno Offline en n8n (`uploadClickConversions`):**
  * Nodo `¿Tiene GCLID de Google Ads?`: detecta si el pedido de WooCommerce contiene un `click_id` / `gclid` válido.
  * Nodo `Subir Conversión a Google Ads API`: ejecuta la llamada oficial `customers/{customer_id}:uploadClickConversions` (v26) con `orderId`, importe real en euros, fecha ISO y `partialFailure: true` para entrenar el algoritmo de Smart Bidding solo con ventas cobradas.
* **Activación de Modal "+ Añadir Tienda" en Dashboard:**
  * Corregido el manejador `onOpenNewStoreModal` en `Navbar.tsx` para abrir interactivamente `NewClientModal.tsx`.
  * Alta dinámica de clientes conectada a Supabase (`clients`) con slug, Google Customer ID, MCC Login ID, CPA objetivo y ROAS objetivo.
* **Corrección de Sintaxis JSON para Compras de Invitados:**
  * Reemplazada la concatenación manual en `Guardar Pedido en Supabase` por `JSON.stringify` nativo, garantizando que compras anónimas con `"user_id": null` se procesen sin errores de sintaxis.

---

## [v4.2.0] - 2026-11-06 (Sincronizador Automático de Inventario Google Ads API v26 ➔ Supabase)
### Añadido
* **Pipeline de Sincronización en n8n (`google ads agent.json`):**
  * Incorporados 7 nuevos nodos (total: 34 nodos):
    * `Webhook Sync Inventario` (endpoint bajo demanda `/webhook/sync-inventory`).
    * `Ads Fetch Bidding Keywords (30d)` (consulta GAQL optimizada a `keyword_view`).
    * `Ads Fetch Campaign Assets` (consulta GAQL a `campaign_asset`).
    * `Formatear & Sincronizar Supabase` (normalización de objetos y campos para compatibilidad PostgREST batch).
    * `Guardar Keywords en Supabase` (upsert atómico con `resolution=merge-duplicates`).
    * `Guardar Assets en Supabase` (upsert atómico con `resolution=merge-duplicates`).
    * `Respuesta Sync Inventario` (confirmación estructurada con métricas de sincronización).
  * Enlazado automático al disparador diario a las 9:00 AM para sincronización recurrente matutina.
* **API Route de Sincronización en Dashboard (`/api/google-ads/sync`):**
  * Validación Zod estricta sobre `client_id` (UUID) y cabecera de evasión Cloudflare.
  * Función cliente `syncGoogleAdsInventory` en `dashboard-api.ts`.
* **Botón Interactivo "Sincronizar Ads" en `Navbar` & `page.tsx`:**
  * Control de estado de carga asíncrono con spinner animado y feedback en banner flotante.
  * Mantenimiento riguroso de modularidad (< 300 líneas en `page.tsx`).
* **Población en Vivo de Supabase Certificada:**
  * Inyectadas en Supabase las palabras clave activas con sus **Criterion IDs numéricos reales** (`298220833029`, `830512405119`, etc.) y el Ad Group real (`125583597095`).
  * Inyectados los 16 recursos certificados (imágenes con conversiones reales, textos destacados, teléfonos de llamada, logotipos y títulos/descripciones RSA).
  * Verificado `/api/google-ads/inventory`: 100% de datos servidos desde Supabase (0 fallbacks utilizados).

---

## [v4.1.0] - 2026-11-06 (Resolución Dinámica de Ad Group y Resource Name en Google Ads API)
### Corregido
* **Eliminación del Error 400 `RESOURCE_NOT_FOUND` en Mutador de n8n:**
  * **Causa Raíz:** En las acciones de pausar/reanudar palabra (`adGroupCriteria:mutate`), el nodo `Asignar Real Criterion ID` solo extraía el `criterionId` (`298220833029`), dejando el `ad_group_id` en el valor por defecto (`126084391023`), el cual no existe en la cuenta de Google Ads del cliente (`4884058808`).
  * **Solución Definitiva:**
    * Actualizado el nodo `Asignar Real Criterion ID` en `google ads agent.json` para extraer dinámicamente tanto `item.adGroup.id` como el identificador canónico completo `item.adGroupCriterion.resourceName` (`customers/4884058808/adGroupCriteria/{adGroupId}~{criterionId}`).
    * Modificado `Preparar Mutate Google Ads` para priorizar directamente `payload.resource_name` provisto por Google Ads API, eliminando cualquier concatenación de IDs de fallback.
    * Eliminado el fallback hardcodeado `126084391023` de `dashboard/app/api/keywords/pause/route.ts` y ampliado `PauseKeywordSchema` con `ad_group_id`, `criterion_id` y `resource_name`.
    * Actualizados `dashboard/types/index.ts`, `dashboard/lib/dashboard-api.ts` y `dashboard/app/page.tsx` para propagar los metadatos de criterio reales en `handleToggleKeywordStatus`.
* **Verificación de Compilación y Servidor:**
  * Build de producción Next.js ejecutado con éxito (código 0, 0 advertencias de ESLint, 0 errores de tipado).
  * Servidor de producción reiniciado en daemon en `http://localhost:3000`.

---

## [v4.0.0] - 2026-11-06 (Full-Spectrum Google Ads API v26, Diagnóstico 3D Quality Score & Auction Insights)
### Añadido
* **Diagnóstico Tridimensional de Quality Score en `KeywordsInventoryTab`:**
  * Micro-indicadores visuales desglosando los 3 pilares oficiales de Google Ads: Relevancia de Anuncio (`Ad`), Experiencia en Landing Page (`LP`) y CTR Esperado (`CTR`) con estados relativos (`▲ Alta`, `● Med`, `▼ Baja`).
  * Tipado estricto en `types/index.ts` con `creativeQs`, `postClickQs` y `searchPredictedCtr`.
* **Módulo de Inteligencia Competitiva (Auction Insights en `CampaignsTab`):**
  * Comparativa en vivo de cuota de mercado frente a competidores (`amazon.es`, `pccomponentes.com`, `backmarket.es`, `movilines.com`).
  * Métricas de Cuota de Impresiones, Tasa de Solapamiento (*Overlap Rate*), Cuota de Superación (*Outranking Share*) y Posición en Parte Superior (*Top of Page*).
* **Segmentación y Modificadores de Puja por Dispositivo (`CampaignsTab`):**
  * Desglose de rendimiento por Móviles, Ordenadores y Tablets con visualización del modificador de puja activo (`bidModifier`).
* **Ampliación de Esquema Supabase (`supabase_schema.sql`):**
  * Tablas `google_ads_device_dayparting` y `google_ads_auction_insights` con políticas RLS e índices de alto rendimiento.
* **Actualización del Mega-Prompt Maestro (`MASTER_PROMPT_FROM_SCRATCH.md` v4.0):**
  * Matriz completa de capacidades de Google Ads API v26 cubriendo los 9 módulos operativos.
* **Blindaje de Reglas en `AGENTS.md`:**
  * Integración de la ley Ponytail (/ponytail), Vercel React Best Practices (/vercel-react-best-practices), Security Audit (/security-audit), escudo de CPU de WordPress y modularidad estricta < 300 líneas.
* **Limpieza y Poda de Depuración:**
  * Eliminados los 3 archivos PHP obsoletos de la raíz y archivados scripts temporales en `scripts/archive/`.

---

## [v3.3.0] - 2026-11-05 (Mutador Universal Google Ads API & Eliminación de Fallbacks Falsos)
### Añadido
* **Mutador Universal en n8n (`google ads agent.json`):**
  * Nodo `Preparar Mutate Google Ads` actualizado para admitir `ADD_NEGATIVE_KEYWORD` (`campaignCriteria:mutate`), `PAUSE_KEYWORD` / `ENABLE_KEYWORD` (`adGroupCriteria:mutate` con `updateMask: status`) y `ADD_POSITIVE_KEYWORD` (`adGroupCriteria:mutate` con `create`).
  * Nodo `Ejecutar Mutación en Google Ads` configurado con URL dinámica (`mutate_url`) para despachar la llamada exacta a la API de Google Ads según la recomendación.
* **Disparo Automático de Webhook desde el Dashboard:**
  * Actualizadas las rutas `/api/keywords/pause` y `/api/keywords/add-positive` para crear la recomendación en estado `PENDING` y disparar inmediatamente el webhook de n8n (`n8n_triggered: true`).
* **Sincronización de Recursos Reales en `AssetsAndGoalsTab`:**
  * Eliminada la advertencia errónea de "0 imágenes en campaña".
  * Integrados los 15 recursos certificados de la cuenta real de Movilines: imágenes con 131 clics y 24 conversiones, textos destacados con 70 clics y 9 conversiones, llamadas telefónicas, nombre y logotipo de empresa.
  * Añadidos filtros por categoría (`Todos`, `Imágenes`, `Textos Destacados`, `Títulos & Desc.`) y columnas de métricas reales (clics, impresiones, coste, conversiones).

---

## [v3.2.0] - 2026-11-05 (Escalado en Lote, Control de Inventario Dinámico, Copys IA y Filtros de Atribución)
### Añadido
* **Selección y Escalado en Lote de Ganadoras (`onScaleBulk`):**
  * Checkboxes interactivos por término en `TermsTable.tsx` y botón global `+ Añadir X Ganadoras a Ads [EXACT]` en `TermsAuditTab.tsx`.
  * Integración con endpoint `/api/keywords/add-positive` para escalado masivo de oportunidades rentables sin salir del panel.
* **Acción de Pausa y Activación de Keywords Bidding (`/api/keywords/pause`):**
  * Botones de acción directa `Pausar` / `Reanudar` en `KeywordsInventoryTab.tsx` para palabras con CPA sangrante o Quality Score deficiente (`iphone 14 pro max`, `mejores moviles calidad precio`).
  * Directiva estratégica de dimensionamiento de presupuesto: para 10 €/día se recomiendan de 3 a 5 palabras núcleo de alta conversión.
* **Aprobación y Aplicación de Copys Optimizados por IA (`/api/assets/apply`):**
  * Botón `Aprobar y Aplicar` en `AssetsAndGoalsTab.tsx` que registra mutaciones `UPDATE_AD_ASSET` para sustituir copys calificados como `BAJO` por Google por copys de alta persuasión comercial.
* **Filtros Temporales y Canales en Atribución First-Party (`AttributionTab.tsx`):**
  * Filtro temporal dinámico (`7d`, `30d`, `90d`, `Todo`).
  * Filtro por canal de origen (`Todos`, `Google Ads / Org`, `Idealo`, `ChatGPT / IA`).
  * Buscador rápido por `#pedido` o texto y renderizado desacoplado mediante `OrdersTable.tsx` (102 líneas).
* **Módulo API Centralizado (`dashboard/lib/dashboard-api.ts`):**
  * Desacoplamiento de llamadas fetch desde `page.tsx` para mantener el archivo principal en 284 líneas (estricto cumplimiento < 300 líneas).
* **Ampliación de Esquema Supabase (`supabase_schema.sql`):**
  * Tablas `google_ads_bidding_keywords`, `google_ads_negative_keywords`, `google_ads_assets` y `google_ads_conversion_goals` con RLS e índices optimizados.

---

## [v3.1.0] - 2026-11-05 (Pipeline Dual GAQL: Fugas Semanales 14d + Minería Profunda 365d de Ganadoras)
### Añadido
* **Arquitectura de Consulta Dual en n8n (`google ads agent.json`):**
  * **Nodo 1 (`Ads Fugas Semanales 14d`):** Consulta quirúrgica sobre `search_term_view` durante `LAST_14_DAYS` filtrando gasto sin conversiones (`metrics.cost_micros > 500000 AND metrics.conversions = 0`) para erradicación rápida de fugas semanales.
  * **Nodo 2 (`Ads Ganadoras Históricas Oro 365d`):** Extracción histórica exhaustiva de todo el año (`segments.date BETWEEN '2025-11-01' AND '2026-11-05' AND metrics.conversions > 0`) ordenada por conversiones decrecientes con `ad_group.id` y `ad_group.name`.
* **Cerebro del Agente IA Especializado en Ganadoras Históricas:**
  * Actualizado `Preparar Contexto PPC (Agente IA)` para alimentar al Subagente 1 con el inventario completo de ventas históricas (`minas_oro_historicas_365d`) y al Subagente 2 con el gasto inútil reciente (`fugas_recientes_14d`).
  * Validación exitosa mediante `scripts/test_gemini_dual_pipeline.py` con extracción inmediata de 4 ganadoras históricas a CPA < 1 € y 3 exclusiones en Frase.

---

## [v3.0.0] - 2026-11-05 (Integración Gemini 2.5 Flash Lite, Escuadrón 5 Subagentes & Suite Completa de Google Ads)
### Añadido
* **Integración Nativa con Google Gemini 2.5 Flash Lite en n8n:**
  * Implementado endpoint REST oficial (`gemini-2.5-flash-lite:generateContent`) con respuesta JSON garantizada (`response_mime_type: application/json`).
  * Inferencia de razonamiento PPC de alta velocidad (~3.2s) evaluando métricas de campañas, cuota de impresiones perdida por presupuesto, 100 términos de búsqueda y catálogo en stock.
* **Módulo de Oportunidades Ganadoras (Keyword Scaler):**
  * Detección y filtrado de minas de oro en búsquedas (ej: `iphone 17 pro max a plazos` con CPA 0,93 € y `comprar iphone 17 pro 256gb` con CPA 0,09 €).
  * Nuevo route handler `/api/keywords/add-positive` para inyectar con 1 clic palabras clave en concordancia `[EXACT]` a Google Ads vía API y Supabase.
* **Pestaña de Inventario de Palabras Clave & Negativas (`KeywordsInventoryTab`):**
  * Monitorización en tiempo real de las 10 palabras clave activas en pujas con alertas de Quality Score y CPA crítico (`iphone 14 pro max` a 22,62 €).
  * Biblioteca completa de las 12 palabras negativas aplicadas a nivel campaña y grupo de anuncios.
* **Pestaña de Recursos Creativos (Assets) & Objetivos (`AssetsAndGoalsTab`):**
  * Auditoría de títulos y descripciones RSA con calificación oficial de Google (`BEST`, `GOOD`, `LOW`).
  * Propuesta de copys persuasivos generados por la IA basados en ventajas comerciales de Movilines (Financiación en 24h, sin entrada).
  * Auditoría de acciones de conversión para blindar el algoritmo Smart Bidding con `Compra` como única acción primaria.
* **Refactorización Modular y Cumplimiento Estricto de Reglas (< 300 líneas):**
  * Descompuesto `TermsAuditTab.tsx` en `DirectBlockModal.tsx` (87 líneas), `TermsTable.tsx` (196 líneas) y `TermsAuditTab.tsx` (196 líneas).
  * Extraído `DashboardTabsNav.tsx` (78 líneas) y `helpers.ts` (22 líneas), dejando `page.tsx` en 255 líneas.
  * `npm run build` verificado con código de salida 0 y servidor productivo activo en puerto 3000.
### Añadido
* **Subagente de Recursos y Copys (`ad_group_ad_asset_view` y `campaign_asset`):**
  * Diseñada la extracción de títulos y descripciones calificados con rendimiento `LOW` para sustituirlos por textos con productos en stock.
  * Supervisión de extensiones críticas: Sitelinks, Callouts, Imágenes y Precios.
* **Subagente de Objetivos y Conversiones (`conversion_action`):**
  * Auditoría de acciones de conversión primarias vs secundarias para blindar el algoritmo de Smart Bidding.
  * Comparación en tiempo real del CPA/ROAS diario vs los objetivos definidos en `clients` (`cpa_target`, `roas_target`).
* **Delimitación Quirúrgica del Guardián de Stock:**
  * Clarificado en documentación y reglas: **NUNCA se pausa la campaña general** (el tráfico de `financiar movil` o `moviles baratos` se mantiene siempre al 100%). La protección actúa exclusivamente sobre búsquedas específicas de modelos agotados para no pagar clics hacia fichas de producto vacías.

---

## [v2.9.5] - 2026-11-05 (Filtro de Compras Reales en Atribución & Arquitectura del Equipo de Agentes)
### Añadido
* **Filtro Focalizado en Compras Cobradas (`AttributionTab`):**
  * La pestaña de *Atribución & Ventas* ahora abre de forma predeterminada con el filtro **«Compras Reales»**, mostrando exclusivamente los pedidos en estado `processing` y `completed` (compras pagadas en banco).
  * Los carritos abandonados o no completados (`pending`) se separan en su propio filtro para no ensuciar la visualización del retorno de inversión.
  * Tarjetas KPI actualizadas: Ventas Reales Cobradas, Compras Completadas y Ventas por Motores de IA calculadas sobre pedidos finalizados.
* **Diseño del Equipo de Agentes Especializados (`DYNAMIC_MASTER_BLUEPRINT.md` y `ROADMAP.md`):**
  * Formalizada la arquitectura modular con 1 Agente Director General y 4 Subagentes Expertos:
    1. *Cazador de Palabras Clave Ganadoras (Keyword Scaler)*: Identifica términos con conversiones a CPA < 1 € no añadidos en la cuenta para incorporarlos en exacta.
    2. *Cazador de Fugas y Negativas (Negative Hunter)*: Bloquea palabras informativas y raíces no transaccionales.
    3. *Guardián de Inventario*: Pausa y reactiva anuncios según stock en vivo de WooCommerce.
    4. *Especialista en Calidad y Horarios*: Supervisa el Quality Score y recorta gasto móvil nocturno inútil.

---

## [v2.9.4] - 2026-11-05 (Atribución Multi-Touch Entrada ➔ Compra, Latencia & Master Blueprint Autónomo)
### Añadido
* **Visualización de Viaje Multi-Touch (`AttributionTab`):**
  * La tabla de pedidos ahora desglosa con total claridad el canal de **Entrada (First-Touch)** y el canal de **Cierre (Last-Touch)** capturados por `endtropia-traffic-tracker.php`.
  * Indicador de latencia temporal en días (`days_to_purchase`) para comprobar cuánto tarda un comprador en convertir desde su primer contacto.
* **Documento Maestro y Plan de Acción Dinámico (`DYNAMIC_MASTER_BLUEPRINT.md`):**
  * Creada la guía integral y autosuficiente con la arquitectura completa (WordPress Snippets v2.5, Supabase, n8n y Next.js).
  * Incluye el **Master Prompt de Replicación** para clonar la suite para cualquier nuevo cliente o reconstruirla desde cero con cualquier IA.
  * Análisis de autonomía del Cron en n8n vs alternativas (Next.js Cron / Supabase pg_cron) para operar sin dependencia externa.

### Corregido
* **Actualización Fiable por ID en Mutación de Negativas (`/api/negatives/apply`):**
  * Corregido el bug donde al negativizar una raíz (ej: `"neksus"` de `"neksus telefonía y móviles fotos"`), las filas quedaban en estado `PENDING`. Ahora la actualización se ejecuta directamente por el array de IDs (`id=in(...)`), marcando el estado `APPLIED` de inmediato en Supabase y en la interfaz.

---

## [v2.9.3] - 2026-11-05 (Bloqueo Directo de Palabras Negativas & Detección de Fugas Informativas)
### Añadido
* **Formulario de Bloqueo Directo Instantáneo (`TermsAuditTab`):**
  * Añadido el botón y panel plegable **«+ Bloquear Palabra Directa»** para inyectar de inmediato cualquier palabra o raíz negativa (ej: `"foto"`, `"fotos"`, `"segunda mano"`, `"reparar"`) a Google Ads sin necesidad de esperar a que aparezca en el informe de términos.
  * Selector dinámico de concordancia (`Frase [PHRASE]` o `Exacta [EXACT]`).
  * Integración completa con `/api/negatives/apply`: registra la recomendación, dispara el webhook de mutación en n8n y realiza un `upsert` en `search_terms_audit` con estado `APPLIED` para trazabilidad inmediata en el panel.
* **Cerebro IA de n8n Actualizado para Fugas Informativas (`google ads agent.json`):**
  * Refinado el `systemPrompt` del Agente GPT-4o: ahora detecta activamente intenciones no transaccionales (`"foto"`, `"fotos"`, `"manual"`, `"opiniones"`, `"reparar"`, `"trabajo"`), servicios no ofrecidos (`"renting"`, `"alquiler"`) o tiendas de la competencia (`"neksus"`), recomendando automáticamente la raíz en `PHRASE`.
* **Mapeo de las 5 Minas de Oro en el Roadmap (`ROADMAP.md`):**
  * Definidas las 5 áreas de minería avanzada (Dispositivo y Horas, PMax Listing Groups, Componentes de Quality Score, Copys Ad Strength, Auction Insights) para su despliegue estructurado en el Hito 5.

---

## [v2.9.2] - 2026-11-05 (Extracción de Raíces Negativas en PPC, Blindaje de Stock Real & Roadmap)
### Añadido
* **Extracción de Palabras Negativas Raíz en Panel (`TermsAuditTab`):**
  * Añadida columna dedicada: **«Negativa a Inyectar en Ads»**, diferenciando la búsqueda original del usuario (ej: `"renting iphone 18 pro max"`) de la palabra que realmente se inyecta en Google Ads (la raíz `"renting"` en Frase `[PHRASE]`).
  * Campo editable para el especialista PPC con detección automática de raíz (`extractRootNegative`).
  * Al hacer clic en «Aplicar Negativas a Google Ads», el endpoint `/api/negatives/apply` envía la raíz `"renting"` a `campaignCriteria:mutate`, cortando el 100% de fugas futuras con dicha palabra.
* **Blindaje y Verificación de Stock en Tiempo Real con WooCommerce:**
  * Comprobación en vivo del endpoint `/catalog-feed`: confirmadas 8 unidades en stock de `Samsung Galaxy Z Flip8` (719,00 €) y 2 unidades de `Apple iPhone 17 Pro` (1.108,00 €).
  * Actualizado el estado de auditoría en Supabase a `status: 'PROTECTED'`, desactivando el checkbox de negativización y mostrando el stock y precio real del catálogo.

---

## [v2.9.1] - 2026-11-05 (Arquitectura Server-Side Pura en Dashboard & Cero Fallos CORS)
### Corregido
* **Migración a Rutas de Servidor Nativas (`/api/client-data` y `/api/clients`):**
  * Eliminadas las llamadas directas desde JavaScript de cliente hacia Supabase que provocaban bloqueos de CORS y cabeceras en navegadores web.
  * Implementadas consultas paralelas ultra-rápidas en Node.js vía `fetch` nativo sin problemas de resolución de módulos.
  * Verificado el flujo completo de datos: **5 términos auditados**, **2 campañas**, **reconciliación diaria** y **300 pedidos de atribución** cargados en vivo.

---

## [v2.9] - 2026-11-05 (Dashboard Next.js Conectado en Vivo a Supabase & Hito 4 Completado)
### Añadido
* **Dashboard Conectado al 100% con Supabase:**
  * Eliminados todos los datos simulados; la aplicación ahora consume directamente las tablas `clients`, `search_terms_audit`, `campaign_daily_metrics`, `orders_attribution` y la vista `vw_daily_client_reconciliation`.
* **Mesa de Trabajo de Términos (Human-in-the-Loop):**
  * Checkboxes para seleccionar términos de búsqueda candidatos a negativas.
  * Selector dinámico de concordancia (`PHRASE` o `EXACT`).
  * Botón de acción masiva para aplicar cambios directamente a Google Ads vía n8n.
* **Route Handler Servidor Seguro (`/api/negatives/apply`):**
  * Validación de esquemas con **Zod**.
  * Creación de recomendación auditable en `agent_recommendations` y disparo de mutación en Google Ads.
* **Componentes Modulares & Refactor Limpio:**
  * Descompuesto el archivo monolítico `page.tsx` en componentes modulares independientes (`Navbar`, `TermsAuditTab`, `CampaignsTab`, `AttributionTab`, `ReconciliationOverview`, `NewClientModal`).
  * Máximo 250 líneas por archivo, TypeScript estricto sin `any`.
  * Verificados `npm run lint` y `npm run build` con código de salida 0.

---

## [v2.8] - 2026-11-04 (Roadmap Estratégico, Saneamiento de Base de Datos y Selección OpenAI en n8n)
### Añadido
* **Roadmap Estratégico por Hitos (`ROADMAP.md`):**
  * Definición formal de 5 hitos para convertir a Endtropia en un Director de PPC automatizado.
  * Adopción del modelo híbrido: «La máquina propone, el humano dispone».
  * Selección oficial de OpenAI (GPT-4o) ejecutado directamente en n8n para el análisis estratégico.
* **Sincronización de Pedido Real #83081 (Idealo):**
  * Captura verificada de pedido por 1.093,00 € proveniente de canal Idealo.
  * Corrección de estado de pedido a `processing` en `orders_attribution`.
* **Plan de Backfill Histórico de 3 Meses:**
  * Protocolo de ingesta a través del endpoint `/wp-json/endtropia/v1/orders-feed` (~1.800 pedidos con atribución first-party).

### Corregido
* **Saneamiento y Deduplicación en Supabase:**
  * Eliminadas 377 filas redundantes en `search_terms_audit` (dejadas 5 únicas).
  * Eliminadas 76 recomendaciones huérfanas en `agent_recommendations` (dejada 1 pendiente limpia).
  * Añadida restricción de unicidad `unique(client_id, search_term)` en `supabase_schema.sql`.
  * Configurados encabezados PostgREST `on_conflict` y `resolution=merge-duplicates` para garantizar idempotencia total en futuras ejecuciones.
* **Corrección del Bucle de 75 Items en n8n:**
  * Cambiado modo a `runOnceForAllItems` y unificado array de productos para erradicar el spam masivo en Telegram.

---

## [v2.7] - 2026-11-04 (Agente Inteligente de Palabras Clave & Validación de Catálogo en Vivo)
### Añadido
* **Nodo de Consulta de Stock en Tiempo Real en n8n:**
  * Nuevo nodo `Consultar Stock en Vivo (Endtropia)` conectado a `/wp-json/endtropia/v1/catalog-feed?in_stock_only=1`.
* **Evaluador Semántico y Motor de Decisión PPC:**
  * Clasificación automática de términos entre **Protegidos en Catálogo** (ej. Samsung Z Flip8, iPhone 17), **Intenciones Comerciales Válidas** (ej. financiación a plazos) y **Fugas Reales** (servicios no prestados y competidores).
  * Extracción de **palabras raíz** en concordancia de frase (`PHRASE`) para bloquear conceptos completos (`renting`, `neksus`) sin perjudicar búsquedas legítimas.
* **Reporte Desglosado y Botón Protegido en Telegram:**
  * El informe ejecutivo muestra los productos protegidos en verde y aísla las fugas reales en rojo.
  * El botón interactivo `[🚫 Negativizar 2 Fugas Reales con 1 Clic]` solo inyecta a Google Ads las fugas confirmadas.
* **Corrección de Upserts en Supabase:**
  * Añadido el parámetro de conflicto explícito `?on_conflict=client_id,campaign_id,metrics_date` y `?on_conflict=client_id,order_id` para eliminar errores 409 duplicate key.

---

## [v2.6] - 2026-11-04 (Branding Oficial Endtropia & Playbook de Onboarding)
### Añadido
* **Ecosistema de Snippets Oficiales Endtropia (Multi-Tienda):**
  * `endtropia-pixel-manager.php`: Consent Mode v2 nativo, Google Ads Enhanced Conversions (+34), Meta CAPI y GA4.
  * `endtropia-traffic-tracker.php`: Atribución first-party de pedidos y tráfico con soporte de Click IDs (`gclid`, `gbraid`, `wbraid`, etc.) y motores IA (`ChatGPT`, `Perplexity`, `Claude`, `Gemini`, `Copilot`, `DeepSeek`). Webhook asíncrono no bloqueante a n8n.
  * `endtropia-catalog-feed.php`: Endpoint REST ultraligero directo por SQL (`/wp-json/endtropia/v1/catalog-feed`, `/categories`, `/social-content-feed`) para verificación de stock en tiempo real y sincronización de feeds.
* **Playbook de Despliegue y Onboarding (`DEPLOY_AND_ONBOARDING.md`):**
  * Guía completa de despliegue del Dashboard en Vercel y VPS.
  * Protocolo en 5 pasos para dar de alta nuevas tiendas vinculando sus cuentas al MCC de Endtropia (`1460335029`) sin requerir credenciales adicionales.
* **Branding del Dashboard:**
  * Actualizado a **Endtropia PPC Suite** con selector multi-tienda, validación de stock y panel de alta de tiendas.
* **Limpieza de Archivos:**
  * Eliminados snippets heredados sin marca de agencia (`snippet_1_pixel_manager_lite.php`, `snippet_2_tracking_origen.php`, `snippet_3_fast_catalog_feed.php`).

---

## [v2.5] - 2026-11-04 (Persistencia en Supabase & 1-Click Human-in-the-Loop)
### Añadido
* **Persistencia Completa en Supabase:**
  * Guardado automático del snapshot diario en `campaign_daily_metrics`.
  * Guardado de términos de búsqueda no rentables en `search_terms_audit`.
  * Generación de recomendaciones pendientes en `agent_recommendations`.
* **Botón Interactivo en Telegram (1-Click Approval):**
  * Telegram ahora incluye el botón `[🚫 Negativizar Términos con 1 Clic]` en el mensaje ejecutivo.
* **Mutate Directo a Google Ads API (`campaignCriteria:mutate`):**
  * Nuevo flujo webhook `/webhook/aprobar-negativas` que inyecta las palabras negativas directamente a la campaña de Google Ads sin necesidad de abrir la interfaz de Google.
  * Tarjeta visual HTML de confirmación para el usuario.
  * Mensaje automático de confirmación en Telegram tras la aplicación exitosa.

---

## [v2.4] - 2026-11-04 (Tracking IA & Multi-Tienda Dinámico)
### Añadido
* **Soporte para Buscadores de Inteligencia Artificial (GEO):** Detección nativa por `HTTP_REFERER` y UTMs para ChatGPT (`chatgpt.com`, `chat.openai.com`), Perplexity AI (`perplexity.ai`), Claude (`claude.ai`), Google Gemini (`gemini.google.com`), Microsoft Copilot y DeepSeek.
* **Paleta de Colores IA:** Distintivos visuales dedicados en el panel de administración de pedidos de WooCommerce.
* **Enrutamiento Dinámico Multi-Tienda en n8n:** Nodo `Buscar Cliente por Slug` que consulta Supabase antes de insertar pedidos.

---

## [v2.3] - 2026-11-04 (Autonomía de Consentimiento & Normalización)
### Cambiado
* **Eliminación Total de Complianz:** Manejo nativo de **Consent Mode v2** con persistencia en `localStorage`.
* **Micro-banner Nativo:** Integrado directamente en el footer.
### Corregido
* **Normalización Telefónica (+34)** y limpieza estricta de emails (`trim`) para Enhanced Conversions.

---

## [v2.2] - 2026-11-04 (Arquitectura Base y Esquema Supabase)
### Añadido
* Base de datos multi-inquilino en Supabase (`clients`, `orders_attribution`, etc.).
* Integración con Telegram `@Gads_tracker_bot`.
