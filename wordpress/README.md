# Endtropia Hub WooCommerce Connector (v3.1.0)

Conector oficial de alta eficiencia para la sincronización de pedidos, atribución First/Last Touch, captura de tokens de click para conversiones offline y rescate comercial entre tiendas WooCommerce y la plataforma **Endtropia Hub**.

---

## 1. Principios de Ingeniería y Calidad

El conector ha sido desarrollado bajo estrictos estándares de ingeniería para tiendas con alto volumen de tráfico y venta online:

1. **Zero-Overhead en Caché de Página:**
   - La inmensa mayoría de plugins de analítica crean cookies de sesión de WooCommerce para cualquier visitante. Esto hace que plugins de caché (*WP Rocket, LiteSpeed Cache, Varnish, Cloudflare*) desactiven la caché de página completa para toda la tienda, disparando el uso de CPU y memoria en hostings compartidos y VPS.
   - **Solución Endtropia:** El conector solo evalúa visitantes que traen señales explícitas de tracking (`has_tracking_signals()`). Si el usuario navega de forma directa o habitual, el conector **no toca la sesión ni emite cookies**, garantizando que la caché siga funcionando a máxima velocidad (TTFB óptimo).

2. **Filtro Antibot Inmediato:**
   - Antes de procesar cualquier lógica, `is_bot()` detecta crawlers, arañas de indexación y herramientas automatizadas (Googlebot, Bingbot, Ahrefs, Semrush, GPTBot, ClaudeBot, curl, etc.) descartándolos sin coste de cómputo en base de datos.

3. **Webhooks Asíncronos No Bloqueantes:**
   - Los eventos de creación (`conversion_insert`) y actualización (`conversion_update`) se despachan mediante `wp_remote_post(..., ['blocking' => false, 'timeout' => 5])`.
   - WordPress no espera la respuesta de Endtropia Hub; entrega la carga al socket del sistema operativo y finaliza de inmediato. **El checkout del comprador no experimenta ni un solo milisegundo de retardo.**

4. **TTL de Sesión Reducido a 48 Horas:**
   - WooCommerce por defecto conserva sesiones inactivas durante semanas, inflando la tabla `wp_woocommerce_sessions` a cientos de megabytes. El conector acorta la vida útil a 48 horas (`wc_session_expiration`), permitiendo que el recolector de basura de WordPress mantenga la base de datos limpia y ligera.

5. **Seguridad y Cero Secretos en Código:**
   - No hay tokens, URLs ni claves en el código fuente. La configuración se delega a constantes en `wp-config.php`.
   - La API REST `/wp-json/endtropia/v1/orders-feed` valida los accesos mediante `hash_equals()`, garantizando inmunidad frente a ataques de temporización (*timing attacks*).

---

## 2. Configuración en `wp-config.php`

Añadir al archivo `wp-config.php` de la tienda (antes de `/* That's all, stop editing! */`):

```php
// Identificador unívoco de la tienda en Endtropia Hub
define('ET_STORE_SLUG', 'movilines'); 

// Endpoint de ingesta del SaaS
define('ET_WEBHOOK_URL', 'https://tu-endtropia-hub.com/api/ingest/orders');

// Secreto compartido para validar los webhooks entrantes (cabecera x-webhook-secret)
define('ET_WEBHOOK_SECRET', 'tu-secreto-de-store_integrations');

// Secreto para autenticar la sincronización periódica del feed (cabecera x-feed-secret)
define('ET_FEED_SECRET', 'tu-secreto-del-feed-woo');
```

---

## 3. Motor de Detección de Orígenes (`detect_origin`)

El algoritmo evalúa la procedencia del usuario siguiendo un orden estricto de precedencia:

