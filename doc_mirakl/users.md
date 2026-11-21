# Mirakl MMP API — Módulo: Users

> Documentación detallada con especificación de endpoints, parámetros de consulta, esquemas de datos JSON y ejemplos de integración.
> Total de endpoints documentados: **1**

## Índice de Operaciones

- [**RO02**: `GET /api/users/shops/roles`](#ro02-list-shop-roles) — RO02 - List shop roles

---

## RO02 - List shop roles

### `GET /api/users/shops/roles`

- **Código Mirakl:** `RO02`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/users/ro02)

### Descripción y Especificación Técnica

**Call Frequency:** Recommended usage: On each user role viewMaximum usage: On each user role view
**Read More:** - More context

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`RO02_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `roles` | `array<RO02_Response_200_Roles>` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `roles.code` | `string` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `roles.description` | `string` | - |

### Ejemplo de Petición HTTP

```http
GET /api/users/shops/roles
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

