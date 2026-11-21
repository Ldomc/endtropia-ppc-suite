# Mirakl MMP API — Módulo: Orders

> Total operaciones disponibles: **24**

## `PUT /api/orders` — OR04 - Patch update orders

- **Código Mirakl:** `OR04`
- **Método HTTP:** `PUT`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or04)

---

## `GET /api/orders` — OR11 - List orders with pagination

- **Código Mirakl:** `OR11`
- **Método HTTP:** `GET`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or11)

---

## `PUT /api/orders/shipping_from` — OR07 - Update order line shipping origin

- **Código Mirakl:** `OR07`
- **Método HTTP:** `PUT`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or07)

---

## `POST /api/orders/async-export` — OR13 - Export orders asynchronously

- **Código Mirakl:** `OR13`
- **Método HTTP:** `POST`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or13)

---

## `GET /api/orders/async-export/status/{tracking_id}` — OR14 - Get the status of an asynchronous order export.

- **Código Mirakl:** `OR14`
- **Método HTTP:** `GET`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or14)

---

## `GET /dynamic-url/The+URL+is+retrieved+from+OR14+output/OR15` — OR15 - Retrieve order export files once asynchronous export is complete (OR13).

- **Código Mirakl:** `OR15`
- **Método HTTP:** `GET`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or15)

---

## `PUT /api/orders/{order_id}/accept` — OR21 - Accept or refuse order lines

- **Código Mirakl:** `OR21`
- **Método HTTP:** `PUT`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or21)

---

## `PUT /api/orders/{order_id}/tracking` — OR23 - Update carrier tracking information for a specific order

- **Código Mirakl:** `OR23`
- **Método HTTP:** `PUT`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or23)

---

## `PUT /api/orders/{order_id}/ship` — OR24 - Validate the shipment of an order

- **Código Mirakl:** `OR24`
- **Método HTTP:** `PUT`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or24)

**Descripción:**
⚠️ Content-length headerThe Content-Length header must be present with value 0, even when there is no request body.

---

## `PUT /api/orders/refund` — OR28 - Perform refunds on order lines

- **Código Mirakl:** `OR28`
- **Método HTTP:** `PUT`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or28)

**Descripción:**
Call FrequencyRecommended usage: At each refund requestMaximum usage: At each refund request

---

## `PUT /api/orders/{order_id}/cancel` — OR29 - Perform a full cancelation of an order

- **Código Mirakl:** `OR29`
- **Método HTTP:** `PUT`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or29)

**Descripción:**
⚠️ Content-length headerThe Content-Length header must be present with value 0, even when there is no request body.

---

## `PUT /api/orders/cancel` — OR30 - Perform cancelations on order lines

- **Código Mirakl:** `OR30`
- **Método HTTP:** `PUT`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or30)

**Descripción:**
Call FrequencyRecommended usage: At each order (or order line) cancelationMaximum usage: At each order (or order line) cancelation

---

## `PUT /api/orders/{order_id}/additional_fields` — OR31 - Update the custom fields of an order and its order lines

- **Código Mirakl:** `OR31`
- **Método HTTP:** `PUT`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or31)

---

## `PUT /api/orders/adjust` — OR32 - Adjust order line

- **Código Mirakl:** `OR32`
- **Método HTTP:** `PUT`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or32)

---

## `PUT /api/orders/{order_id}/cancel-order-lines` — OR33 - Fully cancel a list of order lines of an order

- **Código Mirakl:** `OR33`
- **Método HTTP:** `PUT`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or33)

**Descripción:**
Call FrequencyRecommended usage: At each order (or order line) cancelationMaximum usage: At each order (or order line) cancelation

---

## `GET /api/orders/{order_id}/evaluation` — OR51 - Get the evaluation of an order

- **Código Mirakl:** `OR51`
- **Método HTTP:** `GET`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or51)

**Descripción:**
Call FrequencyRecommended usage: On each evaluation page viewMaximum usage: On each evaluation page viewLocalizationThis resource supports locale parameter (see documentation)Localized output fields will be highlighted with an icon: 

---

## `GET /api/orders/documents` — OR72 - Lists order's documents

- **Código Mirakl:** `OR72`
- **Método HTTP:** `GET`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or72)

---

## `GET /api/orders/documents/download` — OR73 - Download one or multiple documents attached to one or multiple orders

- **Código Mirakl:** `OR73`
- **Método HTTP:** `GET`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or73)

---

## `POST /api/orders/{order_id}/documents` — OR74 - Upload documents to attach to an order

- **Código Mirakl:** `OR74`
- **Método HTTP:** `POST`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or74)

---

## `GET /api/orders/taxes` — OR75 - List all the order taxes available on the platform

- **Código Mirakl:** `OR75`
- **Método HTTP:** `GET`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or75)

**Descripción:**
Call FrequencyRecommended usage: Once per dayMaximum usage: Once per dayLocalizationThis resource supports locale parameter (see documentation)Localized output fields will be highlighted with an icon: 

---

## `DELETE /api/orders/documents/{document_id}` — OR76 - Delete an order document

- **Código Mirakl:** `OR76`
- **Método HTTP:** `DELETE`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or76)

**Descripción:**
Call FrequencyRecommended usage: At each order document deletionMaximum usage: At each order document deletion

---

## `GET /api/orders/{order_id}` — OR12 - Get information about an order

- **Código Mirakl:** `OR12`
- **Método HTTP:** `GET`
- **Estado:** ⚠️ *DEPRECATED*
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or12)

**Descripción:**
Deprecated endpoint

---

## `PUT /api/orders/{order_id}/refund` — OR26 - Perform a refund of order lines of an order

- **Código Mirakl:** `OR26`
- **Método HTTP:** `PUT`
- **Estado:** ⚠️ *DEPRECATED*
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or26)

**Descripción:**
Deprecated endpoint

---

## `GET /api/orders/{order_id}/messages` — OR41 - List messages of an order

- **Código Mirakl:** `OR41`
- **Método HTTP:** `GET`
- **Estado:** ⚠️ *DEPRECATED*
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/orders/or41)

**Descripción:**
Deprecated endpoint

---

