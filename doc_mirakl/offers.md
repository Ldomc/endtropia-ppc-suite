# Mirakl MMP API — Módulo: Offers

> Documentación detallada con especificación de endpoints, parámetros de consulta, esquemas de datos JSON y ejemplos de integración.
> Total de endpoints documentados: **19**

## Índice de Operaciones

- [**OF01**: `POST /api/offers/imports`](#of01-import-a-file-to-create-update-or-delete-offers) — OF01 - Import a file to create, update or delete offers
- [**OF04**: `GET /api/offers/imports`](#of04-get-information-and-statistics-about-offer-imports) — OF04 - Get information and statistics about offer imports
- [**OF02**: `GET /api/offers/imports/{import}`](#of02-get-information-and-statistics-about-an-offer-import) — OF02 - Get information and statistics about an offer import
- [**OF03**: `GET /api/offers/imports/{import}/error_report`](#of03-get-the-error-report-file-for-an-offer-import) — OF03 - Get the error report file for an offer import
- [**OF21**: `GET /api/offers`](#of21-list-offers-of-a-shop) — OF21 - List offers of a shop
- [**OF24**: `POST /api/offers`](#of24-create-update-or-delete-offers) — OF24 - Create, update, or delete offers
- [**OF22**: `GET /api/offers/{offer}`](#of22-get-information-about-an-offer) — OF22 - Get information about an offer
- [**OF52**: `POST /api/offers/export/async`](#of52-export-offers-csv-or-json-file-asynchronously) — OF52 - Export offers CSV or JSON file asynchronously
- [**OF53**: `GET /api/offers/export/async/status/{tracking_id}`](#of53-poll-the-status-of-an-asynchronous-offer-export-of52-) — OF53 - Poll the status of an asynchronous offer export (OF52)
- [**OF54**: `GET /dynamic-url/The+URL+is+retrieved+from+OF53+output/OF54`](#of54-retrieve-offer-files-once-asynchronous-offer-export-is-complete-of52-) — OF54 - Retrieve offer files once asynchronous offer export is complete (OF52)
- [**P11**: `GET /api/products/offers`](#p11-list-offers-for-each-given-product) — P11 - List offers for each given product
- [**PRI01**: `POST /api/offers/pricing/imports`](#pri01-import-a-price-file) — PRI01 - Import a price file
- [**PRI02**: `GET /api/offers/pricing/imports`](#pri02-get-information-and-statistics-about-an-offer-pricing-import) — PRI02 - Get information and statistics about an offer pricing import
- [**PRI03**: `GET /api/offers/pricing/imports/{import_id}/error_report`](#pri03-get-the-error-report-for-a-price-import-in-csv-format) — PRI03 - Get the error report for a price import in CSV format
- [**STO01**: `POST /api/offers/stock/imports`](#sto01-import-a-stock-file) — STO01 - Import a stock file
- [**STO02**: `GET /api/offers/stock/imports/{import_id}/status`](#sto02-get-information-and-statistics-about-an-offer-stock-import) — STO02 - Get information and statistics about an offer stock import
- [**STO03**: `GET /api/offers/stock/imports/{import_id}/error_report`](#sto03-get-the-error-report-for-a-stock-import-in-csv-format) — STO03 - Get the error report for a stock import in CSV format
- [**OF26**: `GET /api/offers/{offer}/quantity`](#of26-get-the-quantity-of-stock-available-for-an-offer-) — OF26 - Get the quantity of stock available for an offer.
- [**OF51**: `GET /api/offers/export`](#of51-get-offers-csv-file) — OF51 - Get offers CSV file

---

## OF01 - Import a file to create, update or delete offers

### `POST /api/offers/imports`

- **Código Mirakl:** `OF01`
- **Método HTTP:** `POST`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/of01)

### Descripción y Especificación Técnica

**Description:** Returns the import identifier to track the status of the import.

**Call Frequency:** Recommended usage: Every 5 minutes with offers only, every hour with offers and products, for each sellerMaximum usage: Once per minute with offers only, once every 15 minutes with offers and products, for each seller
**Read More:** - More context

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `201` | Created |

### Esquema del Payload de Respuesta JSON (`OF01_Response_201`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `import_id` | `integer` | Offer import identifier. If Mirakl detects a duplicate import request, the API will return the import_id of the existing import rather than creating a new one. |
| `product_import_id` | `integer` | Product import identifier |

### Ejemplo de Petición HTTP

```http
POST /api/offers/imports
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OF04 - Get information and statistics about offer imports

### `GET /api/offers/imports`

- **Código Mirakl:** `OF04`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/of04)

### Descripción y Especificación Técnica

**Call Frequency:** Recommended usage: Every 5 minutesMaximum usage: Once per minute
**Read More:** - More context

**Pagination:** This resource supports seek pagination (see documentation)

**Sort fields:** `sort` field can have the following values:- **dateCreated** (Default) - Sort by creation date (desc by default)

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `start_date` | `query` | No | Start creation date for filtering |
| `end_date` | `query` | No | End creation date for filtering |
| `status` | `query` | No | Offer import status |
| `mode` | `query` | No | Offer import mode |
| `origins` | `query` | No | List of offer import origins for filtering. This parameter can be supplied multiple times (origins=API&origins=FTP...). |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`OF04_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `data` | `array<OF04_Response_200_Data>` | Page of data |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.date_created` | `string` | Import creation date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.has_error_report` | `boolean` | Indicate if an error report exists |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.import_id` | `integer` | Import ID |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.lines_in_error` | `integer` | Total count of lines in error |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.lines_in_pending` | `integer` | Total count of lines in pending |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.lines_in_success` | `integer` | Total count of lines in success |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.lines_read` | `integer` | Total count of lines read |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.mode` | `string` | Import mode

Enum: "NORMAL"``, "REPLACE"``

See deprecated valuesDeprecated values: "PARTIAL_UPDATE"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.offer_deleted` | `integer` | Total count of deleted offers |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.offer_inserted` | `integer` | Total count of inserted offers |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.offer_updated` | `integer` | Total count of updated offers |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.origin` | `string` | Import origin

Enum: "API"``, "FTP"``, "SFTP"``, "HTTP"``, "HTTPS"``, "FRONT"``, "PENDING_OFFERS"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.reason_status` | `string` | Import status reason |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.shop_id` | `integer` | Shop identifier |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.status` | `string` | Import status

Enum: "WAITING_SYNCHRONIZATION_PRODUCT"``, "WAITING"``, "RUNNING"``, "COMPLETE"``, "FAILED"`` |
| `next_page_token` | `string` | Token to access the next page. Absent if the current page is the last one. |
| `previous_page_token` | `string` | Token to access the previous page. Absent if the current page is the first one. |

### Ejemplo de Petición HTTP

```http
GET /api/offers/imports
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OF02 - Get information and statistics about an offer import

### `GET /api/offers/imports/{import}`

- **Código Mirakl:** `OF02`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/of02)

### Descripción y Especificación Técnica

**Call Frequency:** Recommended usage: After each OF01 call, every 5 minutesMaximum usage: Once per minute
**Read More:** - More context

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `import` | `path` | **Sí** | Import identifier |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`OF02_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `date_created` | `string` | Import creation date |
| `has_error_report` | `boolean` | Indicate if an error report exists |
| `import_id` | `integer` | Import ID |
| `lines_in_error` | `integer` | Total count of lines in error |
| `lines_in_pending` | `integer` | Total count of lines in pending |
| `lines_in_success` | `integer` | Total count of lines in success |
| `lines_read` | `integer` | Total count of lines read |
| `mode` | `string` | Import mode

Enum: "NORMAL"``, "REPLACE"``

See deprecated valuesDeprecated values: "PARTIAL_UPDATE"`` |
| `offer_deleted` | `integer` | Total count of deleted offers |
| `offer_inserted` | `integer` | Total count of inserted offers |
| `offer_updated` | `integer` | Total count of updated offers |
| `reason_status` | `string` | Import status reason |
| `status` | `string` | Import status

Enum: "WAITING_SYNCHRONIZATION_PRODUCT"``, "WAITING"``, "RUNNING"``, "COMPLETE"``, "FAILED"`` |
| `type` | `string` | Will be remove in a future version

Enum: "AUTO"``, "MIRAKL"``, "AMAZON"`` |

### Ejemplo de Petición HTTP

```http
GET /api/offers/imports/{import}
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OF03 - Get the error report file for an offer import

### `GET /api/offers/imports/{import}/error_report`

- **Código Mirakl:** `OF03`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/of03)

### Descripción y Especificación Técnica

**Description:** This API returns a CSV, XLSX or XML file, depending on the file format provided by the seller.

**Call Frequency:** Recommended usage: After each OF02 call, every 5 minutesMaximum usage: Once per minute
**Read More:** - More context

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `import` | `path` | **Sí** | Import identifier |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Ejemplo de Petición HTTP

```http
GET /api/offers/imports/{import}/error_report
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OF21 - List offers of a shop

### `GET /api/offers`

- **Código Mirakl:** `OF21`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/of21)

### Descripción y Especificación Técnica

**Call Frequency:** Recommended usage: On each shop's offers page viewMaximum usage: On each shop's offers page view
**Read More:** - If the "Price approval" option is activated, read this page
- Price prioritization for Advanced Pricing

**Pagination:** This resource supports offset pagination (see documentation)

**Sort fields:** `sort` field can have the following values:- **totalPrice** (Default) - Sort by total price (asc by default)
- **price** - Sort by price, total price (asc by default)
- **productTitle** - Sort by product title, total price (asc by default)

**Localization:** This resource supports `locale` parameter (see documentation)

Localized output fields will be highlighted with an icon:

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `offer_state_codes` | `query` | No | List of offer state codes |
| `sku` | `query` | No | Offer's sku |
| `product_id` | `query` | No | Product's sku |
| `favorite` | `query` | No | Filter only favorite offers |
| `pricing_channel_code` | `query` | No | Filter used to pick prices on a specific channel |
| `pricing_customer_organization_id` | `query` | No | For Customer Pricing users only. Customer identifier code the API will use to return all prices and applicable price for this organization. Ignored if value does not exist. |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`OF21_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `offers` | `array<OF21_Response_200_Offers>` | Offers for a shop |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.active` | `boolean` | Is the offer active |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.all_prices` | `array<OF21_Response_200_Offers_AllPrices>` | All prices for the offerFor Dropship specifically: the list of purchasing prices of the offer, also referred to as costs or wholesale prices |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.allow_quote_requests` | `boolean` | Whether the offer is eligible for quotation |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.applicable_pricing` | `OF21_Response_200_Offers_ApplicablePricing` | Pricing defined for the offer, including the prices for the selected channel if availableFor Dropship specifically: the list of applicable purchasing prices of the offer, also referred to as costs or wholesale prices. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.available_end_date` | `string` | Available end date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.available_start_date` | `string` | Available start date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.category_code` | `string` | Product category code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.category_label` | `string` | Product category label |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.channels` | `array` | List of channel codes on which the offer can be sold |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.currency_iso_code` | `string` | The currency of the shop (iso format)

Enum: "AED"``, "ARS"``, "AUD"``, "BAM"``, "BGN"``, "BHD"``, "BRL"``, "CAD"``, "CHF"``, "CLP"``, "CNY"``, "COP"``, "CZK"``, "DKK"``, "EGP"``, "EUR"``, "GBP"``, "GEL"``, "GTQ"``, "HKD"``, "HRK"``, "HUF"``, "IDR"``, "ILS"``, "INR"``, "IQD"``, "JOD"``, "JPY"``, "KES"``, "KRW"``, "KWD"``, "LKR"``, "MAD"``, "MGA"``, "MXN"``, "MYR"``, "NGN"``, "NOK"``, "NZD"``, "OMR"``, "PEN"``, "PHP"``, "PKR"``, "PLN"``, "QAR"``, "RON"``, "RSD"``, "RUB"``, "SAR"``, "SEK"``, "SGD"``, "TND"``, "TRY"``, "THB"``, "TWD"``, "UAH"``, "USD"``, "UYU"``, "UZS"``, "VND"``, "ZAR"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.description` | `string` | Offer description |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.discount` | `OF21_Response_200_Offers_Discount` | Discount of the offer

Please use 'applicablePricing' instead |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.eco_contributions` | `array<OF21_Response_200_Offers_EcoContributions>` | Eco-contributions of the offer - only available if the operator setting Activate data collection related to circular economy regulations has been enabled. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.favorite_rank` | `integer` | Favorite rank for the offer, when the favorite feature is enabled and the offer is a favorite |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.fulfillment` | `OF21_Response_200_Offers_Fulfillment` | Fulfillment information |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.inactivity_reasons` | `array` | Reasons for offers inactivity, mandatory if an offer is inactive |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.internal_description` | `string` | The offer's description as shown in the back office |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.leadtime_to_ship` | `integer` | Offer's lead time to ship value. If this value has been set to 0, value is returned as 1 (unless platform's default lead time to ship value is also 0). If no lead time to ship was specified for the offer, platform's default value is returned. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.logistic_class` | `OF21_Response_200_Offers_LogisticClass` | The logistic class associated to the offer |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.max_order_quantity` | `integer` | Highest quantity of product items per order |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.min_order_quantity` | `integer` | Lowest quantity of product items per order |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.min_quantity_alert` | `integer` | Mininum quantity of the offer |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.min_shipping_price` | `number` | Unit price of the minimum shipping rate |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.min_shipping_price_additional` | `number` | Additional unit price associated to the minimum shipping rate |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.min_shipping_type` | `string` | Code of the shipping type associated to the minimum shipping rate |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.min_shipping_zone` | `string` | Code of the shipping zone associated to the minimum shipping rate |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.msrp` | `number` | The retail price recommendation, also referred to as manufacturer's suggested retail price (MSRP) or recommended retail price (RRP).Applicable only for Dropship offers. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.offer_additional_fields` | `array<OF21_Response_200_Offers_OfferAdditionalFields>` | Custom fields of the offer |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.offer_id` | `integer` | Identifier of the offer |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.package_quantity` | `integer` | Indivisible quantity of the same product |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.price` | `number` | Price of the offerFor Dropship specifically: the purchasing price of the offer, also referred to as cost or wholesale price |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.price_additional_info` | `string` | Additional price information for the offer |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.product_brand` | `string` | Brand of the product |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.product_description` | `string` | Description of the product |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.product_references` | `array<OF21_Response_200_Offers_ProductReferences>` | Product references |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.product_sku` | `string` | Product SKU |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.product_tax_code` | `string` | Offer product tax code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.product_title` | `string` | Product title |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.quantity` | `integer` | Available quantity of the offer |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.retail_prices` | `array<OF21_Response_200_Offers_RetailPrices>` | List retail prices for the offer, also referred to as selling prices.Applicable only for Dropship offers. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.shipping_deadline` | `string` | Estimated shipping date, that includes business closing days and cut-off configured on the platform. Add the earliest and latest delivery times to calculate the estimated delivery date to customers |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.shop_sku` | `string` | The offer's shop SKU |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.state_code` | `string` | Offer condition |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.total_price` | `number` | Total price of the offer (price + minimum shipping rate)For Dropship specifically: the purchasing price of the offer + minimum shipping rate |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers.warehouses` | `array<OF21_Response_200_Offers_Warehouses>` | The breakdown of the available quantities of the offer in each warehouse. |
| `total_count` | `integer` | Offer total count |

### Ejemplo de Petición HTTP

```http
GET /api/offers
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OF24 - Create, update, or delete offers

### `POST /api/offers`

- **Código Mirakl:** `OF24`
- **Método HTTP:** `POST`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/of24)

### Descripción y Especificación Técnica

**Description:** Returns the import identifier to track the status of the update.

You must send all offer fields. Offer fields that are not sent are reset to their default value.

**Call Frequency:** Recommended usage: Every 5 minutesMaximum usage: Once per minute

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `201` | Created |

### Esquema del Payload de Respuesta JSON (`OF24_Response_201`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `import_id` | `integer` | Offer import identifier. If Mirakl detects a duplicate import request, the API will return the import_id of the existing import rather than creating a new one. |

### Ejemplo de Petición HTTP

```http
POST /api/offers
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OF22 - Get information about an offer

### `GET /api/offers/{offer}`

- **Código Mirakl:** `OF22`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/of22)

### Descripción y Especificación Técnica

**Call Frequency:** Recommended usage: At each offer page displayMaximum usage: At each offer page display
**Read More:** - If the "Price approval" option is activated, read this page
- Price prioritization for Advanced Pricing

**Localization:** This resource supports `locale` parameter (see documentation)

Localized output fields will be highlighted with an icon:

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `offer` | `path` | **Sí** | Offer identifier |
| `pricing_channel_code` | `query` | No | Filter used to pick prices on a specific channel |
| `pricing_customer_organization_id` | `query` | No | For Customer Pricing users only. Customer identifier code the API will use to return all prices and applicable price for this organization. Ignored if value does not exist. |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`OF22_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `active` | `boolean` | Is the offer active |
| `all_prices` | `array<OF22_Response_200_AllPrices>` | All prices for the offerFor Dropship specifically: the list of purchasing prices of the offer, also referred to as costs or wholesale prices |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `all_prices.channel_code` | `string` | Single Channel Pricing users: The channel code on which a specific price applies.This is the pricing_channel_code supplied as input in the API if prices are defined for this channel.If no pricing is defined for this channel, or no pricing_channel_code is supplied, it falls back on the default prices.channel_code is set to null for the default prices. Multi Channel Pricing users: returned null.Refer to context > channel_codes in order to retrieve the channel codes for which the price apply. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `all_prices.context` | `OF22_Response_200_AllPrices_Context` | The context is not returned for default prices. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `all_prices.discount_end_date` | `string` | End date of the discount, or null if no discount exists or if the discount does not have an end date. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `all_prices.discount_start_date` | `string` | Start date of the discount, or null if no discount exists or if the discount does not have a start date. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `all_prices.price` | `number` | Price of the offer.For Dropship specifically: the purchasing price of the offerIf a discount is defined and is currently active (within the validity interval), it represents the unit_discount_price.In other cases, it represents the unit_origin_price. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `all_prices.unit_discount_price` | `number` | Discount price for a quantity of one, i.e. the discount price for a quantity of one.For Dropship specifically: the discount purchasing price for a quantity of oneSet to null if no discount is defined or if no discount price for a quantity of one is defined. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `all_prices.unit_origin_price` | `number` | Original price for a quantity of one, i.e. the price for a quantity of one regardless of the discounts.For Dropship specifically: the purchasing price for a quantity of one, also referred to as cost or wholesale price |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `all_prices.volume_prices` | `array<OF22_Response_200_AllPrices_VolumePrices>` | Volume prices for each quantity threshold. Returns at least the price for a quantity threshold of one. |
| `allow_quote_requests` | `boolean` | Whether the offer is eligible for quotation |
| `applicable_pricing` | `OF22_Response_200_ApplicablePricing` | Pricing defined for the offer, including the prices for the selected channel if availableFor Dropship specifically: the list of applicable purchasing prices of the offer, also referred to as costs or wholesale prices. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `applicable_pricing.channel_code` | `string` | Single Channel Pricing users: The channel code on which a specific price applies.This is the pricing_channel_code supplied as input in the API if prices are defined for this channel.If no pricing is defined for this channel, or no pricing_channel_code is supplied, it falls back on the default prices.channel_code is set to null for the default prices. Multi Channel Pricing users: returned null.Refer to context > channel_codes in order to retrieve the channel codes for which the price apply. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `applicable_pricing.context` | `OF22_Response_200_ApplicablePricing_Context` | The context is not returned for default prices. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `applicable_pricing.discount_end_date` | `string` | End date of the discount, or null if no discount exists or if the discount does not have an end date. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `applicable_pricing.discount_start_date` | `string` | Start date of the discount, or null if no discount exists or if the discount does not have a start date. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `applicable_pricing.price` | `number` | Price of the offer.For Dropship specifically: the purchasing price of the offerIf a discount is defined and is currently active (within the validity interval), it represents the unit_discount_price.In other cases, it represents the unit_origin_price. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `applicable_pricing.unit_discount_price` | `number` | Discount price for a quantity of one, i.e. the discount price for a quantity of one.For Dropship specifically: the discount purchasing price for a quantity of oneSet to null if no discount is defined or if no discount price for a quantity of one is defined. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `applicable_pricing.unit_origin_price` | `number` | Original price for a quantity of one, i.e. the price for a quantity of one regardless of the discounts.For Dropship specifically: the purchasing price for a quantity of one, also referred to as cost or wholesale price |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `applicable_pricing.volume_prices` | `array<OF22_Response_200_ApplicablePricing_VolumePrices>` | Volume prices for each quantity threshold. Returns at least the price for a quantity threshold of one. |
| `available_end_date` | `string` | Available end date |
| `available_start_date` | `string` | Available start date |
| `category_code` | `string` | Product category code |
| `category_label` | `string` | Product category label |
| `channels` | `array` | List of channel codes on which the offer can be sold |
| `currency_iso_code` | `string` | The currency of the shop (iso format)

Enum: "AED"``, "ARS"``, "AUD"``, "BAM"``, "BGN"``, "BHD"``, "BRL"``, "CAD"``, "CHF"``, "CLP"``, "CNY"``, "COP"``, "CZK"``, "DKK"``, "EGP"``, "EUR"``, "GBP"``, "GEL"``, "GTQ"``, "HKD"``, "HRK"``, "HUF"``, "IDR"``, "ILS"``, "INR"``, "IQD"``, "JOD"``, "JPY"``, "KES"``, "KRW"``, "KWD"``, "LKR"``, "MAD"``, "MGA"``, "MXN"``, "MYR"``, "NGN"``, "NOK"``, "NZD"``, "OMR"``, "PEN"``, "PHP"``, "PKR"``, "PLN"``, "QAR"``, "RON"``, "RSD"``, "RUB"``, "SAR"``, "SEK"``, "SGD"``, "TND"``, "TRY"``, "THB"``, "TWD"``, "UAH"``, "USD"``, "UYU"``, "UZS"``, "VND"``, "ZAR"`` |
| `description` | `string` | Offer description |
| `discount` | `OF22_Response_200_Discount` | Discount of the offer

Please use 'applicablePricing' instead |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `discount.discount_price` | `number` | Discount price. Not to be read if discount with ranges is specified (i.e. discount with at least one range with quantity threshold greater than one). For Dropship specifically: the purchasing discount price. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `discount.end_date` | `string` | Discount end date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `discount.origin_price` | `number` | Origin price For Dropship specifically: the origin purchasing price |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `discount.ranges` | `array<OF22_Response_200_Discount_Ranges>` | Discount ranges |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `discount.start_date` | `string` | Discount start date |
| `eco_contributions` | `array<OF22_Response_200_EcoContributions>` | Eco-contributions of the offer - only available if the operator setting Activate data collection related to circular economy regulations has been enabled. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `eco_contributions.eco_contribution_amount` | `number` | Amount of the eco-contribution. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `eco_contributions.epr_category_code` | `string` | Extended Producer Responsibility (EPR) category code.

Enum: "FR-AGROPACK"``, "FR-ASL"``, "FR-DASRIPAT"``, "FR-DBPS"``, "FR-DDS"``, "FR-DEA"``, "FR-DEEE"``, "FR-DISPMED"``, "FR-DIY"``, "FR-EMBM"``, "FR-GF"``, "FR-JOUETS"``, "FR-LUB"``, "FR-MH"``, "FR-MNU"``, "FR-PA"``, "FR-PAP"``, "FR-PCHIM"``, "FR-PMCB"``, "FR-PNEU"``, "FR-TABAC"``, "FR-TLC"``, "FR-VEHICULE"``, "FR-VHU"``, "DE-BATTG"``, "DE-PACK"``, "DE-WEEE"``, "ES-PACK"``, "ES-GPACK"``, "ES-WEEE"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `eco_contributions.producer_id` | `string` | Producer identifier of the eco-contribution.Not present if the producer identifier belongs to the operator. |
| `favorite_rank` | `integer` | Favorite rank for the offer, when the favorite feature is enabled and the offer is a favorite |
| `fulfillment` | `OF22_Response_200_Fulfillment` | Fulfillment information |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `fulfillment.center` | `OF22_Response_200_Fulfillment_Center` | Fulfillment center code |
| `inactivity_reasons` | `array` | Reasons for offers inactivity, mandatory if an offer is inactive |
| `internal_description` | `string` | The offer's description as shown in the back office |
| `leadtime_to_ship` | `integer` | Offer's lead time to ship value. If this value has been set to 0, value is returned as 1 (unless platform's default lead time to ship value is also 0). If no lead time to ship was specified for the offer, platform's default value is returned. |
| `logistic_class` | `OF22_Response_200_LogisticClass` | The logistic class associated to the offer |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `logistic_class.code` | `string` | Logistic class code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `logistic_class.label` | `string` | Logistic class label |
| `max_order_quantity` | `integer` | Highest quantity of product items per order |
| `min_order_quantity` | `integer` | Lowest quantity of product items per order |
| `min_quantity_alert` | `integer` | Mininum quantity of the offer |
| `min_shipping_price` | `number` | Unit price of the minimum shipping rate |
| `min_shipping_price_additional` | `number` | Additional unit price associated to the minimum shipping rate |
| `min_shipping_type` | `string` | Code of the shipping type associated to the minimum shipping rate |
| `min_shipping_zone` | `string` | Code of the shipping zone associated to the minimum shipping rate |
| `msrp` | `number` | The retail price recommendation, also referred to as manufacturer's suggested retail price (MSRP) or recommended retail price (RRP).Applicable only for Dropship offers. |
| `offer_additional_fields` | `array<OF22_Response_200_OfferAdditionalFields>` | Custom fields of the offer |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offer_additional_fields.code` | `string` | Custom field's code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offer_additional_fields.type` | `string` | Custom field's type

Enum: "STRING"``, "DATE"``, "NUMERIC"``, "BOOLEAN"``, "LINK"``, "REGEX"``, "TEXTAREA"``, "LIST"``, "MULTIPLE_VALUES_LIST"`` |
| `offer_id` | `integer` | Identifier of the offer |
| `package_quantity` | `integer` | Indivisible quantity of the same product |
| `price` | `number` | Price of the offerFor Dropship specifically: the purchasing price of the offer, also referred to as cost or wholesale price |
| `price_additional_info` | `string` | Additional price information for the offer |
| `product_brand` | `string` | Brand of the product |
| `product_description` | `string` | Description of the product |
| `product_references` | `array<OF22_Response_200_ProductReferences>` | Product references |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `product_references.reference` | `string` | Value of the reference |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `product_references.reference_type` | `string` | Type of the reference |
| `product_sku` | `string` | Product SKU |
| `product_tax_code` | `string` | Offer product tax code |
| `product_title` | `string` | Product title |
| `quantity` | `integer` | Available quantity of the offer |
| `retail_prices` | `array<OF22_Response_200_RetailPrices>` | List retail prices for the offer, also referred to as selling prices.Applicable only for Dropship offers. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `retail_prices.discount_end_date` | `string` | End date of the discount, or null if no discount exists or if the discount does not have an end date. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `retail_prices.discount_start_date` | `string` | Start date of the discount, or null if no discount exists or if the discount does not have a start date. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `retail_prices.price` | `number` | Retail price of the offer, also referred to as selling price.If a discount is defined and is currently active (within the validity interval), it represents the unit_discount_price.In other cases, it represents the unit_origin_price. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `retail_prices.unit_discount_price` | `number` | Discount retail price for a quantity of one, i.e. the discount retail price for a quantity of one.Set to null if no discount is defined or if no discount retail price for a quantity of one is defined or if the discount is not currently active (within the validity interval). |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `retail_prices.unit_origin_price` | `number` | Original retail price for a quantity of one, i.e. the retail price for a quantity of one regardless of the discounts. |
| `shipping_deadline` | `string` | Estimated shipping date, that includes business closing days and cut-off configured on the platform. Add the earliest and latest delivery times to calculate the estimated delivery date to customers |
| `shop_sku` | `string` | The offer's shop SKU |
| `state_code` | `string` | Offer condition |
| `total_price` | `number` | Total price of the offer (price + minimum shipping rate)For Dropship specifically: the purchasing price of the offer + minimum shipping rate |
| `warehouses` | `array<OF22_Response_200_Warehouses>` | The breakdown of the available quantities of the offer in each warehouse. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `warehouses.code` | `string` | The code of the warehouse |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `warehouses.quantity` | `integer` | The available quantity of the offer for the warehouse |

### Ejemplo de Petición HTTP

```http
GET /api/offers/{offer}
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OF52 - Export offers CSV or JSON file asynchronously

### `POST /api/offers/export/async`

- **Código Mirakl:** `OF52`
- **Método HTTP:** `POST`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/of52)

### Descripción y Especificación Técnica

**Description:** Export status and files links can be retrieved by calling OF53.Get a CSV or JSON file that includes the offers updated and deleted since the last request date.

To ease testing processes, the minimum values for "megabytes_per_chunk" and "items_per_chunk" have been lowered on TEST and DEV environments.
Please adapt these values on PROD environments.

**Call Frequency:** Recommended usage: - Differential: every 5 minutes - Full: once per dayMaximum usage: - Differential: once per minute - Full: once per day

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`OF52_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `tracking_id` | `string` | The offer export tracking Id. If Mirakl detects a duplicate export request, the API will return the tracking_id of the existing export rather than creating a new one. |

### Ejemplo de Petición HTTP

```http
POST /api/offers/export/async
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OF53 - Poll the status of an asynchronous offer export (OF52)

### `GET /api/offers/export/async/status/{tracking_id}`

- **Código Mirakl:** `OF53`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/of53)

### Descripción y Especificación Técnica

**Description:** Retrieve the status for an OF52 offer export.When the export is complete, the URLs to retrieve the files are returned.

**Call Frequency:** Recommended usage: Once per minute until you get an error or a successMaximum usage: Every 10 seconds

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `tracking_id` | `path` | **Sí** | The asynchronous offer export id |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`OF53_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `error` | `OF53_Response_200_Error` | Specific error if the status is `FAILED` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `error.code` | `string` | The error code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `error.detail` | `string` | The error detail |
| `last_updated` | `string` | The last update date of the export |
| `status` | `string` | Current status of the export, can be `PENDING`, `FAILED` or `COMPLETED` |
| `urls` | `array` | List of generated urls to call to download each generated chunks |

### Ejemplo de Petición HTTP

```http
GET /api/offers/export/async/status/{tracking_id}
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OF54 - Retrieve offer files once asynchronous offer export is complete (OF52)

### `GET /dynamic-url/The+URL+is+retrieved+from+OF53+output/OF54`

- **Código Mirakl:** `OF54`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/of54)

### Descripción y Especificación Técnica

**Description:** Retrieve each chunk of an offer export file via the URL generated once the asynchronous offer export is complete

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `tracking_id` | `path` | **Sí** | The asynchronous offer export id |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK

**text/csv**

The offer custom fields are not listed in this list.Each custom field will have its own column, with the custom field code as the column name |

### Esquema del Payload de Respuesta JSON (`OF54_Response_200_Ext_FileStructure`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `active` | `boolean` | Indicates if the offer is active or inactive (not for sale or discontinued) |
| `allow_quote_requests` | `boolean` | Allow customers to request quotes on this offer |
| `available_end_date` | `string` | The date when the offer will be deactivated |
| `available_start_date` | `string` | The date when the offer will be activated |
| `channels` | `array` | List of channel codes on which the offer can be sold. |
| `currency_iso_code` | `string` | ISO code of the currency |
| `date_created` | `string` | Date and time of the offer creation |
| `deleted` | `boolean` | Indicates whether the offer exists or is deleted |
| `description` | `string` | Offer description |
| `eco_contributions` | `array<OF54_Response_200_Ext_FileStructure_EcoContributions>` | Eco-contributions of the offer - only available if the operator setting Data collection related to circular economy regulations has been enabled. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `eco_contributions.eco_contribution_amount` | `number` | List of eco-contribution amounts, if applicableOnly taken into account if the operator activates the circular economy information collection. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `eco_contributions.epr_category_code` | `string` | Extended Producer Responsibility (EPR) category code.

Enum: "FR-AGROPACK"``, "FR-ASL"``, "FR-DASRIPAT"``, "FR-DBPS"``, "FR-DDS"``, "FR-DEA"``, "FR-DEEE"``, "FR-DISPMED"``, "FR-DIY"``, "FR-EMBM"``, "FR-GF"``, "FR-JOUETS"``, "FR-LUB"``, "FR-MH"``, "FR-MNU"``, "FR-PA"``, "FR-PAP"``, "FR-PCHIM"``, "FR-PMCB"``, "FR-PNEU"``, "FR-TABAC"``, "FR-TLC"``, "FR-VEHICULE"``, "FR-VHU"``, "DE-BATTG"``, "DE-PACK"``, "DE-WEEE"``, "ES-PACK"``, "ES-GPACK"``, "ES-WEEE"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `eco_contributions.producer_id` | `string` | List of producer identifiers corresponding to eco contribution amounts, if applicableOnly taken into account if the operator activates the circular economy information collection.Not present if the producer identifier belongs to the operator. |
| `favorite_rank` | `integer` | If present, indicates that the offer is a favorite offer ranked |
| `fulfillment` | `OF54_Response_200_Ext_FileStructure_Fulfillment` | The fulfillment information tied to the offer |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `fulfillment.center` | `OF54_Response_200_Ext_FileStructure_Fulfillment_Center` | The fulfillment center |
| `is_professional` | `boolean` | Indicates if the store is professional or not |
| `last_updated` | `string` | Date and time of the last update of the offer |
| `leadtime_to_ship` | `integer` | The lead time to ship corresponding to the offer |
| `logistic_class` | `OF54_Response_200_Ext_FileStructure_LogisticClass` | The logistic class associated to the offer |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `logistic_class.code` | `string` | Code for the logistic class linked to the offer (directly or via the Marketplace category) |
| `max_order_quantity` | `integer` | The maximum order quantity customers must select to be able to place an order for that offer |
| `measurement` | `OF54_Response_200_Ext_FileStructure_Measurement` | Measurement of the product |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `measurement.total_measurement_of_product` | `number` | The product measurementThis option is only available if the operator creates a product with a measurement unit. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `measurement.unit` | `string` | The product unitThis option is only available if the operator creates a product with a measurement unit. |
| `min_order_quantity` | `integer` | The minimum order quantity customers must select to be able to place an order for that offer |
| `min_shipping_price` | `number` | Minimum shipping charges for the offer |
| `min_shipping_price_additional` | `number` | Additional shipping charges for the offer |
| `min_shipping_type` | `string` | Shipping method with the minimum shipping charges (code referenced by the operator) |
| `min_shipping_zone` | `string` | Shipping zone with the minimum shipping charges (code referenced by the operator) |
| `msrp` | `number` | The retail price recommendation, also referred to as manufacturer's suggested retail price (MSRP) or recommended retail price (RRP).Applicable only for Dropship offers. |
| `offer_additional_fields` | `array<OF54_Response_200_Ext_FileStructure_OfferAdditionalFields>` | Custom fields of the offer |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offer_additional_fields.code` | `string` | The custom field's code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offer_additional_fields.type` | `string` | One of `BOOLEAN`, `DATE`, `LINK`, `LIST`, `MULTIPLE_VALUES_LIST`, `NUMERIC`, `REGEX`, `STRING`, `TEXTAREA` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offer_additional_fields.value` | `string` | The custom field's value |
| `offer_id` | `integer` | Unique offer identifier assigned by Mirakl |
| `ongoing_discount_campaigns` | `array<OF54_Response_200_Ext_FileStructure_OngoingDiscountCampaigns>` | Ongoing discount campaigns the offer is currently participating in.Not returned if the offer is not currently participating in any discount campaign or if Discount Campaign feature is disabled. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `ongoing_discount_campaigns.identifier` | `string` | Unique identifier of the discount campaign |
| `package_quantity` | `integer` | For one order, customers can only add packages of product items.The number of items per package is the increment number of that product in an order. |
| `premium` | `boolean` | Indicates if the store is premium or not |
| `price_additional_info` | `string` | Information about the offer price |
| `prices` | `array<OF54_Response_200_Ext_FileStructure_Prices>` | List of prices for the offer.For Dropship specifically: the list of purchasing prices of the offer, also referred to as costs or wholesale prices |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `prices.context` | `OF54_Response_200_Ext_FileStructure_Prices_Context` | Price application criteriaIs not returned for the default price |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `prices.discount_end_date` | `string` | End date of the discounted price.For Dropship specifically: the end date of the discounted purchasing price |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `prices.discount_price` | `number` | Discounted priceIs not returned if a volume price with discount existsFor Dropship specifically: the discounted purchasing price, also referred to as cost or wholesale price |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `prices.discount_start_date` | `string` | Start date of the discounted price.For Dropship specifically: the start date of the discounted purchasing price |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `prices.origin_price` | `number` | Price without discountFor Dropship specifically: the purchasing price, also referred to as cost or wholesale price |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `prices.volume_prices` | `array<OF54_Response_200_Ext_FileStructure_Prices_VolumePrices>` | Volume prices for each quantity thresholdReturns at least the price for a quantity threshold of one |
| `product_sku` | `string` | Product identifier within the operator's system |
| `product_tax_code` | `string` | Tax code for the product |
| `quantity` | `integer` | Offer quantity available |
| `retail_prices` | `array<OF54_Response_200_Ext_FileStructure_RetailPrices>` | List retail prices for the offer, also referred to as selling prices.Applicable only for Dropship offers. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `retail_prices.discount_end_date` | `string` | End date of the discounted retail price |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `retail_prices.discount_price` | `number` | Discounted retail price |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `retail_prices.discount_start_date` | `string` | Start date of the discounted retail price |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `retail_prices.origin_price` | `number` | Retail price without discount |
| `shipping_types` | `array<OF54_Response_200_Ext_FileStructure_ShippingTypes>` | List of shipping types for the offer.Returned if Export shipping charges and delivery times in OF5X, P11 and the offer webhook is enabled. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipping_types.code` | `string` | Shipping method code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipping_types.delivery_time` | `OF54_Response_200_Ext_FileStructure_ShippingTypes_DeliveryTime` | Expected order delivery time |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipping_types.shipping_price_additional_unit` | `number` | Additional shipping price of the offer |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipping_types.shipping_price_type` | `string` | Shipping price type of the offer |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipping_types.shipping_price_unit` | `number` | Shipping price of the offer |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipping_types.shipping_zone_code` | `string` | Shipping zone code |
| `shop_id` | `integer` | Unique identifier for the store providing this offer (assigned by Mirakl) |
| `shop_name` | `string` | Name of the store providing this offer |
| `shop_sku` | `string` | Shop's sku of the offer |
| `state_code` | `string` | Offer condition code |
| `warehouses` | `array<OF54_Response_200_Ext_FileStructure_Warehouses>` | The breakdown of the available quantities of the offer in each warehouse |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `warehouses.code` | `string` | The code of the warehouse |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `warehouses.quantity` | `integer` | The available quantity of the offer for the warehouse |

### Ejemplo de Petición HTTP

```http
GET /dynamic-url/The+URL+is+retrieved+from+OF53+output/OF54
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## P11 - List offers for each given product

### `GET /api/products/offers`

- **Código Mirakl:** `P11`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/p11)

### Descripción y Especificación Técnica

**Call Frequency:** Recommended usage: Every 1 minuteMaximum usage: 5 per minute
**Read More:** - If the "Price approval" option is activated, read this page
- Price prioritization for Advanced Pricing
- Advanced Pricing in P11

**Pagination:** This resource supports offset pagination (see documentation)

**Sort fields:** `sort` field can have the following values:- **bestPrice** (Default) - Sorts by product sku and then by total price, premium information, shop grade (asc by default)
- **bestEvaluation** - Sorts by product sku and then by shop grade, total price, premium information (asc by default)

**Localization:** This resource supports `locale` parameter (see documentation)

Localized output fields will be highlighted with an icon:

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `product_ids` | `query` | No | List of product's skus separated with comma. Limited to 100 values.  One of the two is required product_ids`` or product_references``. |
| `product_references` | `query` | No | List of the product's identifiers with type (structure: "product_references=<productIdType>\|<productId>,<productIdType>\|<productId>, ...``").Limited to 100 values.  One of the two is required product_ids or product_references.  Example: /api/products/offers?product_references=EAN\|3120201243238 |
| `offer_state_codes` | `query` | No | List of offer state codes |
| `all_offers` | `query` | No | If `false` returns only active offers. If `true` return all offers. |
| `channel_codes` | `query` | No | List of the channel codes to filter with, using a comma (,) as a separator. If specified, only offers that can be sold on the specified channel(s) will be returned. If not, offers will be returned regardless of their channels. |
| `all_channels` | `query` | No | If false``, filters the offers with the given channel_codes`` or all shop channels if no channel_codes`` are given.If true``, filters on all shop channels and ignores the channel_codes. |
| `pricing_channel_code` | `query` | No | Filter used to pick prices on a specific channel |
| `pricing_customer_organization_id` | `query` | No | For Customer Pricing users only. Customer identifier code the API will use to return all prices and applicable price for this organization. Ignored if value does not exist. |
| `shipping_zones` | `query` | No | List of shipping zones. Filter used to pick shipping prices on one or multiple shipping zones |
| `all_shipping_zones` | `query` | No | If false``, filters the offers with the given shipping zones.If true``, selects all shop shipping zones and ignores the provided shipping_zones``. |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`P11_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `products` | `array<P11_Response_200_Products>` | List of products information with their offers |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `products.category_code` | `string` | Code of the product category |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `products.category_label` | `string` | Label of the product category |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `products.measurement` | `P11_Response_200_Products_Measurement` | Measurement of the product |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `products.offers` | `array<P11_Response_200_Products_Offers>` | List of offers for the product |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `products.product_brand` | `string` | Brand of the product |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `products.product_description` | `string` | Description of the product |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `products.product_media` | `P11_Response_200_Products_ProductMedia` | Media of the product |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `products.product_references` | `array<P11_Response_200_Products_ProductReferences>` | List of product's references |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `products.product_sku` | `string` | SKU of the product |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `products.product_title` | `string` | Title of the product |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `products.total_count` | `integer` | Number of offers for this product |

### Ejemplo de Petición HTTP

```http
GET /api/products/offers
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## PRI01 - Import a price file

### `POST /api/offers/pricing/imports`

- **Código Mirakl:** `PRI01`
- **Método HTTP:** `POST`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/pri01)

### Descripción y Especificación Técnica

**Description:** Import a .csv file to submit all applicable prices for an offer.The import mode is delete and replace: any existing price that is not submitted will be deleted.If Price Approval is enabled, this API creates and updates pending prices; ongoing prices will remain.Returns an import identifier to track the status of the import and retrieve an error report if applicable.

**Call Frequency:** Recommended usage: Every 5 minutesMaximum usage: Once per minute
**Read More:** - Importing prices
- About the price file format

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `201` | Created |

### Esquema del Payload de Respuesta JSON (`PRI01_Response_201`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `importId` | `string` | Offer pricing import identifier |
| `import_id` | `string` | Offer pricing import identifier |

### Ejemplo de Petición HTTP

```http
POST /api/offers/pricing/imports
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## PRI02 - Get information and statistics about an offer pricing import

### `GET /api/offers/pricing/imports`

- **Código Mirakl:** `PRI02`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/pri02)

### Descripción y Especificación Técnica

**Call Frequency:** Recommended usage: After each PRI01 call, every 5 minutesMaximum usage: Once per minute
**Read More:** - Importing prices

**Pagination:** This resource supports seek pagination (see documentation)

**Sort fields:** `sort` field can have the following values:- **dateCreated** (Default) - Sort by creation date (desc by default)

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `import_id` | `query` | No | Import identifiers |
| `start_date` | `query` | No | Start creation date for filtering |
| `end_date` | `query` | No | End creation date for filtering |
| `status` | `query` | No | Offer import status |
| `origins` | `query` | No | List of offer pricing import origins for filtering. |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`PRI02_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `data` | `array<PRI02_Response_200_Data>` | Page of data |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.date_created` | `string` | Import creation date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.has_error_report` | `boolean` | Indicate if an error report exists |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.import_id` | `string` | Import ID |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.lines_in_error` | `integer` | Total count of lines in error |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.lines_in_success` | `integer` | Total count of lines in success |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.offers_in_error` | `integer` | Total count of offers in error |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.offers_updated` | `integer` | Total count of updated offers |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.origin` | `string` | Import origin

Enum: "API"``, "FTP"``, "SFTP"``, "HTTP"``, "HTTPS"``, "FRONT"``, "PENDING_OFFERS"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.reason_status` | `string` | Import status reason |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.shop_id` | `integer` | Shop identifier |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.status` | `string` | Import status

Enum: "WAITING"``, "RUNNING"``, "COMPLETE"``, "FAILED"`` |
| `next_page_token` | `string` | Token to access the next page. Absent if the current page is the last one. |
| `previous_page_token` | `string` | Token to access the previous page. Absent if the current page is the first one. |

### Ejemplo de Petición HTTP

```http
GET /api/offers/pricing/imports
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## PRI03 - Get the error report for a price import in CSV format

### `GET /api/offers/pricing/imports/{import_id}/error_report`

- **Código Mirakl:** `PRI03`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/pri03)

### Descripción y Especificación Técnica

**Description:** Only returns lines of offers with at least one offer price in error.The first column contains the line number in error. The second column contains the error reason.The returned file is ready to be reimported after the values have been fixed.Offer prices that were submitted in the price import but don't appear in the error report were successfully imported.

**Call Frequency:** Recommended usage: After each PRI02 call, every 5 minutesMaximum usage: Once per minute
**Read More:** - Importing prices

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `import_id` | `path` | **Sí** | Import identifier |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Ejemplo de Petición HTTP

```http
GET /api/offers/pricing/imports/{import_id}/error_report
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## STO01 - Import a stock file

### `POST /api/offers/stock/imports`

- **Código Mirakl:** `STO01`
- **Método HTTP:** `POST`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/sto01)

### Descripción y Especificación Técnica

**Description:** Import a .csv file to update stock for offers, either globally or per warehouse.Returns an import identifier to track the status of the import and retrieve an error report if applicable.

**Call Frequency:** Recommended usage: Every 5 minutes when stock needs updatingMaximum usage: Once per minute
**Read More:** - More context
- About the stock import file format

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `201` | Created |

### Esquema del Payload de Respuesta JSON (`STO01_Response_201`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `import_id` | `string` | Offer stock import identifier |

### Ejemplo de Petición HTTP

```http
POST /api/offers/stock/imports
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## STO02 - Get information and statistics about an offer stock import

### `GET /api/offers/stock/imports/{import_id}/status`

- **Código Mirakl:** `STO02`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/sto02)

### Descripción y Especificación Técnica

**Call Frequency:** Recommended usage: After each STO01 call, every 5 minutesMaximum usage: Once every 15 seconds
**Read More:** - More context

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `import_id` | `path` | **Sí** | Import identifier |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`STO02_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `date_created` | `string` | Import creation date |
| `has_error_report` | `boolean` | Indicate if an error report exists |
| `import_id` | `string` | Import ID |
| `lines_in_error` | `integer` | Total count of lines in error |
| `lines_in_success` | `integer` | Total count of lines in success |
| `shop_id` | `integer` | Shop identifier |
| `status` | `string` | Import status

Enum: "WAITING"``, "RUNNING"``, "COMPLETE"``, "FAILED"`` |

### Ejemplo de Petición HTTP

```http
GET /api/offers/stock/imports/{import_id}/status
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## STO03 - Get the error report for a stock import in CSV format

### `GET /api/offers/stock/imports/{import_id}/error_report`

- **Código Mirakl:** `STO03`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/sto03)

### Descripción y Especificación Técnica

**Description:** Only returns the lines in error.The first column contains the line number in error. The second column contains the error reason.The returned file is ready to be reimported after the values have been fixed.Offer quantities that were submitted in the stock import but don't appear in the error report were successfully imported.

**Call Frequency:** Recommended usage: After each STO02 call, every 5 minutesMaximum usage: Once per minute
**Read More:** - More context

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `import_id` | `path` | **Sí** | Import identifier |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Ejemplo de Petición HTTP

```http
GET /api/offers/stock/imports/{import_id}/error_report
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OF26 - Get the quantity of stock available for an offer.

### `GET /api/offers/{offer}/quantity`

- **Código Mirakl:** `OF26`
- **Método HTTP:** `GET`
- **Estado:** ⚠️ *DEPRECATED*
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/of26)

### Descripción y Especificación Técnica

**Description:** Quantity return rules:

-  0: if quantity = 0 or the offer is not available
-  x: quantity available

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `offer` | `path` | **Sí** | Offer ID |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`OF26_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `offer_id` | `integer` | Offer identifier |
| `quantity` | `integer` | Get the quantity of stock available for this offer.Quantity return rules:-  0: if quantity = 0 or the offer is not available
-  x: quantity available |

### Ejemplo de Petición HTTP

```http
GET /api/offers/{offer}/quantity
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OF51 - Get offers CSV file

### `GET /api/offers/export`

- **Código Mirakl:** `OF51`
- **Método HTTP:** `GET`
- **Estado:** ⚠️ *DEPRECATED*
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/of51)

### Descripción y Especificación Técnica

**Deprecated endpoint:** This API is going to be removed in a future update, please use APIs OF52, OF53, and OF54 instead.

**Description:** Get a CSV file that includes the offers updated and deleted since the last request date.For deleted offers, only offer-id, product-sku, shop-id, shop-sku, active and deleted columns are returned. If the last_request_date param is not set the api returns all the active offers (inactive offers can be included with include_inactive_offers parameter).If offers have custom fields, a column is added for each existing custom field with as header the code of the custom field.Results are sorted by offer identifier.

**Call Frequency:** Recommended usage: - Differential: every 5 minutes - Full: once per dayMaximum usage: - Differential: once per minute - Full: once per day

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `last_request_date` | `query` | No | Date and time of your last request.If provided, retrieves all offers updated since this date and time, including deleted and inactive offers.If not provided, retrieves all active offers only, unless otherwise specified in the include_inactive_offers field. |
| `channel_codes` | `query` | No | List of the channel codes to filter with, using a comma (,) as a separator. If specified, only offers that can be sold on the specified channel(s) will be returned. If not, offers will be returned regardless of their channels. |
| `shipping_zones` | `query` | No | List of the shipping zones codes to filter with, URL-encoded and using a comma (,) as a separator. If specified, only shipping information linked to the given zones will be returned. Otherwise, all shipping information for all zones will be returned. |
| `include_inactive_offers` | `query` | No | When calling the API in full mode (i.e. when no last_request_date is provided), inactive offers are not returned. To retrieve both active and inactive offers, set this field to true.When calling the API in differential mode (i.e. when the last_request_date is provided), both active and inactive offers are returned. This field cannot be used in differential mode otherwise the call fails. |
| `include_fields` | `query` | No | List of the fields to include, URL-encoded and using a comma (,) as a separator. If specified, only listed fields will be returned. |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK

**text/csv**

The offer custom fields are not listed here. Each custom field will have its own column in the CSV file, with the custom field code as the column name. |

### Ejemplo de Petición HTTP

```http
GET /api/offers/export
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

