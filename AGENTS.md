# Reglas del Proyecto — Endtropia PPC Suite

Este archivo define las reglas obligatorias e inquebrantables para cualquier agente o desarrollador que trabaje en esta base de código.

---

## 1. Principios de Ingeniería & Ponytail (/ponytail)
- **Ley de la Máxima Simplicidad (Ponytail):** Elige siempre la solución más simple, corta y directa que funcione. La mejor línea de código es la que nunca se escribe.
- **YAGNI Estricto:** Si una necesidad es especulativa o no tiene al menos 3 usos reales hoy, no se implementa ni se deja "andamio para más tarde".
- **Borrado sobre adición:** Preferir eliminar código muerto o redundante antes que añadir capas. Código aburrido y robusto antes que código "inteligente" que nadie pueda depurar a las 3 AM.
- **Plataforma y Estándar nativo primero:** Usa la librería estándar y las características nativas de la plataforma (HTML5, CSS, constraints de BBDD, SQL) antes de instalar dependencias externas.
- **Corrección de Causa Raíz:** Nunca apliques parches o workarounds que oculten el síntoma. Rastrea todos los llamadores de la función y soluciona la causa raíz.

---

## 2. Rendimiento Web & Vercel React Best Practices (/vercel-react-best-practices)
- **Server Components por Defecto:** Todo ocurre en el servidor salvo que sea estrictamente interactivo.
- **`"use client"` solo en las hojas:** Úsalo lo más abajo posible del árbol de componentes, exclusivamente para estado local (`useState`), eventos del DOM o APIs del navegador.
- **Eliminación de Cascadas (*Waterfalls*):** Inicia promesas temprano y usa `Promise.all` para operaciones asíncronas independientes.
- **Optimización del Bundle:** Importaciones directas. Prohibido usar *barrel files* (`index.ts` que reexportan decenas de módulos) que aumentan el tamaño del bundle.
- **Modularidad Estricta (< 300 Líneas):** Ningún archivo de código puede superar las 300 líneas. Si se acerca a 250-280 líneas, debe modularizarse inmediatamente extrayendo:
  - Custom Hooks (`dashboard/lib/useDashboardData.ts`)
  - Clientes de API (`dashboard/lib/dashboard-api.ts`)
  - Subcomponentes modulares (`components/OrdersTable.tsx`, `components/AssetsAndGoalsTab.tsx`, etc.).
- **Minimizar Re-renders:** Derivar estado en render en vez de encadenar `useEffect`. Usar `startTransition` para actualizaciones no urgentes.

---

## 3. Seguridad & Auditoría Continua (/security-audit)
- **TypeScript Estricto:** Cero `any`. Tipado riguroso en todo el proyecto.
- **Validación con Zod en Fronteras:** Validar SIEMPRE en el servidor toda entrada externa (cuerpos de petición POST/PUT, parámetros URL, query params).
- **Control de Acceso & Multi-Tenancy:** Toda consulta o mutación debe verificar y filtrar por `client_id` (UUID). El cliente web nunca puede saltarse los límites de su propio tenant.
- **Gestión de Secretos:** Variables sensibles únicamente en `.env` (ignorado en `.gitignore`). Mantener `.env.example` actualizado. `SUPABASE_SERVICE_ROLE_KEY` jamás en cliente ni con prefijo `NEXT_PUBLIC_`.
- **Evasión de Bloqueos Cloudflare:** Toda llamada saliente hacia webhooks de n8n o endpoints protegidos por WAF debe incluir obligatoriamente la cabecera:
  `User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36`.

---

## 4. Protección Absoluta de WordPress & WooCommerce (Cero Overhead)
- **Cero rotura de caché:** Prohibido forzar sesiones de WooCommerce en visitas anónimas o directas. Solo abrir sesión si `tiene_senales_tracking()` detecta `gclid`, `fbclid`, UTMs o referer externo.
- **Filtro de Bots Activo:** Descartar de inmediato crawlers y spiders (`es_bot()`) antes de que toquen recursos de la base de datos.
- **TTL de Sesión a 48h:** Expiración de sesiones de WooCommerce reducida de 10 días a 2 días para evitar inflar `wp_woocommerce_sessions`.
- **Cero queries en bucle sobre catálogos:** Paginación obligatoria (máximo 250 elementos), batch SQL único para resolver URLs de imágenes y construcción directa de enlaces sin llamar a `get_permalink()`.

---

## 5. Leyes Operativas de Google Ads en Producción
- **CERO Datos Mock o Simulados:** Toda métrica en pantalla debe provenir de Google Ads API v26 (vía n8n/GAQL) o de Supabase.
- **Mutaciones Reales:** Las acciones del usuario (Pausar/Reanudar palabra, Escalar ganadora a Exacta, Bloquear negativa, Aprobar copy) deben disparar llamadas HTTP reales al Mutador Universal de n8n para ejecutar `campaignCriteria:mutate` o `adGroupCriteria:mutate` en Google Ads.
- **Feedback Inmediato Human-in-the-Loop:** La interfaz debe mostrar estado de carga, actualización optimista y un banner flotante con el resultado devuelto por la API.

---

## 6. Base de Datos Supabase
- Clientes con `@supabase/ssr`, definidos solo en `src/lib/supabase/{server,client}.ts`.
- En servidor usa siempre `supabase.auth.getUser()`, nunca `getSession()`.
- RLS activado en TODAS las tablas con políticas explícitas.
- Cambios de esquema SOLO mediante migraciones documentadas en `supabase_schema.sql`.

---

## 7. Flujo de Trabajo y Verificación Pre-Vuelo
1. **Comprende primero, edita después:** Lee el código afectado y rastrea su flujo antes de modificar nada.
2. **Propón el cambio mínimo necesario:** Aplica el peldaño más bajo de complejidad que resuelva la raíz del problema.
3. **Verificación obligatoria:** Antes de dar cualquier tarea por concluida:
   - `npm run lint` sin advertencias.
   - `npm run build` con código de salida 0.
4. **Documentación sincronizada:** Actualiza en el mismo cambio `CHANGELOG.md` y la arquitectura correspondiente.
