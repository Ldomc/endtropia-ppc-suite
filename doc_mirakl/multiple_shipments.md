# Mirakl MMP API — Módulo: Multiple shipments

> Documentación detallada con especificación de endpoints, parámetros de consulta, esquemas de datos JSON y ejemplos de integración.
> Total de endpoints documentados: **13**

## Índice de Operaciones

- [**ST01**: `POST /api/shipments`](#st01-create-shipments) — ST01 - Create shipments
- [**ST07**: `PUT /api/shipments`](#st07-update-shipment-shipping-origin) — ST07 - Update shipment shipping origin
- [**ST11**: `GET /api/shipments`](#st11-list-shipments) — ST11 - List shipments
- [**ST06**: `PUT /api/shipments/delete`](#st06-delete-shipments) — ST06 - Delete shipments
- [**ST12**: `GET /api/shipments/items_to_ship`](#st12-list-items-to-ship) — ST12 - List items to ship
- [**ST23**: `POST /api/shipments/tracking`](#st23-update-carrier-tracking-information-for-shipments) — ST23 - Update carrier tracking information for shipments
- [**ST24**: `PUT /api/shipments/ship`](#st24-validate-shipments-as-shipped) — ST24 - Validate shipments as shipped
- [**ST26**: `PUT /api/shipments/ready_for_pick_up`](#st26-validate-shipments-as-ready-to-pick-up) — ST26 - Validate shipments as ready to pick up
- [**ST31**: `PUT /api/shipments/additional_information`](#st31-update-shipment-additional-information) — ST31 - Update shipment additional information
- [**ST41**: `POST /api/shipments/shipping-labels/rates`](#st41-calculate-shipping-label-rates) — ST41 - Calculate shipping label rates
- [**ST42**: `GET /api/shipments/shipping-labels/rates`](#st42-list-shipping-label-rates) — ST42 - List shipping label rates
- [**ST51**: `POST /api/shipments/shipping-labels`](#st51-create-shipping-labels) — ST51 - Create shipping labels
- [**ST52**: `GET /api/shipments/shipping-labels`](#st52-list-shipping-labels) — ST52 - List shipping labels

---

## ST01 - Create shipments

### `POST /api/shipments`

- **Código Mirakl:** `ST01`
- **Método HTTP:** `POST`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/multiple-shipments/st01)

### Descripción y Especificación Técnica

**Description:** Limited to 1000 shipments at a time

**Call Frequency:** Recommended usage: On each new shipmentMaximum usage: On each new shipment

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `201` | Created |

### Esquema del Payload de Respuesta JSON (`ST01_Response_201`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `shipment_errors` | `array<ST01_Response_201_ShipmentErrors>` | Shipment creation errors |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_errors.message` | `string` | Shipment error creation message |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_errors.order_id` | `string` | Order id of the shipment creation error |
| `shipment_success` | `array<ST01_Response_201_ShipmentSuccess>` | Shipment creation success |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_success.created_date` | `string` | Shipment's creation date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_success.id` | `string` | Shipment id |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_success.invoice_reference` | `string` | Shipment's invoice reference |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_success.last_updated_date` | `string` | Shipment's last updated date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_success.order_id` | `string` | Order id |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_success.payment_details` | `ST01_Response_201_ShipmentSuccess_PaymentDetails` | Shipment's payment details |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_success.shipment_additional_information` | `array<ST01_Response_201_ShipmentSuccess_ShipmentAdditionalInformation>` | Shipment's additional information |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_success.shipment_lines` | `array<ST01_Response_201_ShipmentSuccess_ShipmentLines>` | Shipment lines |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_success.shipped_date` | `string` | Shipment's shipped date. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_success.shipping_from` | `ST01_Response_201_ShipmentSuccess_ShippingFrom` | Shipment's shipping origin |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_success.status` | `string` | Shipment status

Enum: "SHIPPING"``, "READY_FOR_PICK_UP"``, "SHIPMENT_PREPARED"``, "SHIPPED"``, "TO_COLLECT"``, "RECEIVED"``, "CANCELED"``, "CLOSED"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_success.status_customer_debit` | `string` | Shipment debit status

Enum: "NO_DEBIT"``, "NOT_STARTED"``, "WAITING_TAX_CONFIRMATION"``, "WAITING_OPERATOR_SYSTEM_CONTACT"``, "WAITING_DEBIT_CONFIRMATION"``, "DEBIT_OK"``, "CANCELED"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_success.tracking` | `ST01_Response_201_ShipmentSuccess_Tracking` | Shipment tracking details |

### Ejemplo de Petición HTTP

```http
POST /api/shipments
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## ST07 - Update shipment shipping origin

### `PUT /api/shipments`

- **Código Mirakl:** `ST07`
- **Método HTTP:** `PUT`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/multiple-shipments/st07)

### Descripción y Especificación Técnica

**Description:** Limited to 100 shipments at a time

**Call Frequency:** Recommended usage: At each update of shipments for one or multiple shipmentsMaximum usage: At each update of shipments for one or multiple shipments

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`ST07_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `shipment_errors` | `array<ST07_Response_200_ShipmentErrors>` | Shipment update errors |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_errors.id` | `string` | Shipment id |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_errors.message` | `string` | Shipment update error message |
| `shipment_success` | `array<ST07_Response_200_ShipmentSuccess>` | Shipment update success |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_success.id` | `string` | Shipment id |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_success.shipping_from` | `ST07_Response_200_ShipmentSuccess_ShippingFrom` | Shipment's shipping origin |

### Ejemplo de Petición HTTP

```http
PUT /api/shipments
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## ST11 - List shipments

### `GET /api/shipments`

- **Código Mirakl:** `ST11`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/multiple-shipments/st11)

### Descripción y Especificación Técnica

**Call Frequency:** Recommended usage: at each shipment page displayMaximum usage: at each shipment page display
**Pagination:** This resource supports seek pagination (see documentation)

**Sort fields:** `sort` field can have the following values:- **dateCreated** (Default) - Sort by creation date (asc by default)

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `order_id` | `query` | No | Order id for filtering. This parameter can be supplied multiple times (order_id=OR01-A&order_id=OR02-A...). |
| `shipment_state_code` | `query` | No | Shipment state code for filtering. This parameter can be supplied multiple times (shipment_state_code=SHIPPING&shipment_state_code=SHIPPED...). |
| `shipment_customer_debit_state_code` | `query` | No | Shipment customer debit state code for filtering. This parameter can be supplied multiple times (shipment_customer_debit_state_code=WAITING_TAX_CONFIRMATION&shipment_customer_debit_state_code=DEBIT_OK...). |
| `last_updated_from` | `query` | No | Filter shipments updated after the given date. |
| `last_updated_to` | `query` | No | Filter shipments updated before the given date. |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`ST11_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `data` | `array<ST11_Response_200_Data>` | Page of data |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.created_date` | `string` | Shipment's creation date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.id` | `string` | Shipment id |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.invoice_reference` | `string` | Shipment's invoice reference |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.last_updated_date` | `string` | Shipment's last updated date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.order_id` | `string` | Order id |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.payment_details` | `ST11_Response_200_Data_PaymentDetails` | Shipment's payment details |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.shipment_additional_information` | `array<ST11_Response_200_Data_ShipmentAdditionalInformation>` | Shipment's additional information |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.shipment_lines` | `array<ST11_Response_200_Data_ShipmentLines>` | Shipment lines |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.shipped_date` | `string` | Shipment's shipped date. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.shipping_from` | `ST11_Response_200_Data_ShippingFrom` | Shipment's shipping origin |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.status` | `string` | Shipment status

Enum: "SHIPPING"``, "READY_FOR_PICK_UP"``, "SHIPMENT_PREPARED"``, "SHIPPED"``, "TO_COLLECT"``, "RECEIVED"``, "CANCELED"``, "CLOSED"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.status_customer_debit` | `string` | Shipment debit status

Enum: "NO_DEBIT"``, "NOT_STARTED"``, "WAITING_TAX_CONFIRMATION"``, "WAITING_OPERATOR_SYSTEM_CONTACT"``, "WAITING_DEBIT_CONFIRMATION"``, "DEBIT_OK"``, "CANCELED"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.tracking` | `ST11_Response_200_Data_Tracking` | Shipment tracking details |
| `next_page_token` | `string` | Token to access the next page. Absent if the current page is the last one. |
| `previous_page_token` | `string` | Token to access the previous page. Absent if the current page is the first one. |

### Ejemplo de Petición HTTP

```http
GET /api/shipments
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## ST06 - Delete shipments

### `PUT /api/shipments/delete`

- **Código Mirakl:** `ST06`
- **Método HTTP:** `PUT`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/multiple-shipments/st06)

### Descripción y Especificación Técnica

**Description:** Limited to 1000 shipments at a time

**Call Frequency:** Recommended usage: On each shipment deletionMaximum usage: On each shipment deletion

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`ST06_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `shipment_errors` | `array<ST06_Response_200_ShipmentErrors>` | Shipment workflow update errors |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_errors.id` | `string` | Shipment id |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_errors.message` | `string` | Error message |
| `shipment_success` | `array<ST06_Response_200_ShipmentSuccess>` | Shipment workflow update success |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_success.id` | `string` | Shipment id |

### Ejemplo de Petición HTTP

```http
PUT /api/shipments/delete
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## ST12 - List items to ship

### `GET /api/shipments/items_to_ship`

- **Código Mirakl:** `ST12`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/multiple-shipments/st12)

### Descripción y Especificación Técnica

**Call Frequency:** Recommended usage: Every 15 minutesMaximum usage: Every 5 minutes
**Pagination:** This resource supports seek pagination (see documentation)

**Sort fields:** `sort` field can have the following values:- **shippingDate** (Default) - Sort by shipping date (asc by default)

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `order_id` | `query` | No | Order id for filtering. This parameter can be supplied multiple times (order_id=OR01-A&order_id=OR02-A...). |
| `fulfillment_center_code` | `query` | No | Fulfillment center code for filtering. This parameter can be supplied multiple times (fulfillment_center_code=ABC&fulfillment_center_code=DEF...). |
| `shipping_date_from` | `query` | No | Filter items that moved to shipping status after the given date. |
| `shipping_date_to` | `query` | No | Filter items that moved to shipping status before the given date. |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`ST12_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `data` | `array<ST12_Response_200_Data>` | Page of data |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.fulfillment` | `ST12_Response_200_Data_Fulfillment` | Fulfillment information |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.order_id` | `string` | Order id |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.references` | `ST12_Response_200_Data_References` | References |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.shipment_lines` | `array<ST12_Response_200_Data_ShipmentLines>` | Shipment lines |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.shipping_address` | `ST12_Response_200_Data_ShippingAddress` | Customer's shipping address |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.shipping_date` | `string` | Shipping date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.shipping_deadline` | `string` | Shipping deadline |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.shipping_type_code` | `string` | Code of shipping's type |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.shipping_type_standard_code` | `string` | Shipping type's standard code |
| `next_page_token` | `string` | Token to access the next page. Absent if the current page is the last one. |
| `previous_page_token` | `string` | Token to access the previous page. Absent if the current page is the first one. |

### Ejemplo de Petición HTTP

```http
GET /api/shipments/items_to_ship
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## ST23 - Update carrier tracking information for shipments

### `POST /api/shipments/tracking`

- **Código Mirakl:** `ST23`
- **Método HTTP:** `POST`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/multiple-shipments/st23)

### Descripción y Especificación Técnica

**Description:** If the carrier is not registered, the complete tracking url can be provided. Limited to 1000 shipments at a time.

**Call Frequency:** Recommended usage: On each shipment tracking info updateMaximum usage: On each shipment tracking info update

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`ST23_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `shipment_errors` | `array<ST23_Response_200_ShipmentErrors>` | Shipment workflow update errors |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_errors.id` | `string` | Shipment id |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_errors.message` | `string` | Error message |
| `shipment_success` | `array<ST23_Response_200_ShipmentSuccess>` | Shipment workflow update success |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_success.id` | `string` | Shipment id |

### Ejemplo de Petición HTTP

```http
POST /api/shipments/tracking
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## ST24 - Validate shipments as shipped

### `PUT /api/shipments/ship`

- **Código Mirakl:** `ST24`
- **Método HTTP:** `PUT`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/multiple-shipments/st24)

### Descripción y Especificación Técnica

**Description:** Limited to 1000 shipments at a time

**Call Frequency:** Recommended usage: On each shipment shippingMaximum usage: On each shipment shipping

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`ST24_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `shipment_errors` | `array<ST24_Response_200_ShipmentErrors>` | Shipment workflow update errors |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_errors.id` | `string` | Shipment id |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_errors.message` | `string` | Error message |
| `shipment_success` | `array<ST24_Response_200_ShipmentSuccess>` | Shipment workflow update success |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_success.id` | `string` | Shipment id |

### Ejemplo de Petición HTTP

```http
PUT /api/shipments/ship
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## ST26 - Validate shipments as ready to pick up

### `PUT /api/shipments/ready_for_pick_up`

- **Código Mirakl:** `ST26`
- **Método HTTP:** `PUT`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/multiple-shipments/st26)

### Descripción y Especificación Técnica

**Description:** Limited to 1000 shipments at a time

**Call Frequency:** Recommended usage: On each shipment ready to pick upMaximum usage: On each shipment ready to pick up

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`ST26_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `shipment_errors` | `array<ST26_Response_200_ShipmentErrors>` | Shipment workflow update errors |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_errors.id` | `string` | Shipment id |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_errors.message` | `string` | Error message |
| `shipment_success` | `array<ST26_Response_200_ShipmentSuccess>` | Shipment workflow update success |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_success.id` | `string` | Shipment id |

### Ejemplo de Petición HTTP

```http
PUT /api/shipments/ready_for_pick_up
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## ST31 - Update shipment additional information

### `PUT /api/shipments/additional_information`

- **Código Mirakl:** `ST31`
- **Método HTTP:** `PUT`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/multiple-shipments/st31)

### Descripción y Especificación Técnica

**Description:** Limited to 100 shipments at a time

**Call Frequency:** Recommended usage: At each update of shipments for one or multiple shipmentsMaximum usage: At each update of shipments for one or multiple shipments

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`ST31_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `shipment_update_errors` | `array<ST31_Response_200_ShipmentUpdateErrors>` | Shipment additional information update errors |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_update_errors.errors` | `array<ST31_Response_200_ShipmentUpdateErrors_Errors>` | List of errors |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_update_errors.shipment_id` | `string` | Shipment id |
| `shipment_update_success` | `array<ST31_Response_200_ShipmentUpdateSuccess>` | Shipment additional information update success |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_update_success.shipment_additional_information` | `array<ST31_Response_200_ShipmentUpdateSuccess_ShipmentAdditionalInformation>` | Shipment additional information |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipment_update_success.shipment_id` | `string` | Shipment id |

### Ejemplo de Petición HTTP

```http
PUT /api/shipments/additional_information
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## ST41 - Calculate shipping label rates

### `POST /api/shipments/shipping-labels/rates`

- **Código Mirakl:** `ST41`
- **Método HTTP:** `POST`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/multiple-shipments/st41)

### Descripción y Especificación Técnica

**Description:** Calculate shipping label rates for a given list of shipment IDs. Limited to 200 shipments at a time

Error CodesCodeDescription`ORDER_NOT_FOUND`The requested order does not exist`SHIPMENT_DUPLICATE_ID`The shipments list contains duplicate shipment IDs`SHIPMENT_INVALID_QUANTITIES`The shipment quantities are invalid`SHIPMENT_MISSING_PACKAGE`No package information was provided and none is stored for this shipment`SHIPMENT_MISSING_SHIPPING_FROM_ADDRESS`No shipping-from address was provided and none is stored for this shipment`SHIPMENT_NOT_FOUND`The requested shipment does not exist`SHIPPING_LABEL_ALREADY_REQUESTED`A shipping label has already been requested for this shipment`SHIPPING_LABEL_CARRIER_ACCOUNT_NOT_CONFIGURED`No carrier account is configured for the seller`SHIPPING_LABEL_CARRIER_CODE_REQUIRED`A carrier code must be provided when a carrier service code is set`SHIPPING_LABEL_CARRIER_NOT_ENABLED`The requested carrier is not enabled for label generation for this seller`SHIPPING_LABEL_CARRIER_NOT_FOUND`The requested carrier code does not exist`SHIPPING_LABEL_CROSS_BORDER`Shipping label generation is not supported for cross-border shipments`SHIPPING_LABEL_FULFILLED_BY_OPERATOR`Shipping labels cannot be generated for orders fulfilled by the operator`SHIPPING_LABEL_INCORRECT_ORDER_STATE`The order is not in the expected state for shipping label generation`SHIPPING_LABEL_INVALID_SHIPPING_TYPE`The shipping type does not support shipping label generation`SHIPPING_LABEL_MAXIMUM_REACHED`The maximum number of shipping labels has been reached`SHIPPING_LABEL_NOT_ENABLED`Shipping labels are not enabled`SHIPPING_LABEL_SHIPMENT_INVALID_DELIVERY_TYPE`The delivery type does not support shipping label generation`SHIPPING_LABEL_SHIPMENT_INVALID_STATE`Shipment is not in the expected state for shipping labels`SHIPPING_LABEL_TRACKING_ALREADY_PROVIDED`A tracking number has already been provided for this shipment`SHIPPING_LABEL_UNEXPECTED_ERROR`An unexpected error has occurred, please try again later`VALIDATION_ERROR`Input validation failed
**Call Frequency:** Recommended usage: At each shipping label rate requestMaximum usage: At each shipping label rate request

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`ST41_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `shipping_label_rate_errors` | `array<ST41_Response_200_ShippingLabelRateErrors>` | Shipments for which the rate calculation request failed, with per-item error messages |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipping_label_rate_errors.code` | `string` | Stable, machine-readable error code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipping_label_rate_errors.message` | `string` | Error description |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipping_label_rate_errors.shipment_id` | `string` | Shipment ID |
| `shipping_label_rate_successes` | `array<ST41_Response_200_ShippingLabelRateSuccesses>` | Shipments for which the rate calculation request was successfully created |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipping_label_rate_successes.shipment_id` | `string` | Shipment ID |

### Ejemplo de Petición HTTP

```http
POST /api/shipments/shipping-labels/rates
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## ST42 - List shipping label rates

### `GET /api/shipments/shipping-labels/rates`

- **Código Mirakl:** `ST42`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/multiple-shipments/st42)

### Descripción y Especificación Técnica

**Description:** Retrieve the list of the shipping label rate requests along with their details and states

**Call Frequency:** Recommended usage: Every 15 minutesMaximum usage: Every 5 minutes
**Pagination:** This resource supports seek pagination (see documentation)

**Sort fields:** `sort` field can have the following values:- **date_created** (Default) - Sort by rate request creation date (asc by default)

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shipment_id` | `query` | No | Shipment id for filtering. This parameter can be supplied multiple times (shipment_id=...). Limited to 100 values. |
| `label_rate_state` | `query` | No | Shipping label rate state for filtering. This parameter can be supplied multiple times (label_rate_state=PENDING&label_rate_state=CREATED...) |
| `date_created_from` | `query` | No | Filter shipping label rate requests created on or after the given date. |
| `date_created_to` | `query` | No | Filter shipping label rate requests created on or before the given date. |
| `last_updated_from` | `query` | No | Filter shipping label rate requests last updated on or after the given date. |
| `last_updated_to` | `query` | No | Filter shipping label rate requests last updated on or before the given date. |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`ST42_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `data` | `array<ST42_Response_200_Data>` | Page of data |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.date_created` | `string` | Shipping label rate creation date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.errors` | `array<ST42_Response_200_Data_Errors>` | Specific information related to the state of the rate. Available only when label_rate_state is FAILED |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.label_rate_state` | `string` | Current state of the label rate request

Enum: "PENDING"``, "CREATED"``, "FAILED"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.last_updated` | `string` | Shipping label rate last updated date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.rates` | `array<ST42_Response_200_Data_Rates>` | Shipping label available rates. Present only when label_rate_state is CREATED |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.shipment_id` | `string` | Shipment ID |
| `next_page_token` | `string` | Token to access the next page. Absent if the current page is the last one. |
| `previous_page_token` | `string` | Token to access the previous page. Absent if the current page is the first one. |

### Ejemplo de Petición HTTP

```http
GET /api/shipments/shipping-labels/rates
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## ST51 - Create shipping labels

### `POST /api/shipments/shipping-labels`

- **Código Mirakl:** `ST51`
- **Método HTTP:** `POST`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/multiple-shipments/st51)

### Descripción y Especificación Técnica

**Description:** Generate shipping labels for a given list of shipment IDs. Limited to 200 shipments at a time

Error CodesCodeDescription`ORDER_NOT_FOUND`The requested order does not exist`SHIPMENT_DUPLICATE_ID`The shipments list contains duplicate shipment IDs`SHIPMENT_INVALID_QUANTITIES`The shipment quantities are invalid`SHIPMENT_MISSING_PACKAGE`No package information was provided and none is stored for this shipment`SHIPMENT_MISSING_SHIPPING_FROM_ADDRESS`No shipping-from address was provided and none is stored for this shipment`SHIPMENT_NOT_FOUND`The requested shipment does not exist`SHIPPING_LABEL_ALREADY_REQUESTED`A shipping label has already been requested for this shipment`SHIPPING_LABEL_CARRIER_ACCOUNT_NOT_CONFIGURED`No carrier account is configured for the seller`SHIPPING_LABEL_CARRIER_NOT_ENABLED`The requested carrier is not enabled for label generation for this seller`SHIPPING_LABEL_CARRIER_NOT_FOUND`The requested carrier code does not exist`SHIPPING_LABEL_CROSS_BORDER`Shipping label generation is not supported for cross-border shipments`SHIPPING_LABEL_DELIVERED_BY_OPERATOR`Shipping labels cannot be generated for orders delivered by the operator`SHIPPING_LABEL_FULFILLED_BY_OPERATOR`Shipping labels cannot be generated for orders fulfilled by the operator`SHIPPING_LABEL_INCORRECT_ORDER_STATE`The order is not in the expected state for shipping label generation`SHIPPING_LABEL_INVALID_CARRIER_SELECTION`Invalid combination of label_selection_mode, carrier_code and carrier_service_code`SHIPPING_LABEL_INVALID_SHIPPING_TYPE`The shipping type does not support shipping label generation`SHIPPING_LABEL_MAXIMUM_REACHED`The maximum number of shipping labels has been reached`SHIPPING_LABEL_NOT_ENABLED`Shipping labels are not enabled`SHIPPING_LABEL_NOT_ENABLED_FOR_SHOP`Shipping labels are not enabled for this seller`SHIPPING_LABEL_SHIPMENT_INVALID_DELIVERY_TYPE`The delivery type does not support shipping label generation`SHIPPING_LABEL_SHIPMENT_INVALID_STATE`Shipment is not in the expected state for shipping labels`SHIPPING_LABEL_TRACKING_ALREADY_PROVIDED`A tracking number has already been provided for this shipment`SHIPPING_LABEL_UNEXPECTED_ERROR`An unexpected error has occurred, please try again later`VALIDATION_ERROR`Input validation failed
**Call Frequency:** Recommended usage: At each shipping label creation requestMaximum usage: At each shipping label creation request

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`ST51_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `shipping_label_errors` | `array<ST51_Response_200_ShippingLabelErrors>` | Shipments for which the label creation request failed, with per-item error messages |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipping_label_errors.code` | `string` | Stable, machine-readable error code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipping_label_errors.message` | `string` | Error description |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipping_label_errors.shipment_id` | `string` | Shipment ID |
| `shipping_label_successes` | `array<ST51_Response_200_ShippingLabelSuccesses>` | Shipments for which the label creation request was successfully created |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipping_label_successes.shipment_id` | `string` | Shipment ID |

### Ejemplo de Petición HTTP

```http
POST /api/shipments/shipping-labels
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## ST52 - List shipping labels

### `GET /api/shipments/shipping-labels`

- **Código Mirakl:** `ST52`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/multiple-shipments/st52)

### Descripción y Especificación Técnica

**Description:** Retrieve the list of the shipping label requests along with their details and states

**Call Frequency:** Recommended usage: Every 15 minutesMaximum usage: Every 5 minutes
**Pagination:** This resource supports seek pagination (see documentation)

**Sort fields:** `sort` field can have the following values:- **date_created** (Default) - Sort by label creation date (asc by default)

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shipment_id` | `query` | No | Shipment id for filtering. This parameter can be supplied multiple times (shipment_id=...). Limited to 100 values. |
| `label_state` | `query` | No | Shipping label state for filtering. This parameter can be supplied multiple times (label_state=PENDING&label_state=CREATED...) |
| `date_created_from` | `query` | No | Filter shipping label requests created on or after the given date. |
| `date_created_to` | `query` | No | Filter shipping label requests created on or before the given date. |
| `last_updated_from` | `query` | No | Filter shipping label requests last updated on or after the given date. |
| `last_updated_to` | `query` | No | Filter shipping label requests last updated on or before the given date. |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`ST52_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `data` | `array<ST52_Response_200_Data>` | Page of data |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.date_created` | `string` | Shipping label creation date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.errors` | `array<ST52_Response_200_Data_Errors>` | Specific information related to the state of the label. Available only when label_state is FAILED |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.estimated_cost` | `ST52_Response_200_Data_EstimatedCost` | Estimated cost of the label from the carrier |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.files` | `ST52_Response_200_Data_Files` | Container for label file(s) |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.label_state` | `string` | Current state of the label

Enum: "PENDING"``, "CREATED"``, "FAILED"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.last_updated` | `string` | Shipping label last updated date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.shipment_id` | `string` | Shipment ID |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.tracking` | `ST52_Response_200_Data_Tracking` | Shipping label tracking details |
| `next_page_token` | `string` | Token to access the next page. Absent if the current page is the last one. |
| `previous_page_token` | `string` | Token to access the previous page. Absent if the current page is the first one. |

### Ejemplo de Petición HTTP

```http
GET /api/shipments/shipping-labels
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

