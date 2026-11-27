# SHEIN Open Platform — Autorización, Firma HMAC y Descifrado AES

Fuentes oficiales:
- Doc `3001520` (`https://open.sheincorp.com/documents/apidoc/detail/3001520`, act. `2025-12-26`)
- Reglas de firma (`https://open.sheincorp.com/documents/system/passwdrule`)
- Manual de autorización de tienda (`https://open.sheincorp.com/documents/system/2169474d-1d4a-41a9-b9fd-427f63f54a63`)

---

## 1. Flujo de Autorización de Tienda

1. Construir enlace en `https://openapi-sem.sheincorp.com` (test: `openapi-sem-test01.dotfashion.cn`) con `appid`, `redirectUrl` (**codificada en Base64**) y `state`.
2. La cuenta **principal** del vendedor aprueba (subcuentas no pueden) y redirige a `redirectUrl?appid=...&tempToken=...&state=...`.
3. El backend canjea `tempToken` (válido **5–10 min**) mediante `POST /open-api/auth/get-by-token`, firmado con el **`appId` + `appSecretKey`** de la aplicación.
4. Descifrar `info.secretKey` con `AES/CBC/PKCS5Padding` usando `appSecretKey`.
5. Consultar información de tienda con `POST /open-api/openapi-business-backend/query-store-info` (`3001499`) para obtener `storeName`, `storeStatus` y `supplierId`.

---

## 2. Canje de Token: `POST /open-api/auth/get-by-token` (`3001520`)

- **Modos soportados:** Self-operated, Fully-managed, Shein-operated, Semi-managed, POP.
- **Límite QPS:** `40` QPS por desarrollador.

### Headers obligatorios
| Header | Tipo | Req | Descripción |
| :--- | :--- | :--- | :--- |
| `x-lt-appid` | string | Sí | `appid` de desarrollador (específico de `get-by-token`; el resto de endpoints usan `x-lt-openKeyId`) |
| `x-lt-timestamp` | string | Sí | Timestamp Unix en **milisegundos** (ventana de 5 min) |
| `x-lt-signature` | string | Sí | Firma generada con **`appId` + `appSecretKey`** |
| `Content-Type` | string | Sí | `application/json;charset=UTF-8` |
| `language` | string | No | Idioma de errores: `en`, `fr`, `es`, `de`, `zh-cn` (defecto), `th`, `pt-br`, `ja` |

### Request Body
```json
{
  "tempToken": "de723b1c-210b-4ecc-8da4-5f1da6ea0a9b"
}
```

### Response Body (`code === "0"`)
| Campo | Tipo | Req | Descripción |
| :--- | :--- | :--- | :--- |
| `code` | string | Sí | `"0"` indica éxito |
| `msg` | string | No | `"OK"` |
| `info.openKeyId` | string | Sí | Identificador de tienda+app (permanente salvo revocación/reautorización) |
| `info.secretKey` | string | Sí | `secretKey` cifrado con AES-128-CBC (descifrar con `appSecretKey`) |
| `info.appid` | string | Sí | `appId` de desarrollador |
| `info.state` | string | No | Valor `state` enviado en el enlace OAuth |
| `info.supplierId` | integer | Sí | ID de comerciante en SHEIN |
| `info.supplierSource` | integer | No | Tipo de fuente interno (se puede ignorar) |
| `info.supplierBusinessMode` | string | No | Modo especial: `POP-US`, `POP-GLOBAL`, `SFS` |
| `traceId` | string | No | Trace ID único de petición |

### Códigos de Error de Autenticación
- `33051002`: `tempToken` caducado/nulo, `appid` distinto o reautorización en curso.
- `openapi00001`: Firma incorrecta, cabeceras anómalas o timestamp caducado (> 5 min).
- `openapi00002`: IP del servidor fuera de la whitelist del portal de desarrolladores.
- `openapi00003`: App sin permiso en el endpoint, path incorrecto o cuenta deshabilitada.
- `openapi00004`: Clave de tienda caducada; requiere reautorizar (`openKeyId` se conserva, `secretKey` rota).

---

## 3. Algoritmo de Firma (`x-lt-signature`)

Válido para llamadas OpenAPI (`id = openKeyId`, `secret = secretKey` descifrado) y para `get-by-token` / Webhooks (`id = appId`, `secret = appSecretKey`):

1. `VALUE = id + "&" + timestampMs + "&" + apiPath` *(ej: `"/open-api/order/order-list"`)*
2. `randomKey` = string alfanumérico aleatorio de **5 caracteres** *(ej: `"ab12c"`)*
3. `KEY = secret + randomKey`
4. `hexDigest = HMAC_SHA256(key = UTF8(KEY), message = UTF8(VALUE)).toLowerCaseHex()`
5. `base64Hex = Base64Encode(UTF8(hexDigest))` *(**Crítico:** se codifica en Base64 el texto hexadecimal ASCII en minúsculas, NO los bytes binarios del digest)*
6. `x-lt-signature = randomKey + base64Hex`

---

## 4. Descifrado AES (`info.secretKey` y Webhook `eventData`)

- **Algoritmo:** `AES/CBC/PKCS5Padding` (`aes-128-cbc`, clave de 128 bits / 16 bytes)
- **Clave AES:** Primeros **16 bytes UTF-8** de `APP_SECRET_KEY`
- **IV fijo oficial:** Primeros **16 bytes UTF-8** de `"space-station-default-iv"` → `"space-station-de"`
- **Entrada:** texto cifrado decodificado desde Base64 → salida UTF-8 en texto plano.
