# Mirakl MMP API — Módulo: Orders

> Documentación detallada con especificación de endpoints, parámetros de consulta, esquemas de datos JSON y ejemplos de integración.
> Total de endpoints documentados: **24**

## Índice de Operaciones

- [**OR04**: `PUT /api/orders`](#or04-patch-update-orders) — OR04 - Patch update orders
- [**OR11**: `GET /api/orders`](#or11-list-orders-with-pagination) — OR11 - List orders with pagination
- [**OR07**: `PUT /api/orders/shipping_from`](#or07-update-order-line-shipping-origin) — OR07 - Update order line shipping origin
- [**OR13**: `POST /api/orders/async-export`](#or13-export-orders-asynchronously) — OR13 - Export orders asynchronously
- [**OR14**: `GET /api/orders/async-export/status/{tracking_id}`](#or14-get-the-status-of-an-asynchronous-order-export-) — OR14 - Get the status of an asynchronous order export.
- [**OR15**: `GET /dynamic-url/The+URL+is+retrieved+from+OR14+output/OR15`](#or15-retrieve-order-export-files-once-asynchronous-export-is-complete-or13-) — OR15 - Retrieve order export files once asynchronous export is complete (OR13).
- [**OR21**: `PUT /api/orders/{order_id}/accept`](#or21-accept-or-refuse-order-lines) — OR21 - Accept or refuse order lines
- [**OR23**: `PUT /api/orders/{order_id}/tracking`](#or23-update-carrier-tracking-information-for-a-specific-order) — OR23 - Update carrier tracking information for a specific order
- [**OR24**: `PUT /api/orders/{order_id}/ship`](#or24-validate-the-shipment-of-an-order) — OR24 - Validate the shipment of an order
- [**OR28**: `PUT /api/orders/refund`](#or28-perform-refunds-on-order-lines) — OR28 - Perform refunds on order lines
- [**OR29**: `PUT /api/orders/{order_id}/cancel`](#or29-perform-a-full-cancelation-of-an-order) — OR29 - Perform a full cancelation of an order
- [**OR30**: `PUT /api/orders/cancel`](#or30-perform-cancelations-on-order-lines) — OR30 - Perform cancelations on order lines
- [**OR31**: `PUT /api/orders/{order_id}/additional_fields`](#or31-update-the-custom-fields-of-an-order-and-its-order-lines) — OR31 - Update the custom fields of an order and its order lines
- [**OR32**: `PUT /api/orders/adjust`](#or32-adjust-order-line) — OR32 - Adjust order line
- [**OR33**: `PUT /api/orders/{order_id}/cancel-order-lines`](#or33-fully-cancel-a-list-of-order-lines-of-an-order) — OR33 - Fully cancel a list of order lines of an order
- [**OR51**: `GET /api/orders/{order_id}/evaluation`](#or51-get-the-evaluation-of-an-order) — OR51 - Get the evaluation of an order
- [**OR72**: `GET /api/orders/documents`](#or72-lists-order-s-documents) — OR72 - Lists order's documents
- [**OR73**: `GET /api/orders/documents/download`](#or73-download-one-or-multiple-documents-attached-to-one-or-multiple-orders) — OR73 - Download one or multiple documents attached to one or multiple orders
- [**OR74**: `POST /api/orders/{order_id}/documents`](#or74-upload-documents-to-attach-to-an-order) — OR74 - Upload documents to attach to an order
- [**OR75**: `GET /api/orders/taxes`](#or75-list-all-the-order-taxes-available-on-the-platform) — OR75 - List all the order taxes available on the platform
- [**OR76**: `DELETE /api/orders/documents/{document_id}`](#or76-delete-an-order-document) — OR76 - Delete an order document
- [**OR12**: `GET /api/orders/{order_id}`](#or12-get-information-about-an-order) — OR12 - Get information about an order
- [**OR26**: `PUT /api/orders/{order_id}/refund`](#or26-perform-a-refund-of-order-lines-of-an-order) — OR26 - Perform a refund of order lines of an order
- [**OR41**: `GET /api/orders/{order_id}/messages`](#or41-list-messages-of-an-order) — OR41 - List messages of an order

---

## OR04 - Patch update orders

### `PUT /api/orders`

- **Código Mirakl:** `OR04`
- **Método HTTP:** `PUT`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or04)

### Descripción y Especificación Técnica

**Description:** Update orders information field by field: unspecified fields will not be updated. To remove the value for a field, send it with the 'null' value (not allowed for the required fields).

You cannot use API OR04 to update customer-related information if the customer has been anonymized.

A maximum of 100 orders can be sent at once.

**Call Frequency:** Recommended usage: At each information update of one or multiple orders (for example: to modify the billing address)Maximum usage: Once per minute, 100 orders per call
**Read More:** - More context

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |
| `400` | Too many orders given |

### Esquema del Payload de Respuesta JSON (`OR04_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `updated_orders` | `array<OR04_Response_200_UpdatedOrders>` | A list of updated orders and orders in error objects |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `updated_orders.errors` | `array<OR04_Response_200_UpdatedOrders_Errors>` | List of errors encountered when updating order |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `updated_orders.order_id` | `string` | Order identifier |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `updated_orders.updated` | `OR04_Response_200_UpdatedOrders_Updated` | Details of the modified order |

### Ejemplo de Petición HTTP

```http
PUT /api/orders
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OR11 - List orders with pagination

### `GET /api/orders`

- **Código Mirakl:** `OR11`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or11)

### Descripción y Especificación Técnica

**Description:** Pagination is enabled by default. For large requests, use asynchronous order export APIs OR13, OR14 and OR15 instead.

**Call Frequency:** Default:Recommended usage: - Asynchronous: every 5 minutes - Synchronous: at each order page displayMaximum usage: - Asynchronous: once per minute - Synchronous: at each order page displayExternal Partner:Recommended usage: - Asynchronous: every 15 minutes - Synchronous: at each order page displayMaximum usage: - Asynchronous: every 15 minutes - Synchronous: at each order page display
**Pagination:** This resource supports offset pagination (see documentation)

**Sort fields:** `sort` field can have the following values:- **dateCreated** (Default) - Sort by creation date, and then by order identifier (asc by default)

**Localization:** This resource supports `locale` parameter (see documentation)

Localized output fields will be highlighted with an icon:

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `order_ids` | `query` | No | A comma-separated list of order's identifiers |
| `order_references_for_customer` | `query` | No | A comma-separated list of order references for customer |
| `order_references_for_seller` | `query` | No | A comma-separated list of order references for seller |
| `order_state_codes` | `query` | No | A comma-separated list of order state's codes |
| `channel_codes` | `query` | No | A comma-separated list of channel codes |
| `only_null_channel` | `query` | No | Return only orders without channel. If `true`, ignore the `channel_codes` |
| `start_date` | `query` | No | Start creation date for filtering |
| `end_date` | `query` | No | End creation date for filtering |
| `start_update_date` | `query` | No | Start update date for filtering. Mirakl will subtract a time delta to ensure no orders are missed due to network and/or software latency. |
| `end_update_date` | `query` | No | End update date for filtering |
| `customer_debited` | `query` | No | Order paid by customer |
| `payment_workflow` | `query` | No | Payment workflow of an order |
| `has_incident` | `query` | No | If `true` returns only orders with incidents in progress, if `false` returns orders without incidents in progress. If not provided, all orders with or without incident will be returned |
| `fulfillment_center_code` | `query` | No | Code of the fulfillment center |
| `order_tax_mode` | `query` | No | Please note: If the taxes are not specified, the prices with mode TAX_EXCLUDED and with mode TAX_INCLUDED will return the same amounts.Possible values:- `TAX_EXCLUDED`: the price fields (price, unit price, shipping price, cancellation amount, refund amount and order total prices) do not include taxes. - `TAX_INCLUDED`: the price fields include the tax amount.  - If this query parameter is not specified, the default order tax mode of the platform is used. |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`OR11_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `orders` | `array<OR11_Response_200_Orders>` | List of orders |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.acceptance_decision_date` | `string` | The date where the shop decided to accept or refuse the order. Null when the order was automatically refused or accepted. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.can_cancel` | `boolean` | Indicate if the order can be cancelled |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.can_shop_ship` | `boolean` | Indicates if shops can or cannot ship orders |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.channel` | `OR11_Response_200_Orders_Channel` | The channel of the commercial's order |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.commercial_id` | `string` | Commercial order's identifier |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.created_date` | `string` | Order's creation date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.currency_iso_code` | `string` | Shop's currency (iso format)

Enum: "AED"``, "ARS"``, "AUD"``, "BAM"``, "BGN"``, "BHD"``, "BRL"``, "CAD"``, "CHF"``, "CLP"``, "CNY"``, "COP"``, "CZK"``, "DKK"``, "EGP"``, "EUR"``, "GBP"``, "GEL"``, "GTQ"``, "HKD"``, "HRK"``, "HUF"``, "IDR"``, "ILS"``, "INR"``, "IQD"``, "JOD"``, "JPY"``, "KES"``, "KRW"``, "KWD"``, "LKR"``, "MAD"``, "MGA"``, "MXN"``, "MYR"``, "NGN"``, "NOK"``, "NZD"``, "OMR"``, "PEN"``, "PHP"``, "PKR"``, "PLN"``, "QAR"``, "RON"``, "RSD"``, "RUB"``, "SAR"``, "SEK"``, "SGD"``, "TND"``, "TRY"``, "THB"``, "TWD"``, "UAH"``, "USD"``, "UYU"``, "UZS"``, "VND"``, "ZAR"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.customer` | `OR11_Response_200_Orders_Customer` | Information of the customer who ordered |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.customer_debited_date` | `string` | The payment's date of the order by the customer |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.customer_directly_pays_seller` | `boolean` | True if order is paid directly to seller. False otherwise. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.customer_notification_email` | `string` | Anonymized customer email usable for notifications that do not expect an answer |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.delivery_date` | `OR11_Response_200_Orders_DeliveryDate` | Expected order delivery date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.discount_campaigns` | `array<OR11_Response_200_Orders_DiscountCampaigns>` | List of discount campaigns applied to one or more order lines in this order.This field aggregates all unique discount campaigns present across all order lines.Empty or absent if no discount campaigns were applied to any order line. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.fulfillment` | `OR11_Response_200_Orders_Fulfillment` | Fulfillment information |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.fully_refunded` | `boolean` | Refunds have been requested and their cumulated amounts correspond to the sum of all remaining active order lines. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.has_customer_message` | `boolean` | Indicate if the customer has sent a message related to this order |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.has_incident` | `boolean` | Indicate if order has incident on at least one order line |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.has_invoice` | `boolean` | Is an invoice available for this order. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.invoice_details` | `OR11_Response_200_Orders_InvoiceDetails` | Invoice information linked to the order |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.last_updated_date` | `string` | Order's last updated date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.leadtime_to_ship` | `integer` | Order's lead time to ship, in calendar days. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.order_additional_fields` | `array<OR11_Response_200_Orders_OrderAdditionalFields>` | Order's custom fields |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.order_id` | `string` | Order's identifier |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.order_lines` | `array<OR11_Response_200_Orders_OrderLines>` | Order lines |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.order_refunds` | `array<OR11_Response_200_Orders_OrderRefunds>` | The list of refunds aggregated by group identifierAvailable when feature ‘order level tax calculation’ is enabled |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.order_state` | `string` | Order's state

Enum: "STAGING"``, "WAITING_ACCEPTANCE"``, "WAITING_DEBIT"``, "WAITING_DEBIT_PAYMENT"``, "SHIPPING"``, "SHIPPED"``, "TO_COLLECT"``, "RECEIVED"``, "CLOSED"``, "REFUSED"``, "CANCELED"``

See deprecated valuesDeprecated values: "WAITING_REFUND"``, "WAITING_REFUND_PAYMENT"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.order_state_reason_code` | `string` | Reason's code of the order state |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.order_state_reason_label` | `string` | Reason's label of the order state |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.order_tax_mode` | `string` | Please note: In case there is no tax, the prices will show the same amount in TAX_EXCLUDED and TAX_INCLUDED mode. The tax mode is only useful if taxes are specified in the order.Possible values: - `TAX_EXCLUDED`: the price fields (price, unit price, shipping price, cancellation amount, refund amount and order total prices) are expressed without tax (taxes should be added to these prices in order to get the full amount including taxes).
- `TAX_INCLUDED`: the price fields include the tax amount. 

Enum: "TAX_INCLUDED"``, "TAX_EXCLUDED"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.order_taxes` | `array<OR11_Response_200_Orders_OrderTaxes>` | Total amount of taxes aggregated per tax code and rateAvailable when feature ‘order level tax calculation’ is enabled |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.paymentType` | `string` | **Warning: this field has been replaced by `payment_type` and will be removed soon.** |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.payment_duration` | `integer` | The payment's duration (i.e. the delay after which the order is supposed to be paid), in days.Only applicable for `PAY_ON_DUE_DATE` orders, null otherwise.Note that this field has currently no impact on the order workflow, it is provided for information purposes. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.payment_type` | `string` | The payment's type used by the customer to pay this order |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.payment_workflow` | `string` | The payment workflow followed by the order

Enum: "PAY_ON_ACCEPTANCE"``, "PAY_ON_DELIVERY"``, "PAY_ON_DUE_DATE"``, "PAY_ON_SHIPMENT"``, "NO_CUSTOMER_PAYMENT_CONFIRMATION"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.price` | `number` | Order's price (sum of order line's price) |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.promotions` | `OR11_Response_200_Orders_Promotions` | Promotions' summary applied to the order |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.quote_id` | `string` | Quote's id from which the order has been placed, or null if it was not from a quote |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.references` | `OR11_Response_200_Orders_References` | Order references |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.shipping_carrier_code` | `string` | Shipping carrier code (associated with the Shipping company label) |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.shipping_carrier_scac_code` | `string` | The SCAC code of the order's first shipment. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.shipping_carrier_standard_code` | `string` | Shipping carrier standard code (associated with the shipping carrier code) |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.shipping_company` | `string` | Shipping company |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.shipping_deadline` | `string` | Order's shipping deadline |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.shipping_price` | `number` | Order's shipping price (sum of order line's shipping price) |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.shipping_pudo_id` | `string` | PickUp DropOff (PUDO) point identifier |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.shipping_tracking` | `string` | Shipping tracking |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.shipping_tracking_url` | `string` | Shipping tracking url |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.shipping_type_code` | `string` | Code of shipping's type |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.shipping_type_label` | `string` | Label of shipping's type |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.shipping_type_standard_code` | `string` | Shipping type's standard code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.shipping_zone_code` | `string` | Code of shipping's zone |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.shipping_zone_label` | `string` | Label of shipping's zone |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.total_commission` | `number` | Order's total commission (sum of the order line's total commission) |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.total_price` | `number` | Total order's price (sum of the order's price with shipping price and fees). |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.transaction_date` | `string` | Payment's transaction date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.transaction_number` | `string` | Payment's transaction number |
| `total_count` | `integer` | Total count of orders |

### Ejemplo de Petición HTTP

```http
GET /api/orders
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OR07 - Update order line shipping origin

### `PUT /api/orders/shipping_from`

- **Código Mirakl:** `OR07`
- **Método HTTP:** `PUT`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or07)

### Descripción y Especificación Técnica

**Description:** Update shipping origin (`shipping_from`) information on order lines.

A maximum of 100 order lines can be sent at once.

**Call Frequency:** Recommended usage: At each update of shipping origin on one or multiple order linesMaximum usage: 60 per hour, 100 order lines per call

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |
| `400` | Too many order lines specified |

### Esquema del Payload de Respuesta JSON (`OR07_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `order_lines` | `array<OR07_Response_200_OrderLines>` | A list containing each order line of the request, stating if the update was performed or failed. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.errors` | `array<OR07_Response_200_OrderLines_Errors>` | List of errors encountered when updating the shipping_from data on order line |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.id` | `string` | Order line identifier |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.updated` | `OR07_Response_200_OrderLines_Updated` | Updated shipping origin (country, full address or warehouse) of the order line |

### Ejemplo de Petición HTTP

```http
PUT /api/orders/shipping_from
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OR13 - Export orders asynchronously

### `POST /api/orders/async-export`

- **Código Mirakl:** `OR13`
- **Método HTTP:** `POST`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or13)

### Descripción y Especificación Técnica

**Description:** The API returns a tracking id to be used to query API OR14.Mirakl recommends to use API OR13 instead of API OR11 as it can handle very large volumes of data.You must give at least one date range filter: created or last updated date.API OR13 supports the chunk of the export file into multiple files in order to:

- respect a maximum megabyte weight using the `megabytes_per_chunk` parameter.
- respect a maximum amount of exported items using the `items_per_chunk` parameter.
Only one export request can be created for the same shop account.

**Call Frequency:** Recommended usage: - Differential: every 15 minutesMaximum usage: - Differential: every 5 minutes - Full: every 24 hours
**Localization:** This resource supports `locale` parameter (see documentation)

Localized output fields will be highlighted with an icon:

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | Asynchronous order export tracking creation success |

### Esquema del Payload de Respuesta JSON (`OR13_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `tracking_id` | `string` | Id to poll in order to track the export's progress |

### Ejemplo de Petición HTTP

```http
POST /api/orders/async-export
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OR14 - Get the status of an asynchronous order export.

### `GET /api/orders/async-export/status/{tracking_id}`

- **Código Mirakl:** `OR14`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or14)

### Descripción y Especificación Técnica

**Description:** Use this API to query the order export status after an API OR13 call.Until the export via API OR13 is complete, the status returned by API OR14 is `PENDING`.You must call API OR14 until you get the `COMPLETED` status which correspond to a completed and successful export from API OR13.The URLs in API OR14 response contain all the files from API OR13 export.Browse those urls and query them using the GET method.In case of error, the status is `FAILED`.In case of export canceled, the status is `CANCELED`.

**Call Frequency:** Recommended usage: Every 10 seconds per OR13 call, until COMPLETED status is receivedMaximum usage: Every 2 seconds per OR13 call, until COMPLETED status is received

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `tracking_id` | `path` | **Sí** | Id of the previously created asynchronous order export |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | Order asynchronous export tracking polling success |

### Esquema del Payload de Respuesta JSON (`OR14_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `last_updated` | `string` | The last updated date of the export |
| `status` | `string` | Current status of the export, can be 'PENDING', 'FAILED', or 'COMPLETED' |
| `urls` | `array` | List of generated URLs to call to download each generated chunks |

### Ejemplo de Petición HTTP

```http
GET /api/orders/async-export/status/{tracking_id}
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OR15 - Retrieve order export files once asynchronous export is complete (OR13).

### `GET /dynamic-url/The+URL+is+retrieved+from+OR14+output/OR15`

- **Código Mirakl:** `OR15`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or15)

### Descripción y Especificación Técnica

**Description:** Retrieve each chunk of an order export file via the URL generated once the asynchronous export is complete.

**Call Frequency:** Recommended usage: Once per file URL returned by OR14, after COMPLETED statusMaximum usage: Once per file URL returned by OR14, after COMPLETED status

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`OR15_Response_200_Ext_FileStructure`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `orders` | `array<OR15_Response_200_Ext_FileStructure_Orders>` | List of orders |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.acceptance_decision_date` | `string` | The date where the shop decided to accept or refuse the order. Null when the order was automatically refused or accepted. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.can_cancel` | `boolean` | Indicate if the order can be cancelled |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.can_shop_ship` | `boolean` | Indicates if shops can or cannot ship orders |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.channel` | `OR15_Response_200_Ext_FileStructure_Orders_Channel` | The channel of the commercial's order |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.commercial_id` | `string` | Commercial order's identifier |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.created_date` | `string` | Order's creation date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.currency_iso_code` | `string` | Shop's currency (iso format)

Enum: "AED"``, "ARS"``, "AUD"``, "BAM"``, "BGN"``, "BHD"``, "BRL"``, "CAD"``, "CHF"``, "CLP"``, "CNY"``, "COP"``, "CZK"``, "DKK"``, "EGP"``, "EUR"``, "GBP"``, "GEL"``, "GTQ"``, "HKD"``, "HRK"``, "HUF"``, "IDR"``, "ILS"``, "INR"``, "IQD"``, "JOD"``, "JPY"``, "KES"``, "KRW"``, "KWD"``, "LKR"``, "MAD"``, "MGA"``, "MXN"``, "MYR"``, "NGN"``, "NOK"``, "NZD"``, "OMR"``, "PEN"``, "PHP"``, "PKR"``, "PLN"``, "QAR"``, "RON"``, "RSD"``, "RUB"``, "SAR"``, "SEK"``, "SGD"``, "TND"``, "TRY"``, "THB"``, "TWD"``, "UAH"``, "USD"``, "UYU"``, "UZS"``, "VND"``, "ZAR"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.customer` | `OR15_Response_200_Ext_FileStructure_Orders_Customer` | Information of the customer who ordered |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.customer_debited_date` | `string` | The payment's date of the order by the customer |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.customer_directly_pays_seller` | `boolean` | True if order is paid directly to seller. False otherwise. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.customer_notification_email` | `string` | Anonymized customer email usable for notifications that do not expect an answer |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.delivery_date` | `OR15_Response_200_Ext_FileStructure_Orders_DeliveryDate` | Expected order delivery date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.discount_campaigns` | `array<OR15_Response_200_Ext_FileStructure_Orders_DiscountCampaigns>` | List of discount campaigns applied to one or more order lines in this order.This field aggregates all unique discount campaigns present across all order lines.Empty or absent if no discount campaigns were applied to any order line. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.fulfillment` | `OR15_Response_200_Ext_FileStructure_Orders_Fulfillment` | Fulfillment information |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.fully_refunded` | `boolean` | Refunds have been requested and their cumulated amounts correspond to the sum of all remaining active order lines. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.has_customer_message` | `boolean` | Indicate if the customer has sent a message related to this order |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.has_incident` | `boolean` | Indicate if order has incident on at least one order line |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.has_invoice` | `boolean` | Is an invoice available for this order. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.invoice_details` | `OR15_Response_200_Ext_FileStructure_Orders_InvoiceDetails` | Invoice information linked to the order |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.last_updated_date` | `string` | Order's last updated date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.leadtime_to_ship` | `integer` | Order's lead time to ship, in calendar days. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.order_additional_fields` | `array<OR15_Response_200_Ext_FileStructure_Orders_OrderAdditionalFields>` | Order's custom fields |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.order_id` | `string` | Order's identifier |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.order_lines` | `array<OR15_Response_200_Ext_FileStructure_Orders_OrderLines>` | Order lines |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.order_refunds` | `array<OR15_Response_200_Ext_FileStructure_Orders_OrderRefunds>` | The list of refunds aggregated by group identifierAvailable when feature ‘order level tax calculation’ is enabled |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.order_state` | `string` | Order's state

Enum: "STAGING"``, "WAITING_ACCEPTANCE"``, "WAITING_DEBIT"``, "WAITING_DEBIT_PAYMENT"``, "SHIPPING"``, "SHIPPED"``, "TO_COLLECT"``, "RECEIVED"``, "CLOSED"``, "REFUSED"``, "CANCELED"``

See deprecated valuesDeprecated values: "WAITING_REFUND"``, "WAITING_REFUND_PAYMENT"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.order_state_reason_code` | `string` | Reason's code of the order state |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.order_state_reason_label` | `string` | Reason's label of the order state |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.order_tax_mode` | `string` | Please note: In case there is no tax, the prices will show the same amount in TAX_EXCLUDED and TAX_INCLUDED mode. The tax mode is only useful if taxes are specified in the order.Possible values: - `TAX_EXCLUDED`: the price fields (price, unit price, shipping price, cancellation amount, refund amount and order total prices) are expressed without tax (taxes should be added to these prices in order to get the full amount including taxes).
- `TAX_INCLUDED`: the price fields include the tax amount. 

Enum: "TAX_INCLUDED"``, "TAX_EXCLUDED"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.order_taxes` | `array<OR15_Response_200_Ext_FileStructure_Orders_OrderTaxes>` | Total amount of taxes aggregated per tax code and rateAvailable when feature ‘order level tax calculation’ is enabled |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.paymentType` | `string` | **Warning: this field has been replaced by `payment_type` and will be removed soon.** |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.payment_duration` | `integer` | The payment's duration (i.e. the delay after which the order is supposed to be paid), in days.Only applicable for `PAY_ON_DUE_DATE` orders, null otherwise.Note that this field has currently no impact on the order workflow, it is provided for information purposes. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.payment_type` | `string` | The payment's type used by the customer to pay this order |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.payment_workflow` | `string` | The payment workflow followed by the order

Enum: "PAY_ON_ACCEPTANCE"``, "PAY_ON_DELIVERY"``, "PAY_ON_DUE_DATE"``, "PAY_ON_SHIPMENT"``, "NO_CUSTOMER_PAYMENT_CONFIRMATION"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.price` | `number` | Order's price (sum of order line's price) |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.promotions` | `OR15_Response_200_Ext_FileStructure_Orders_Promotions` | Promotions' summary applied to the order |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.quote_id` | `string` | Quote's id from which the order has been placed, or null if it was not from a quote |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.references` | `OR15_Response_200_Ext_FileStructure_Orders_References` | Order references |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.shipping_carrier_code` | `string` | Shipping carrier code (associated with the Shipping company label) |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.shipping_carrier_scac_code` | `string` | The SCAC code of the order's first shipment. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.shipping_carrier_standard_code` | `string` | Shipping carrier standard code (associated with the shipping carrier code) |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.shipping_company` | `string` | Shipping company |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.shipping_deadline` | `string` | Order's shipping deadline |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.shipping_price` | `number` | Order's shipping price (sum of order line's shipping price) |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.shipping_pudo_id` | `string` | PickUp DropOff (PUDO) point identifier |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.shipping_tracking` | `string` | Shipping tracking |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.shipping_tracking_url` | `string` | Shipping tracking url |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.shipping_type_code` | `string` | Code of shipping's type |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.shipping_type_label` | `string` | Label of shipping's type |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.shipping_type_standard_code` | `string` | Shipping type's standard code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.shipping_zone_code` | `string` | Code of shipping's zone |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.shipping_zone_label` | `string` | Label of shipping's zone |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.total_commission` | `number` | Order's total commission (sum of the order line's total commission) |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.total_price` | `number` | Total order's price (sum of the order's price with shipping price and fees). |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.transaction_date` | `string` | Payment's transaction date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders.transaction_number` | `string` | Payment's transaction number |

### Ejemplo de Petición HTTP

```http
GET /dynamic-url/The+URL+is+retrieved+from+OR14+output/OR15
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OR21 - Accept or refuse order lines

### `PUT /api/orders/{order_id}/accept`

- **Código Mirakl:** `OR21`
- **Método HTTP:** `PUT`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or21)

### Descripción y Especificación Técnica

**Description:** Accept or refuse order lines in the `WAITING_ACCEPTANCE` status

Error CodesCodeDescription`ORDER_FULFILLED_UNAUTHORIZED`An unauthorized action has been requested on a fulfilled order`ORDER_INVALID_STATE`Order is not in the expected state for this operation`ORDER_LINE_ACCEPTANCE_DECISION_MISSING`Some order lines are missing from the acceptance decision`ORDER_LINE_DUPLICATE_ID`The order lines list contains duplicate order line IDs`ORDER_LINE_NOT_FOUND`The requested order line does not exist or is not associated with the order`ORDER_LINE_NULL_ELEMENT`The order lines list contains a null element`ORDER_NOT_FOUND`The requested order does not exist`ORDER_PARTIAL_ACCEPTANCE_DISABLED`Partial acceptance is disabled for this shop`VALIDATION_ERROR`Input validation failed
**Call Frequency:** Recommended usage: At each new order on the MarketplaceMaximum usage: At each new order on the Marketplace
**Read More:** - More context

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `order_id` | `path` | **Sí** | Order's identifier |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `204` | No Content |

### Ejemplo de Petición HTTP

```http
PUT /api/orders/{order_id}/accept
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OR23 - Update carrier tracking information for a specific order

### `PUT /api/orders/{order_id}/tracking`

- **Código Mirakl:** `OR23`
- **Método HTTP:** `PUT`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or23)

### Descripción y Especificación Técnica

**Description:** If the carrier is not registered, the complete tracking url can be provided.

**Call Frequency:** Recommended usage: At each order tracking information update (as soon as the seller gets the tracking number from the carrier)Maximum usage: At each order tracking information update (as soon as the seller gets the tracking number from the carrier)

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `order_id` | `path` | **Sí** | Order identifier |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `204` | No Content |

### Ejemplo de Petición HTTP

```http
PUT /api/orders/{order_id}/tracking
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OR24 - Validate the shipment of an order

### `PUT /api/orders/{order_id}/ship`

- **Código Mirakl:** `OR24`
- **Método HTTP:** `PUT`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or24)

### Descripción y Especificación Técnica

⚠️ **Content-length header**

The Content-Length header must be present with value 0, even when there is no request body.

**Description:** Validate the shipment of an order in the `SHIPPING` status

**Call Frequency:** Recommended usage: Each time the tracking number is entered (OR23)Maximum usage: Each time the tracking number is entered (OR23)

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `order_id` | `path` | **Sí** | Order's identifier |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `204` | No Content |

### Ejemplo de Petición HTTP

```http
PUT /api/orders/{order_id}/ship
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OR28 - Perform refunds on order lines

### `PUT /api/orders/refund`

- **Código Mirakl:** `OR28`
- **Método HTTP:** `PUT`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or28)

### Descripción y Especificación Técnica

**Call Frequency:** Recommended usage: At each refund requestMaximum usage: At each refund request

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`OR28_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `order_tax_mode` | `string` | Please note: In case there is no tax, the prices will show the same amount in TAX_EXCLUDED and TAX_INCLUDED mode. The tax mode is only useful if taxes are specified in the refund.Possible values: - `TAX_EXCLUDED`: the price fields (amount, shipping amount) are expressed without tax (taxes should be added to these prices in order to get the full amount including taxes).
- `TAX_INCLUDED`: the price fields include the tax amount. 

Enum: "TAX_INCLUDED"``, "TAX_EXCLUDED"`` |
| `refunds` | `array<OR28_Response_200_Refunds>` | List of representations of created refunds |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `refunds.amount` | `number` | The offer part amount of the refund |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `refunds.amount_breakdown` | `OR28_Response_200_Refunds_AmountBreakdown` | The breakdown of the offer part amount to be refunded, only available when advanced features are enabled |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `refunds.currency_iso_code` | `string` | The currency (iso format) used by the shop (the field is required if the shop is not using the default Operator platform currency)

Enum: "AED"``, "ARS"``, "AUD"``, "BAM"``, "BGN"``, "BHD"``, "BRL"``, "CAD"``, "CHF"``, "CLP"``, "CNY"``, "COP"``, "CZK"``, "DKK"``, "EGP"``, "EUR"``, "GBP"``, "GEL"``, "GTQ"``, "HKD"``, "HRK"``, "HUF"``, "IDR"``, "ILS"``, "INR"``, "IQD"``, "JOD"``, "JPY"``, "KES"``, "KRW"``, "KWD"``, "LKR"``, "MAD"``, "MGA"``, "MXN"``, "MYR"``, "NGN"``, "NOK"``, "NZD"``, "OMR"``, "PEN"``, "PHP"``, "PKR"``, "PLN"``, "QAR"``, "RON"``, "RSD"``, "RUB"``, "SAR"``, "SEK"``, "SGD"``, "TND"``, "TRY"``, "THB"``, "TWD"``, "UAH"``, "USD"``, "UYU"``, "UZS"``, "VND"``, "ZAR"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `refunds.eco_contributions` | `array<OR28_Response_200_Refunds_EcoContributions>` | List of eco-contribution amounts and corresponding producer identifiers, if applicableOnly available if the operator activates the circular economy information collection. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `refunds.excluded_from_shipment` | `boolean` | Exclude the refunded quantity from shipments |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `refunds.fees` | `array<OR28_Response_200_Refunds_Fees>` | List of fees refunded on the order line |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `refunds.order_line_id` | `string` | The identifier of the order line on which the refund has been created |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `refunds.order_refund_id` | `string` | The group identifier of the refunds created at the same time on the order |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `refunds.purchase_information` | `OR28_Response_200_Refunds_PurchaseInformation` | Refund’s purchase information |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `refunds.quantity` | `integer` | The quantity of goods to refund |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `refunds.reason_code` | `string` | Refund's reason code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `refunds.refund_id` | `string` | The identifier of the created refund |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `refunds.shipping_amount` | `number` | The shipping charges part amount of the refund |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `refunds.shipping_amount_breakdown` | `OR28_Response_200_Refunds_ShippingAmountBreakdown` | The breakdown of the shipping charges to be refunded, only available when advanced features are enabled |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `refunds.shipping_taxes` | `array<OR28_Response_200_Refunds_ShippingTaxes>` | List of taxes refunded on shipping charges |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `refunds.taxes` | `array<OR28_Response_200_Refunds_Taxes>` | List of taxes refunded on product price |

### Ejemplo de Petición HTTP

```http
PUT /api/orders/refund
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OR29 - Perform a full cancelation of an order

### `PUT /api/orders/{order_id}/cancel`

- **Código Mirakl:** `OR29`
- **Método HTTP:** `PUT`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or29)

### Descripción y Especificación Técnica

⚠️ **Content-length header**

The Content-Length header must be present with value 0, even when there is no request body.

**Call Frequency:** Recommended usage: At each order cancelationMaximum usage: At each order cancelation

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `order_id` | `path` | **Sí** | Order's identifier |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `204` | No Content |

### Ejemplo de Petición HTTP

```http
PUT /api/orders/{order_id}/cancel
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OR30 - Perform cancelations on order lines

### `PUT /api/orders/cancel`

- **Código Mirakl:** `OR30`
- **Método HTTP:** `PUT`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or30)

### Descripción y Especificación Técnica

**Call Frequency:** Recommended usage: At each order (or order line) cancelationMaximum usage: At each order (or order line) cancelation

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`OR30_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `cancelations` | `array<OR30_Response_200_Cancelations>` | List of representations of created cancellations |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `cancelations.amount` | `number` | The offer part amount of the cancellation |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `cancelations.amount_breakdown` | `OR30_Response_200_Cancelations_AmountBreakdown` | The breakdown of the offer part amount to be canceled, only available when advanced features are enabled |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `cancelations.cancelation_id` | `string` | The identifier of the created cancellation |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `cancelations.currency_iso_code` | `string` | The currency (iso format) used by the shop (the field is required if the shop is not using the default Operator platform currency)

Enum: "AED"``, "ARS"``, "AUD"``, "BAM"``, "BGN"``, "BHD"``, "BRL"``, "CAD"``, "CHF"``, "CLP"``, "CNY"``, "COP"``, "CZK"``, "DKK"``, "EGP"``, "EUR"``, "GBP"``, "GEL"``, "GTQ"``, "HKD"``, "HRK"``, "HUF"``, "IDR"``, "ILS"``, "INR"``, "IQD"``, "JOD"``, "JPY"``, "KES"``, "KRW"``, "KWD"``, "LKR"``, "MAD"``, "MGA"``, "MXN"``, "MYR"``, "NGN"``, "NOK"``, "NZD"``, "OMR"``, "PEN"``, "PHP"``, "PKR"``, "PLN"``, "QAR"``, "RON"``, "RSD"``, "RUB"``, "SAR"``, "SEK"``, "SGD"``, "TND"``, "TRY"``, "THB"``, "TWD"``, "UAH"``, "USD"``, "UYU"``, "UZS"``, "VND"``, "ZAR"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `cancelations.eco_contributions` | `array<OR30_Response_200_Cancelations_EcoContributions>` | List of eco-contribution amounts and corresponding producer identifiers, if applicableOnly available if the operator activates the circular economy information collection. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `cancelations.fees` | `array<OR30_Response_200_Cancelations_Fees>` | List of fees canceled on the order line |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `cancelations.order_line_id` | `string` | Order line's identifier on which the cancellation has been created |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `cancelations.purchase_information` | `OR30_Response_200_Cancelations_PurchaseInformation` | Cancelation’s purchase informationOnly available for One Creditor offers |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `cancelations.quantity` | `integer` | The quantity of canceled goods |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `cancelations.reason_code` | `string` | Cancellation's reason code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `cancelations.shipping_amount` | `number` | The shipping charges part amount of the cancellation |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `cancelations.shipping_amount_breakdown` | `OR30_Response_200_Cancelations_ShippingAmountBreakdown` | The breakdown of the shipping charges to be canceled, only available when advanced features are enabled |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `cancelations.shipping_taxes` | `array<OR30_Response_200_Cancelations_ShippingTaxes>` | List of taxes canceled on shipping charges |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `cancelations.taxes` | `array<OR30_Response_200_Cancelations_Taxes>` | List of taxes canceled on product price |
| `order_tax_mode` | `string` | Please note: In case there is no tax, the prices will show the same amount in TAX_EXCLUDED and TAX_INCLUDED mode. The tax mode is only useful if taxes are specified in the cancelation.Possible values: - `TAX_EXCLUDED`: the price fields (amount, shipping amount) are expressed without tax (taxes should be added to these prices in order to get the full amount including taxes).
- `TAX_INCLUDED`: the price fields include the tax amount. 

Enum: "TAX_INCLUDED"``, "TAX_EXCLUDED"`` |

### Ejemplo de Petición HTTP

```http
PUT /api/orders/cancel
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OR31 - Update the custom fields of an order and its order lines

### `PUT /api/orders/{order_id}/additional_fields`

- **Código Mirakl:** `OR31`
- **Método HTTP:** `PUT`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or31)

### Descripción y Especificación Técnica

**Description:** Only specified custom field values will be updated.In order to delete an custom field's value, set it to null or an empty string. Note that you may not delete the value of a required custom field value.Output will return information on the status of the update attempt by giving:    - either all of the order and its order lines custom field values after the update
    - or in case of errors, the list of errors and the body of the initial call

**Call Frequency:** Recommended usage: Each time a custom field is updated on an order or on an order lineMaximum usage: 5 calls per second

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `order_id` | `path` | **Sí** | Order identifier |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`OR31_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `order_update_errors` | `OR31_Response_200_OrderUpdateErrors` | Error report of an invalid request, with the body of the initial call |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_update_errors.errors` | `array<OR31_Response_200_OrderUpdateErrors_Errors>` | Errors about the input object |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_update_errors.input` | `OR31_Response_200_OrderUpdateErrors_Input` | Invalid order custom fields values received |
| `order_update_result` | `OR31_Response_200_OrderUpdateResult` | Order and order line custom fields values after the update has been processed |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_update_result.order_additional_fields` | `array<OR31_Response_200_OrderUpdateResult_OrderAdditionalFields>` | Custom fields of the order |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_update_result.order_lines` | `array<OR31_Response_200_OrderUpdateResult_OrderLines>` | Order lines custom fields |

### Ejemplo de Petición HTTP

```http
PUT /api/orders/{order_id}/additional_fields
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OR32 - Adjust order line

### `PUT /api/orders/adjust`

- **Código Mirakl:** `OR32`
- **Método HTTP:** `PUT`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or32)

### Descripción y Especificación Técnica

**Description:** Update order line actual measurement either upwards or downwards, within the limit defined at the platform level.

Error CodesCodeDescription`ORDER_ADJUSTMENT_FEATURE_DISABLED`The order adjustment feature is not enabled`ORDER_LINE_ADJUSTMENT_EQUAL_TO_ORDERED`The actual measurement equals the ordered measurement`ORDER_LINE_ADJUSTMENT_EXCEEDS_DOWNWARD_LIMIT`The downward adjustment exceeds the allowed limit`ORDER_LINE_ADJUSTMENT_EXCEEDS_UPWARD_LIMIT`The upward adjustment exceeds the allowed limit`ORDER_LINE_ALREADY_ADJUSTED`The order line has already been adjusted`ORDER_LINE_ALREADY_REFUNDED`The order line has already been refunded`ORDER_LINE_DUPLICATE_ID`The order lines list contains duplicate order line IDs`ORDER_LINE_INVALID_STATE`Order lines are not in the expected state for this operation`ORDER_LINE_MISSING_MEASUREMENT`The order line does not have a measurement unit`ORDER_LINE_NOT_FOUND`The requested order line does not exist or is not associated with the order`ORDER_LINE_PAY_PER_SHIPMENT_NOT_ADJUSTABLE`The order line cannot be adjusted with the current pay-per-shipment state`ORDER_LINE_PAY_PER_SHIPMENT_WAITING_DEBIT`The order line is part of a shipment waiting for debit`ORDER_LINE_ZERO_AMOUNT`The order line amount is zero`VALIDATION_ERROR`Input validation failed
**Call Frequency:** Recommended usage: At each adjustment of one or multiple order linesMaximum usage: Once per minute, 100 order lines per call

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |
| `400` | Too many order lines given |

### Esquema del Payload de Respuesta JSON (`OR32_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `order_lines_adjusted` | `array<OR32_Response_200_OrderLinesAdjusted>` | A list of updated order lines and orders in error objects |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines_adjusted.cancelations` | `array<OR32_Response_200_OrderLinesAdjusted_Cancelations>` | List of representations of cancellations created by the adjustment |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines_adjusted.errors` | `array<OR32_Response_200_OrderLinesAdjusted_Errors>` | List of errors encountered when updating order line |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines_adjusted.measurement` | `OR32_Response_200_OrderLinesAdjusted_Measurement` | Measurement information of the order line |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines_adjusted.order_line_id` | `string` | Order line identifier |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines_adjusted.refunds` | `array<OR32_Response_200_OrderLinesAdjusted_Refunds>` | List of representations of refunds created by the adjustment |

### Ejemplo de Petición HTTP

```http
PUT /api/orders/adjust
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OR33 - Fully cancel a list of order lines of an order

### `PUT /api/orders/{order_id}/cancel-order-lines`

- **Código Mirakl:** `OR33`
- **Método HTTP:** `PUT`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or33)

### Descripción y Especificación Técnica

**Call Frequency:** Recommended usage: At each order (or order line) cancelationMaximum usage: At each order (or order line) cancelation

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `order_id` | `path` | **Sí** | Order's identifier |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `204` | No Content |

### Ejemplo de Petición HTTP

```http
PUT /api/orders/{order_id}/cancel-order-lines
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OR51 - Get the evaluation of an order

### `GET /api/orders/{order_id}/evaluation`

- **Código Mirakl:** `OR51`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or51)

### Descripción y Especificación Técnica

**Call Frequency:** Recommended usage: On each evaluation page viewMaximum usage: On each evaluation page view
**Localization:** This resource supports `locale` parameter (see documentation)

Localized output fields will be highlighted with an icon:

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `order_id` | `path` | **Sí** | - |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`OR51_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `assessments` | `array<OR51_Response_200_Assessments>` | List of assessments |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `assessments.code` | `string` | Assessment code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `assessments.label` | `string` | Assessment label |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `assessments.response` | `string` | Response associated with the assessment |
| `comment` | `string` | Evaluation comment |
| `customer_id` | `string` | Identifier of the customer who posted the evaluation |
| `date` | `string` | Evaluation creation date |
| `firstname` | `string` | First name of the customer who posted the evaluation |
| `grade` | `integer` | Evaluation grade |
| `last_updated_date` | `string` | Evaluation last updated date |
| `lastname` | `string` | Last name of the customer who posted the evaluation |
| `reply` | `OR51_Response_200_Reply` | Reply of a shop or operator on an evaluation |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `reply.comment` | `string` | Text of the reply |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `reply.date` | `string` | Reply date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `reply.type` | `string` | Type of user who replied

Enum: "OPERATOR"``, "SHOP"`` |
| `visible` | `boolean` | Whether the evaluation is visible or not |

### Ejemplo de Petición HTTP

```http
GET /api/orders/{order_id}/evaluation
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OR72 - Lists order's documents

### `GET /api/orders/documents`

- **Código Mirakl:** `OR72`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or72)

### Descripción y Especificación Técnica

**Description:** Returns a list of all the documents available on the order

**Call Frequency:** Recommended usage: At each document list page displayMaximum usage: At each document list page display

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `order_ids` | `query` | **Sí** | the orders' identifiers, using comma as separator |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`OR72_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `order_documents` | `array<OR72_Response_200_OrderDocuments>` | The document details |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_documents.date_uploaded` | `string` | Document uploaded date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_documents.file_name` | `string` | Document file name |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_documents.file_size` | `integer` | Document file size |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_documents.id` | `integer` | Document identifier |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_documents.order_id` | `string` | The id of the order owning the document |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_documents.type` | `string` | Document type code |
| `total_count` | `integer` | Total number of documents |

### Ejemplo de Petición HTTP

```http
GET /api/orders/documents
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OR73 - Download one or multiple documents attached to one or multiple orders

### `GET /api/orders/documents/download`

- **Código Mirakl:** `OR73`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or73)

### Descripción y Especificación Técnica

**Description:** - If a list of document identifiers is specified only these documents are downloaded.       - If more than one document id is specified, the documents will be wrapped in a ZIP archive
- If only one document id is specified the document will not be zipped

- If a list of order identifiers is specified, all documents from those orders are downloaded.   Use a list of order document type codes to retrieve specific types from those orders.   In this case, the output of the API will always be a ZIP archive even if there is only one document to retrieve.   
When documents are retrieved, they're wrapped into a ZIP archive except when only one document id is specified. The tree structure of this archive is as follow:
documents-timestamp.zip
|
|__ order_id_x/
|   |__ foo.txt
|   |__ bar.txt
|   |__ baz.pdf
|
|__ order_id_y/
|   |__ image.png
|   |__ image(1).png

**Call Frequency:** Recommended usage: At each document downloadMaximum usage: At each document download

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `order_ids` | `query` | No | A list of identifiers of the orders (separated by a comma) |
| `document_ids` | `query` | No | A list of document identifiers (separated by a comma) |
| `document_codes` | `query` | No | A list of document type codes (separated by a comma) |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Ejemplo de Petición HTTP

```http
GET /api/orders/documents/download
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OR74 - Upload documents to attach to an order

### `POST /api/orders/{order_id}/documents`

- **Código Mirakl:** `OR74`
- **Método HTTP:** `POST`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or74)

### Descripción y Especificación Técnica

**Description:** 
    Documents filenames must be distinct. Only documents of the following types are supported: csv, doc, xls, xlsx, ppt, pdf, odt, ods, odp, txt, rtf, png, jpg, gif, zpl, mov, mp4.An order can have a maximum of 50 documents.
    In the API output we include only documents with errors. All other documents are successfully uploaded.

For system document types, there are specific restrictions :

- `SYSTEM_DELIVERY_BILL/SYSTEM_SHIPMENT_DELIVERY_BILL` : restricted to operator role.
- `SYSTEM_MESSAGE_ATTACHMENT` : cannot be directly uploaded to an order.

**Call Frequency:** Recommended usage: At each document upload on an orderMaximum usage: At each document upload on an order

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `order_id` | `path` | **Sí** | The identifier of the order |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`OR74_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `errors_count` | `integer` | The number of documents in an error state |
| `order_documents` | `array<OR74_Response_200_OrderDocuments>` | Lists of error reports associated to each document in an error state |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_documents.errors` | `array<OR74_Response_200_OrderDocuments_Errors>` | Errors about the input object |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_documents.input` | `OR74_Response_200_OrderDocuments_Input` | Invalid order document that was received from caller. |

### Ejemplo de Petición HTTP

```http
POST /api/orders/{order_id}/documents
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OR75 - List all the order taxes available on the platform

### `GET /api/orders/taxes`

- **Código Mirakl:** `OR75`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or75)

### Descripción y Especificación Técnica

**Call Frequency:** Recommended usage: Once per dayMaximum usage: Once per day
**Localization:** This resource supports `locale` parameter (see documentation)

Localized output fields will be highlighted with an icon:

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`OR75_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `taxes` | `array<OR75_Response_200_Taxes>` | List of the order taxes |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `taxes.code` | `string` | Tax code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `taxes.label` | `string` | Tax label |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `taxes.tax_calculation_rule` | `string` | The type of automated calculation done during a partial refund or cancellation.Possible values:- none: No calculation will be done in case of partial refund or cancellation. You must provide the amount of tax you want to refund or cancel when you request a refund or cancellation. Otherwise, the tax will not get refunded/cancelled.- proportional_to_amount: Mirakl will automatically calculate the proportional tax amount when a refund or cancellation is requested. You do not need to provide the amount of this tax when you request a refund or cancellation.

Enum: "PROPORTIONAL_TO_AMOUNT"``, "NONE"`` |

### Ejemplo de Petición HTTP

```http
GET /api/orders/taxes
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OR76 - Delete an order document

### `DELETE /api/orders/documents/{document_id}`

- **Código Mirakl:** `OR76`
- **Método HTTP:** `DELETE`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or76)

### Descripción y Especificación Técnica

**Call Frequency:** Recommended usage: At each order document deletionMaximum usage: At each order document deletion

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `document_id` | `path` | **Sí** | Identifier of the document to delete |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `204` | No Content |

### Ejemplo de Petición HTTP

```http
DELETE /api/orders/documents/{document_id}
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OR12 - Get information about an order

### `GET /api/orders/{order_id}`

- **Código Mirakl:** `OR12`
- **Método HTTP:** `GET`
- **Estado:** ⚠️ *DEPRECATED*
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or12)

### Descripción y Especificación Técnica

**Deprecated endpoint:** This API is going to be removed in a future update, please use OR11 with the query parameter 'order_ids' instead.

**Call Frequency:** Recommended usage: On each order page viewMaximum usage: On each order page view

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `order_id` | `path` | **Sí** | Order's identifier |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`OR12_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `acceptance_decision_date` | `string` | The date when the shop decided to accept or refuse the order |
| `commercial_id` | `string` | Commercial's identifier of the order |
| `created_date` | `string` | Order's creation date |
| `customer` | `OR12_Response_200_Customer` | Information of the customer who ordered |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `customer.billing_address` | `OR12_Response_200_Customer_BillingAddress` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `customer.civility` | `string` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `customer.customer_id` | `string` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `customer.firstname` | `string` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `customer.lastname` | `string` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `customer.shipping_address` | `OR12_Response_200_Customer_ShippingAddress` | - |
| `has_customer_message` | `boolean` | Indicate if the customer has sent a message related to this order |
| `has_incident` | `boolean` | Indicate if order has an incident on at least one order line |
| `has_invoice` | `boolean` | Is an invoice available for this order. |
| `last_updated_date` | `string` | Last update date of the order |
| `order_id` | `string` | Order's identifier |
| `order_lines` | `array<OR12_Response_200_OrderLines>` | Order lines |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.can_refund` | `boolean` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.category_code` | `string` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.category_label` | `string` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.commission_fee` | `number` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.commission_rate_vat` | `number` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.commission_vat` | `number` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.created_date` | `string` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.debited_date` | `string` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.description` | `string` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.last_updated_date` | `string` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.offer_id` | `integer` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.offer_sku` | `string` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.offer_state_code` | `string` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.order_line_additional_fields` | `array<OR12_Response_200_OrderLines_OrderLineAdditionalFields>` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.order_line_id` | `string` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.order_line_index` | `integer` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.order_line_state` | `string` | Order line's state

Enum: "STAGING"``, "WAITING_ACCEPTANCE"``, "WAITING_DEBIT"``, "WAITING_DEBIT_PAYMENT"``, "SHIPPING"``, "SHIPPED"``, "TO_COLLECT"``, "RECEIVED"``, "CLOSED"``, "REFUSED"``, "CANCELED"``, "INCIDENT_OPEN"``, "REFUNDED"``

See deprecated valuesDeprecated values: "WAITING_REFUND"``, "WAITING_REFUND_PAYMENT"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.order_line_state_reason_code` | `string` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.order_line_state_reason_label` | `string` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.price` | `number` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.price_additional_info` | `string` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.price_unit` | `number` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.product_sku` | `string` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.product_title` | `string` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.quantity` | `integer` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.received_date` | `string` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.shipped_date` | `string` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.shipping_price` | `number` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.shipping_price_additional_unit` | `number` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.shipping_price_unit` | `number` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.total_commission` | `number` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_lines.total_price` | `number` | - |
| `order_state` | `string` | Order's state

Enum: "STAGING"``, "WAITING_ACCEPTANCE"``, "WAITING_DEBIT"``, "WAITING_DEBIT_PAYMENT"``, "SHIPPING"``, "SHIPPED"``, "TO_COLLECT"``, "RECEIVED"``, "CLOSED"``, "REFUSED"``, "CANCELED"``

See deprecated valuesDeprecated values: "WAITING_REFUND"``, "WAITING_REFUND_PAYMENT"`` |
| `order_state_reason_code` | `string` | Reason code of the order state |
| `order_state_reason_label` | `string` | Reason label of the order state |
| `paymentType` | `string` | Payment's type used by the customer to pay this order

This field has been replaced by "payment_type" and will be removed soon. |
| `payment_type` | `string` | Payment's type used by the customer to pay this order |
| `price` | `number` | Order's price (sum of order line price) |
| `shipping_company` | `string` | Shipping company |
| `shipping_price` | `number` | Order's shipping price (sum of order line shipping price) |
| `shipping_tracking` | `string` | Shipping tracking |
| `shipping_tracking_url` | `string` | Shipping tracking url |
| `shipping_type_code` | `string` | Code of shipping's type |
| `shipping_type_label` | `string` | Label of shipping's type |
| `shipping_zone_code` | `string` | Code of shipping's zone |
| `shipping_zone_label` | `string` | Label of shipping's zone |
| `total_commission` | `number` | Order's total commission (sum of the order line total commission) |
| `total_price` | `number` | Order's total price (sum of the order price and the order shipping price) |

### Ejemplo de Petición HTTP

```http
GET /api/orders/{order_id}
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OR26 - Perform a refund of order lines of an order

### `PUT /api/orders/{order_id}/refund`

- **Código Mirakl:** `OR26`
- **Método HTTP:** `PUT`
- **Estado:** ⚠️ *DEPRECATED*
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or26)

### Descripción y Especificación Técnica

**Deprecated endpoint:** This API is going to be removed in a future update, please use OR28 instead.

**Call Frequency:** Recommended usage: On each new refund demandMaximum usage: On each new refund demand

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `order_id` | `path` | **Sí** | Order's identifier |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `204` | No Content |

### Ejemplo de Petición HTTP

```http
PUT /api/orders/{order_id}/refund
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OR41 - List messages of an order

### `GET /api/orders/{order_id}/messages`

- **Código Mirakl:** `OR41`
- **Método HTTP:** `GET`
- **Estado:** ⚠️ *DEPRECATED*
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or41)

### Descripción y Especificación Técnica

**Deprecated endpoint:** This API is going to be permanently removed **on April 5 2027**, please use M10 and M11 instead.

**Description:** By default, all sent and received messages are listed

**Call Frequency:** Recommended usage: On each message page viewMaximum usage: On each message page view
**Pagination:** This resource supports offset pagination (see documentation)

**Sort fields:** `sort` field can have the following values:- **dateCreated** (Default) - Sort by creation date (desc by default)

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `order_id` | `path` | **Sí** | Order identifier |
| `received` | `query` | No | If "TRUE" ("FALSE") returns only messages received by (sent to) shop. |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`OR41_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `messages` | `array<OR41_Response_200_Messages>` | List of messages |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.archived` | `boolean` | Will be removed in next version |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.body` | `string` | Message body |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.commercial_id` | `string` | Order commercial ID. Used only when retrieving messages of an order. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.date_created` | `string` | Message creation date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.documents` | `array<OR41_Response_200_Messages_Documents>` | Documents list |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.from_id` | `string` | Sender user identifier |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.from_name` | `string` | Sender user name |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.from_type` | `string` | Sender user type

Enum: "OPERATOR"``, "SHOP"``, "CUSTOMER"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.id` | `integer` | Message identifier |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.offer_id` | `integer` | Identifier of offer : this value is not fixed and can changed after a long period |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.order_id` | `string` | Order ID. Used only when retrieving messages of an order. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.read` | `boolean` | Will be removed in next version |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.subject` | `string` | Message subject |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.to_customer_archived` | `boolean` | Will be removed in next version |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.to_customer_id` | `string` | Recipient customer ID |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.to_customer_name` | `string` | Recipient customer name |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.to_operator` | `boolean` | Indicates the message sent to operator. Used only when retrieving messages of an order. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.to_operator_archived` | `boolean` | Will be removed in next version |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.to_shop_archived` | `boolean` | Will be removed in next version |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.to_shop_id` | `integer` | Recipient shop ID |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.to_shop_name` | `string` | Recipient shop name |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.visible` | `boolean` | States whether or not the message is visible (public). Only relevant for messages on offers and always null for messages on orders. |
| `total_count` | `integer` | Total count of messages |

### Ejemplo de Petición HTTP

```http
GET /api/orders/{order_id}/messages
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

