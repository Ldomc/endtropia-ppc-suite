# KK SELLER API — v1.2.0

Documentación offline reconstruida desde la especificación OpenAPI incrustada en `https://seller.kuantokusta.pt/api/kms/` (`swagger-ui-init.js`).

## Servidores

- **SANDBOX**: `https://seller-sandbox.kuantokusta.pt/api/`
- **PRODUCTION**: `https://seller.kuantokusta.pt/api/`

## Autenticación

Cabecera HTTP `x-api-key: <tu API key>` en todos los endpoints.

## Rate limits

Por API key: **5 req/1 s**, **20 req/10 s** y **30 req/60 s**. Al superar un límite se devuelve **HTTP 429** (`KMS0429`) con cabecera `Retry-After` y la API key queda bloqueada **30 segundos**.

## Índice de endpoints

### orders

| Método | Ruta | Resumen |
|---|---|---|
| `GET` | `/kms/orders` | Retrieve all orders |
| `GET` | `/kms/orders/count` | Count orders |
| `GET` | `/kms/orders/{id}` | Retrieve a single order by ID |
| `PATCH` | `/kms/orders/{id}/approve` | Approve an order |
| `PATCH` | `/kms/orders/{id}/send` | Send an order |
| `PATCH` | `/kms/orders/{id}/cancel` | Cancel an order |

### offers

| Método | Ruta | Resumen |
|---|---|---|
| `GET` | `/kms/offers/{productId}` |  ⚠️ deprecated |
| `GET` | `/kms/offers` |  ⚠️ deprecated |
| `PATCH` | `/kms/offers/{productId}/price` |  ⚠️ deprecated |
| `PATCH` | `/kms/offers/{productId}/stock` |  ⚠️ deprecated |
| `GET` | `/v2/kms/offers` | Retrieve offers |
| `GET` | `/v2/kms/offers/{sellerProductId}` | Retrieve offer by ID |
| `PATCH` | `/v2/kms/offers/{sellerProductId}/price` | Update offer price |
| `PATCH` | `/v2/kms/offers/{sellerProductId}/stock` | Update offer stock |

### cancellation-reasons

| Método | Ruta | Resumen |
|---|---|---|
| `GET` | `/kms/cancellation-reasons` | Retrieve all cancellation reasons |

### couriers

| Método | Ruta | Resumen |
|---|---|---|
| `GET` | `/kms/couriers` | Retrieve all couriers |

### offer-management

| Método | Ruta | Resumen |
|---|---|---|
| `POST` | `/kms/offer-management/import-packages` | Creates a new import package in the WAITING_OFFERS state and returns its ID. |
| `GET` | `/kms/offer-management/import-packages` | Returns a list of import packages, sorted by the latest update time. |
| `POST` | `/kms/offer-management/import-packages/{id}/offers` | Adds offers to an import package. The required fields depend on the type specified in the import package. |
| `PATCH` | `/kms/offer-management/import-packages/{id}` | Updates the state of an import package. |
| `GET` | `/kms/offer-management/import-packages/{id}` | Retrieves the details of a specific import package. |
| `GET` | `/kms/offer-management/import-packages/{id}/offers-results` | Retrieves the result of an import package. |
| `GET` | `/kms/offer-management/offers` | Returns a paginated list of all offers that have been imported successfully with the minimum required data structure.             These offers may not yet have been matched with KuantoKusta products. |
| `GET` | `/kms/offer-management/offers/{id}` | Returns the details of a specific offer. |

---
## Endpoints

## Tag: orders

### `GET /kms/orders`

`operationId`: `OrderController_findAll`

**Retrieve all orders**

Retrieves a list of orders with filters and pagination.

**Parámetros**

| Nombre | En | Obligatorio | Tipo | Descripción |
|---|---|---|---|---|
| `createdAt` | query | no | string (date-time) | Filter orders by creation date. The following properties can be added to change filter behavior (_gte,_lte,_lt,_gt). Examples: "createdAt_gte=2018-11-01T02:22:00.667" , "createdAt_lt=2018-11-01" |
| `createdAt_gte` | query | no | string (date-time) | Filter orders by creation date. Greater than or equal, >= |
| `createdAt_gt` | query | no | string (date-time) | Filter orders by creation date. Greater than, > |
| `createdAt_lte` | query | no | string (date-time) | Filter orders by creation date. Less than or equal, <= |
| `createdAt_lt` | query | no | string (date-time) | Filter orders by creation date. Less than, < |
| `updatedAt` | query | no | string (date-time) | Filter orders by update date. The following properties can be added to change filter behavior (_gte,_lte,_lt,_gt). Examples: "updatedAt_gte=2018-11-01T02:22:00.667" , "updatedAt_lt=2018-11-01" |
| `updatedAt_gte` | query | no | string (date-time) | Filter orders by update date. Greater than or equal, >= |
| `updatedAt_gt` | query | no | string (date-time) | Filter orders by update date. Greater than, > |
| `updatedAt_lte` | query | no | string (date-time) | Filter orders by update date. Less than or equal, <= |
| `updatedAt_lt` | query | no | string (date-time) | Filter orders by update date. Less than, < |
| `orderState` | query | no | string (enum: `Approved`, `Canceled`, `WaitingPayment`, `WaitingApproval`, `InTransit`, `Delivered`) | Filter orders by its state. |
| `page` | query | no | number (minimum=1; default=1) | Specify the page of results to return. |
| `maxResultsPerPage` | query | no | number (minimum=1; maximum=100; default=10) | Specify the number of records to return in one request, specified as an integer from 1 to 100. |

