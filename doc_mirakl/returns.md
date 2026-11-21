# Mirakl MMP API — Módulo: Returns

> Documentación detallada con especificación de endpoints, parámetros de consulta, esquemas de datos JSON y ejemplos de integración.
> Total de endpoints documentados: **11**

## Índice de Operaciones

- [**RT01**: `POST /api/returns`](#rt01-create-returns) — RT01 - Create returns
- [**RT04**: `PUT /api/returns`](#rt04-patch-update-returns) — RT04 - Patch update returns
- [**RT11**: `GET /api/returns`](#rt11-list-returns) — RT11 - List returns
- [**RT12**: `GET /api/returns/items_to_return`](#rt12-list-items-to-return) — RT12 - List items to return
- [**RT21**: `PUT /api/returns/accept`](#rt21-accept-or-refuse-a-return-request) — RT21 - Accept or refuse a return request
- [**RT25**: `PUT /api/returns/receive`](#rt25-validate-returns-as-received) — RT25 - Validate returns as received
- [**RT26**: `PUT /api/returns/compliance`](#rt26-mark-a-return-as-compliant-or-non-compliant) — RT26 - Mark a return as compliant or non compliant
- [**RT27**: `PUT /api/returns/close`](#rt27-mark-a-return-as-closed) — RT27 - Mark a return as closed
- [**RT29**: `PUT /api/returns/cancel`](#rt29-mark-a-return-as-canceled) — RT29 - Mark a return as canceled
- [**RT51**: `POST /api/returns/return-labels`](#rt51-create-return-labels) — RT51 - Create return labels
- [**RT52**: `GET /api/returns/return-labels`](#rt52-list-return-labels) — RT52 - List return labels

---

## RT01 - Create returns

### `POST /api/returns`

- **Código Mirakl:** `RT01`
- **Método HTTP:** `POST`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/returns/rt01)

### Descripción y Especificación Técnica

**Description:** Limited to 200 returns at a time

**Call Frequency:** Recommended usage: At each customer return requestMaximum usage: At each customer return request
**Read More:** - More context

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`RT01_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `return_errors` | `array<RT01_Response_200_ReturnErrors>` | Return creation errors |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_errors.message` | `string` | Return creation error message |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_errors.order_commercial_id` | `string` | Order commercial id of failed return creations |
| `return_success` | `array<RT01_Response_200_ReturnSuccess>` | Return creation success |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.date_created` | `string` | Return creation date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.description` | `string` | Description |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.documents` | `array<RT01_Response_200_ReturnSuccess_Documents>` | Return documents |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.id` | `string` | Return id |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.label_url` | `string` | Label URL |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.last_updated` | `string` | Return last updated date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.method_code` | `string` | Return method code

Enum: "RETURN_METHOD_BY_MAIL"``, "RETURN_METHOD_DROP_OFF_POINT"``, "RETURN_METHOD_HOME_PICKUP"``, "RETURN_METHOD_IN_STORE"``, "RETURN_METHOD_RETURNLESS"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.order_commercial_id` | `string` | Order commercial id |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.order_id` | `string` | Order id |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.reason_code` | `string` | Return reason code

Enum: "RETURN_BROKEN_ITEM"``, "RETURN_CHANGED_MIND"``, "RETURN_COUNTERFEIT_ITEM"``, "RETURN_DAMAGED_PACKAGING"``, "RETURN_DEFECTIVE_ITEM"``, "RETURN_DELIVERED_PRODUCT_DIFFERENT"``, "RETURN_MISSING_ITEM"``, "RETURN_OTHER"``, "RETURN_CM_DONT_WANT"``, "RETURN_CM_DONT_LIKE"``, "RETURN_CM_QUALITY"``, "RETURN_DPD_WRONG_SIZE"``, "RETURN_DPD_WRONG_COLOR"``, "RETURN_DEFECTIVE_ON_ARRIVAL"``, "RETURN_PRODUCT_DOES_NOT_FIT"``, "RETURN_PDNT_TOO_BIG"``, "RETURN_PDNT_TOO_SMALL"``, "RETURN_INACCURATE_ITEM_DESCRIPTION"``, "RETURN_WARRANTY"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.rejection_reason_code` | `string` | Return rejection reason code

Enum: "RETURN_REJECTION_NOT_ELIGIBLE"``, "RETURN_REJECTION_NOT_NEEDED"``, "RETURN_REJECTION_WINDOW_CLOSED"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.return_address` | `RT01_Response_200_ReturnSuccess_ReturnAddress` | The address where items must be returned |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.return_lines` | `array<RT01_Response_200_ReturnSuccess_ReturnLines>` | Return lines |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.rma` | `string` | Return RMA |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.state` | `string` | Return state

Enum: "WAITING_ACCEPTANCE"``, "IN_PROGRESS"``, "REFUSED"``, "RECEIVED"``, "NO_RECEPTION"``, "CLOSED"``, "CANCELED"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.tracking` | `RT01_Response_200_ReturnSuccess_Tracking` | Return tracking details |

### Ejemplo de Petición HTTP

```http
POST /api/returns
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## RT04 - Patch update returns

### `PUT /api/returns`

- **Código Mirakl:** `RT04`
- **Método HTTP:** `PUT`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/returns/rt04)

### Descripción y Especificación Técnica

**Call Frequency:** Recommended usage: At each update of one or multiple returnsMaximum usage: At each update of one or multiple returns

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`RT04_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `return_errors` | `array<RT04_Response_200_ReturnErrors>` | Returns update errors |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_errors.id` | `string` | Return id |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_errors.message` | `string` | Error message |
| `return_success` | `array<RT04_Response_200_ReturnSuccess>` | Returns update success |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.date_created` | `string` | Return creation date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.description` | `string` | Description |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.documents` | `array<RT04_Response_200_ReturnSuccess_Documents>` | Return documents |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.id` | `string` | Return id |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.label_url` | `string` | Label URL |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.last_updated` | `string` | Return last updated date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.method_code` | `string` | Return method code

Enum: "RETURN_METHOD_BY_MAIL"``, "RETURN_METHOD_DROP_OFF_POINT"``, "RETURN_METHOD_HOME_PICKUP"``, "RETURN_METHOD_IN_STORE"``, "RETURN_METHOD_RETURNLESS"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.order_commercial_id` | `string` | Order commercial id |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.order_id` | `string` | Order id |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.reason_code` | `string` | Return reason code

Enum: "RETURN_BROKEN_ITEM"``, "RETURN_CHANGED_MIND"``, "RETURN_COUNTERFEIT_ITEM"``, "RETURN_DAMAGED_PACKAGING"``, "RETURN_DEFECTIVE_ITEM"``, "RETURN_DELIVERED_PRODUCT_DIFFERENT"``, "RETURN_MISSING_ITEM"``, "RETURN_OTHER"``, "RETURN_CM_DONT_WANT"``, "RETURN_CM_DONT_LIKE"``, "RETURN_CM_QUALITY"``, "RETURN_DPD_WRONG_SIZE"``, "RETURN_DPD_WRONG_COLOR"``, "RETURN_DEFECTIVE_ON_ARRIVAL"``, "RETURN_PRODUCT_DOES_NOT_FIT"``, "RETURN_PDNT_TOO_BIG"``, "RETURN_PDNT_TOO_SMALL"``, "RETURN_INACCURATE_ITEM_DESCRIPTION"``, "RETURN_WARRANTY"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.rejection_reason_code` | `string` | Return rejection reason code

Enum: "RETURN_REJECTION_NOT_ELIGIBLE"``, "RETURN_REJECTION_NOT_NEEDED"``, "RETURN_REJECTION_WINDOW_CLOSED"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.return_address` | `RT04_Response_200_ReturnSuccess_ReturnAddress` | The address where items must be returned |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.return_lines` | `array<RT04_Response_200_ReturnSuccess_ReturnLines>` | Return lines |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.rma` | `string` | Return RMA |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.state` | `string` | Return state

Enum: "WAITING_ACCEPTANCE"``, "IN_PROGRESS"``, "REFUSED"``, "RECEIVED"``, "NO_RECEPTION"``, "CLOSED"``, "CANCELED"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.tracking` | `RT04_Response_200_ReturnSuccess_Tracking` | Return tracking details |

### Ejemplo de Petición HTTP

```http
PUT /api/returns
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## RT11 - List returns

### `GET /api/returns`

- **Código Mirakl:** `RT11`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/returns/rt11)

### Descripción y Especificación Técnica

**Call Frequency:** Recommended usage: Every 15 minutesMaximum usage: Every 5 minutes
**Pagination:** This resource supports seek pagination (see documentation)

**Sort fields:** `sort` field can have the following values:- **date_created** (Default) - Sort by return date creation (asc by default)

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `return_id` | `query` | No | Return id for filtering. This parameter can be supplied multiple times (return_id=58fd00d1-4ea4-453e-9a56-ec28c5c156ea&return_id=3071c162-dcd9-414b-a39d-ac3165f29453...). |
| `return_state` | `query` | No | Return state for filtering. This parameter can be supplied multiple times (return_state=WAITING_ACCEPTANCE&return_state=IN_PROGRESS...). |
| `return_creation_date_from` | `query` | No | Filter returns with a creation date after the given date. |
| `return_creation_date_to` | `query` | No | Filter returns with a creation date before the given date. |
| `return_last_updated_from` | `query` | No | Filter returns updated after the given date. |
| `return_last_updated_to` | `query` | No | Filter returns updated before the given date. |
| `order_commercial_id` | `query` | No | Order commercial id for filtering. This parameter can be supplied multiple times (order_commercial_id=OR01-A&order_commercial_id=OR02-A...). |
| `order_line_id` | `query` | No | Order line id for filtering. This parameter can be supplied multiple times (order_line_id=OR01-A-1&order_line_id=OR02-A-1...). |
| `return_rma` | `query` | No | Return RMA for filtering. This parameter can be supplied multiple times (return_rma=RMA-1&return_rma=RMA-2...). |
| `customer_id` | `query` | No | Customer id for filtering. This parameter can be supplied multiple times (customer_id=id1&customer_id=id2...). |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`RT11_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `data` | `array<RT11_Response_200_Data>` | Page of data |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.date_created` | `string` | Return creation date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.description` | `string` | Description |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.documents` | `array<RT11_Response_200_Data_Documents>` | Return documents |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.id` | `string` | Return id |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.label_url` | `string` | Label URL |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.last_updated` | `string` | Return last updated date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.method_code` | `string` | Return method code

Enum: "RETURN_METHOD_BY_MAIL"``, "RETURN_METHOD_DROP_OFF_POINT"``, "RETURN_METHOD_HOME_PICKUP"``, "RETURN_METHOD_IN_STORE"``, "RETURN_METHOD_RETURNLESS"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.order_commercial_id` | `string` | Order commercial id |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.order_id` | `string` | Order id |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.reason_code` | `string` | Return reason code

Enum: "RETURN_BROKEN_ITEM"``, "RETURN_CHANGED_MIND"``, "RETURN_COUNTERFEIT_ITEM"``, "RETURN_DAMAGED_PACKAGING"``, "RETURN_DEFECTIVE_ITEM"``, "RETURN_DELIVERED_PRODUCT_DIFFERENT"``, "RETURN_MISSING_ITEM"``, "RETURN_OTHER"``, "RETURN_CM_DONT_WANT"``, "RETURN_CM_DONT_LIKE"``, "RETURN_CM_QUALITY"``, "RETURN_DPD_WRONG_SIZE"``, "RETURN_DPD_WRONG_COLOR"``, "RETURN_DEFECTIVE_ON_ARRIVAL"``, "RETURN_PRODUCT_DOES_NOT_FIT"``, "RETURN_PDNT_TOO_BIG"``, "RETURN_PDNT_TOO_SMALL"``, "RETURN_INACCURATE_ITEM_DESCRIPTION"``, "RETURN_WARRANTY"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.rejection_reason_code` | `string` | Return rejection reason code

Enum: "RETURN_REJECTION_NOT_ELIGIBLE"``, "RETURN_REJECTION_NOT_NEEDED"``, "RETURN_REJECTION_WINDOW_CLOSED"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.return_address` | `RT11_Response_200_Data_ReturnAddress` | The address where items must be returned |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.return_lines` | `array<RT11_Response_200_Data_ReturnLines>` | Return lines |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.rma` | `string` | Return RMA |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.state` | `string` | Return state

Enum: "WAITING_ACCEPTANCE"``, "IN_PROGRESS"``, "REFUSED"``, "RECEIVED"``, "NO_RECEPTION"``, "CLOSED"``, "CANCELED"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.tracking` | `RT11_Response_200_Data_Tracking` | Return tracking details |
| `next_page_token` | `string` | Token to access the next page. Absent if the current page is the last one. |
| `previous_page_token` | `string` | Token to access the previous page. Absent if the current page is the first one. |

### Ejemplo de Petición HTTP

```http
GET /api/returns
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## RT12 - List items to return

### `GET /api/returns/items_to_return`

- **Código Mirakl:** `RT12`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/returns/rt12)

### Descripción y Especificación Técnica

**Call Frequency:** Recommended usage: At each customer return requestMaximum usage: At each customer return request
**Read More:** - More context

**Pagination:** This resource supports seek pagination (see documentation)

**Sort fields:** `sort` field can have the following values:- **order_line_id** (Default) - Sort by order line id (asc by default)

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `order_commercial_id` | `query` | No | Order commercial id for filtering. This parameter can be supplied multiple times (order_commercial_id=OR01-A&order_commercial_id=OR02-A...). |
| `order_line_id` | `query` | No | Order line id for filtering. This parameter can be supplied multiple times (order_line_id=OR01-A-1&order_line_id=OR02-A-1...). |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`RT12_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `data` | `array<RT12_Response_200_Data>` | Page of data |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.available_return_methods` | `array` | Available return methods to return items |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.available_return_reasons` | `array` | Available return reasons to return items |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.order_commercial_id` | `string` | Order commercial id |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.order_line_id` | `string` | Order line id |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.return_window` | `integer` | Items must be returned during the return window |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.return_window_end_date` | `string` | Return window end date for the items of the order line |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.return_window_start_date` | `string` | Return window start date for the items of the order line |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.returnable_quantity` | `integer` | Item quantity available to be returned |
| `next_page_token` | `string` | Token to access the next page. Absent if the current page is the last one. |
| `previous_page_token` | `string` | Token to access the previous page. Absent if the current page is the first one. |

### Ejemplo de Petición HTTP

```http
GET /api/returns/items_to_return
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## RT21 - Accept or refuse a return request

### `PUT /api/returns/accept`

- **Código Mirakl:** `RT21`
- **Método HTTP:** `PUT`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/returns/rt21)

### Descripción y Especificación Técnica

**Description:** Limited to 100 returns at a time

**Call Frequency:** Recommended usage: At each acceptance or refusal decision for one or multiple returnsMaximum usage: At each acceptance or refusal decision for one or multiple returns
**Read More:** - More context

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`RT21_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `return_errors` | `array<RT21_Response_200_ReturnErrors>` | Returns update errors |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_errors.id` | `string` | Return id |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_errors.message` | `string` | Error message |
| `return_success` | `array<RT21_Response_200_ReturnSuccess>` | Returns update success |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.id` | `string` | Return id, must be a valid UUID |

### Ejemplo de Petición HTTP

```http
PUT /api/returns/accept
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## RT25 - Validate returns as received

### `PUT /api/returns/receive`

- **Código Mirakl:** `RT25`
- **Método HTTP:** `PUT`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/returns/rt25)

### Descripción y Especificación Técnica

**Description:** Limited to 100 returns at a time

Error CodesCodeDescription`RETURN_DUPLICATE_ID`The returns list contains duplicate return IDs`RETURN_HANDLED_BY_OPERATOR`This return is handled by the operator and cannot be managed by the shop`RETURN_INVALID_STATE`The return is not in the expected state for this operation`RETURN_NOT_ENABLED`Returns are not enabled`RETURN_NOT_FOUND`The requested return does not exist`VALIDATION_ERROR`Input validation failed
**Call Frequency:** Recommended usage: At each receipt of one or multiple returnsMaximum usage: At each receipt of one or multiple returns

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`RT25_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `return_errors` | `array<RT25_Response_200_ReturnErrors>` | Returns update errors |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_errors.code` | `string` | Stable, machine-readable error code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_errors.id` | `string` | Return id |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_errors.message` | `string` | Error message |
| `return_success` | `array<RT25_Response_200_ReturnSuccess>` | Returns update success |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.id` | `string` | Return id, must be a valid UUID |

### Ejemplo de Petición HTTP

```http
PUT /api/returns/receive
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## RT26 - Mark a return as compliant or non compliant

### `PUT /api/returns/compliance`

- **Código Mirakl:** `RT26`
- **Método HTTP:** `PUT`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/returns/rt26)

### Descripción y Especificación Técnica

**Description:** Limited to 100 returns at a time

**Call Frequency:** Recommended usage: At each compliance decision for one or multiple returnsMaximum usage: At each compliance decision for one or multiple returns

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`RT26_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `return_errors` | `array<RT26_Response_200_ReturnErrors>` | Returns update errors |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_errors.id` | `string` | Return id |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_errors.message` | `string` | Error message |
| `return_success` | `array<RT26_Response_200_ReturnSuccess>` | Returns update success |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.id` | `string` | Return id, must be a valid UUID |

### Ejemplo de Petición HTTP

```http
PUT /api/returns/compliance
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## RT27 - Mark a return as closed

### `PUT /api/returns/close`

- **Código Mirakl:** `RT27`
- **Método HTTP:** `PUT`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/returns/rt27)

### Descripción y Especificación Técnica

**Description:** Limited to 100 returns at a time

Error CodesCodeDescription`RETURN_COMPLIANCE_CHECK_REQUIRED`The compliance check must be completed before the return can be closed`RETURN_DUPLICATE_ID`The returns list contains duplicate return IDs`RETURN_HANDLED_BY_OPERATOR`This return is handled by the operator and cannot be managed by the shop`RETURN_INVALID_STATE`The return is not in the expected state for this operation`RETURN_NOT_ENABLED`Returns are not enabled`RETURN_NOT_FOUND`The requested return does not exist`VALIDATION_ERROR`Input validation failed
**Call Frequency:** Recommended usage: At each closure of one or multiple returnsMaximum usage: At each closure of one or multiple returns

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`RT27_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `return_errors` | `array<RT27_Response_200_ReturnErrors>` | Returns update errors |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_errors.code` | `string` | Stable, machine-readable error code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_errors.id` | `string` | Return id |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_errors.message` | `string` | Error message |
| `return_success` | `array<RT27_Response_200_ReturnSuccess>` | Returns update success |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.id` | `string` | Return id, must be a valid UUID |

### Ejemplo de Petición HTTP

```http
PUT /api/returns/close
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## RT29 - Mark a return as canceled

### `PUT /api/returns/cancel`

- **Código Mirakl:** `RT29`
- **Método HTTP:** `PUT`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/returns/rt29)

### Descripción y Especificación Técnica

**Description:** Limited to 100 returns at a time

**Call Frequency:** Recommended usage: At each cancellation of one or multiple returnsMaximum usage: At each cancellation of one or multiple returns

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`RT29_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `return_errors` | `array<RT29_Response_200_ReturnErrors>` | Returns update errors |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_errors.id` | `string` | Return id |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_errors.message` | `string` | Error message |
| `return_success` | `array<RT29_Response_200_ReturnSuccess>` | Returns update success |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_success.id` | `string` | Return id, must be a valid UUID |

### Ejemplo de Petición HTTP

```http
PUT /api/returns/cancel
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## RT51 - Create return labels

### `POST /api/returns/return-labels`

- **Código Mirakl:** `RT51`
- **Método HTTP:** `POST`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/returns/rt51)

### Descripción y Especificación Técnica

**Description:** Generate return labels for a given list of return IDs

**Call Frequency:** Recommended usage: At each customer return label requestMaximum usage: At each customer return label request

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`RT51_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `return_label_errors` | `array<RT51_Response_200_ReturnLabelErrors>` | Returns for which label creation failed, with per-item error messages |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_label_errors.error_message` | `string` | Error description |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_label_errors.return_id` | `string` | Return ID |
| `return_label_successes` | `array<RT51_Response_200_ReturnLabelSuccesses>` | Returns for which a label was successfully created |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_label_successes.return_id` | `string` | Return ID |

### Ejemplo de Petición HTTP

```http
POST /api/returns/return-labels
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## RT52 - List return labels

### `GET /api/returns/return-labels`

- **Código Mirakl:** `RT52`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/returns/rt52)

### Descripción y Especificación Técnica

**Description:** Retrieve the list of the return label requests along with their details and states

**Call Frequency:** Recommended usage: At each customer return label requestMaximum usage: At each customer return label request
**Pagination:** This resource supports seek pagination (see documentation)

**Sort fields:** `sort` field can have the following values:- **date_created** (Default) - Sort by label creation date (asc by default)

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `return_id` | `query` | No | Return id for filtering. This parameter can be supplied multiple times (return_id=58fd00d1-4ea4-453e-9a56-ec28c5c156ea&return_id=3071c162-dcd9-414b-a39d-ac3165f29453...). Limited to 100 values. |
| `label_state` | `query` | No | Return label state for filtering. This parameter can be supplied multiple times (label_state=PENDING&label_state=CREATED...) |
| `date_created_from` | `query` | No | Filter labels created on or after the given date. |
| `date_created_to` | `query` | No | Filter labels created on or before the given date. |
| `last_updated_from` | `query` | No | Filter labels last updated on or after the given date. |
| `last_updated_to` | `query` | No | Filter labels last updated on or before the given date. |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`RT52_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `data` | `array<RT52_Response_200_Data>` | Page of data |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.date_created` | `string` | Return label creation date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.errors` | `array<RT52_Response_200_Data_Errors>` | Specific information related to the state of the label. Available only when label_state is FAILED |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.estimated_cost` | `RT52_Response_200_Data_EstimatedCost` | Estimated cost of the label from the carrier |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.files` | `RT52_Response_200_Data_Files` | Container for label file(s) |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.label_state` | `string` | Current state of the label

Enum: "PENDING"``, "CREATED"``, "FAILED"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.last_updated` | `string` | Return label last updated date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.return_id` | `string` | Return ID |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.tracking` | `RT52_Response_200_Data_Tracking` | Return label tracking details |
| `next_page_token` | `string` | Token to access the next page. Absent if the current page is the last one. |
| `previous_page_token` | `string` | Token to access the previous page. Absent if the current page is the first one. |

### Ejemplo de Petición HTTP

```http
GET /api/returns/return-labels
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