```
[Visita] ──► ¿Tiene UTMs? ──► SÍ ──► Marketplaces / Ads / Campaña personalizada
                │
                ▼ NO
         ¿Click ID publicitario? ──► SÍ ──► Google Ads (gclid/gbraid) / Meta (fbclid) / TikTok (ttclid)
                │
                ▼ NO
         ¿HTTP_REFERER externo? ──► SÍ ──► Motores IA / Marketplaces / Google Orgánico / Referral
                │
                ▼ NO
         Directo (Cero huella en sesión)
```

### Clasificación de Canales:

| Tipo | Fuentes / Reglas | Plataforma Asignada | Campo Detalle |
| :--- | :--- | :--- | :--- |
| **Marketplaces** | `idealo`, `pccomponentes`, `mediamarkt`, `kuantokusta`, `miravia`, `amazon`, `carrefour`, `fnac`, `backmarket` (en UTMs o dominio referer) | Nombre oficial (ej. `Idealo`) | Campaña UTM o dominio origen |
| **Motores de IA** | `chatgpt.com`, `openai.com`, `perplexity.ai`, `claude.ai`, `gemini.google.com`, `deepseek.com` | `ChatGPT`, `Perplexity AI`, `Claude AI`, etc. | Dominio referer |
| **Publicidad PPC** | `gclid`, `gbraid`, `wbraid`, o `utm_medium=cpc/shopping/pmax` | `Google Ads` | ID de clic o Campaña |
| **Social Ads** | `fbclid`, o `utm_source=fb/ig/meta/facebook/instagram` | `Meta Ads` | ID de clic o Campaña |
| **Social Ads** | `ttclid` o `utm_source=tiktok` | `TikTok Ads` | ID de clic o Campaña |
| **Social Ads** | `msclkid` o `utm_source=bing/microsoft` | `Microsoft Ads` | ID de clic o Campaña |
| **Buscadores** | Dominio empieza por `google.` sin parámetros de pago | `Google Orgánico` | Vacío |
| **Referral** | Cualquier otro dominio web externo diferente a la tienda | `Referral` | Host exacto (ej. `cetelem.es`, `chollometro.com`) |
| **Campaña libre** | Cualquier otro `utm_source` personalizado (ej. `boletin_navidad`) | Capitalizado dinámico (ej. `Boletin_navidad`) | `Campaña: [utm_campaign]` |
| **Directo** | Sin parámetros, sin referer o navegación interna | `Directo` | Vacío |

---

## 4. Tráfico Procedente de Aplicaciones Móviles

El tráfico originado en smartphones se procesa según la arquitectura del enlace y del sistema operativo:

1. **Apps con Enlaces Patrocinados / Marketplaces (Idealo App, Meta, etc.):**
   - Las aplicaciones comerciales inyectan siempre parámetros UTMs o identificadores de clic en la URL antes de abrir el navegador.
   - **Resultado:** Se atribuyen con **100% de precisión** a la plataforma y campaña correspondiente.

2. **Apps en Android abriendo navegador externo (Chrome):**
   - Android inyecta en la cabecera HTTP el esquema de la aplicación emisora: `android-app://<package_id>`.
   - El conector parsea este valor:
     - `android-app://de.idealo.android` $\to$ Detecta la subcadena `idealo` y lo asigna a **Idealo**.
     - `android-app://com.chollometro` $\to$ Asigna Plataforma: **Referral** y Detalle: `com.chollometro`.

3. **Apps en iOS (iPhone / iPad):**
   - Por políticas de privacidad de Apple, cuando una app abre Safari directamente sin pasar por web intermedia, iOS omite el `HTTP_REFERER`.
   - Si la app abre su navegador interno (*In-App WebView*, ej. Instagram o Facebook), utiliza pasarelas de enlace (*link shims*, ej. `l.instagram.com`), que el conector captura en **Referral** con el host emisor.

4. **Dark Social (Mensajería privada):**
   - Enlaces compartidos en conversaciones privadas de WhatsApp, Telegram o SMS sin parámetros UTM no transmiten información de referer por diseño de privacidad.
   - El conector los clasifica como **Directo**, evitando crear sesiones innecesarias en la base de datos.

---

