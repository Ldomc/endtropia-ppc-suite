# Documentación de la API Mirakl MMP (Marketplace Platform) — Seller / Vendedor

Fuente oficial descargada y actualizada desde: [developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3)

## Resumen para Endtropia Hub
Endtropia Hub se integra con los marketplaces basados en Mirakl (PcComponentes, MediaMarkt, Carrefour, Worten, etc.) para sustituir herramientas intermedias y permitir:
- Publicación y sincronización de **ofertas, precio y stock** en tiempo real.
- Sincronización y mapeo de **catálogo de productos**.
- Descarga de **pedidos de marketplace** y actualización del estado de envío / tracking.

## Autenticación
Todas las llamadas a la API REST de Mirakl MMP deben incluir la API Key del vendedor en la cabecera HTTP:
```http
Authorization: <TU_API_KEY_DE_VENDEDOR>
```

## Endpoints Base por Marketplace
Cada marketplace que utiliza Mirakl MMP expone su propia URL base de producción y entorno de pruebas (sandbox):
- **PcComponentes Producción:** `https://pccomponentes-prod.mirakl.net/api`
- **MediaMarkt Producción:** `https://mediamarkt-prod.mirakl.net/api`
- **Carrefour Producción:** `https://carrefour-prod.mirakl.net/api`

## Estructura de Módulos de la API

### [Mirakl Marketplace APIs](mirakl_mmp_seller_page.html)

### [Stores](./stores.md) (7 operaciones)
- **A01**: `GET /api/account` — A01 - Get shop information
- **A02**: `PUT /api/account` — A02 - Update shop information
- **A21**: `GET /api/account/statistics` — A21 - Get shop statistics
- **S30**: `GET /api/shops/documents` — S30 - List shop's documents
- **S32**: `POST /api/shops/documents` — S32 - Upload business documents to associate with a shop
- **S31**: `GET /api/shops/documents/download` — S31 - Download documents for one or multiple shops
- **S33**: `DELETE /api/shops/documents/{document_id}` — S33 - Delete a shop document

### [Platform Settings](./platform_settings.md) (19 operaciones)
- **AF01**: `GET /api/additional_fields` — AF01 - List all custom fields
- **CH11**: `GET /api/channels` — CH11 - List all enabled channels
- **CUR01**: `GET /api/currencies` — CUR01 - List currency codes and labels
- **DO01**: `GET /api/documents` — DO01 - List all document types
- **L01**: `GET /api/locales` — L01 - List locale codes and labels
- **OF61**: `GET /api/offers/states` — OF61 - List offer conditions
- **PC01**: `GET /api/platform/configuration` — PC01 - List platform configurations
- **RE01**: `GET /api/reasons` — RE01 - List reasons
- **SH11**: `GET /api/shipping/zones` — SH11 - List all active shipping zones
- **SH12**: `GET /api/shipping/types` — SH12 -  List all active shipping methods
- **SH21**: `GET /api/shipping/carriers` — SH21 - List all carriers
- **SH31**: `GET /api/shipping/logistic_classes` — SH31 - List all logistic classes
- **SH42**: `GET /api/shipping/configuration/shop` — SH42 - Get shop shipping configuration
- **SH52**: `GET /api/shipping/charges/shop` — SH52 - Get shipping charges configured for a shop account
- **V01**: `GET /api/version` — V01 - Health Check endpoint
- **RE02**: `GET /api/reasons/{reason_type}` — RE02 - List reasons by type
- **RE11**: `GET /api/reasons/incident_open` — RE11 - List of reasons with type: incident open
- **RE12**: `GET /api/reasons/incident_close` — RE12 - List of reasons with type: incident close
- **RE14**: `GET /api/reasons/messaging` — RE14 - List of reasons with type: messaging

### [Invoicing and Accounting](./invoicing_and_accounting.md) (12 operaciones)
- **DR11**: `GET /api/document-request/requests` — DR11 - List accounting documents requests
- **DR12**: `GET /api/document-request/{document_request_id}/lines` — DR12 - List lines of a document request
- **DR73**: `GET /api/document-request/documents/download` — DR73 - Download accounting documents
- **DR74**: `POST /api/document-request/documents/upload` — DR74 - Upload accounting documents
- **DR75**: `POST /api/document-request/documents/confirm-issuance` — DR75 - Confirm accounting documents issuance
- **IV01**: `GET /api/invoices` — IV01 - List accounting documents
- **IV02**: `GET /api/invoices/{accounting_document_id}` — IV02 - Download an accounting document
- **SBC11**: `GET /api/seller-billing-cycles` — SBC11 - List seller billing cycles
- **TL02**: `GET /api/sellerpayment/transactions_logs` — TL02 - List transaction lines
- **TL03**: `POST /api/sellerpayment/transactions_logs/async` — TL03 - Export transaction lines JSON file asynchronously
- **TL04**: `GET /api/sellerpayment/transactions_logs/async/status/{tracking_id}` — TL04 - Poll the status of an asynchronous transaction log export (TL03)
- **TL05**: `GET /dynamic-url/The+URL+is+retrieved+from+TL04+output/TL05` — TL05 - Retrieve transaction logs files once asynchronous transaction logs export is complete (TL04)

