# Proyecto 0 — Blueprint SaaS de Endtropia Hub (Escala 1.000+ Tiendas)

Plan maestro para construir **Endtropia Hub** desde cero en **Antigravity IDE** con arquitectura de islas independientes, cero pérdida de contexto entre chats y preparación real para cientos o miles de tiendas concurrentes.

## Índice de Documentos

| Archivo | Para quién | Contenido |
| :--- | :--- | :--- |
| [00_GUIA_OPERATIVA_CHATS.md](./00_GUIA_OPERATIVA_CHATS.md) | **Para ti (Fundador)** | Protocolo exacto para abrir chats nuevos sin que la IA pierda el hilo, cuándo usar `/plan`, `/teamwork`, `/compact` y qué exigir al cerrar cada fase. |
| [01_ARQUITECTURA_Y_ESCALABILIDAD.md](./01_ARQUITECTURA_Y_ESCALABILIDAD.md) | **Arquitectura & IA** | Diseño para 1.000+ tiendas (cola de jobs, KPIs pre-agregados, caché distribuida, islas desacopladas, motor único Mirakl + presets) y plantillas `AGENTS.md` / `MEMORY.md`. |
| [02_UX_Y_PRODUCTO.md](./02_UX_Y_PRODUCTO.md) | **Producto & Diseño** | Mapa de pantallas Desktop + Móvil, eliminación de textos de relleno, centralización de Pedidos/Devoluciones/Incidencias, columna compacta de canales en Catálogo y deep-links contables Mirakl. |
| [03_PROMPTS_POR_FASES.md](./03_PROMPTS_POR_FASES.md) | **Prompts listos** | Prompts exactos para copiar y pegar en Antigravity IDE desde **Fase 0** hasta **Fase 7** (1 fase / 1 isla por chat). |
| [04_MODELO_DATOS_POSTGRES.md](./04_MODELO_DATOS_POSTGRES.md) | **Base de Datos** | Esquema actual PostgreSQL 16 (tablas, RLS, RPCs en `_ref/migrations/`) + nuevas tablas de escala (`store_daily_kpis`, `product_channel_states`). |

---

## Estrategia de Ejecución: "Port & Harden" (Híbrida)

- **Se construye desde 0:** la infraestructura para 1.000+ tiendas (`pgbouncer`, Redis, cola `system_jobs`, `store_daily_kpis`, `product_channel_states`, paginación por cursor) y toda la capa UI/UX (Desktop + Móvil, cero textos de relleno, Catálogo con columna única `Canales`).
- **Se porta y endurece desde `endtropia-hub`:** la lógica pura de negocio y sus suites `node --test` ya validadas (conector WooCommerce, Antifraude, fórmulas netas, EAN, Mirakl `OF01`/`OF61`/`AF01`, Feeds `hash32`, BackMarket 20 cols y `orderEngineCore` con `FOR UPDATE`), además de `doc_mirakl/`, `doc_shein/` y `doc_temu/`.

---

## Decisiones Críticas de Dirección Técnica (Sin Concesiones)

1. **Mirakl: 1 motor único + `presets/<canal>.ts`, NO carpetas de lógica por canal.**
   - *Por qué:* Si creas `/mirakl/pccomponentes/sync.ts` y `/mirakl/mediamarkt/sync.ts`, en 6 meses tendrás 9 copias distintas con bugs distintos.
   - *Solución:* Un único motor Mirakl parametrizado (`OF01/OF02/OF03/OF61/AF01/OR11/OR21/M07`), URL base editable por tienda/canal y ficheros **solo declarativos** en `mirakl/presets/pccomponentes.ts`, `mediamarkt.ts`, etc. (estados por defecto, perfil CSV, EAN priority).
2. **Catálogo: 1 columna `Canales` con pills, NO 15 columnas horizontales.**
   - *Por qué:* Con 10–15 canales activos y 5.000 productos, 15 columnas hacen la tabla ilegible en portátil y móvil, y calcular 15 precios/estados en tiempo real al paginar tumbaría el servidor con 1.000 tiendas.
   - *Solución:* Columna única `Canales` que muestra solo los canales contratados por esa tienda con un pill compacto (`BM · OK`, `Pc · Err`, `Id · Pausado`) precalculado en `product_channel_states`; al hacer clic se abre el detalle y edición por canal.
3. **Contabilidad y Calificaciones Mirakl: Deep-links dinámicos, NO clonar Mirakl.**
   - *Por qué:* Replicar extractos bancarios, liquidaciones e impuestos de cada Mirakl aporta mucho mantenimiento y poco valor diferencial frente a usar la URL base del canal (`/sellerpayment/shop/shop-billing-cycles`, `accounting-documents`, `transaction`, `/review/shop/ratings`).
   - *Qué SÍ centralizar dentro del Hub:* lo que ahorra horas cada día: **Pedidos, Devoluciones, Incidencias/Mensajes, Stock/Precios y Alertas**.
4. **Escala real (1.000+ tiendas): fuera cachés en RAM y syncs HTTP síncronos.**
   - Un `Map` en memoria de Next.js sirve para 2 tiendas en 1 contenedor, no para 1.000 tiendas. Desde Fase 0 se diseña con **worker de colas (`system_jobs`)**, **tablas de KPIs diarios pre-agregados (`store_daily_kpis`)**, **paginación por cursor** y **rate-limiting por tienda/canal**.
