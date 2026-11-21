# Mirakl MMP API — Módulo: Picklists

> Documentación detallada con especificación de endpoints, parámetros de consulta, esquemas de datos JSON y ejemplos de integración.
> Total de endpoints documentados: **1**

## Índice de Operaciones

- [**PL11**: `GET /api/picklists`](#pl11-list-picklists) — PL11 - List picklists

---

## PL11 - List picklists

### `GET /api/picklists`

- **Código Mirakl:** `PL11`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/picklists/pl11)

### Descripción y Especificación Técnica

**Call Frequency:** Recommended usage: Every 15 minutesMaximum usage: Every 5 minutes
**Pagination:** This resource supports seek pagination (see documentation)

**Sort fields:** `sort` field can have the following values:- **pickupDate** (Default) - Sort by pickup date (asc by default)

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `pickrun_code` | `query` | No | Pick run code for filtering. |
| `pickup_date_min` | `query` | No | Filter picklists with a pick-up date after the given date. |
| `pickup_date_max` | `query` | No | Filter picklists with a pick-up date before the given date. |
| `picklist_id` | `query` | No | Picklist id for filtering. This parameter can be supplied multiple times (picklist_id=OR01-A&picklist_id=OR02-A...). |
| `picklist_state` | `query` | No | Picklist state for filtering. This parameter can be supplied multiple times (picklist_state=WAITING_PREPARATION&picklist_state=IN_PREPARATION...). |
| `order_line_id` | `query` | No | Order line id for filtering. This parameter can be supplied multiple times (order_line_id=OR01-A-1&order_line_id=OR02-A-1...). |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`PL11_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `data` | `array<PL11_Response_200_Data>` | Page of data |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.date_created` | `string` | Picklist creation date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.id` | `string` | Picklist identifier |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.last_updated` | `string` | Picklist last update date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.order_lines` | `array<PL11_Response_200_Data_OrderLines>` | Picklist order line identifiers |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.picklist_lines` | `array<PL11_Response_200_Data_PicklistLines>` | Picklist lines |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.pickrun_code` | `string` | Pickrun code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.pickup_date` | `string` | Pickup date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.shop_id` | `integer` | Picklist shop identifier |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.state` | `string` | Picklist state

Enum: "NOTHING_TO_PREPARE"``, "WAITING_PREPARATION"``, "IN_PREPARATION"``, "READY_FOR_PICKUP"``, "CLOSED"`` |
| `next_page_token` | `string` | Token to access the next page. Absent if the current page is the last one. |
| `previous_page_token` | `string` | Token to access the previous page. Absent if the current page is the first one. |

### Ejemplo de Petición HTTP

```http
GET /api/picklists
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

