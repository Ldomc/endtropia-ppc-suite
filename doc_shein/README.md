# Documentación Oficial — SHEIN Open Platform (OpenAPI)

Referencia local extraída del portal oficial `https://open.sheincorp.com` para la futura isla aislada **`src/lib/marketplaces/shein/`** (`M12+`) en Endtropia Hub.

## Índice de Documentos

| Archivo | Contenido | Fuente Oficial |
| :--- | :--- | :--- |
| [auth_and_signature.md](./auth_and_signature.md) | OAuth de tienda (`get-by-token`, doc `3001520`), algoritmo HMAC-SHA256 `x-lt-signature` y descifrado AES-128-CBC de `secretKey` | `apidoc/detail/3001520`, `system/passwdrule`, `system/2169474d...` |
| [products_price_inventory.md](./products_price_inventory.md) | Consulta de catálogo (`3001938`), actualización de precios (`3002105`), consulta de stock (`3001695`), inventario v2 (`3001738`) y árbol completo de endpoints | `apidoc/detail/{3001938,3002105,3001695,3001738}` |
| [orders_and_fulfillment.md](./orders_and_fulfillment.md) | Listado/detalle de pedidos (`3001921`, `3002102`), ventana `UTC+8` de 48h, estados, logística y devoluciones | `apidoc/detail/{3001921,3002102,...}` |
| [webhooks.md](./webhooks.md) | Verificación de firma en callbacks, descifrado AES de `eventData`, 24 IPs oficiales, evento `3000910` (`/product_document_receive_status_notice`) y lista de los 26 webhooks | `msgdoc/detail/3000910`, `system/3b13b1c5...` |

## Dominios Base (Hosts)

| Entorno | Base URL | Uso |
| :--- | :--- | :--- |
| **Producción (Tradicional / Semi-Managed / POP)** | `https://openapi.sheincorp.com` | Llamadas OpenAPI (`/open-api/...`) |
| **Producción (Simple Platform / SHEIN Self-Operated)** | `https://openapi.sheincorp.cn` | Llamadas OpenAPI (`/open-api/...`) |
| **Testing / Sandbox** | `https://openapi-test01.sheincorp.cn` | Pruebas OpenAPI |
| **Portal de Autorización de Tienda** | `https://openapi-sem.sheincorp.com` (test: `openapi-sem-test01.dotfashion.cn`) | **Solo** para enlace de autorización OAuth. Llamar APIs aquí devuelve `code: "20302"` (`"子系统登录重定向"`). |

## Notas Clave para la Implementación en Endtropia Hub (`M12+`)

1. **Aislamiento de credenciales (RLS):** El `appId` y `appSecretKey` de desarrollador residen en `.env.local` (variables de entorno solo de servidor); por cada tienda, guardar `openKeyId` y el `secretKey` **ya descifrado** en `store_marketplace_credentials` (acceso exclusivo admin servidor).
2. **Estándar universal de precios:** Reutilizar `calculateOfferPrice()` (`PVP / (1 - tasa / 100)`) en `src/lib/marketplaces/mirakl/pricing.ts`. Atención en `price/save` (`3002105`): si se omite `specialPrice`, pasa a `0` y vende al `shopPrice`.
3. **Inventario v2 obligatorio:** Usar siempre `/open-api/stock/change-inventory/v2` (`3001738`); la v1 (`/open-api/gsp/goods/change-inventory`) queda deprecada el **2026-12-31**.
