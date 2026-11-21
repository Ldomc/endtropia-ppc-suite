# Mirakl MMP API — Módulo: Products

> Documentación detallada con especificación de endpoints, parámetros de consulta, esquemas de datos JSON y ejemplos de integración.
> Total de endpoints documentados: **11**

## Índice de Operaciones

- [**H11**: `GET /api/hierarchies`](#h11-list-catalog-categories-parents-and-children-related-to-a-catalog-category) — H11 - List Catalog categories (parents and children) related to a Catalog category
- [**P31**: `GET /api/products`](#p31-get-products-for-a-list-of-product-references) — P31 - Get products for a list of product references
- [**P41**: `POST /api/products/imports`](#p41-import-products-to-the-operator-information-system) — P41 - Import products to the operator information system
- [**P51**: `GET /api/products/imports`](#p51-get-information-about-product-import-statuses) — P51 - Get information about product import statuses
- [**P42**: `GET /api/products/imports/{import}`](#p42-get-the-import-status-for-a-product-import) — P42 - Get the import status for a product import
- [**P44**: `GET /api/products/imports/{import}/error_report`](#p44-get-the-error-report-file-for-a-product-import-non-integrated-products-report-) — P44 - Get the error report file for a product import ("Non-integrated products report")
- [**P45**: `GET /api/products/imports/{import}/new_product_report`](#p45-get-the-product-integration-report-file-for-a-product-import-added-products-report-) — P45 - Get the product integration report file for a product import ("Added products report")
- [**P46**: `GET /api/products/imports/{import}/transformed_file`](#p46-get-the-transformed-file-for-a-product-import-file-in-operator-format-) — P46 - Get the transformed file for a product import ("File in operator format")
- [**P47**: `GET /api/products/imports/{import}/transformation_error_report`](#p47-get-the-transformation-error-report-file-for-a-product-import-source-file-error-report-) — P47 - Get the transformation error report file for a product import ("Source file error report")
- [**PM11**: `GET /api/products/attributes`](#pm11-get-the-product-attribute-configuration) — PM11 - Get the product attribute configuration
- [**VL11**: `GET /api/values_lists`](#vl11-get-information-about-operator-s-value-lists) — VL11 - Get information about operator's value lists

---

## H11 - List Catalog categories (parents and children) related to a Catalog category

### `GET /api/hierarchies`

- **Código Mirakl:** `H11`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/products/h11)

### Descripción y Especificación Técnica

**Call Frequency:** Recommended usage: Every hourMaximum usage: Every hour
**Read More:** - More context

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `hierarchy` | `query` | No | Catalog category code |
| `max_level` | `query` | No | Number of children catalog category levels to retrieve. If not specified, all child catalog categories are retrieved |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`H11_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `hierarchies` | `array<H11_Response_200_Hierarchies>` | List of hierarchies |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `hierarchies.code` | `string` | Hierarchy code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `hierarchies.label` | `string` | Hierarchy label |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `hierarchies.label_translations` | `array<H11_Response_200_Hierarchies_LabelTranslations>` | Hierarchy label translation |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `hierarchies.level` | `integer` | Hierarchy level |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `hierarchies.parent_code` | `string` | Parent Hierarchy code |

### Ejemplo de Petición HTTP

```http
GET /api/hierarchies
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## P31 - Get products for a list of product references

### `GET /api/products`

- **Código Mirakl:** `P31`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/products/p31)

### Descripción y Especificación Técnica

**Description:** Note: this resource returns 100 products maximum  Results are sorted by product sku asc, then by product identifier type asc and then by product identifier asc

**Call Frequency:** Recommended usage: At each product page displayMaximum usage: At each product page display
**Localization:** This resource supports `locale` parameter (see documentation)

Localized output fields will be highlighted with an icon:

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `product_references` | `query` | **Sí** | List of the product's identifiers with type, (structure: "product_references=<productIdType>\|<productId>,<productIdType>\|<productId>, ...``")where accepted <productIdType>`` are operator’s product references, like EAN`` or UPC`` for example.  Note that SHOP_SKU`` or SKU`` are invalid <productIdType>`` for this API. |
| `products` | `query` | No | List of the product's identifiers with type, (structure: "products=<productId>\|<productIdType>,<productId>\|<productIdType>, ...``")where accepted <productIdType>`` are operator’s product references, like EAN`` or UPC`` for example.  Note that SHOP_SKU`` or SKU`` are invalid <productIdType>`` for this API. |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`P31_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `products` | `array<P31_Response_200_Products>` | Products list |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `products.category_code` | `string` | Product category code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `products.category_label` | `string` | Product category label |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `products.product_id` | `string` | Product ID |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `products.product_id_type` | `string` | Product ID type |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `products.product_sku` | `string` | Product SKU |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `products.product_title` | `string` | Product title |
| `total_count` | `integer` | Total count |

### Ejemplo de Petición HTTP

```http
GET /api/products
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## P41 - Import products to the operator information system

### `POST /api/products/imports`

- **Código Mirakl:** `P41`
- **Método HTTP:** `POST`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/products/p41)

### Descripción y Especificación Técnica

**Description:** Returns the import identifier to track the status of the import

**Call Frequency:** Recommended usage: Every hour, for each sellerMaximum usage: Every 15 minutes, for each seller

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `201` | Created |

### Esquema del Payload de Respuesta JSON (`P41_Response_201`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `import_id` | `integer` | Import identifier |

### Ejemplo de Petición HTTP

```http
POST /api/products/imports
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## P51 - Get information about product import statuses

### `GET /api/products/imports`

- **Código Mirakl:** `P51`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/products/p51)

### Descripción y Especificación Técnica

**Description:** If the last_request_date param is not set the api returns all product imports.

**Call Frequency:** Recommended usage: Every 5 minutesMaximum usage: Once per minute
**Pagination:** This resource supports offset pagination (see documentation)

**Sort fields:** `sort` field can have the following values:- **dateCreated** (Default) - Sort by creation date (asc by default)

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `last_request_date` | `query` | No | Return only product imports that have changed since this date |
| `status` | `query` | No | Product import status. One of `CANCELLED`, `WAITING`, `RUNNING`, `SENT`, `COMPLETE`, `FAILED` |
| `has_transformed_file` | `query` | No | If `true` returns only product import trackings with transformed file |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`P51_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `product_import_trackings` | `array<P51_Response_200_ProductImportTrackings>` | List of product import status information |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `product_import_trackings.conversion_options` | `P51_Response_200_ProductImportTrackings_ConversionOptions` | Options used for the conversion |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `product_import_trackings.conversion_type` | `string` | Type of conversion applied on products

Enum: "AI_CONVERTER"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `product_import_trackings.date_created` | `string` | Import creation date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `product_import_trackings.has_error_report` | `boolean` | Returns true if error report is available. Value is filled when the import status is `COMPLETE`. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `product_import_trackings.has_new_product_report` | `boolean` | Returns true if new product report is available. Value is filled when the import status is `COMPLETE`. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `product_import_trackings.has_transformation_error_report` | `boolean` | Returns true if transformation error report is available. Value is filled when the import status is `SENT` or `COMPLETE`. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `product_import_trackings.has_transformed_file` | `boolean` | Returns true if transformed file is available. Value is filled when the import status is `SENT` or `COMPLETE`. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `product_import_trackings.import_id` | `integer` | Import identifier |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `product_import_trackings.import_status` | `string` | Import status

Enum: "TRANSFORMATION_WAITING"``, "TRANSFORMATION_RUNNING"``, "TRANSFORMATION_FAILED"``, "WAITING"``, "RUNNING"``, "SENT"``, "COMPLETE"``, "CANCELLED"``, "FAILED"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `product_import_trackings.integration_details` | `P51_Response_200_ProductImportTrackings_IntegrationDetails` | Integration details |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `product_import_trackings.reason_status` | `string` | A message explaining the reason of the import status, if relevant |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `product_import_trackings.shop_id` | `integer` | Shop identifier |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `product_import_trackings.transform_lines_in_error` | `integer` | Total count of transformed lines in error |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `product_import_trackings.transform_lines_in_success` | `integer` | Total count of transformed lines in success |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `product_import_trackings.transform_lines_read` | `integer` | Total count of transformed lines read |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `product_import_trackings.transform_lines_with_warning` | `integer` | Total count of transformed lines with warning |
| `total_count` | `integer` | Total count of product import status information |

### Ejemplo de Petición HTTP

```http
GET /api/products/imports
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## P42 - Get the import status for a product import

### `GET /api/products/imports/{import}`

- **Código Mirakl:** `P42`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/products/p42)

### Descripción y Especificación Técnica

**Call Frequency:** Recommended usage: Once per minute until getting the import final statusMaximum usage: Once per minute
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

### Esquema del Payload de Respuesta JSON (`P42_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `conversion_options` | `P42_Response_200_ConversionOptions` | Options used for the conversion |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `conversion_options.ai_enrichment` | `P42_Response_200_ConversionOptions_AiEnrichment` | Enable AI enrichment |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `conversion_options.ai_rewrite` | `P42_Response_200_ConversionOptions_AiRewrite` | Enable AI rewrite |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `conversion_options.ai_translation` | `P42_Response_200_ConversionOptions_AiTranslation` | Enable AI translation |
| `conversion_type` | `string` | Type of conversion applied on products

Enum: "AI_CONVERTER"`` |
| `date_created` | `string` | Import creation date |
| `has_error_report` | `boolean` | Returns true if error report is available. Value is filled when the import status is `COMPLETE`. |
| `has_new_product_report` | `boolean` | Returns true if new product report is available. Value is filled when the import status is `COMPLETE`. |
| `has_transformation_error_report` | `boolean` | Returns true if transformation error report is available. Value is filled when the import status is `SENT` or `COMPLETE`. |
| `has_transformed_file` | `boolean` | Returns true if transformed file is available. Value is filled when the import status is `SENT` or `COMPLETE`. |
| `import_id` | `integer` | Import identifier |
| `import_status` | `string` | Import status

Enum: "TRANSFORMATION_WAITING"``, "TRANSFORMATION_RUNNING"``, "TRANSFORMATION_FAILED"``, "WAITING"``, "RUNNING"``, "SENT"``, "COMPLETE"``, "CANCELLED"``, "FAILED"`` |
| `integration_details` | `P42_Response_200_IntegrationDetails` | Integration details |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `integration_details.invalid_products` | `integer` | Number of invalid products |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `integration_details.products_not_accepted_in_time` | `integer` | Number of products that haven't been accepted in the required time |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `integration_details.products_not_synchronized_in_time` | `integer` | Number of products that haven't been synchronized in the required time |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `integration_details.products_reimported` | `integer` | Number of products that have been reimported in a more recent file |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `integration_details.products_successfully_synchronized` | `integer` | Number of products successfully synchronized on operator system |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `integration_details.products_with_synchronization_issues` | `integer` | Number of products having synchronization issues with operator system |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `integration_details.products_with_wrong_identifiers` | `integer` | Number of products having wrong identifiers |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `integration_details.rejected_products` | `integer` | Number of rejected products by operator system |
| `reason_status` | `string` | A message explaining the reason of the import status, if relevant |
| `shop_id` | `integer` | Shop identifier |
| `transform_lines_in_error` | `integer` | Total count of transformed lines in error |
| `transform_lines_in_success` | `integer` | Total count of transformed lines in success |
| `transform_lines_read` | `integer` | Total count of transformed lines read |
| `transform_lines_with_warning` | `integer` | Total count of transformed lines with warning |

### Ejemplo de Petición HTTP

```http
GET /api/products/imports/{import}
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## P44 - Get the error report file for a product import ("Non-integrated products report")

### `GET /api/products/imports/{import}/error_report`

- **Código Mirakl:** `P44`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/products/p44)

### Descripción y Especificación Técnica

**Description:** This API returns either a CSV file (MCM enabled) or a file in a format defined by the operator (MCM disabled).

**Call Frequency:** Recommended usage: Each time an error report is neededMaximum usage: Each time an error report is needed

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
GET /api/products/imports/{import}/error_report
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## P45 - Get the product integration report file for a product import ("Added products report")

### `GET /api/products/imports/{import}/new_product_report`

- **Código Mirakl:** `P45`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/products/p45)

### Descripción y Especificación Técnica

**Description:** This API returns either a CSV file (MCM enabled) or a file in a format defined by the operator (MCM disabled).

**Call Frequency:** Recommended usage: Each time an integration report is neededMaximum usage: Each time an integration report is needed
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
GET /api/products/imports/{import}/new_product_report
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## P46 - Get the transformed file for a product import ("File in operator format")

### `GET /api/products/imports/{import}/transformed_file`

- **Código Mirakl:** `P46`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/products/p46)

### Descripción y Especificación Técnica

**Description:** This API returns a CSV file.

**Call Frequency:** Recommended usage: Each time a transformed file is availableMaximum usage: Each time a transformed file is available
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
GET /api/products/imports/{import}/transformed_file
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## P47 - Get the transformation error report file for a product import ("Source file error report")

### `GET /api/products/imports/{import}/transformation_error_report`

- **Código Mirakl:** `P47`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/products/p47)

### Descripción y Especificación Técnica

**Description:** This API returns a CSV, XLSX or XML file, depending on the file format provided by the seller.

**Call Frequency:** Recommended usage: Each time an error report is neededMaximum usage: Each time an error report is needed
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
GET /api/products/imports/{import}/transformation_error_report
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## PM11 - Get the product attribute configuration

### `GET /api/products/attributes`

- **Código Mirakl:** `PM11`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/products/pm11)

### Descripción y Especificación Técnica

**Description:** Retrieves all attributes for parents and children of the requested hierarchy

**Call Frequency:** Recommended usage: Every hourMaximum usage: Every hour
**Read More:** - More context

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `hierarchy` | `query` | No | Code of the hierarchy (category) for which to retrieve the attributes. If not specified, all attributes are retrieved. |
| `max_level` | `query` | No | Number of children hierarchy (category) levels to retrieve. If not specified, attributes from all children hierarchies are retrieved. |
| `all_operator_attributes` | `query` | No | Set to "`true`" to get all the operator attributes. |
| `with_roles` | `query` | No | Set to "`true`" to get only the attributes that have roles. |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | Export success |

### Esquema del Payload de Respuesta JSON (`PM11_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `attributes` | `array<PM11_Response_200_Attributes>` | List of attributes |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `attributes.channels` | `array<PM11_Response_200_Attributes_Channels>` | Channels |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `attributes.code` | `string` | Attribute code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `attributes.default_value` | `string` | Default value for value list type attributes

Use the "type_parameters" field for "LIST" attribute types to retrieve the default value. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `attributes.description` | `string` | Attribute description |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `attributes.description_translations` | `array<PM11_Response_200_Attributes_DescriptionTranslations>` | Translations of the attribute description |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `attributes.example` | `string` | Attribute example to help sellers when they fill the product creation form |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `attributes.hierarchy_code` | `string` | The code of the hierarchy (category) this attribute belongs to. If this field is empty, the attribute is shared among all hierarchies. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `attributes.label` | `string` | Attribute label |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `attributes.label_translations` | `array<PM11_Response_200_Attributes_LabelTranslations>` | Translations of the attribute label |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `attributes.locale` | `string` | Attribute localization.

The language format can either be:

- ISO-639 (E.g. "en")
- ISO-639_ISO-3166 (E.g. "en_US") |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `attributes.required` | `boolean` | Whether or not the attribute is required

This field is deprecated. Use the "requirement_level" field instead. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `attributes.requirement_level` | `string` | Requirement level of the attribute

Enum: "OPTIONAL"``, "REQUIRED"``, "RECOMMENDED"``, "DISABLED"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `attributes.roles` | `array<PM11_Response_200_Attributes_Roles>` | Attribute roles |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `attributes.transformations` | `string` | Transformations applied to the attribute (a list of transformations separated by commas) |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `attributes.type` | `string` | Attribute type |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `attributes.type_parameter` | `string` | Type parameter

This field is deprecated. Use the "type_parameters" field instead. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `attributes.type_parameters` | `array<PM11_Response_200_Attributes_TypeParameters>` | Specificities of the attribute type, for example the date format, or the maximum size of a media |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `attributes.unique_code` | `string` | Unique code of the attribute |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `attributes.validations` | `string` | Validations applied to the attribute (a list of validations separated by commas) |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `attributes.values` | `array<PM11_Response_200_Attributes_Values>` | A list of authorized values for this attribute |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `attributes.values_list` | `string` | This code points to the list defining the authorized values for this attribute.

This API is deprecated. Use the "type_parameter" field for "LIST" attribute types to retrieve the value list code. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `attributes.variant` | `boolean` | Whether or not the attribute is a variation axis. Possible values: `true` or `false` |

### Ejemplo de Petición HTTP

```http
GET /api/products/attributes
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## VL11 - Get information about operator's value lists

### `GET /api/values_lists`

- **Código Mirakl:** `VL11`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/products/vl11)

### Descripción y Especificación Técnica

**Call Frequency:** Recommended usage: Every hourMaximum usage: Every hour
**Read More:** - More context

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `code` | `query` | No | The operator's values list code. If not specified, all values lists are retrieved |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`VL11_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `values_lists` | `array<VL11_Response_200_ValuesLists>` | List of values list |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `values_lists.code` | `string` | Value list code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `values_lists.label` | `string` | Value list label |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `values_lists.label_translations` | `array<VL11_Response_200_ValuesLists_LabelTranslations>` | Value list translations |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `values_lists.values` | `array<VL11_Response_200_ValuesLists_Values>` | Value list's of value list |

### Ejemplo de Petición HTTP

```http
GET /api/values_lists
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