**Respuestas**

| Código | Descripción | Schema |
|---|---|---|
| 200 | A list of orders. | array of [`OrderDto`](#orderdto) |
| 400 |  | [`ErrorDto`](#errordto) |
| 401 |  | [`ErrorDto`](#errordto) |
| 404 |  | [`ErrorDto`](#errordto) |
| 429 |  | [`KMSErrorDto`](#kmserrordto) |

**Seguridad:** `x-api-key`

---

### `GET /kms/orders/count`

`operationId`: `OrderController_count`

**Count orders**

Returns the total number of orders with filters.

**Parámetros**

| Nombre | En | Obligatorio | Tipo | Descripción |
|---|---|---|---|---|
| `createdAt` | query | no | string (date-time) | Filter orders by creation date. The following properties can be added to change filter behavior (_gte,_lte,_lt,_gt). Examples: "createdAt_gte=2018-11-01T02:22:00.667" , "createdAt_lt=2018-11-01" |
| `createdAt_gte` | query | no | string (date-time) | Filter orders by creation date. Greater than or equal, >= |
| `createdAt_gt` | query | no | string (date-time) | Filter orders by creation date. Greater than, > |
| `createdAt_lte` | query | no | string (date-time) | Filter orders by creation date. Less than or equal, <= |
| `createdAt_lt` | query | no | string (date-time) | Filter orders by creation date. Less than, < |
| `updatedAt` | query | no | string (date-time) | Filter orders by update date. The following properties can be added to change filter behavior (_gte,_lte,_lt,_gt). Examples: "updatedAt_gte=2018-11-01T02:22:00.667" , "updatedAt_lt=2018-11-01" |
| `updatedAt_gte` | query | no | string (date-time) | Filter orders by update date. Greater than or equal, >= |
| `updatedAt_gt` | query | no | string (date-time) | Filter orders by update date. Greater than, > |
| `updatedAt_lte` | query | no | string (date-time) | Filter orders by update date. Less than or equal, <= |
| `updatedAt_lt` | query | no | string (date-time) | Filter orders by update date. Less than, < |
| `orderState` | query | no | string (enum: `Approved`, `Canceled`, `WaitingPayment`, `WaitingApproval`, `InTransit`, `Delivered`) | Filter orders by its state. |

**Respuestas**

| Código | Descripción | Schema |
|---|---|---|
| 200 | The total number of orders. | [`OrderCountDto`](#ordercountdto) |
| 400 |  | [`ErrorDto`](#errordto) |
| 401 |  | [`ErrorDto`](#errordto) |
| 404 |  | [`ErrorDto`](#errordto) |
| 429 |  | [`KMSErrorDto`](#kmserrordto) |

**Seguridad:** `x-api-key`

---

### `GET /kms/orders/{id}`

`operationId`: `OrderController_findOne`

**Retrieve a single order by ID**

Retrieves an order by its ID.

**Parámetros**

| Nombre | En | Obligatorio | Tipo | Descripción |
|---|---|---|---|---|
| `id` | path | sí | string | The ID of the order to retrieve. |

**Respuestas**

| Código | Descripción | Schema |
|---|---|---|
| 200 | The order. | [`OrderDto`](#orderdto) |
| 400 |  | [`ErrorDto`](#errordto) |
| 401 |  | [`ErrorDto`](#errordto) |
| 404 |  | [`ErrorDto`](#errordto) |
| 429 |  | [`KMSErrorDto`](#kmserrordto) |

**Seguridad:** `x-api-key`

---

### `PATCH /kms/orders/{id}/approve`

`operationId`: `OrderController_approveOrder`

**Approve an order**

Approves an order.

**Parámetros**

| Nombre | En | Obligatorio | Tipo | Descripción |
|---|---|---|---|---|
| `id` | path | sí | string | The ID of the order to approve. |

**Respuestas**

| Código | Descripción | Schema |
|---|---|---|
| 200 |  |  |
| 400 |  | [`ErrorDto`](#errordto) |
| 401 |  | [`ErrorDto`](#errordto) |
| 404 |  | [`ErrorDto`](#errordto) |
| 429 |  | [`KMSErrorDto`](#kmserrordto) |

**Seguridad:** `x-api-key`

---

### `PATCH /kms/orders/{id}/send`

`operationId`: `OrderController_sendOrder`

**Send an order**

Marks an order as sent.

**Parámetros**

| Nombre | En | Obligatorio | Tipo | Descripción |
|---|---|---|---|---|
| `id` | path | sí | string | The ID of the order to send. |

**Request body** (`application/json`, obligatorio): The data required to send the order.

- [`SendOrderDto`](#sendorderdto)

**Respuestas**

| Código | Descripción | Schema |
|---|---|---|
| 200 |  |  |
| 400 |  | [`ErrorDto`](#errordto) |
| 401 |  | [`ErrorDto`](#errordto) |
| 404 |  | [`ErrorDto`](#errordto) |
| 429 |  | [`KMSErrorDto`](#kmserrordto) |

**Seguridad:** `x-api-key`

---

### `PATCH /kms/orders/{id}/cancel`

`operationId`: `OrderController_cancelOrder`

**Cancel an order**

Cancels an order.

**Parámetros**

| Nombre | En | Obligatorio | Tipo | Descripción |
|---|---|---|---|---|
| `id` | path | sí | string | The ID of the order to cancel. |

**Request body** (`application/json`, obligatorio): The data required to cancel the order.

- [`CancelOrderDto`](#cancelorderdto)

**Respuestas**

| Código | Descripción | Schema |
|---|---|---|
| 200 |  |  |
| 400 |  | [`ErrorDto`](#errordto) |
| 401 |  | [`ErrorDto`](#errordto) |
| 404 |  | [`ErrorDto`](#errordto) |
| 429 |  | [`KMSErrorDto`](#kmserrordto) |

**Seguridad:** `x-api-key`

---

## Tag: offers

### `GET /kms/offers/{productId}` — DEPRECATED

`operationId`: `OfferController_readOne`

**Parámetros**

| Nombre | En | Obligatorio | Tipo | Descripción |
|---|---|---|---|---|
| `productId` | path | sí | string |  |

**Respuestas**

| Código | Descripción | Schema |
|---|---|---|
| 200 |  | [`OfferDto`](#offerdto) |
| 400 |  | [`ErrorDto`](#errordto) |
| 401 |  | [`ErrorDto`](#errordto) |
| 404 |  | [`ErrorDto`](#errordto) |
| 429 |  | [`KMSErrorDto`](#kmserrordto) |

**Seguridad:** `x-api-key`

---

### `GET /kms/offers` — DEPRECATED

`operationId`: `OfferController_readMany`

**Parámetros**

| Nombre | En | Obligatorio | Tipo | Descripción |
|---|---|---|---|---|
| `page` | query | no | number (minimum=1; default=1) | Specify the page of results to return. |
| `maxResultsPerPage` | query | no | number (minimum=1; maximum=100; default=10) | Specify the number of records to return in one request, specified as an integer from 1 to 100. |
| `offerSku` | query | no | string |  |
| `importAuto` | query | no | boolean | Filter offers by automatic import status |
| `isBlacklisted` | query | no | boolean | Filter offers by blacklist status |

**Respuestas**

| Código | Descripción | Schema |
|---|---|---|
| 200 |  | array of [`OfferDto`](#offerdto) |
| 400 |  | [`ErrorDto`](#errordto) |
| 401 |  | [`ErrorDto`](#errordto) |
| 404 |  | [`ErrorDto`](#errordto) |
| 429 |  | [`KMSErrorDto`](#kmserrordto) |

**Seguridad:** `x-api-key`

---

### `PATCH /kms/offers/{productId}/price` — DEPRECATED

`operationId`: `OfferController_updatePrice`

**Parámetros**

| Nombre | En | Obligatorio | Tipo | Descripción |
|---|---|---|---|---|
| `productId` | path | sí | string | Product ID |

**Request body** (`application/json`, obligatorio): Update offer price data

- [`UpdateOfferPriceDto`](#updateofferpricedto)

**Respuestas**

| Código | Descripción | Schema |
|---|---|---|
| 200 | The price has been successfully updated |  |
| 400 |  | [`ErrorDto`](#errordto) |
| 401 |  | [`ErrorDto`](#errordto) |
| 404 |  | [`ErrorDto`](#errordto) |
| 429 |  | [`KMSErrorDto`](#kmserrordto) |

**Seguridad:** `x-api-key`

---

### `PATCH /kms/offers/{productId}/stock` — DEPRECATED

`operationId`: `OfferController_updateStock`

**Parámetros**

| Nombre | En | Obligatorio | Tipo | Descripción |
|---|---|---|---|---|
| `productId` | path | sí | string | Product ID |

**Request body** (`application/json`, obligatorio): Update offer stock data

- [`UpdateOfferStockDto`](#updateofferstockdto)

**Respuestas**

| Código | Descripción | Schema |
|---|---|---|
| 200 | The stock has been successfully updated |  |
| 400 |  | [`ErrorDto`](#errordto) |
| 401 |  | [`ErrorDto`](#errordto) |
| 404 |  | [`ErrorDto`](#errordto) |
| 429 |  | [`KMSErrorDto`](#kmserrordto) |

**Seguridad:** `x-api-key`

---

### `GET /v2/kms/offers`

`operationId`: `OfferV2Controller_readMany_v2`

**Retrieve offers**

Retrieves offers

**Parámetros**

| Nombre | En | Obligatorio | Tipo | Descripción |
|---|---|---|---|---|
| `page` | query | no | number (minimum=1; default=1) | Specify the page of results to return. |
| `maxResultsPerPage` | query | no | number (minimum=1; maximum=100; default=10) | Specify the number of records to return in one request, specified as an integer from 1 to 100. |
| `importAuto` | query | no | boolean | Filter offers by automatic import status |
| `isBlacklisted` | query | no | boolean | Filter offers by blacklist status |

**Respuestas**

| Código | Descripción | Schema |
|---|---|---|
| 200 | List of offers | array of [`OfferV2Dto`](#offerv2dto) |
| 400 |  | [`ErrorDto`](#errordto) |
| 401 |  | [`ErrorDto`](#errordto) |
| 404 |  | [`ErrorDto`](#errordto) |
| 429 |  | [`KMSErrorDto`](#kmserrordto) |

**Seguridad:** `x-api-key`

---

### `GET /v2/kms/offers/{sellerProductId}`

`operationId`: `OfferV2Controller_readOne_v2`

**Retrieve offer by ID**

Retrieves offer by ID

**Parámetros**

| Nombre | En | Obligatorio | Tipo | Descripción |
|---|---|---|---|---|
| `sellerProductId` | path | sí | string | Seller product ID |

**Respuestas**

| Código | Descripción | Schema |
|---|---|---|
| 200 | The offer | [`OfferV2Dto`](#offerv2dto) |
| 400 |  | [`ErrorDto`](#errordto) |
| 401 |  | [`ErrorDto`](#errordto) |
| 404 |  | [`ErrorDto`](#errordto) |
| 429 |  | [`KMSErrorDto`](#kmserrordto) |

**Seguridad:** `x-api-key`

---

### `PATCH /v2/kms/offers/{sellerProductId}/price`

`operationId`: `OfferV2Controller_updatePrice_v2`

**Update offer price**

Updates offer price

**Parámetros**

| Nombre | En | Obligatorio | Tipo | Descripción |
|---|---|---|---|---|
| `sellerProductId` | path | sí | string | Seller product ID |

**Request body** (`application/json`, obligatorio): Data to update price

- [`UpdateOfferPriceDto`](#updateofferpricedto)

**Respuestas**

| Código | Descripción | Schema |
|---|---|---|
| 200 | Price updated |  |
| 400 |  | [`ErrorDto`](#errordto) |
| 401 |  | [`ErrorDto`](#errordto) |
| 404 |  | [`ErrorDto`](#errordto) |
| 429 |  | [`KMSErrorDto`](#kmserrordto) |

**Seguridad:** `x-api-key`

---

### `PATCH /v2/kms/offers/{sellerProductId}/stock`

`operationId`: `OfferV2Controller_updateStock_v2`

**Update offer stock**

Updates offer stock

**Parámetros**

| Nombre | En | Obligatorio | Tipo | Descripción |
|---|---|---|---|---|
| `sellerProductId` | path | sí | string | Seller product ID |

**Request body** (`application/json`, obligatorio): Data to update stock

- [`UpdateOfferStockDto`](#updateofferstockdto)

**Respuestas**

| Código | Descripción | Schema |
|---|---|---|
| 200 | Stock updated |  |
| 400 |  | [`ErrorDto`](#errordto) |
| 401 |  | [`ErrorDto`](#errordto) |
| 404 |  | [`ErrorDto`](#errordto) |
| 429 |  | [`KMSErrorDto`](#kmserrordto) |

**Seguridad:** `x-api-key`

---

## Tag: cancellation-reasons

### `GET /kms/cancellation-reasons`

`operationId`: `CancellationReasonsController_findAll`

**Retrieve all cancellation reasons**

**Parámetros**

| Nombre | En | Obligatorio | Tipo | Descripción |
|---|---|---|---|---|
| `page` | query | no | number (minimum=1; default=1) | Specify the page of results to return. |
| `maxResultsPerPage` | query | no | number (minimum=1; maximum=100; default=10) | Specify the number of records to return in one request, specified as an integer from 1 to 100. |

**Respuestas**

| Código | Descripción | Schema |
|---|---|---|
| 200 |  | array of [`CancellationReasonDto`](#cancellationreasondto) |
| 400 |  | [`ErrorDto`](#errordto) |
| 401 |  | [`ErrorDto`](#errordto) |
| 429 |  | [`KMSErrorDto`](#kmserrordto) |

**Seguridad:** `x-api-key`

---

## Tag: couriers

### `GET /kms/couriers`

`operationId`: `CouriersController_findAll`

**Retrieve all couriers**

**Parámetros**

| Nombre | En | Obligatorio | Tipo | Descripción |
|---|---|---|---|---|
| `page` | query | no | number (minimum=1; default=1) | Specify the page of results to return. |
| `maxResultsPerPage` | query | no | number (minimum=1; maximum=100; default=10) | Specify the number of records to return in one request, specified as an integer from 1 to 100. |

**Respuestas**

| Código | Descripción | Schema |
|---|---|---|
| 200 |  | array of [`CourierDto`](#courierdto) |
| 400 |  | [`ErrorDto`](#errordto) |
| 401 |  | [`ErrorDto`](#errordto) |
| 429 |  | [`KMSErrorDto`](#kmserrordto) |

**Seguridad:** `x-api-key`

---

## Tag: offer-management

### `POST /kms/offer-management/import-packages`

`operationId`: `OfferManagementController_createImportPackages`

**Creates a new import package in the WAITING_OFFERS state and returns its ID.**

**Request body** (`application/json`, obligatorio)

- [`CreateImportPackageDto`](#createimportpackagedto)

**Respuestas**

| Código | Descripción | Schema |
|---|---|---|
| 201 |  | [`ImportPackageDto`](#importpackagedto) |
| 400 |  | [`KMSErrorDto`](#kmserrordto) |
| 401 |  | [`KMSErrorDto`](#kmserrordto) |
| 404 |  | [`KMSErrorDto`](#kmserrordto) |
| 429 |  | [`KMSErrorDto`](#kmserrordto) |

**Seguridad:** `x-api-key`

---

### `GET /kms/offer-management/import-packages`

`operationId`: `OfferManagementController_getImportPackageList`

**Returns a list of import packages, sorted by the latest update time.**

**Parámetros**

| Nombre | En | Obligatorio | Tipo | Descripción |
|---|---|---|---|---|
| `state` | query | no | string (enum: `WAITING_OFFERS`, `READY`, `CANCELLED`, `IMPORTING`, `IMPORTED`) | Filter by import state |
| `page` | query | no | number (minimum=1; default=1) | Page number |
| `size` | query | no | number (minimum=1; maximum=50; default=10) | Number of results per page |
| `updatedAfter` | query | no | string (date-time) | Filter imports updated after a specific date |
| `updatedBefore` | query | no | string (date-time) | Filter imports updated before a specific date |

**Respuestas**

| Código | Descripción | Schema |
|---|---|---|
| 200 |  | [`GetImportPackageListResponseDto`](#getimportpackagelistresponsedto) |
| 400 |  | [`KMSErrorDto`](#kmserrordto) |
| 401 |  | [`KMSErrorDto`](#kmserrordto) |
| 404 |  | [`KMSErrorDto`](#kmserrordto) |
| 429 |  | [`KMSErrorDto`](#kmserrordto) |

**Seguridad:** `x-api-key`

---

### `POST /kms/offer-management/import-packages/{id}/offers`

`operationId`: `OfferManagementController_addOffersToImportPackage`

**Adds offers to an import package. The required fields depend on the type specified in the import package.**

Maximum 500 offers and 1 MiB JSON payload per request.

**Parámetros**

| Nombre | En | Obligatorio | Tipo | Descripción |
|---|---|---|---|---|
| `id` | path | sí | string |  |

**Request body** (`application/json`, obligatorio)

- array of [`OfferManagementUpsertOfferDto`](#offermanagementupsertofferdto) (maxItems=500) — Use this format for UPSERT import type
- array of [`OfferManagementUpdateOfferDto`](#offermanagementupdateofferdto) (maxItems=500) — Use this format for UPDATE import type
- array of [`OfferManagementDeleteOfferDto`](#offermanagementdeleteofferdto) (maxItems=500) — Use this format for DELETE import type

**Respuestas**

| Código | Descripción | Schema |
|---|---|---|
| 201 |  |  |
| 400 |  | [`KMSErrorDto`](#kmserrordto) |
| 401 |  | [`KMSErrorDto`](#kmserrordto) |
| 404 |  | [`KMSErrorDto`](#kmserrordto) |
| 429 |  | [`KMSErrorDto`](#kmserrordto) |

**Seguridad:** `x-api-key`

---

### `PATCH /kms/offer-management/import-packages/{id}`

`operationId`: `OfferManagementController_updateImportPackageState`

**Updates the state of an import package.**

**Import Package State Machine**
The Import Package follows a state machine pattern with the following states and transitions:

**States:**
- WAITING_OFFERS: Initial state after creation, waiting for offers to be added
- READY: All offers added, package ready for processing
- IMPORTING: Import process currently in progress
- IMPORTED: Import completed successfully (final state)
- CANCELLED: Import was cancelled or failed (final state)

**Valid Transitions:**
- WAITING_OFFERS → READY: When seller has added all necessary offers
- WAITING_OFFERS → CANCELLED: If seller cancels before processing
- READY → IMPORTING: When processing begins
- IMPORTING → IMPORTED: When processing completes successfully
- IMPORTING → CANCELLED: If processing fails or is cancelled

**Business Rules:**
- Offers can only be added in WAITING_OFFERS state
- READY packages can start processing and cannot be modified
- IMPORTED and CANCELLED are final states with no further transitions

**Parámetros**

| Nombre | En | Obligatorio | Tipo | Descripción |
|---|---|---|---|---|
| `id` | path | sí | string |  |

**Request body** (`application/json`, obligatorio)

- [`UpdateImportPackageStateDto`](#updateimportpackagestatedto)

**Respuestas**

| Código | Descripción | Schema |
|---|---|---|
| 200 |  | [`ImportPackageDto`](#importpackagedto) |
| 400 |  | [`KMSErrorDto`](#kmserrordto) |
| 401 |  | [`KMSErrorDto`](#kmserrordto) |
| 404 |  | [`KMSErrorDto`](#kmserrordto) |
| 429 |  | [`KMSErrorDto`](#kmserrordto) |

**Seguridad:** `x-api-key`

---

### `GET /kms/offer-management/import-packages/{id}`

`operationId`: `OfferManagementController_getImportPackage`

**Retrieves the details of a specific import package.**

**Parámetros**

| Nombre | En | Obligatorio | Tipo | Descripción |
|---|---|---|---|---|
| `id` | path | sí | string |  |

**Respuestas**

| Código | Descripción | Schema |
|---|---|---|
| 200 |  | [`GetImportPackageResponseDto`](#getimportpackageresponsedto) |
| 400 |  | [`KMSErrorDto`](#kmserrordto) |
| 401 |  | [`KMSErrorDto`](#kmserrordto) |
| 404 |  | [`KMSErrorDto`](#kmserrordto) |
| 429 |  | [`KMSErrorDto`](#kmserrordto) |

**Seguridad:** `x-api-key`

---

### `GET /kms/offer-management/import-packages/{id}/offers-results`

`operationId`: `OfferManagementController_getImportPackageResults`

**Retrieves the result of an import package.**

**Parámetros**

| Nombre | En | Obligatorio | Tipo | Descripción |
|---|---|---|---|---|
| `id` | path | sí | string |  |
| `page` | query | no | number (default=1) | Page number |
| `size` | query | no | number (minimum=1; maximum=50; default=10) | Number of results per page |

**Respuestas**

| Código | Descripción | Schema |
|---|---|---|
| 200 |  | [`GetImportPackageOffersResultResponseDto`](#getimportpackageoffersresultresponsedto) |
| 400 |  | [`KMSErrorDto`](#kmserrordto) |
| 401 |  | [`KMSErrorDto`](#kmserrordto) |
| 404 |  | [`KMSErrorDto`](#kmserrordto) |
| 429 |  | [`KMSErrorDto`](#kmserrordto) |

**Seguridad:** `x-api-key`

---

### `GET /kms/offer-management/offers`

`operationId`: `OfferManagementController_getAllOffers`

**Returns a paginated list of all offers that have been imported successfully with the minimum required data structure.
            These offers may not yet have been matched with KuantoKusta products.**

**Parámetros**

| Nombre | En | Obligatorio | Tipo | Descripción |
|---|---|---|---|---|
| `page` | query | no | number (default=1) | Page number |
| `size` | query | no | number (minimum=1; maximum=50; default=10) | Number of results per page |

**Respuestas**

| Código | Descripción | Schema |
|---|---|---|
| 200 |  | [`GetOfferListResponseDto`](#getofferlistresponsedto) |
| 400 |  | [`KMSErrorDto`](#kmserrordto) |
| 401 |  | [`KMSErrorDto`](#kmserrordto) |
| 404 |  | [`KMSErrorDto`](#kmserrordto) |
| 429 |  | [`KMSErrorDto`](#kmserrordto) |

**Seguridad:** `x-api-key`

---

### `GET /kms/offer-management/offers/{id}`

`operationId`: `OfferManagementController_getOfferById`

**Returns the details of a specific offer.**

**Parámetros**

| Nombre | En | Obligatorio | Tipo | Descripción |
|---|---|---|---|---|
| `id` | path | sí | string |  |

**Respuestas**

| Código | Descripción | Schema |
|---|---|---|
| 200 |  | [`OfferManagementOfferDto`](#offermanagementofferdto) |
| 400 |  | [`KMSErrorDto`](#kmserrordto) |
| 401 |  | [`KMSErrorDto`](#kmserrordto) |
| 404 |  | [`KMSErrorDto`](#kmserrordto) |
| 429 |  | [`KMSErrorDto`](#kmserrordto) |

**Seguridad:** `x-api-key`

---

## Schemas

### ErrorDto

_Objeto sin propiedades definidas._

### KmsError

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `message` | string | no | Error message |
| `code` | string | sí | **General Errors:** - KMS0000: Internal Error - Unexpected system error occurred - KMS0001: Import Configuration not found - Requested import configuration does not exist - KMS0002: Import package not found - Specified import package ID not found - KMS0003: Offer not found - Requested offer does not exist - KMS0004: Duplicate identifier - Identifier already exists in the system  **State Management Errors:** - KMS0005: Import package must be in WAITING_OFFERS state to add offers - KMS0006: Cannot update state of import package that is not in WAITING_OFFERS state  **Rate Limit Errors:** - KMS0429: Too many requests - KMS API key rate limit exceeded  **Validation Errors:** - KMS0700: Invalid payload - Request data format or content is invalid |

**Códigos de error KMS:**

**General Errors:**
- KMS0000: Internal Error - Unexpected system error occurred
- KMS0001: Import Configuration not found - Requested import configuration does not exist
- KMS0002: Import package not found - Specified import package ID not found
- KMS0003: Offer not found - Requested offer does not exist
- KMS0004: Duplicate identifier - Identifier already exists in the system

**State Management Errors:**
- KMS0005: Import package must be in WAITING_OFFERS state to add offers
- KMS0006: Cannot update state of import package that is not in WAITING_OFFERS state

**Rate Limit Errors:**
- KMS0429: Too many requests - KMS API key rate limit exceeded

**Validation Errors:**
- KMS0700: Invalid payload - Request data format or content is invalid

### KMSErrorDto

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `error` | [`KmsError`](#kmserror) | sí |  |

### ServicePointDto

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | string | sí |  |
| `harmonisedId` | string | sí |  |
| `psfKey` | string | sí |  |
| `name` | string | sí |  |
| `keyword` | string | sí |  |

### Address

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `customerName` | string | sí |  |
| `address1` | string | sí |  |
| `address2` | string (nullable) | sí |  |
| `zipCode` | string | sí |  |
| `city` | string | sí |  |
| `country` | string | sí |  |
| `contact` | string | sí |  |
| `vat` | string (nullable) | sí |  |
| `servicePoint` | [`ServicePointDto`](#servicepointdto) | no | DHL Service point data. This property is only defined for Service point deliveries, otherwise is omitted. |

### Product

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `name` | string | sí |  |
| `sellerProductId` | string | sí |  |
| `offerSku` | string (deprecated) | sí |  |
| `id` | string | sí |  |
| `quantity` | number | sí |  |
| `price` | number | sí |  |

### OrderShipping

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `type` | string | sí |  |
| `value` | number | sí |  |

### Commission

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `totalValue` | number | sí | KuantoKusta commission total value with tax. |

### OrderDto

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `orderId` | string | sí |  |
| `deliveryAddress` | [`Address`](#address) | sí |  |
| `billingAddress` | [`Address`](#address) | sí |  |
| `products` | array of [`Product`](#product) | sí |  |
| `additionalInfo` | string (nullable) | sí |  |
| `productsPrice` | number | sí |  |
| `shippingsPrice` | number (deprecated) | sí |  |
| `totalPrice` | number | sí |  |
| `deliveryTime` | number | sí |  |
| `shipping` | [`OrderShipping`](#ordershipping) | sí |  |
| `approvalDate` | string (date-time; nullable) | no |  |
| `shippedDate` | string (date-time; nullable) | no |  |
| `cancelDate` | string (date-time; nullable) | no |  |
| `createdAt` | string (date-time) | sí |  |
| `updatedAt` | string (date-time) | sí |  |
| `orderState` | string | sí |  |
| `commission` | [`Commission`](#commission) | no | Commission data object. Older orders may not have this field. |

### OrderCountDto

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `count` | number | sí |  |

### SendProduct

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `productId` | string | sí | ID of the product. |
| `name` | string | sí | Name of the product. |
| `quantity` | number | sí | Quantity of the product sent on this order. |

### SendOrderDto

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `trackingId` | string | sí | ID for tracking the order. |
| `weight` | number (default=1) | sí | Physical weight of the package. |
| `courierId` | string | sí | ID of the courier. |
| `products` | array of [`SendProduct`](#sendproduct) (nullable) | no | Products for shipping. If the products are not sent, all the products in the order are considered as shipped. |
| `volumes` | number (default=1) | sí | Number of volumes |

### CancelOrderDto

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `reasonId` | string | sí | ID of the cancellation reason. |

### ShippingTimes

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `min` | number (nullable) | sí |  |
| `max` | number (nullable) | sí |  |

### ShippingTimesAndValue

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `delivery` | [`ShippingTimes`](#shippingtimes) | sí |  |
| `preparation` | [`ShippingTimes`](#shippingtimes) | sí |  |
| `value` | number (nullable) | sí |  |

### OfferShipping

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `normal` | [`ShippingTimesAndValue`](#shippingtimesandvalue) | sí |  |
| `express` | [`ShippingTimesAndValue`](#shippingtimesandvalue) | sí |  |

### OfferDto

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `productId` | string | sí |  |
| `productName` | string | sí |  |
| `url` | string | sí |  |
| `offerSku` | string (deprecated) | sí |  |
| `cpc` | number (nullable) | sí |  |
| `importAuto` | boolean | sí |  |
| `price` | number | sí |  |
| `oldPrice` | number | sí |  |
| `stock` | number | sí |  |
| `shipping` | [`OfferShipping`](#offershipping) | sí |  |
| `updatedAt` | string (date-time) | sí |  |
| `productUrl` | string | sí |  |
| `categoryId` | number | sí |  |
| `commission` | number | sí |  |
| `isBlacklisted` | boolean | sí |  |
| `isTopBox` | boolean | sí |  |

### UpdateOfferPriceDto

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `price` | number (minimum=0.01; maximum=999999.99; multipleOf=0.01) | sí |  |

### UpdateOfferStockDto

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `stock` | integer (minimum=0; maximum=1000000) | sí |  |

### OfferV2Dto

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `productId` | string | sí |  |
| `productName` | string | sí |  |
| `url` | string | sí |  |
| `sellerProductId` | string | sí |  |
| `cpc` | number (nullable) | sí |  |
| `importAuto` | boolean | sí |  |
| `price` | number | sí |  |
| `oldPrice` | number | sí |  |
| `stock` | number | sí |  |
| `shipping` | [`OfferShipping`](#offershipping) | sí |  |
| `updatedAt` | string (date-time) | sí |  |
| `productUrl` | string | sí |  |
| `categoryId` | number | sí |  |
| `commission` | number | sí |  |
| `isBlacklisted` | boolean | sí |  |
| `isTopBox` | boolean | sí |  |

### CancellationReasonDto

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | string | sí |  |
| `reason` | string | sí |  |

### CourierDto

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | string | sí |  |
| `name` | string | sí |  |
| `trackingRegex` | string | no |  |

### CreateImportPackageDto

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `type` | string (enum: `UPSERT`, `DELETE`, `UPDATE`) | sí |  |
| `replaceCatalog` | object (default=False) | no | For UPSERT only, remove the offers omitted from this package. |

### ImportPackageDto

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | string | sí |  |
| `state` | string (enum: `WAITING_OFFERS`, `READY`, `CANCELLED`, `IMPORTING`, `IMPORTED`) | sí |  |

### OfferManagementUpsertOfferDto

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | string | sí | Product ID Ej.: `PRD001` |
| `name` | string | sí |  |
| `description` | string | no |  |
| `link` | string (uri) | no |  |
| `imageLink` | string (uri) | no |  |
| `additionalImageLinks` | array of string (uri) (maxItems=5) | no |  |
| `strikethroughPrice` | number (minimum=1) | no |  |
| `price` | number (minimum=1) | sí |  |
| `stock` | number (minimum=0) | sí |  |
| `category` | string | sí |  |
| `brand` | string | sí |  |
| `gtin` | string | sí |  |
| `mpn` | string | sí |  |
| `condition` | string (enum: `NEW`, `USED`, `REFURBISHED`; default=NEW) | no |  |
| `shippingPrice` | number (minimum=0) | sí |  |
| `deliveryTime` | number (minimum=1) | sí |  |
| `expressShippingPrice` | number (minimum=0) | no |  |
| `expressDeliveryTime` | number (minimum=1) | no |  |
| `shippingPriceIslands` | number (minimum=0) | no |  |
| `deliveryTimeIslands` | number (minimum=1) | no |  |
| `expressShippingPriceIslands` | number (minimum=0) | no |  |
| `expressDeliveryTimeIslands` | number (minimum=1) | no |  |

### OfferManagementUpdateOfferDto

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | string | no | Product ID Ej.: `PRD001` |
| `name` | string | no |  |
| `description` | string | no |  |
| `link` | string (uri) | no |  |
| `imageLink` | string (uri) | no |  |
| `additionalImageLinks` | array of string (uri) (maxItems=5) | no |  |
| `strikethroughPrice` | number (minimum=1) | no |  |
| `price` | number (minimum=1) | no |  |
| `stock` | number (minimum=0) | no |  |
| `category` | string | no |  |
| `brand` | string | no |  |
| `gtin` | string | no |  |
| `mpn` | string | no |  |
| `condition` | string (enum: `NEW`, `USED`, `REFURBISHED`; default=NEW) | no |  |
| `shippingPrice` | number (minimum=0) | no |  |
| `deliveryTime` | number (minimum=1) | no |  |
| `expressShippingPrice` | number (minimum=0) | no |  |
| `expressDeliveryTime` | number (minimum=1) | no |  |
| `shippingPriceIslands` | number (minimum=0) | no |  |
| `deliveryTimeIslands` | number (minimum=1) | no |  |
| `expressShippingPriceIslands` | number (minimum=0) | no |  |
| `expressDeliveryTimeIslands` | number (minimum=1) | no |  |

### OfferManagementDeleteOfferDto

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | string | sí | Product ID Ej.: `PRD001` |

### UpdateImportPackageStateDto

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `state` | string (enum: `READY`, `CANCELLED`) | sí |  |

### GetImportPackageResponseDto

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | string | sí |  |
| `type` | string (enum: `UPSERT`, `DELETE`, `UPDATE`) | sí |  |
| `state` | string (enum: `WAITING_OFFERS`, `READY`, `CANCELLED`, `IMPORTING`, `IMPORTED`) | sí |  |
| `updatedAt` | string (date-time) | sí |  |

### GetImportPackageListResponseDto

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `imports` | array of [`GetImportPackageResponseDto`](#getimportpackageresponsedto) | sí |  |
| `page` | number | sí | Ej.: `1` |
| `size` | number | sí | Ej.: `10` |
| `total` | number | sí | Ej.: `10` |

### OfferManagementOfferDto

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `id` | string | sí | Product ID Ej.: `PRD001` |
| `name` | string | sí |  |
| `description` | string | no |  |
| `link` | string (uri) | no |  |
| `imageLink` | string (uri) | no |  |
| `additionalImageLinks` | array of string (uri) (maxItems=5) | no |  |
| `strikethroughPrice` | number (minimum=1) | no |  |
| `price` | number (minimum=1) | sí |  |
| `stock` | number (minimum=0) | sí |  |
| `category` | string | sí |  |
| `brand` | string | sí |  |
| `gtin` | string | sí |  |
| `mpn` | string | sí |  |
| `condition` | string (enum: `NEW`, `USED`, `REFURBISHED`; default=NEW) | no |  |
| `shippingPrice` | number (minimum=0) | sí |  |
| `deliveryTime` | number (minimum=1) | sí |  |
| `expressShippingPrice` | number (minimum=0) | no |  |
| `expressDeliveryTime` | number (minimum=1) | no |  |
| `shippingPriceIslands` | number (minimum=0) | no |  |
| `deliveryTimeIslands` | number (minimum=1) | no |  |
| `expressShippingPriceIslands` | number (minimum=0) | no |  |
| `expressDeliveryTimeIslands` | number (minimum=1) | no |  |

### GetImportPackageOffersResultResponseDto

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `offers` | array of [`OfferManagementOfferDto`](#offermanagementofferdto) | sí |  |
| `page` | number | sí | Ej.: `1` |
| `size` | number | sí | Ej.: `10` |
| `total` | number | sí | Ej.: `10` |

### GetOfferListResponseDto

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `offers` | array of [`OfferManagementOfferDto`](#offermanagementofferdto) | sí |  |
| `page` | number | sí | Ej.: `1` |
| `size` | number | sí | Ej.: `10` |
| `total` | number | sí | Ej.: `10` |