### [Products](./products.md) (11 operaciones)
- **H11**: `GET /api/hierarchies` — H11 - List Catalog categories (parents and children) related to a Catalog category
- **P31**: `GET /api/products` — P31 - Get products for a list of product references
- **P41**: `POST /api/products/imports` — P41 - Import products to the operator information system
- **P51**: `GET /api/products/imports` — P51 - Get information about product import statuses
- **P42**: `GET /api/products/imports/{import}` — P42 - Get the import status for a product import
- **P44**: `GET /api/products/imports/{import}/error_report` — P44 - Get the error report file for a product import ("Non-integrated products report")
- **P45**: `GET /api/products/imports/{import}/new_product_report` — P45 - Get the product integration report file for a product import ("Added products report")
- **P46**: `GET /api/products/imports/{import}/transformed_file` — P46 - Get the transformed file for a product import ("File in operator format")
- **P47**: `GET /api/products/imports/{import}/transformation_error_report` — P47 - Get the transformation error report file for a product import ("Source file error report")
- **PM11**: `GET /api/products/attributes` — PM11 - Get the product attribute configuration
- **VL11**: `GET /api/values_lists` — VL11 - Get information about operator's value lists

### [Messages](./messages.md) (8 operaciones)
- **M10**: `GET /api/inbox/threads/{thread_id}` — M10 - Retrieve a thread
- **M11**: `GET /api/inbox/threads` — M11 - List all threads
- **M14**: `POST /api/inbox/threads` — M14 - Create a thread with the operator
- **M12**: `POST /api/inbox/threads/{thread_id}/message` — M12 - Reply to a thread
- **M13**: `GET /api/inbox/threads/{attachment_id}/download` — M13 - Download an attachment
- **OR43**: `POST /api/orders/{order_id}/threads` — OR43 - Create a thread on an order
- **M01**: `GET /api/messages` — M01 - List messages linked to orders and offers
- **OR42**: `POST /api/orders/{order_id}/messages` — OR42 - Post a message on an order

### [Offers](./offers.md) (19 operaciones)
- **OF01**: `POST /api/offers/imports` — OF01 - Import a file to create, update or delete offers
- **OF04**: `GET /api/offers/imports` — OF04 - Get information and statistics about offer imports
- **OF02**: `GET /api/offers/imports/{import}` — OF02 - Get information and statistics about an offer import
- **OF03**: `GET /api/offers/imports/{import}/error_report` — OF03 - Get the error report file for an offer import
- **OF21**: `GET /api/offers` — OF21 - List offers of a shop
- **OF24**: `POST /api/offers` — OF24 - Create, update, or delete offers
- **OF22**: `GET /api/offers/{offer}` — OF22 - Get information about an offer
- **OF52**: `POST /api/offers/export/async` — OF52 - Export offers CSV or JSON file asynchronously
- **OF53**: `GET /api/offers/export/async/status/{tracking_id}` — OF53 - Poll the status of an asynchronous offer export (OF52)
- **OF54**: `GET /dynamic-url/The+URL+is+retrieved+from+OF53+output/OF54` — OF54 - Retrieve offer files once asynchronous offer export is complete (OF52)
- **P11**: `GET /api/products/offers` — P11 - List offers for each given product
- **PRI01**: `POST /api/offers/pricing/imports` — PRI01 - Import a price file
- **PRI02**: `GET /api/offers/pricing/imports` — PRI02 - Get information and statistics about an offer pricing import
- **PRI03**: `GET /api/offers/pricing/imports/{import_id}/error_report` — PRI03 - Get the error report for a price import in CSV format
- **STO01**: `POST /api/offers/stock/imports` — STO01 - Import a stock file
- **STO02**: `GET /api/offers/stock/imports/{import_id}/status` — STO02 - Get information and statistics about an offer stock import
- **STO03**: `GET /api/offers/stock/imports/{import_id}/error_report` — STO03 - Get the error report for a stock import in CSV format
- **OF26**: `GET /api/offers/{offer}/quantity` — OF26 - Get the quantity of stock available for an offer.
- **OF51**: `GET /api/offers/export` — OF51 - Get offers CSV file

