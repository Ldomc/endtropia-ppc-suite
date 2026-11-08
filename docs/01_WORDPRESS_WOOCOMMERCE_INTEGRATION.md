# Módulo 01: Integración con WordPress & WooCommerce

Este documento detalla la arquitectura, funciones y mecanismos de protección de los 3 snippets de código desplegados en WordPress/WooCommerce.
Su propósito es capturar atribución First-Party y servir feeds de catálogo y pedidos con **cero sobrecarga en la base de datos de la tienda**.

---

## 📁 Archivos del Módulo

| Archivo | Ubicación en Repo | Responsabilidad Principal |
| :--- | :--- | :--- |
| `Endtropia Traffic & Attribution Tracker.php` | Raíz `/` | Captura de UTMs, GCLID, referrer y dispositivo en cookies first-party sin abrir sesión WooCommerce. |
| `Endtropia Pixel & Consent Manager 2.5.php` | Raíz `/` | Carga asíncrona de tags, Google Consent Mode v2 y disparo de conversiones con Enhanced Conversions. |
| `Endtropia Fast Catalog & Sales Feed Endpoint.php` | Raíz `/` | Endpoints REST de alta velocidad para sincronización de inventario y pedidos con n8n/Supabase. |

---

## 1. Endtropia Traffic & Attribution Tracker

### Objetivo
Rastrear el origen del visitante (First Touch) y el punto de conversión (Last Touch) sin perjudicar el rendimiento de WooCommerce ni inflar la tabla `wp_woocommerce_sessions`.

### Principios Operativos y Protección
1. **Detección Previa de Bots (`es_bot()`):** Si la cabecera `User-Agent` corresponde a un crawler (Googlebot, Bingbot, Yandex, Ahrefs, Semrush, etc.), el script retorna inmediatamente sin ejecutar ninguna operación de cookies ni base de datos.
2. **Cero Sesiones en Visitas Orgánicas / Directas (`tiene_senales_tracking()`):** No se abre sesión de WooCommerce para usuarios anónimos a menos que traigan señales activas (`gclid`, `fbclid`, UTMs o referrer externo).
3. **Persistencia en Cookies First-Party de Larga Duración:**
   - `_endtropia_first_touch`: Almacena el canal original, campaña, término y fecha de primer ingreso (TTL: 90 días).
   - `_endtropia_last_touch`: Sobrescrito en cada nueva sesión para modelar la atribución multitoque.
   - `_endtropia_click_id`: Almacena el `gclid` o `wbraid`/`gbraid` capturado.
4. **Inyección en el Pedido de WooCommerce:**
   - En el hook `woocommerce_checkout_create_order`, los valores de las cookies se persisten en los metadatos del pedido:
     - `_endtropia_first_touch_platform`
     - `_endtropia_last_touch_platform`
     - `_endtropia_gclid`
     - `_endtropia_customer_ip`
     - `_endtropia_device`
     - `_endtropia_days_to_purchase`

---

## 2. Endtropia Pixel & Consent Manager 2.5

### Objetivo
Gestionar el consentimiento del usuario (RGPD / DMA) conforme al **Google Consent Mode v2** y disparar los eventos de comercio electrónico (`view_item`, `add_to_cart`, `purchase`) de forma no bloqueante.

### Funcionalidades Clave
1. **Inicialización por Defecto en Estado 'Denied':**
   - Antes de cargar gtag.js, establece `ad_storage: 'denied'`, `analytics_storage: 'denied'`, `ad_user_data: 'denied'`, `ad_personalization: 'denied'`.
2. **Banner de Consentimiento Ligero:**
   - Renderiza un modal nativo en CSS puro sin dependencias externas (jQuery, React, etc.).
   - Al aceptar, actualiza los permisos en gtag vía `gtag('consent', 'update', {...})`.
3. **Disparo de Conversión en `woocommerce_thankyou`:**
   - Genera el objeto de datos con valor, moneda, ID de transacción, productos comprados e identificadores para **Enhanced Conversions** (email y teléfono normalizados mediante hash SHA-256 en cliente o servidor).

---

## 3. Endtropia Fast Catalog & Sales Feed Endpoint

### Objetivo
Servir a n8n y Supabase el inventario activo de productos y el historial de pedidos de manera ultra-rápida, evitando el overhead de la API REST nativa de WooCommerce (`/wp-json/wc/v3/products`), la cual carga objetos pesados en memoria.

### Optimizaciones Críticas (Regla 4 de AGENTS.md)
1. **Bypass de WC_Product Factory:**
   - En lugar de invocar `wc_get_product($id)` dentro de un bucle (que ejecuta docenas de consultas SQL por cada producto), el endpoint utiliza una **única consulta SQL por lotes** (`$wpdb->get_results`).
2. **Resolución de URLs de Imágenes por Lote:**
   - Todas las imágenes de los productos del lote se resuelven en un solo `IN (...)` sobre `wp_postmeta` y `wp_posts`.
3. **Construcción Directa de Enlaces:**
   - Se construye la URL del producto a partir del slug y la base de permalinks sin invocar `get_permalink()`, ahorrando cómputo de reescrituras de WordPress.
4. **Caché de Transients con Expiración a 1 Hora:**
   - El resultado del feed se almacena en `set_transient('endtropia_fast_feed_page_' . $page, $data, 3600)`.
   - Si el catálogo no ha cambiado, la respuesta se entrega desde la memoria caché de WordPress o Redis en menos de 50 ms.
5. **Autenticación mediante Bearer Token / x-feed-secret:**
   - El acceso al endpoint requiere la cabecera `Authorization: Bearer <ENDTROPIA_FEED_SECRET>` o `x-feed-secret: <ENDTROPIA_FEED_SECRET>`.
   - **Configuración Flexible:** Puede definirse en la cabecera del propio snippet (cero fricción para el cliente, sin requerir FTP ni editar archivos del servidor) o en `wp-config.php` (para entornos empresariales/DevOps con prioridad automática).
   - Verificación resistente a timing attacks mediante `hash_equals()`.

---

## 🔄 Diagrama de Conexión y Flujo de Datos

```mermaid
sequenceDiagram
    autonumber
    actor Cliente as Navegador del Cliente
    participant WP as WordPress / WooCommerce
    participant DB as MariaDB / MySQL
    participant N8N as Workflow n8n
    participant SB as Supabase

    Cliente->>WP: Entrada con ?gclid=XYZ&utm_source=google
    Note over WP: Snippet 1 verifica es_bot() == false
    WP-->>Cliente: Set-Cookie _endtropia_first_touch, _endtropia_click_id
    Cliente->>WP: Finaliza compra en /checkout
    Note over WP: woocommerce_checkout_create_order
    WP->>DB: Guarda pedido con post_meta (_endtropia_*)
    
    rect rgb(20, 30, 45)
        Note over N8N,WP: Sincronización Programada (Cada 15 min)
        N8N->>WP: GET /wp-json/endtropia/v1/orders (Bearer Token)
        WP->>DB: Consulta SQL optimizada sin WC_Order factory
        WP-->>N8N: JSON con pedidos, atribución y metadatos
        N8N->>SB: UPSERT en attribution_orders (idempotencia por order_id)
    end
```

