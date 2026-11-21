# Mirakl MMP API — Módulo: Platform Settings

> Documentación detallada con especificación de endpoints, parámetros de consulta, esquemas de datos JSON y ejemplos de integración.
> Total de endpoints documentados: **19**

## Índice de Operaciones

- [**AF01**: `GET /api/additional_fields`](#af01-list-all-custom-fields) — AF01 - List all custom fields
- [**CH11**: `GET /api/channels`](#ch11-list-all-enabled-channels) — CH11 - List all enabled channels
- [**CUR01**: `GET /api/currencies`](#cur01-list-currency-codes-and-labels) — CUR01 - List currency codes and labels
- [**DO01**: `GET /api/documents`](#do01-list-all-document-types) — DO01 - List all document types
- [**L01**: `GET /api/locales`](#l01-list-locale-codes-and-labels) — L01 - List locale codes and labels
- [**OF61**: `GET /api/offers/states`](#of61-list-offer-conditions) — OF61 - List offer conditions
- [**PC01**: `GET /api/platform/configuration`](#pc01-list-platform-configurations) — PC01 - List platform configurations
- [**RE01**: `GET /api/reasons`](#re01-list-reasons) — RE01 - List reasons
- [**SH11**: `GET /api/shipping/zones`](#sh11-list-all-active-shipping-zones) — SH11 - List all active shipping zones
- [**SH12**: `GET /api/shipping/types`](#sh12-list-all-active-shipping-methods) — SH12 -  List all active shipping methods
- [**SH21**: `GET /api/shipping/carriers`](#sh21-list-all-carriers) — SH21 - List all carriers
- [**SH31**: `GET /api/shipping/logistic_classes`](#sh31-list-all-logistic-classes) — SH31 - List all logistic classes
- [**SH42**: `GET /api/shipping/configuration/shop`](#sh42-get-shop-shipping-configuration) — SH42 - Get shop shipping configuration
- [**SH52**: `GET /api/shipping/charges/shop`](#sh52-get-shipping-charges-configured-for-a-shop-account) — SH52 - Get shipping charges configured for a shop account
- [**V01**: `GET /api/version`](#v01-health-check-endpoint) — V01 - Health Check endpoint
- [**RE02**: `GET /api/reasons/{reason_type}`](#re02-list-reasons-by-type) — RE02 - List reasons by type
- [**RE11**: `GET /api/reasons/incident_open`](#re11-list-of-reasons-with-type-incident-open) — RE11 - List of reasons with type: incident open
- [**RE12**: `GET /api/reasons/incident_close`](#re12-list-of-reasons-with-type-incident-close) — RE12 - List of reasons with type: incident close
- [**RE14**: `GET /api/reasons/messaging`](#re14-list-of-reasons-with-type-messaging) — RE14 - List of reasons with type: messaging

---

## AF01 - List all custom fields

### `GET /api/additional_fields`

- **Código Mirakl:** `AF01`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/platform-settings/af01)

### Descripción y Especificación Técnica

**Call Frequency:** Recommended usage: Once per dayMaximum usage: Once per day
**Localization:** This resource supports `locale` parameter (see documentation)

Localized output fields will be highlighted with an icon:

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `entities` | `query` | No | A comma separated list of entities on which the additional fields must apply. Accepted values are `OFFER`, `SHOP`, `ORDER` and `ORDER_LINE`. Ex: `OFFER,SHOP`. |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`AF01_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `additional_fields` | `array<AF01_Response_200_AdditionalFields>` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `additional_fields.accepted_values` | `array` | The list of accepted values for this additional field. This field is only present for additional fields of type 'LIST' |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `additional_fields.code` | `string` | Additional field code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `additional_fields.default_value` | `string` | - |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `additional_fields.description` | `string` | The description of the additional field. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `additional_fields.editable` | `boolean` | Whether or not the additional field will be editable |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `additional_fields.entity` | `string` | The object on which the additional field applies

Enum: "SHOP"``, "OFFER"``, "ORDER_LINE"``, "ORDER"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `additional_fields.label` | `string` | Additional field label |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `additional_fields.personal_data` | `boolean` | Whether or not this additional field contains personal data. When set to true, this field's value will be automatically cleared whenever an order is anonymized. Default to false.This field is only present for additional fields linked to an 'ORDER' or 'ORDER_LINE' entity |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `additional_fields.regex` | `string` | The regular expression that is used to validate the value value of this field.This field is only present for additional fields of type 'REGEX'. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `additional_fields.required` | `boolean` | Whether or not this additionnal field will be required |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `additional_fields.type` | `string` | Additional field type:- **STRING** chain of characters (up to 2000 characters)
- **DATE** date in yyyy-mm-dd format
- **NUMERIC** decimal value (eg 52.63)
- **BOOLEAN** true or false
- **LINK** valid URL
- **LIST** list of values. Valid values are specified in accepted_values field
- **REGEX** regular expression. The regex that is used to validate the value of this field is specified in the regex field
- **TEXTAREA** long chain of characters (up to 5000 characters). May have multiple lines

Enum: "STRING"``, "DATE"``, "NUMERIC"``, "BOOLEAN"``, "LINK"``, "REGEX"``, "TEXTAREA"``, "LIST"``, "MULTIPLE_VALUES_LIST"`` |
| `total_count` | `integer` | - |

### Ejemplo de Petición HTTP

```http
GET /api/additional_fields
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## CH11 - List all enabled channels

### `GET /api/channels`

- **Código Mirakl:** `CH11`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/platform-settings/ch11)

### Descripción y Especificación Técnica

**Description:** Results are sorted by code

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

### Esquema del Payload de Respuesta JSON (`CH11_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `channels` | `array<CH11_Response_200_Channels>` | List of channels |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `channels.code` | `string` | Channel code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `channels.description` | `string` | Channel description |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `channels.label` | `string` | Channel label |

### Ejemplo de Petición HTTP

```http
GET /api/channels
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## CUR01 - List currency codes and labels

### `GET /api/currencies`

- **Código Mirakl:** `CUR01`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/platform-settings/cur01)

### Descripción y Especificación Técnica

**Description:** List currency codes and labels activated on the platform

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

### Esquema del Payload de Respuesta JSON (`CUR01_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `currencies` | `array<CUR01_Response_200_Currencies>` | List of currencies |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `currencies.code` | `string` | Currency code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `currencies.label` | `string` | Currency label |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `currencies.platform_default` | `boolean` | Default currency of the platform |

### Ejemplo de Petición HTTP

```http
GET /api/currencies
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## DO01 - List all document types

### `GET /api/documents`

- **Código Mirakl:** `DO01`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/platform-settings/do01)

### Descripción y Especificación Técnica

**Call Frequency:** Recommended usage: Once per dayMaximum usage: Once per day
**Localization:** This resource supports `locale` parameter (see documentation)

Localized output fields will be highlighted with an icon:

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `entities` | `query` | No | A comma separated list of values, representing the type of entities the document type should be related to. Accepted values are `ORDER`, `SHOP`. Ex: `ORDER,SHOP` |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`DO01_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `documents` | `array<DO01_Response_200_Documents>` | Document types |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `documents.code` | `string` | Type code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `documents.description` | `string` | Type description |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `documents.entity` | `string` | Entity type linked to the document type

Enum: "ORDER"``, "SHOP"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `documents.label` | `string` | Type label |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `documents.mime_types` | `array` | Authorized mime types |

### Ejemplo de Petición HTTP

```http
GET /api/documents
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## L01 - List locale codes and labels

### `GET /api/locales`

- **Código Mirakl:** `L01`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/platform-settings/l01)

### Descripción y Especificación Técnica

**Description:** List locale codes and labels from your platform to automate product format exports (API H01, PM01, VL01) from your PIM system

**Call Frequency:** Recommended usage: Once per dayMaximum usage: Once per day

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`L01_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `locales` | `array<L01_Response_200_Locales>` | List of locales |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `locales.code` | `string` | Locale code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `locales.label` | `string` | Locale label |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `locales.platform_default` | `boolean` | Default locale of the platform |

### Ejemplo de Petición HTTP

```http
GET /api/locales
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OF61 - List offer conditions

### `GET /api/offers/states`

- **Código Mirakl:** `OF61`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/platform-settings/of61)

### Descripción y Especificación Técnica

**Description:** Sorted by sort index, set in the back-office

**Call Frequency:** Recommended usage: Once per dayMaximum usage: 300 per day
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

### Esquema del Payload de Respuesta JSON (`OF61_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `offer_states` | `array<OF61_Response_200_OfferStates>` | Offer conditions |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offer_states.code` | `string` | Offer condition code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offer_states.label` | `string` | Offer condition label |
| `total_count` | `integer` | Total count (no pagination) |

### Ejemplo de Petición HTTP

```http
GET /api/offers/states
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## PC01 - List platform configurations

### `GET /api/platform/configuration`

- **Código Mirakl:** `PC01`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/platform-settings/pc01)

### Descripción y Especificación Técnica

**Description:** List platform configurations such as general information, modules and features activated.Note: This configuration represents modules and major features enabled during platform setup. This differs from the PC02 API which export the platform business settings configurable by the operator in the back office.

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`PC01_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `features` | `PC01_Response_200_Features` | Features activated on the platform |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `features.catalog` | `PC01_Response_200_Features_Catalog` | Catalog related features |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `features.circular_economy_data_collection` | `boolean` | Allows operators to collect data related to the circular economy regulation |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `features.competitive_pricing_tool` | `boolean` | The competitive pricing tool allows stores to view and possibly match competing Marketplace offers |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `features.direct_payment_customer_store` | `PC01_Response_200_Features_DirectPaymentCustomerStore` | Allows transactions taking place outside of Mirakl between customers and sellers |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `features.disable_seller_alternative_carrier` | `boolean` | Prevent stores from specifying alternatives carriers outside those predefined by the operator |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `features.dropship` | `PC01_Response_200_Features_Dropship` | Dropship related features |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `features.kyc_status_per_seller` | `boolean` | Allows PSPs to provide operators with seller KYC statuses |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `features.lead_time_to_ship_by_sellers_enabled` | `string` | Allows sellers to override the default lead time to ship

Enum: "YES"``, "NO"``, "YES_PER_STORE"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `features.multi_currency` | `boolean` | Defines if platform support multi currencies |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `features.multi_payout_psp_per_seller` | `boolean` | Allows the operator to use Hybrid pay-out PSP feature |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `features.no_reply_needed` | `boolean` | Allows to end order-related conversations when the last message sent from customer does not specifically require a reply |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `features.offer_prices_decimals` | `string` | Defines maximum number of decimals in offer prices |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `features.operator_csv_delimiter` | `string` | The delimiter used in the CSV files exported from the back office. COMMA: ',' delimiter. SEMICOLON: ';' delimiter.

Enum: "COMMA"``, "SEMICOLON"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `features.order_conditions` | `PC01_Response_200_Features_OrderConditions` | Order conditions related features activated |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `features.order_tax_mode` | `string` | Prices with tax included or excluded in order-related APIs. TAX_INCLUDED: Prices with tax included. TAX_EXCLUDED: Prices with tax excluded.

Enum: "TAX_INCLUDED"``, "TAX_EXCLUDED"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `features.order_workflows` | `PC01_Response_200_Features_OrderWorkflows` | Order workflows activated |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `features.payment_confirmation` | `boolean` | Allows the operator to mark an accounting document as "Paid" when the corresponding amount is confirmed to be paid to the seller |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `features.pricing` | `PC01_Response_200_Features_Pricing` | Pricing related features activated |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `features.product_data_validation_by_channel` | `boolean` | Facilitates the management of attributes in a multilingual context

Moved in catalog section. Use catalog.product_data_validation_by_channel instead. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `features.promotion` | `PC01_Response_200_Features_Promotion` | Promotion related features activated |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `features.returns` | `PC01_Response_200_Features_Returns` | Returns management feature activated |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `features.shipment` | `PC01_Response_200_Features_Shipment` | Shipment related features activated |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `features.shop_tax_options` | `PC01_Response_200_Features_ShopTaxOptions` | Tax-related options for professional shops |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `features.tax_collection` | `PC01_Response_200_Features_TaxCollection` | Allows the collection of information required to calculate taxes, with or without the tax connector |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `features.tax_id_number` | `PC01_Response_200_Features_TaxIdNumber` | Unique identifier used to conduct tax-related formalities |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `features.warehouses` | `PC01_Response_200_Features_Warehouses` | Allows operators to apply specific configuration on store account warehouses |
| `modules` | `PC01_Response_200_Modules` | Modules activated on the platform |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `modules.mirakl_catalog_integrator` | `boolean` | Mirakl Catalog integrator activated. Allows operator to manage catalog structure into Mirakl. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `modules.mirakl_catalog_manager` | `boolean` | Mirakl Catalog Manager activated. Allows operator to remove the complexity of integrating catalogs from multiple sources. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `modules.mirakl_catalog_transformer` | `boolean` | Mirakl Catalog Transformer activated. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `modules.mirakl_platform_services` | `boolean` | Mirakl Platform for Services activated. Specific module for services management: separated from the product management module. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `modules.offer_management` | `boolean` | Offer management available on the platform |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `modules.offer_management_mode` | `string` | Offer management mode on the platform: SIMPLE: All shops can push offers. HYBRID: The operator decides whether a shop can push offers on the platform. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `modules.order_management` | `boolean` | Order management available on the platform |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `modules.order_management_mode` | `string` | Order management mode on the platform: SIMPLE: All shops can process orders. HYBRID: The operator decides whether a shop can process orders on the platform. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `modules.promotions` | `boolean` | Deprecated: Promotion availability is now controlled by operator settings (cart_promotion_campaign and seller_promotion). |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `modules.quotes` | `boolean` | Quote module activated |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `modules.tax_manager` | `PC01_Response_200_Modules_TaxManager` | Allows operator to be connected with a tax calculation provider

The tax_manager feature is not supported anymore. |
| `platform_configuration` | `PC01_Response_200_PlatformConfiguration` | High level platform configurations |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `platform_configuration.customer_model` | `PC01_Response_200_PlatformConfiguration_CustomerModel` | The customer organization activation on the platform |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `platform_configuration.enhanced_seller_invoicing` | `PC01_Response_200_PlatformConfiguration_EnhancedSellerInvoicing` | Enhanced seller invoicing activation on the platform |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `platform_configuration.platform_model` | `PC01_Response_200_PlatformConfiguration_PlatformModel` | The platform models activated on the platform |
| `platform_name` | `string` | Operator platform name |
| `tenant_name` | `string` | Tenant platform name |
| `timezone` | `string` | Platform timezone |

### Ejemplo de Petición HTTP

```http
GET /api/platform/configuration
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## RE01 - List reasons

### `GET /api/reasons`

- **Código Mirakl:** `RE01`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/platform-settings/re01)

### Descripción y Especificación Técnica

**Description:** This API returns cancellation, refund, incident, and message reasons.Reasons are sorted by type then sort index (set in the back-office)

**Call Frequency:** Recommended usage: Each time a page must display a list of reasonsMaximum usage: Each time a page must display a list of reasons
**Read More:** - More context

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

### Esquema del Payload de Respuesta JSON (`RE01_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `reasons` | `array<RE01_Response_200_Reasons>` | List of reasons detailed |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `reasons.code` | `string` | Reason code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `reasons.is_shop_right` | `boolean` | Indicate if reason is enabled to the shop |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `reasons.label` | `string` | Reason label |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `reasons.type` | `string` | Type of the reason

Enum: "INCIDENT_OPEN"``, "MPS_INCIDENT_OPEN"``, "INCIDENT_CLOSE"``, "MPS_INCIDENT_CLOSE"``, "REFUND"``, "MPS_REFUND"``, "ORDER_MESSAGING"``, "MPS_ORDER_MESSAGING"``, "MPS_OFFER_MESSAGING"``, "OFFER_MESSAGING"``, "CANCELATION"``, "MMP_SELLER_MESSAGING"``, "MPS_SELLER_MESSAGING"``, "RETURN"``, "RETURN_REJECTION"``, "RETURN_NON_COMPLIANT"``

See deprecated valuesDeprecated values: "MESSAGING"`` |
| `total_count` | `integer` | Total count of elements returned by the query (no pagination) |

### Ejemplo de Petición HTTP

```http
GET /api/reasons
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## SH11 - List all active shipping zones

### `GET /api/shipping/zones`

- **Código Mirakl:** `SH11`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/platform-settings/sh11)

### Descripción y Especificación Técnica

**Description:** Results are sorted by index, set in the back-office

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

### Esquema del Payload de Respuesta JSON (`SH11_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `shipping_zones` | `array<SH11_Response_200_ShippingZones>` | List of shipping zones |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipping_zones.code` | `string` | Shipping zone code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipping_zones.description` | `string` | Shipping zone description |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipping_zones.label` | `string` | Shipping zone label |

### Ejemplo de Petición HTTP

```http
GET /api/shipping/zones
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## SH12 -  List all active shipping methods

### `GET /api/shipping/types`

- **Código Mirakl:** `SH12`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/platform-settings/sh12)

### Descripción y Especificación Técnica

**Description:** Results are sorted by index, set in the back-office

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

### Esquema del Payload de Respuesta JSON (`SH12_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `shipping_types` | `array<SH12_Response_200_ShippingTypes>` | List of shipping types |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipping_types.click_and_collect` | `boolean` | Shipping type corresponds to “click&collect” |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipping_types.code` | `string` | Shipping type code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipping_types.delivery_by_operator` | `boolean` | Shipping type is managed by operator on behalf of shops |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipping_types.description` | `string` | Shipping type description |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipping_types.ignore_lead_time_to_ship` | `boolean` | When true, the lead time to ship is ignored for shipping deadline computation |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipping_types.label` | `string` | Shipping type label |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipping_types.mandatory_tracking` | `boolean` | Shops must provide tracking details before confirming shipment for a given shipping type |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipping_types.standard_code` | `string` | Shipping type standard code |

### Ejemplo de Petición HTTP

```http
GET /api/shipping/types
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## SH21 - List all carriers

### `GET /api/shipping/carriers`

- **Código Mirakl:** `SH21`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/platform-settings/sh21)

### Descripción y Especificación Técnica

**Description:** Results are sorted alphabetically by carrier label

**Call Frequency:** Recommended usage: Once per dayMaximum usage: Once per day
**Read More:** - More context

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`SH21_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `carriers` | `array<SH21_Response_200_Carriers>` | List of carriers |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `carriers.code` | `string` | Carrier code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `carriers.label` | `string` | Carrier label |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `carriers.standard_code` | `string` | Carrier standard code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `carriers.tracking_url` | `string` | Carrier tracking URL |

### Ejemplo de Petición HTTP

```http
GET /api/shipping/carriers
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## SH31 - List all logistic classes

### `GET /api/shipping/logistic_classes`

- **Código Mirakl:** `SH31`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/platform-settings/sh31)

### Descripción y Especificación Técnica

**Description:** Results are sorted by index, set in the back-office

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

### Esquema del Payload de Respuesta JSON (`SH31_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `logistic_classes` | `array<SH31_Response_200_LogisticClasses>` | List of logistic classes |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `logistic_classes.code` | `string` | Logistic class code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `logistic_classes.description` | `string` | Logistic class description |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `logistic_classes.label` | `string` | Logistic class label |

### Ejemplo de Petición HTTP

```http
GET /api/shipping/logistic_classes
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## SH42 - Get shop shipping configuration

### `GET /api/shipping/configuration/shop`

- **Código Mirakl:** `SH42`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/platform-settings/sh42)

### Descripción y Especificación Técnica

**Call Frequency:** Recommended usage: Every weekMaximum usage: Every hour

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`SH42_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `delivery_times` | `array<SH42_Response_200_DeliveryTimes>` | Delivery time configurations per shipping type and zone |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `delivery_times.delivery_time` | `SH42_Response_200_DeliveryTimes_DeliveryTime` | Delivery time range in days |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `delivery_times.set_by` | `string` | Whether the delivery time was set by the shop or the operator

Enum: "OPERATOR"``, "SHOP"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `delivery_times.shipping_type_code` | `string` | Shipping type code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `delivery_times.shipping_zone_code` | `string` | Shipping zone code |
| `last_updated_date` | `string` | Date of last shipping configuration update |
| `lead_time_to_ship` | `SH42_Response_200_LeadTimeToShip` | Lead time to ship configuration |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `lead_time_to_ship.default_value` | `integer` | Platform default lead time to ship in days |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `lead_time_to_ship.shop_value` | `integer` | Shop-specific lead time to ship in days |
| `order_cut_off_times` | `array<SH42_Response_200_OrderCutOffTimes>` | Order cut-off time configurations per shipping type |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_cut_off_times.cut_off_time` | `string` | Order cut-off time |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_cut_off_times.is_required` | `boolean` | Whether the cut-off time configuration is mandatory for the shop |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_cut_off_times.set_by` | `string` | Whether the cut-off time was set by the shop, the operator, or is not needed

Enum: "OPERATOR"``, "SHOP"``, "NOT_NEEDED"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_cut_off_times.shipping_type_code` | `string` | Shipping type code |
| `order_free_shipping` | `boolean` | Whether free shipping is enabled for all orders |
| `shipping_paid_by_operator` | `boolean` | Whether the operator collects shipping charges on behalf of the shops |
| `shop_id` | `string` | Shop identifier |

### Ejemplo de Petición HTTP

```http
GET /api/shipping/configuration/shop
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## SH52 - Get shipping charges configured for a shop account

### `GET /api/shipping/charges/shop`

- **Código Mirakl:** `SH52`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/platform-settings/sh52)

### Descripción y Especificación Técnica

**Description:** Get shipping charges and their configuration

**Call Frequency:** Recommended usage: Every weekMaximum usage: Every hour

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `overridden_by_shop` | `query` | No | Retrieve only the shipping charge configurations customized by the seller |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`SH52_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `configuration` | `array<SH52_Response_200_Configuration>` | The configuration of the shipping charges. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `configuration.logistic_class_code` | `string` | The logistic class code. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `configuration.overridden_by_shop` | `boolean` | Indicates whether the shop provided a custom configuration or not. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `configuration.prices` | `SH52_Response_200_Configuration_Prices` | The details of the prices applying on the shipping charge. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `configuration.shipping_method_code` | `string` | The shipping method code. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `configuration.shipping_zone_code` | `string` | The shipping zone code. |
| `currency_iso_code` | `string` | 3-letters ISO code of the currency used on the shipping charges.

Enum: "AED"``, "ARS"``, "AUD"``, "BAM"``, "BGN"``, "BHD"``, "BRL"``, "CAD"``, "CHF"``, "CLP"``, "CNY"``, "COP"``, "CZK"``, "DKK"``, "EGP"``, "EUR"``, "GBP"``, "GEL"``, "GTQ"``, "HKD"``, "HRK"``, "HUF"``, "IDR"``, "ILS"``, "INR"``, "IQD"``, "JOD"``, "JPY"``, "KES"``, "KRW"``, "KWD"``, "LKR"``, "MAD"``, "MGA"``, "MXN"``, "MYR"``, "NGN"``, "NOK"``, "NZD"``, "OMR"``, "PEN"``, "PHP"``, "PKR"``, "PLN"``, "QAR"``, "RON"``, "RSD"``, "RUB"``, "SAR"``, "SEK"``, "SGD"``, "TND"``, "TRY"``, "THB"``, "TWD"``, "UAH"``, "USD"``, "UYU"``, "UZS"``, "VND"``, "ZAR"`` |
| `last_updated_date` | `string` | The date and time of update of the shipping charge configuration. |
| `shop_id` | `integer` | The shop identifier for which shipping charges are configured. |

### Ejemplo de Petición HTTP

```http
GET /api/shipping/charges/shop
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## V01 - Health Check endpoint

### `GET /api/version`

- **Código Mirakl:** `V01`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/platform-settings/v01)

### Descripción y Especificación Técnica

**Description:** Use this endpoint to check that Mirakl Platform is up.You can ignore the response body that is subject to change, checking the response code is enough.

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Ejemplo de Petición HTTP

```http
GET /api/version
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## RE02 - List reasons by type

### `GET /api/reasons/{reason_type}`

- **Código Mirakl:** `RE02`
- **Método HTTP:** `GET`
- **Estado:** ⚠️ *DEPRECATED*
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/platform-settings/re02)

### Descripción y Especificación Técnica

**Deprecated endpoint:** This API is going to be removed in future update. Consider using RE01.

**Description:** This API returns cancellation, refund, incident, and message reasons.Reasons are sorted by sort index (set in the back-office)

**Call Frequency:** Recommended usage: Each time a page must display a list of reasonsMaximum usage: Each time a page must display a list of reasons
**Localization:** This resource supports `locale` parameter (see documentation)

Localized output fields will be highlighted with an icon:

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `reason_type` | `path` | **Sí** | Reason type |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`RE02_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `reasons` | `array<RE02_Response_200_Reasons>` | List of reasons |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `reasons.code` | `string` | Reason code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `reasons.label` | `string` | Reason label |
| `total_count` | `integer` | Total count of elements returned by the query (No pagination) |

### Ejemplo de Petición HTTP

```http
GET /api/reasons/{reason_type}
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## RE11 - List of reasons with type: incident open

### `GET /api/reasons/incident_open`

- **Código Mirakl:** `RE11`
- **Método HTTP:** `GET`
- **Estado:** ⚠️ *DEPRECATED*
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/platform-settings/re11)

### Descripción y Especificación Técnica

**Deprecated endpoint:** This API is going to be removed in future update, use RE02 with parameter `reason_type='INCIDENT_OPEN'`

**Description:** Note: Result returns only reasons where the user's role have the right Note: Reasons are sorted by sort index, set in the back-office

**Call Frequency:** Recommended usage: Once on incident creation page viewMaximum usage: Once on incident creation page view

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`RE11_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `reasons` | `array<RE11_Response_200_Reasons>` | List of reasons |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `reasons.code` | `string` | Reason code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `reasons.label` | `string` | Reason label |
| `total_count` | `integer` | Total count of elements returned by the query (No pagination) |

### Ejemplo de Petición HTTP

```http
GET /api/reasons/incident_open
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## RE12 - List of reasons with type: incident close

### `GET /api/reasons/incident_close`

- **Código Mirakl:** `RE12`
- **Método HTTP:** `GET`
- **Estado:** ⚠️ *DEPRECATED*
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/platform-settings/re12)

### Descripción y Especificación Técnica

**Deprecated endpoint:** This API is going to be removed in future update, use RE02 with parameter `reason_type='INCIDENT_CLOSE'`

**Description:** Note: Result returns only reasons where the user's role have the right Note: Reasons are sorted by sort index, set in the back-office

**Call Frequency:** Recommended usage: Once on incident closing page viewMaximum usage: Once on incident closing page view

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`RE12_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `reasons` | `array<RE12_Response_200_Reasons>` | List of reasons |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `reasons.code` | `string` | Reason code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `reasons.label` | `string` | Reason label |
| `total_count` | `integer` | Total count of elements returned by the query (No pagination) |

### Ejemplo de Petición HTTP

```http
GET /api/reasons/incident_close
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## RE14 - List of reasons with type: messaging

### `GET /api/reasons/messaging`

- **Código Mirakl:** `RE14`
- **Método HTTP:** `GET`
- **Estado:** ⚠️ *DEPRECATED*
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/platform-settings/re14)

### Descripción y Especificación Técnica

**Deprecated endpoint:** This API is going to be removed in future update, use RE02 with parameter `reason_type='MESSAGING'`

**Description:** Note: Result returns only reasons where the user's role have the right Note: Reasons are sorted by sort index, set in the back-office

**Call Frequency:** Recommended usage: Once on message creation page viewMaximum usage: Once on message creation page view

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`RE14_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `reasons` | `array<RE14_Response_200_Reasons>` | List of reasons |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `reasons.code` | `string` | Reason code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `reasons.label` | `string` | Reason label |
| `total_count` | `integer` | Total count of elements returned by the query (No pagination) |

### Ejemplo de Petición HTTP

```http
GET /api/reasons/messaging
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

