# Módulo 07: Guía de Despliegue y Reconstrucción desde Cero (Zero-Knowledge)

Esta guía permite a un desarrollador o agente de IA reconstruir y desplegar la suite completa de Endtropia en una nueva infraestructura sin conocimiento previo.

---

## 📋 Requisitos Previos

1. **Node.js:** Versión 18.x o superior.
2. **PostgreSQL / Supabase:** Proyecto creado en Supabase con acceso al SQL Editor y claves de API.
3. **WordPress & WooCommerce:** Instalación activa con acceso a Code Snippets o `wp-content/themes/`.
4. **Instancia de n8n:** n8n self-hosted o cloud con nodo de Google Ads y LLM (Gemini API).
5. **Google Ads:** Cuenta activa con credenciales de desarrollador (Developer Token) y acceso OAuth2.

---

## 🚀 Paso 1: Configurar la Base de Datos en Supabase

1. Accede al panel de Supabase de tu nuevo proyecto.
2. Ve a **SQL Editor** ➔ **New Query**.
3. Copia el contenido completo de `supabase_schema.sql` y ejecútalo.
4. Verifica que se hayan creado las 13 tablas relacionales y sus políticas RLS:
   - `clients`, `attribution_orders`, `search_terms`, `keywords`, `campaign_budgets`, etc.
5. Inserta tu primer cliente en la tabla `clients`:
   ```sql
   INSERT INTO clients (name, slug, google_customer_id, login_customer_id, cpa_target, roas_target, platform, active)
   VALUES ('Mi Tienda', 'mi-tienda', '1234567890', '0987654321', 12.0, 4.5, 'woocommerce', true);
   ```
6. Copia la `URL del proyecto` y la `service_role_key` (desde Settings ➔ API).

---

## 🛒 Paso 2: Desplegar los Snippets en WordPress & WooCommerce

1. En el administrador de WordPress, instala el plugin **Code Snippets** (o utiliza un plugin funcional / child theme).
2. Crea los 3 snippets siguientes a partir de los archivos en la raíz del repositorio:
   - **Snippet 1:** `Endtropia Traffic & Attribution Tracker.php` (Ejecutar en todo el sitio).
   - **Snippet 2:** `Endtropia Pixel & Consent Manager 2.5.php` (Ejecutar en el frontend).
   - **Snippet 3:** `Endtropia Fast Catalog & Sales Feed Endpoint.php` (Ejecutar en todo el sitio).
3. Configuración de credenciales de la tienda:
   - **Opción A (Recomendada - Cero Fricción para el Cliente):** Edita las constantes al inicio del Snippet 2 (`ET_CLIENT_SLUG`) y Snippet 3 (`ENDTROPIA_FEED_SECRET`) directamente en el editor visual de Code Snippets sin tocar archivos del servidor.
   - **Opción B (Para Desarrolladores / DevOps):** Defínelas en `wp-config.php`:
     ```php
     define('ET_CLIENT_SLUG', 'mi-tienda');
     define('ENDTROPIA_FEED_SECRET', 'tu_token_secreto_super_seguro_aqui');
     ```

---

## ⚡ Paso 3: Configurar el Workflow en n8n

1. Accede a tu instancia de n8n.
2. Ve a **Workflows** ➔ **Import from File** y selecciona `google ads agent.json`.
3. Configura las siguientes credenciales en n8n:
   - **Google Ads OAuth2 API:** Client ID, Client Secret, Developer Token, Customer ID.
   - **Supabase API:** Host de Supabase y Service Role Key.
   - **Google Gemini API:** Clave de API de Google AI Studio para el Director Agent (Gemini 2.5).
   - **Telegram API:** Token del bot y Chat ID para las alertas en tiempo real.
4. Activa el workflow.

---

## 🖥️ Paso 4: Configurar y Desplegar el Dashboard Next.js

1. Entra en el directorio `dashboard/`:
   ```bash
   cd dashboard
   ```
2. Crea el archivo `.env.local` con las siguientes variables:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key
   SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key
   N8N_WEBHOOK_URL=https://tu-n8n.com/webhook/google-ads-mutator
   TELEGRAM_BOT_TOKEN=tu_telegram_bot_token
   TELEGRAM_CHAT_ID=tu_telegram_chat_id
   ```
3. Instala las dependencias y compila:
   ```bash
   npm install
   npm run build
   ```
4. Inicia el servidor de producción:
   ```bash
   npm run start
   ```
   *(O conecta el repositorio a Vercel para despliegue automático).*

---

## ✅ Paso 5: Lista de Verificación y Pruebas de Humo (Smoke Test)

- [ ] **Captura de Cookies:** Accede a la tienda con `?gclid=test12345` y verifica que la cookie `_endtropia_first_touch` se haya creado en el navegador.
- [ ] **Feed Endpoint:** Realiza una petición `GET /wp-json/endtropia/v1/orders` con la cabecera `Authorization: Bearer <ENDTROPIA_FEED_SECRET>` y confirma que devuelve un JSON válido en < 200 ms.
- [ ] **Sincronización:** En el Dashboard, pulsa el botón **Sincronizar Ads** y verifica que los términos y pedidos aparezcan en Supabase y en pantalla.
- [ ] **Clusters Colapsables:** En la pestaña **Atribución & Ventas**, filtra por **Rescate Comercial** y comprueba que los clientes con múltiples intentos fallidos se agrupen con el botón `[ ▾ Desplegar X intentos ]`.
- [ ] **Expediente Forense:** Haz clic en cualquier pedido y comprueba que la **Matriz Forense de 7 Vectores** calcule la puntuación de confianza y el diagnóstico antifraude.