## 5. Lógica de Atribución First-Touch vs. Last-Touch

| Perspectiva en Hub | Modelo | Qué mide exactamente | Utilidad comercial |
| :--- | :--- | :--- | :--- |
| **`En Entradas`** | **First-Touch** (Primer contacto) | Por dónde **conoció la tienda el usuario por primera vez** (hace días o semanas). | Identifica qué canales y campañas descubren y atraen clientes nuevos al catálogo (Top of Funnel). |
| **`En Compras`** | **Last-Touch** (Último contacto) | Por dónde **volvió a entrar el usuario en el momento exacto en que pagó**. | Identifica qué canales cierran la venta y detecta retornos técnicos desde pasarelas bancarias o financieras (Bottom of Funnel). |

- **First-Touch (Primer Contacto):**
  - La primera vez que el usuario accede desde una fuente externa identificable, se guardan en la sesión de WooCommerce:
    - `et_first_platform`: Canal de entrada.
    - `et_first_detail`: Campaña o referer.
    - `et_first_touch_at`: Marca temporal ISO 8601.
    - `et_landing_page`: Primera URL visitada.
    - `et_device_type`: Dispositivo de captación (`mobile`, `tablet`, `desktop`).
    - UTMs completas (`source`, `medium`, `campaign`).
  - **Inmutabilidad:** Si el usuario regresa en días posteriores por otros canales, `et_first_platform` y `et_first_detail` **no se sobreescriben jamás**.

- **Last-Touch (Último Contacto):**
  - Cada vez que el cliente vuelve a ingresar mediante una fuente externa con señales de tracking, se actualizan `et_last_platform` y `et_last_detail`.

- **Cómputo al Cerrar Pedido:**
  - En `woocommerce_checkout_order_created`, los datos de sesión se transfieren de forma definitiva a los metadatos del pedido:
    - `_et_first_platform`
    - `_et_first_detail`
    - `_et_last_platform`
    - `_et_last_detail`
    - `_et_click_id`: Token real alfanumérico (`gclid`, `gbraid`, `wbraid`, `fbclid`, `ttclid`, `msclkid`).
    - `_et_click_id_type`: Identificador de tipo (`gclid`, `gbraid`, etc.).
    - `_et_days_to_purchase`: Días transcurridos calculados matemáticamente: `(time() - strtotime(first_touch_at)) / 86400`.
    - `_et_device_type`
  - Estos metadatos persisten en la base de datos de WooCommerce (`wp_postmeta` o tablas HPOS) incluso tras la expiración de la sesión del cliente, y son exportados fielmente en `/orders-feed` y en el webhook de ingesta para sincronización directa con APIs de conversión offline (Google Ads `UploadClickConversions` y Meta CAPI).

---

## 6. Endpoints y Sincronización

### Webhook Automático en Tiempo Real
- **Endpoint:** `POST {ET_WEBHOOK_URL}`
- **Cabeceras:** `Content-Type: application/json`, `x-webhook-secret: {ET_WEBHOOK_SECRET}`
- **Eventos:**
  - `conversion_insert`: Disparado en la creación inicial del pedido (incluye atribución, DNI/NIF extraído de múltiples pasarelas, dirección, teléfono y dispositivo).
  - `conversion_update`: Disparado ante cualquier cambio de estado del pedido (`woocommerce_order_status_changed`). No altera los canales de atribución ya registrados en Endtropia Hub.

### Feed REST Paginado
- **Ruta:** `GET /wp-json/endtropia/v1/orders-feed`
- **Cabecera requerida:** `x-feed-secret: {ET_FEED_SECRET}`
- **Parámetros admitidos:**
  - `limit`: Entre 1 y 250 (por defecto 100).
  - `page`: Número de página para paginación incremental.
  - `created_after`: Filtro de fecha en formato `YYYY-MM-DD`.
- **Cabeceras de respuesta:** `X-WP-Total`, `X-WP-TotalPages`, `Cache-Control: no-store, private`.