### [Orders](./orders.md) (24 operaciones)
- **OR04**: `PUT /api/orders` — OR04 - Patch update orders
- **OR11**: `GET /api/orders` — OR11 - List orders with pagination
- **OR07**: `PUT /api/orders/shipping_from` — OR07 - Update order line shipping origin
- **OR13**: `POST /api/orders/async-export` — OR13 - Export orders asynchronously
- **OR14**: `GET /api/orders/async-export/status/{tracking_id}` — OR14 - Get the status of an asynchronous order export.
- **OR15**: `GET /dynamic-url/The+URL+is+retrieved+from+OR14+output/OR15` — OR15 - Retrieve order export files once asynchronous export is complete (OR13).
- **OR21**: `PUT /api/orders/{order_id}/accept` — OR21 - Accept or refuse order lines
- **OR23**: `PUT /api/orders/{order_id}/tracking` — OR23 - Update carrier tracking information for a specific order
- **OR24**: `PUT /api/orders/{order_id}/ship` — OR24 - Validate the shipment of an order
- **OR28**: `PUT /api/orders/refund` — OR28 - Perform refunds on order lines
- **OR29**: `PUT /api/orders/{order_id}/cancel` — OR29 - Perform a full cancelation of an order
- **OR30**: `PUT /api/orders/cancel` — OR30 - Perform cancelations on order lines
- **OR31**: `PUT /api/orders/{order_id}/additional_fields` — OR31 - Update the custom fields of an order and its order lines
- **OR32**: `PUT /api/orders/adjust` — OR32 - Adjust order line
- **OR33**: `PUT /api/orders/{order_id}/cancel-order-lines` — OR33 - Fully cancel a list of order lines of an order
- **OR51**: `GET /api/orders/{order_id}/evaluation` — OR51 - Get the evaluation of an order
- **OR72**: `GET /api/orders/documents` — OR72 - Lists order's documents
- **OR73**: `GET /api/orders/documents/download` — OR73 - Download one or multiple documents attached to one or multiple orders
- **OR74**: `POST /api/orders/{order_id}/documents` — OR74 - Upload documents to attach to an order
- **OR75**: `GET /api/orders/taxes` — OR75 - List all the order taxes available on the platform
- **OR76**: `DELETE /api/orders/documents/{document_id}` — OR76 - Delete an order document
- **OR12**: `GET /api/orders/{order_id}` — OR12 - Get information about an order
- **OR26**: `PUT /api/orders/{order_id}/refund` — OR26 - Perform a refund of order lines of an order
- **OR41**: `GET /api/orders/{order_id}/messages` — OR41 - List messages of an order

### [Incidents](./incidents.md) (1 operaciones)
- **OR64**: `PUT /api/orders/{order_id}/lines/{line}/resolve_incident` — OR64 - Mark an incident as resolved

### [Picklists](./picklists.md) (1 operaciones)
- **PL11**: `GET /api/picklists` — PL11 - List picklists

### [Promotions](./promotions.md) (3 operaciones)
- **PR01**: `GET /api/promotions` — PR01 - List promotions
- **PR03**: `POST /api/promotions` — PR03 - Create a promotion
- **PR04**: `PUT /api/promotions/{promotion_internal_id}` — PR04 - Update a promotion

### [Users](./users.md) (1 operaciones)
- **RO02**: `GET /api/users/shops/roles` — RO02 - List shop roles

### [Returns](./returns.md) (11 operaciones)
- **RT01**: `POST /api/returns` — RT01 - Create returns
- **RT04**: `PUT /api/returns` — RT04 - Patch update returns
- **RT11**: `GET /api/returns` — RT11 - List returns
- **RT12**: `GET /api/returns/items_to_return` — RT12 - List items to return
- **RT21**: `PUT /api/returns/accept` — RT21 - Accept or refuse a return request
- **RT25**: `PUT /api/returns/receive` — RT25 - Validate returns as received
- **RT26**: `PUT /api/returns/compliance` — RT26 - Mark a return as compliant or non compliant
- **RT27**: `PUT /api/returns/close` — RT27 - Mark a return as closed
- **RT29**: `PUT /api/returns/cancel` — RT29 - Mark a return as canceled
- **RT51**: `POST /api/returns/return-labels` — RT51 - Create return labels
- **RT52**: `GET /api/returns/return-labels` — RT52 - List return labels

### [Multiple shipments](./multiple_shipments.md) (13 operaciones)
- **ST01**: `POST /api/shipments` — ST01 - Create shipments
- **ST07**: `PUT /api/shipments` — ST07 - Update shipment shipping origin
- **ST11**: `GET /api/shipments` — ST11 - List shipments
- **ST06**: `PUT /api/shipments/delete` — ST06 - Delete shipments
- **ST12**: `GET /api/shipments/items_to_ship` — ST12 - List items to ship
- **ST23**: `POST /api/shipments/tracking` — ST23 - Update carrier tracking information for shipments
- **ST24**: `PUT /api/shipments/ship` — ST24 - Validate shipments as shipped
- **ST26**: `PUT /api/shipments/ready_for_pick_up` — ST26 - Validate shipments as ready to pick up
- **ST31**: `PUT /api/shipments/additional_information` — ST31 - Update shipment additional information
- **ST41**: `POST /api/shipments/shipping-labels/rates` — ST41 - Calculate shipping label rates
- **ST42**: `GET /api/shipments/shipping-labels/rates` — ST42 - List shipping label rates
- **ST51**: `POST /api/shipments/shipping-labels` — ST51 - Create shipping labels
- **ST52**: `GET /api/shipments/shipping-labels` — ST52 - List shipping labels

