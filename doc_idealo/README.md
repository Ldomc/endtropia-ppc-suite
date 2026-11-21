# Documentación de la API Idealo Partner Web Service (PWS 2.0)

Fuente oficial descargada y actualizada desde: [idealo.github.io/partner-web-service/docs/v2/](https://idealo.github.io/partner-web-service/docs/v2/)

## Resumen para Endtropia Hub
Idealo Partner Web Service 2.0 (PWS 2.0) es la API REST oficial de Idealo para la gestión en tiempo real del inventario, catálogo, ofertas, precios y disponibilidad.
En Endtropia Hub se utiliza para:
- Publicación y actualización rápida de precios y stock (`PATCH` / `PUT`).
- Mapeo de condiciones (`NEW`, `REFURBISHED`, `USED`, `AS_NEW`).
- Retirada instantánea de productos sin stock (`DELETE`).

## Autenticación (OAuth 2.0 Client Credentials)
Idealo utiliza OAuth 2.0 con flujo de credenciales de cliente (`client_credentials`):

1. **Obtener credenciales:** En el panel de Idealo Business: [business.idealo.com/direct/shops/settings/api-clients](https://business.idealo.com/direct/shops/settings/api-clients)
2. **Solicitar Access Token:**
```http
POST /mer/businessaccount/api/v1/oauth/token HTTP/1.1
Host: api.idealo.com
Authorization: Basic <base64(client_id:client_secret)>
Content-Type: application/x-www-form-urlencoded

grant_type=client_credentials
```

3. **Respuesta con Access Token (JWT):**
```json
{
  "access_token": "eyJraWQiOiJrMSIs...",
  "token_type": "bearer",
  "expires_in": 3600,
  "scope": "PARTNERWEBSERVICE:READ_OFFER, PARTNERWEBSERVICE:DELETE_OFFER, PARTNERWEBSERVICE:UPDATE_OFFERTIMESTAMP",
  "shop_id": 123456
}
```

4. **Renovación:** El token tiene una vida útil de **3600 segundos (1 hora)**. Antes de que expire, la integración debe solicitar uno nuevo.

## Límites Técnicos (Rate Limits & Size Limits)
- **Límite de peticiones:** Máximo **30.000 peticiones por minuto** (`X-RateLimit-Limit: 30000;w=60`). Si se excede, devuelve `429 Too Many Requests`.
- **Límite de tamaño:** Máximo **395 KB** por cuerpo de mensaje. Si se excede, devuelve `413 Content Too Large`.
- **Normalización de URL:** Las URLs no deben contener punto y coma (`;`), barra invertida (`\`), barra codificada (`%2F`) ni caracteres nulos.

## Formato de Errores Estándar
La API responde con una estructura JSON con `generalErrors` y `fieldErrors`:
```json
{
  "fieldErrors": [
    {
      "field": "price",
      "message": "Price has to be provided in format ^\\d{1,9}\\.\\d{2}$"
    }
  ],
  "generalErrors": [
    "Sku in url path (SKU-1) differs from sku in request body (SKU-2)!"
  ]
}
```

## Estructura de Documentación Local en `doc_idealo/`
- [**offers_api.md**](./offers_api.md) — Documentación de los 5 endpoints REST (`GET`, `PUT`, `PATCH`, `DELETE`, `DELETE All`).
- [**offer_fields_reference.md**](./offer_fields_reference.md) — Referencia de los 42+ campos del catálogo, campos obligatorios y enums.
- [**schema.json**](./schema.json) — Esquema JSON Schema oficial v2 de Idealo para validación de ofertas.
- [**idealo_pws_v2.html**](./idealo_pws_v2.html) — Página web oficial descargada con estilos y formato original.

## Historial de Cambios Oficial (Change Log)

| Fecha | Modificación |
| :---: | :--- |
| 2024-11-18 | Included 409 response during delete-all operation |
| 2024-10-02 | Added information about new fields: condition and conditionType; deprecated field: used |
| 2024-09-24 | Included request size limit information |
| 2024-09-11 | Included rate limit information |
| 2024-04-10 | Removed UPDATE Timestamp endpoint |
| 2024-03-04 | Updated description for formerPrice |
| 2024-02-07 | Added information about field: formerPrice |
| 2023-01-25 | Deprecated UPDATE Timestamp endpoint |
| 2023-01-04 | Removed direct checkout related attributes |
| 2021-10-19 | Put example strings in quotes |
| 2021-09-02 | Removed field length restrictions from docs |
| 2021-06-14 | Added examples of JSON payload in error responses |
| 2021-04-01 | Added information about new field: energyLabels |
| 2021-02-25 | Added information about new field: dynamicProductAttributes |
| 2020-04-02 | Added information about new field: maxOrderProcessingTime |
| 2020-03-03 | Added positive price field requirement |
| 2020-02-11 | Added authorization headers to request examples |
| 2019-10-30 | Removed documentation for lenses and tyres as they cannot be used at the moment |
| 2019-05-10 | Added PATCH request section |

