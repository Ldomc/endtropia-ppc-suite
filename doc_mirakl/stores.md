# Mirakl MMP API — Módulo: Stores

> Documentación detallada con especificación de endpoints, parámetros de consulta, esquemas de datos JSON y ejemplos de integración.
> Total de endpoints documentados: **7**

## Índice de Operaciones

- [**A01**: `GET /api/account`](#a01-get-shop-information) — A01 - Get shop information
- [**A02**: `PUT /api/account`](#a02-update-shop-information) — A02 - Update shop information
- [**A21**: `GET /api/account/statistics`](#a21-get-shop-statistics) — A21 - Get shop statistics
- [**S30**: `GET /api/shops/documents`](#s30-list-shop-s-documents) — S30 - List shop's documents
- [**S32**: `POST /api/shops/documents`](#s32-upload-business-documents-to-associate-with-a-shop) — S32 - Upload business documents to associate with a shop
- [**S31**: `GET /api/shops/documents/download`](#s31-download-documents-for-one-or-multiple-shops) — S31 - Download documents for one or multiple shops
- [**S33**: `DELETE /api/shops/documents/{document_id}`](#s33-delete-a-shop-document) — S33 - Delete a shop document

---

## A01 - Get shop information

### `GET /api/account`

- **Código Mirakl:** `A01`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/stores/a01)

### Descripción y Especificación Técnica

**Call Frequency:** Recommended usage: Once per dayMaximum usage: Once per day

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`A01_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `applicable_taxes` | `array<A01_Response_200_ApplicableTaxes>` | List of the shop's applicable taxes |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `applicable_taxes.code` | `string` | Tax code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `applicable_taxes.fee_types` | `array` | The types of fees to which the tax will be applied. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `applicable_taxes.label` | `string` | Tax label |
| `approval_delay` | `integer` | Average time for a shop to accept or refuse an order (in seconds) |
| `approval_rate` | `number` | Rate of accepted orders |
| `banner` | `string` | Url of the shop's banner image |
| `billing_info` | `A01_Response_200_BillingInfo` | Banking information

Use “payment_info” attribute instead |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `billing_info.bank_city` | `string` | City of the bank |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `billing_info.bank_name` | `string` | Name of the bank |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `billing_info.bank_street` | `string` | Address of the bank |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `billing_info.bic` | `string` | BIC of the bank associated to the account |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `billing_info.iban` | `string` | IBAN of the bank account |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `billing_info.owner` | `string` | Name of the owner of the bank account |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `billing_info.zip_code` | `string` | Zip code of the bank |
| `channels` | `array` | List of the channel codes associated to the shop |
| `closed_from` | `string` | The start date of the closing of the shop |
| `closed_to` | `string` | The end date of the closing of the shop |
| `contact_informations` | `A01_Response_200_ContactInformations` | Contact information |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `contact_informations.city` | `string` | City of the contact |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `contact_informations.civility` | `string` | Civility of the contact (Mr, Mrs, Miss or Neutral) |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `contact_informations.country` | `string` | Code ISO 3166-1 alpha-3 of the contact's country |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `contact_informations.email` | `string` | Email |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `contact_informations.fax` | `string` | Fax, max length: 20 characters. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `contact_informations.firstname` | `string` | First name of the contact |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `contact_informations.lastname` | `string` | Last name of the contact |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `contact_informations.phone` | `string` | Phone |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `contact_informations.phone_secondary` | `string` | Secondary phone |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `contact_informations.state` | `string` | State (address) of the contact |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `contact_informations.street1` | `string` | First line of the address of the contact |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `contact_informations.street2` | `string` | Second line of the address of the contact |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `contact_informations.web_site` | `string` | Website of the shop |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `contact_informations.zip_code` | `string` | Zip code of the contact |
| `currency_iso_code` | `string` | The currency of the shop (iso format)

Enum: "AED"``, "ARS"``, "AUD"``, "BAM"``, "BGN"``, "BHD"``, "BRL"``, "CAD"``, "CHF"``, "CLP"``, "CNY"``, "COP"``, "CZK"``, "DKK"``, "EGP"``, "EUR"``, "GBP"``, "GEL"``, "GTQ"``, "HKD"``, "HRK"``, "HUF"``, "IDR"``, "ILS"``, "INR"``, "IQD"``, "JOD"``, "JPY"``, "KES"``, "KRW"``, "KWD"``, "LKR"``, "MAD"``, "MGA"``, "MXN"``, "MYR"``, "NGN"``, "NOK"``, "NZD"``, "OMR"``, "PEN"``, "PHP"``, "PKR"``, "PLN"``, "QAR"``, "RON"``, "RSD"``, "RUB"``, "SAR"``, "SEK"``, "SGD"``, "TND"``, "TRY"``, "THB"``, "TWD"``, "UAH"``, "USD"``, "UYU"``, "UZS"``, "VND"``, "ZAR"`` |
| `date_created` | `string` | Creation date of the shop |
| `default_billing_information` | `A01_Response_200_DefaultBillingInformation` | The default billing information of the shop, used for invoicing and reporting purposes |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `default_billing_information.corporate_information` | `A01_Response_200_DefaultBillingInformation_CorporateInformation` | The corporate information of the shop.Applies only when the shop is `professional` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `default_billing_information.default_language` | `string` | The default language of the shop, for invoicing purposes |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `default_billing_information.fiscal_information` | `A01_Response_200_DefaultBillingInformation_FiscalInformation` | The fiscal information of the shop.Applies only when the shop is `professional` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `default_billing_information.fiscal_representative` | `A01_Response_200_DefaultBillingInformation_FiscalRepresentative` | The fiscal representative associated to the billing information.Applies only when the shop is `professional` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `default_billing_information.id` | `string` | The unique identifier of the default billing information. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `default_billing_information.personal_information` | `A01_Response_200_DefaultBillingInformation_PersonalInformation` | The personal information of the shop owner.Applies only when the shop is `non professional` or `professional sole trader` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `default_billing_information.registration_address` | `A01_Response_200_DefaultBillingInformation_RegistrationAddress` | The complete registration address of the shop. |
| `description` | `string` | The description of the shop, max length: 3000 characters. |
| `domains` | `array` | Shop domains |
| `dropship` | `A01_Response_200_Dropship` | Dropship configuration |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `dropship.retail_pricing_edition_enabled` | `boolean` | Retail pricing edition enabled |
| `evaluations_count` | `integer` | Number of evaluations for the shop |
| `free_shipping` | `boolean` | Whether or not this shop offers free shipping to customers |
| `grade` | `number` | Global grade of the shop |
| `is_professional` | `boolean` | Whether or not the shop is professional |
| `kyc` | `A01_Response_200_Kyc` | KYC information (only supported when KYC feature is enabled) |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `kyc.reason` | `string` | KYC refusal reason |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `kyc.status` | `string` | KYC status

Enum: "PENDING_SUBMISSION"``, "PENDING_APPROVAL"``, "REFUSED"``, "APPROVED"``, "NOT_REQUIRED"`` |
| `last_updated_date` | `string` | The date of the last modification of the shop.Note: The following statistics fields do not update the `last_updated` date:

- `orders_count`
- `offers_count`
- `evaluations_count`
- `grade`
- `approval_rate`
- `approval_delay`
- `order_messages_response_delay` |
| `logo` | `string` | Url of the shop's logo image |
| `model` | `string` | Shop platform model, current possible values :

- `MARKETPLACE`
- `DROPSHIP`
- `ONE_CREDITOR`
Enum: "MARKETPLACE"``, "DROPSHIP"``, "ONE_CREDITOR"`` |
| `offers_count` | `integer` | Total count of active offers of the shop |
| `order_messages_response_delay` | `integer` | Average time for a shop to answer to an order message (in seconds) |
| `orders_count` | `integer` | Total count of debited orders (or if Pay on Delivery, accepted) of the shop |
| `payment_details` | `A01_Response_200_PaymentDetails` | Payment details |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `payment_details.paid_balance` | `number` | Paid balance |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `payment_details.payable_balance` | `number` | Payable balance |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `payment_details.pending_balance` | `number` | Pending balance |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `payment_details.reserve_balance` | `number` | Current reserve balance |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `payment_details.reserve_target` | `number` | Configured reserve target |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `payment_details.sub_balances` | `array<A01_Response_200_PaymentDetails_SubBalances>` | Store sub-balances by pay-out PSP. Requires the feature Hybrid pay-out PSP to be enabled on the platform |
| `payment_info` | `A01_Response_200_PaymentInfo` | Payment information |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `payment_info.@type` | `string` | Enum: "IBAN"``, "NUBAN"``, "AUBSB"``, "NZBSB"``, "ABA"``, "HK"``, "CANADIAN"``, "MEXICAN"``, "JAPANESE"``, "BRAZILIAN"``, "TAIWANESE"``, "THAI"``, "INDIAN"``, "UK"``, "URUGUAYAN"``, "COLOMBIAN"``, "GUATEMALAN"``, "SG"``, "ISRAELI"``, "VIETNAMESE"``, "SERBIAN"``, "PHILIPPINES"``, "PAYOUT"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `payment_info.owner` | `string` | Name of the owner of the payment information |
| `payment_method_mandatory` | `boolean` | Payment method mandatory |
| `premium` | `boolean` | Whether or not the shop is premium |
| `pro_details` | `A01_Response_200_ProDetails` | Professional details

Use "default_billing_information" instead |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `pro_details.VAT_number` | `string` | VAT Number (for taxes)

Use tax_identification_number instead |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `pro_details.corporate_name` | `string` | Corporate name

Use "default_billing_information.company_registration_name" attribute instead |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `pro_details.identification_number` | `string` | Identification number of the shop. For France it would be the SIRET

Use "default_billing_information.company_registration_number" attribute instead |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `pro_details.tax_identification_number` | `string` | Tax identification number

Use "default_billing_information.tax_identification_number" attribute instead if the operator's tax number country is one of the following: Caribbean Netherlands, Cuba, Curaçao, Djibouti, Eritrea, Guam, South Korea, Liberia, Malaysia, Myanmar,PuertoRico, Solomon Islands, Somalia, South Sudan, Timor-Leste, Tuvalu, United States, or Yemen. Use "default_billing_information.local_tax_number" attribute instead otherwise |
| `producer_identifiers` | `array<A01_Response_200_ProducerIdentifiers>` | List of shop’s producer identifiers per Extended Producer Responsibility (EPR) categories. Only available if the operator setting Activate data collection related to circular economy regulations is enabled. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `producer_identifiers.epr_category_code` | `string` | Extended Producer Responsibility (EPR) category code.

Enum: "FR-AGROPACK"``, "FR-ASL"``, "FR-DASRIPAT"``, "FR-DBPS"``, "FR-DDS"``, "FR-DEA"``, "FR-DEEE"``, "FR-DISPMED"``, "FR-DIY"``, "FR-EMBM"``, "FR-GF"``, "FR-JOUETS"``, "FR-LUB"``, "FR-MH"``, "FR-MNU"``, "FR-PA"``, "FR-PAP"``, "FR-PCHIM"``, "FR-PMCB"``, "FR-PNEU"``, "FR-TABAC"``, "FR-TLC"``, "FR-VEHICULE"``, "FR-VHU"``, "DE-BATTG"``, "DE-PACK"``, "DE-WEEE"``, "ES-PACK"``, "ES-GPACK"``, "ES-WEEE"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `producer_identifiers.producer_id` | `string` | Shop producer identifier. |
| `recycling_policy` | `string` | Recycling policy - only available if the operator setting Activate data collection related to circular economy regulations has been enabled. |
| `return_policy` | `string` | Terms of restitution, max length: 60000 characters. |
| `shipping` | `A01_Response_200_Shipping` | Shop shipping configuration |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipping.lead_time_to_ship` | `integer` | Default lead time to ship of the shop |
| `shipping_country` | `string` | Code ISO 3166-1 alpha-3 of the shipping country |
| `shipping_types` | `array` | List of shipping types of the shop

Use “shippings” attributes instead |
| `shipping_zones` | `array` | List of shipping zones of the shop

Use “shippings” attributes instead |
| `shippings` | `array<A01_Response_200_Shippings>` | All the pair shipping zone / shipping type accepted by the shop |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shippings.additional_fields` | `array<A01_Response_200_Shippings_AdditionalFields>` | List of custom shipping fields for this shipping zone and shipping method |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shippings.shipping_free_amount` | `number` | Minimal amount for free shipping |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shippings.shipping_type_code` | `string` | The code of the shipping type |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shippings.shipping_type_label` | `string` | The label of the shipping type |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shippings.shipping_type_standard_code` | `string` | The code of the standard shipping type |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shippings.shipping_zone_code` | `string` | The code of the shipping zone |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shippings.shipping_zone_label` | `string` | The label of the shipping zone |
| `shop_additional_fields` | `array<A01_Response_200_ShopAdditionalFields>` | List of additional fields |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shop_additional_fields.code` | `string` | Custom field's code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shop_additional_fields.type` | `string` | Custom field's type

Enum: "STRING"``, "DATE"``, "NUMERIC"``, "BOOLEAN"``, "LINK"``, "REGEX"``, "TEXTAREA"``, "LIST"``, "MULTIPLE_VALUES_LIST"`` |
| `shop_id` | `integer` | The identifier of the shop |
| `shop_name` | `string` | The name of the shop |
| `shop_state` | `string` | The state of the shop

Enum: "OPEN"``, "CLOSE"``, "SUSPENDED"``, "TERMINATED"`` |
| `specific_billing_informations` | `array<A01_Response_200_SpecificBillingInformations>` | The list of specific billing information of the shop, used for invoicing and reporting purposesApplies only when the shop is `professional` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `specific_billing_informations.corporate_information` | `A01_Response_200_SpecificBillingInformations_CorporateInformation` | The corporate information of the shop.Applies only when the shop is `professional` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `specific_billing_informations.fiscal_information` | `A01_Response_200_SpecificBillingInformations_FiscalInformation` | The fiscal information of the shop.Applies only when the shop is `professional` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `specific_billing_informations.fiscal_representative` | `A01_Response_200_SpecificBillingInformations_FiscalRepresentative` | The fiscal representative associated to the billing information.Applies only when the shop is `professional` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `specific_billing_informations.id` | `string` | The unique identifier of the specific billing information. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `specific_billing_informations.personal_information` | `A01_Response_200_SpecificBillingInformations_PersonalInformation` | The personal information of the shop owner.Applies only when the shop is `non professional` or `professional sole trader` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `specific_billing_informations.registration_address` | `A01_Response_200_SpecificBillingInformations_RegistrationAddress` | The complete registration address of the shop. |
| `suspension_type` | `string` | Shop suspension type, current possible values:- `MANUAL`: Shop account has been manually suspended in the back-office
- `PENDING_APPROVAL`: Shop account has been suspended at creation
- `AUTOMATIC_SUSPENSION`: Shop account has been suspended by Mirakl Quality Control
- `INCOMPLETE_PROFILE`: Shop account is suspended because some mandatory fields are missing in its profile

Enum: "MANUAL"``, "PENDING_APPROVAL"``, "INCOMPLETE_PROFILE"``, "AUTOMATIC_SUSPENSION"`` |

### Ejemplo de Petición HTTP

```http
GET /api/account
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## A02 - Update shop information

### `PUT /api/account`

- **Código Mirakl:** `A02`
- **Método HTTP:** `PUT`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/stores/a02)

### Descripción y Especificación Técnica

**Description:** Depending on the operator's configuration, some fields might not be editable.

**Call Frequency:** Recommended usage: At each information updateMaximum usage: Once per day

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`A02_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `errors` | `array<A02_Response_200_Errors>` | List of errors encountered when updating the shop |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `errors.code` | `string` | Error code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `errors.field` | `string` | Name of the field on the input object. Can be composed, e.g.: address.zip_code |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `errors.message` | `string` | Error message |
| `updated` | `A02_Response_200_Updated` | Details of the modified shop |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `updated.address` | `A02_Response_200_Updated_Address` | Address of the shop |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `updated.channels` | `array` | List of the channel codes associated to the shop |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `updated.closed_from` | `string` | The start date of the closing of the shop |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `updated.closed_to` | `string` | The end date of the closing of the shop |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `updated.default_billing_information` | `A02_Response_200_Updated_DefaultBillingInformation` | The default billing information of the shop, used for invoicing and reporting purposes |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `updated.description` | `string` | Shop description |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `updated.email` | `string` | Shop email |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `updated.fax` | `string` | Shop fax |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `updated.is_professional` | `boolean` | Whether or not the shop is professional |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `updated.model` | `string` | Shop platform model, current possible values :

- `MARKETPLACE`
- `DROPSHIP`
- `ONE_CREDITOR`
Enum: "MARKETPLACE"``, "DROPSHIP"``, "ONE_CREDITOR"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `updated.payment_info` | `A02_Response_200_Updated_PaymentInfo` | Payment information of the shop |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `updated.payment_method_mandatory` | `boolean` | Payment method is mandatory |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `updated.pro_details` | `A02_Response_200_Updated_ProDetails` | Professional details of the shop

Use "default_billing_information" instead |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `updated.producer_identifiers` | `array<A02_Response_200_Updated_ProducerIdentifiers>` | List of shop’s producer identifiers per Extended Producer Responsibility (EPR) categories. Only available if the operator setting Activate data collection related to circular economy regulations is enabled. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `updated.recycling_policy` | `string` | Recycling policy of the shop - only available if the operator setting Activate data collection related to circular economy regulations has been enabled. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `updated.return_policy` | `string` | Return policy of the shop |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `updated.shipping` | `A02_Response_200_Updated_Shipping` | Shop shipping configuration |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `updated.shipping_country` | `string` | Shipping country of the shop

Enum: "AFG"``, "ALA"``, "ALB"``, "DZA"``, "ASM"``, "AND"``, "AGO"``, "AIA"``, "ATA"``, "ATG"``, "ARG"``, "ARM"``, "ABW"``, "AUS"``, "AUT"``, "AZE"``, "BHS"``, "BHR"``, "BGD"``, "BRB"``, "BLR"``, "BEL"``, "BLZ"``, "BEN"``, "BMU"``, "BTN"``, "BOL"``, "BES"``, "BIH"``, "BWA"``, "BVT"``, "BRA"``, "IOT"``, "BRN"``, "BGR"``, "BFA"``, "BDI"``, "KHM"``, "CMR"``, "CAN"``, "CPV"``, "CYM"``, "CAF"``, "TCD"``, "CHL"``, "CHN"``, "CXR"``, "CCK"``, "COL"``, "COM"``, "COG"``, "COD"``, "COK"``, "CRI"``, "CIV"``, "HRV"``, "CUB"``, "CUW"``, "CYP"``, "CZE"``, "DNK"``, "DJI"``, "DMA"``, "DOM"``, "ECU"``, "EGY"``, "SLV"``, "GNQ"``, "ERI"``, "EST"``, "ETH"``, "FLK"``, "FRO"``, "FJI"``, "FIN"``, "FRA"``, "GUF"``, "PYF"``, "ATF"``, "GAB"``, "GMB"``, "GEO"``, "DEU"``, "GHA"``, "GIB"``, "GRC"``, "GRL"``, "GRD"``, "GLP"``, "GUM"``, "GTM"``, "GGY"``, "GIN"``, "GNB"``, "GUY"``, "HTI"``, "HMD"``, "VAT"``, "HND"``, "HKG"``, "HUN"``, "ISL"``, "IND"``, "IDN"``, "IRQ"``, "IRL"``, "IMN"``, "ISR"``, "ITA"``, "JAM"``, "JPN"``, "JEY"``, "JOR"``, "KAZ"``, "KEN"``, "KIR"``, "KOR"``, "KWT"``, "KGZ"``, "LAO"``, "LVA"``, "LBN"``, "LSO"``, "LBR"``, "LBY"``, "LIE"``, "LTU"``, "LUX"``, "MAC"``, "MKD"``, "MDG"``, "MWI"``, "MYS"``, "MDV"``, "MLI"``, "MLT"``, "MHL"``, "MTQ"``, "MRT"``, "MUS"``, "MYT"``, "MEX"``, "FSM"``, "MDA"``, "MCO"``, "MNG"``, "MNE"``, "MSR"``, "MAR"``, "MOZ"``, "MMR"``, "NAM"``, "NRU"``, "NPL"``, "NLD"``, "NCL"``, "NZL"``, "NIC"``, "NER"``, "NGA"``, "NIU"``, "NFK"``, "MNP"``, "NOR"``, "OMN"``, "PAK"``, "PLW"``, "PSE"``, "PAN"``, "PNG"``, "PRY"``, "PER"``, "PHL"``, "PCN"``, "POL"``, "PRT"``, "PRI"``, "QAT"``, "REU"``, "ROU"``, "RUS"``, "RWA"``, "BLM"``, "SHN"``, "KNA"``, "LCA"``, "MAF"``, "SPM"``, "VCT"``, "WSM"``, "SMR"``, "STP"``, "SAU"``, "SEN"``, "SRB"``, "SYC"``, "SLE"``, "SGP"``, "SXM"``, "SVK"``, "SVN"``, "SLB"``, "SOM"``, "ZAF"``, "SGS"``, "SSD"``, "ESP"``, "LKA"``, "SUR"``, "SJM"``, "SWZ"``, "SWE"``, "CHE"``, "TWN"``, "TJK"``, "TZA"``, "THA"``, "TLS"``, "TGO"``, "TKL"``, "TON"``, "TTO"``, "TUN"``, "TUR"``, "TKM"``, "TCA"``, "TUV"``, "UGA"``, "UKR"``, "ARE"``, "GBR"``, "USA"``, "UMI"``, "URY"``, "UZB"``, "VUT"``, "VEN"``, "VNM"``, "VGB"``, "VIR"``, "WLF"``, "YEM"``, "ZMB"``, "ZWE"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `updated.shop_additional_fields` | `array<A02_Response_200_Updated_ShopAdditionalFields>` | Additional fields of the shop |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `updated.shop_name` | `string` | Shop name |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `updated.specific_billing_informations` | `array<A02_Response_200_Updated_SpecificBillingInformations>` | The list of specific billing information of the shop, used for invoicing and reporting purposesApplies only when the shop is `professional` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `updated.web_site` | `string` | Shop website |

### Ejemplo de Petición HTTP

```http
PUT /api/account
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## A21 - Get shop statistics

### `GET /api/account/statistics`

- **Código Mirakl:** `A21`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/stores/a21)

### Descripción y Especificación Técnica

**Call Frequency:** Recommended usage: Once per dayMaximum usage: Once per day

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `periods` | `query` | No | List of periods using a comma (,) as a separator. Accepted values are `ALL_SINCE_BEGINNING`, `LAST_MONTH`, `LAST_THREE_MONTHS`, `LAST_SIX_MONTHS`, `LAST_YEAR`. If specified, only statistics for the given periods will be returned. If not, all statistics will be returned. |
| `channel_code` | `query` | No | The code of the channel to filter statistics on. If not specified, the overall statistics will be returned. |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`A21_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `approval_delay` | `array<A21_Response_200_ApprovalDelay>` | The average time period (in seconds) between when an order notification is sent to the shop and when the order is accepted. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `approval_delay.period` | `string` | The statistic period

Enum: "ALL_SINCE_BEGINNING"``, "LAST_MONTH"``, "LAST_THREE_MONTHS"``, "LAST_SIX_MONTHS"``, "LAST_YEAR"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `approval_delay.value` | `integer` | The statistic value |
| `approval_rate` | `array<A21_Response_200_ApprovalRate>` | The number of accepted order lines divided by the total number of accepted and rejected order lines. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `approval_rate.period` | `string` | The statistic period

Enum: "ALL_SINCE_BEGINNING"``, "LAST_MONTH"``, "LAST_THREE_MONTHS"``, "LAST_SIX_MONTHS"``, "LAST_YEAR"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `approval_rate.value` | `number` | The statistic value |
| `auto_refused_rate` | `array<A21_Response_200_AutoRefusedRate>` | The number of automatically rejected order lines divided by the total number of order lines submitted for approval. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `auto_refused_rate.period` | `string` | The statistic period

Enum: "ALL_SINCE_BEGINNING"``, "LAST_MONTH"``, "LAST_THREE_MONTHS"``, "LAST_SIX_MONTHS"``, "LAST_YEAR"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `auto_refused_rate.value` | `number` | The statistic value |
| `average_cart` | `array<A21_Response_200_AverageCart>` | Total of accepted order sales amount (tax included) divided by total accepted orders. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `average_cart.period` | `string` | The statistic period

Enum: "ALL_SINCE_BEGINNING"``, "LAST_MONTH"``, "LAST_THREE_MONTHS"``, "LAST_SIX_MONTHS"``, "LAST_YEAR"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `average_cart.value` | `number` | The statistic value |
| `average_cart_with_shipping` | `array<A21_Response_200_AverageCartWithShipping>` | Total of accepted order sales amount (tax included) with shipping divided by total accepted orders. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `average_cart_with_shipping.period` | `string` | The statistic period

Enum: "ALL_SINCE_BEGINNING"``, "LAST_MONTH"``, "LAST_THREE_MONTHS"``, "LAST_SIX_MONTHS"``, "LAST_YEAR"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `average_cart_with_shipping.value` | `number` | The statistic value |
| `cancelation_rate` | `array<A21_Response_200_CancelationRate>` | The number of accepted order lines with at least one cancelation divided by the total number of accepted order lines. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `cancelation_rate.period` | `string` | The statistic period

Enum: "ALL_SINCE_BEGINNING"``, "LAST_MONTH"``, "LAST_THREE_MONTHS"``, "LAST_SIX_MONTHS"``, "LAST_YEAR"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `cancelation_rate.value` | `number` | The statistic value |
| `channel` | `string` | Channel code. If no channel is specified in the query params, this field is null |
| `consecutive_refused_orders_count` | `array<A21_Response_200_ConsecutiveRefusedOrdersCount>` | Number of consecutive orders refused by the shop. Only present when the channelCode filter is not present. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `consecutive_refused_orders_count.period` | `string` | The statistic period

Enum: "ALL_SINCE_BEGINNING"``, "LAST_MONTH"``, "LAST_THREE_MONTHS"``, "LAST_SIX_MONTHS"``, "LAST_YEAR"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `consecutive_refused_orders_count.value` | `integer` | The statistic value |
| `evaluations_count` | `array<A21_Response_200_EvaluationsCount>` | Number of shop evaluations |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `evaluations_count.period` | `string` | The statistic period

Enum: "ALL_SINCE_BEGINNING"``, "LAST_MONTH"``, "LAST_THREE_MONTHS"``, "LAST_SIX_MONTHS"``, "LAST_YEAR"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `evaluations_count.value` | `integer` | The statistic value |
| `grade` | `array<A21_Response_200_Grade>` | Global grade of the shop |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `grade.period` | `string` | The statistic period

Enum: "ALL_SINCE_BEGINNING"``, "LAST_MONTH"``, "LAST_THREE_MONTHS"``, "LAST_SIX_MONTHS"``, "LAST_YEAR"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `grade.value` | `number` | The statistic value |
| `incident_rate` | `array<A21_Response_200_IncidentRate>` | The number of order lines with at least one incident divided by the total number of accepted order lines. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `incident_rate.period` | `string` | The statistic period

Enum: "ALL_SINCE_BEGINNING"``, "LAST_MONTH"``, "LAST_THREE_MONTHS"``, "LAST_SIX_MONTHS"``, "LAST_YEAR"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `incident_rate.value` | `number` | The statistic value |
| `last_updated_date` | `string` | Date and time when these statistics were last calculated. |
| `late_shipment_rate` | `array<A21_Response_200_LateShipmentRate>` | The number of orders shipped later than the shipping deadline divided by the total number of orders. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `late_shipment_rate.period` | `string` | The statistic period

Enum: "ALL_SINCE_BEGINNING"``, "LAST_MONTH"``, "LAST_THREE_MONTHS"``, "LAST_SIX_MONTHS"``, "LAST_YEAR"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `late_shipment_rate.value` | `number` | The statistic value |
| `offers_count` | `array<A21_Response_200_OffersCount>` | Total count of active offers of the shop. Only present when the channelCode filter is not present. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers_count.period` | `string` | The statistic period

Enum: "ALL_SINCE_BEGINNING"``, "LAST_MONTH"``, "LAST_THREE_MONTHS"``, "LAST_SIX_MONTHS"``, "LAST_YEAR"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `offers_count.value` | `integer` | The statistic value |
| `order_messages_response_delay` | `array<A21_Response_200_OrderMessagesResponseDelay>` | The average time period (in seconds) in which the shop responds to a customer's order-related message. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_messages_response_delay.period` | `string` | The statistic period

Enum: "ALL_SINCE_BEGINNING"``, "LAST_MONTH"``, "LAST_THREE_MONTHS"``, "LAST_SIX_MONTHS"``, "LAST_YEAR"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `order_messages_response_delay.value` | `integer` | The statistic value |
| `orders_count` | `array<A21_Response_200_OrdersCount>` | Total count of debited orders. Includes accepted orders for Pay on Delivery payment method. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders_count.period` | `string` | The statistic period

Enum: "ALL_SINCE_BEGINNING"``, "LAST_MONTH"``, "LAST_THREE_MONTHS"``, "LAST_SIX_MONTHS"``, "LAST_YEAR"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `orders_count.value` | `integer` | The statistic value |
| `refund_rate` | `array<A21_Response_200_RefundRate>` | The number of order lines with at least one refund divided by the total number of accepted order lines. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `refund_rate.period` | `string` | The statistic period

Enum: "ALL_SINCE_BEGINNING"``, "LAST_MONTH"``, "LAST_THREE_MONTHS"``, "LAST_SIX_MONTHS"``, "LAST_YEAR"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `refund_rate.value` | `number` | The statistic value |
| `return_rate` | `array<A21_Response_200_ReturnRate>` | The number of order lines with at least one return divided by the total number of returnable order lines. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_rate.period` | `string` | The statistic period

Enum: "ALL_SINCE_BEGINNING"``, "LAST_MONTH"``, "LAST_THREE_MONTHS"``, "LAST_SIX_MONTHS"``, "LAST_YEAR"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `return_rate.value` | `number` | The statistic value |
| `shipping_delay` | `array<A21_Response_200_ShippingDelay>` | The average time period (in seconds) in which an order with the "Awaiting shipment" status is shipped. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipping_delay.period` | `string` | The statistic period

Enum: "ALL_SINCE_BEGINNING"``, "LAST_MONTH"``, "LAST_THREE_MONTHS"``, "LAST_SIX_MONTHS"``, "LAST_YEAR"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shipping_delay.value` | `integer` | The statistic value |
| `shop_id` | `integer` | The identifier of the shop |
| `total_revenue` | `array<A21_Response_200_TotalRevenue>` | Total shop revenue |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `total_revenue.period` | `string` | The statistic period

Enum: "ALL_SINCE_BEGINNING"``, "LAST_MONTH"``, "LAST_THREE_MONTHS"``, "LAST_SIX_MONTHS"``, "LAST_YEAR"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `total_revenue.value` | `number` | The statistic value |
| `valid_tracking_rate` | `array<A21_Response_200_ValidTrackingRate>` | The number of orders with a valid tracking divided by the total number of orders minus orders having an uncovered shipment. Return null if Mirakl Delivery Manager is not activated |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `valid_tracking_rate.period` | `string` | The statistic period

Enum: "ALL_SINCE_BEGINNING"``, "LAST_MONTH"``, "LAST_THREE_MONTHS"``, "LAST_SIX_MONTHS"``, "LAST_YEAR"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `valid_tracking_rate.value` | `number` | The statistic value |

### Ejemplo de Petición HTTP

```http
GET /api/account/statistics
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## S30 - List shop's documents

### `GET /api/shops/documents`

- **Código Mirakl:** `S30`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/stores/s30)

### Descripción y Especificación Técnica

**Description:** You must specify at least one of the following parameters: `shop_ids`, `updated_since`

**Call Frequency:** Recommended usage: At each display of a page that includes documents from a store (for example: during the KYC process)Maximum usage: At each display of a page that includes documents from a store (for example: during the KYC process)

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`S30_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `shop_documents` | `array<S30_Response_200_ShopDocuments>` | Document details |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shop_documents.date_uploaded` | `string` | Document uploaded date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shop_documents.file_name` | `string` | Document file name |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shop_documents.id` | `integer` | Document identifier |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `shop_documents.type` | `string` | Document type code |
| `total_count` | `integer` | Total number of documents |

### Ejemplo de Petición HTTP

```http
GET /api/shops/documents
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## S32 - Upload business documents to associate with a shop

### `POST /api/shops/documents`

- **Código Mirakl:** `S32`
- **Método HTTP:** `POST`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/stores/s32)

### Descripción y Especificación Técnica

**Description:** Document filenames must be distinct and there can be only one file per document type.Only documents of the following types are supported: csv, doc, docx, gif, html, jpeg, latex, mp4, odp, odc, odg, ods, odt, pdf, png, pps, ppsx, ppt, pptx, quicktime, rtf, text, tiff, xls, xlsx, xml, zipYou can upload a maximum of 50 business documents for each shop. These documents are not order related documents.

**Call Frequency:** Recommended usage: At each business document upload to a shopMaximum usage: 50 business documents per call

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`S32_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `documents` | `array<S32_Response_200_Documents>` | List of error reports associated to each document in an error state |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `documents.errors` | `array<S32_Response_200_Documents_Errors>` | Errors about the input object |
| `errors_count` | `integer` | The number of documents in an error state |

### Ejemplo de Petición HTTP

```http
POST /api/shops/documents
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## S31 - Download documents for one or multiple shops

### `GET /api/shops/documents/download`

- **Código Mirakl:** `S31`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/stores/s31)

### Descripción y Especificación Técnica

**Description:** - It is mandatory to specify either the `shop_ids` or the `document_ids`.
- If a list of document identifiers is specified only these documents are downloaded.    - If more than one document id is specified, the documents will be wrapped in a ZIP archive
- If only one document id is specified the document will not be zipped

-     If no document identifiers is specified, all the shop documents will be downloaded.    Use a list of shop document type codes to retrieve specific types from your shop.    In this case, the output of the API will always be a ZIP archive even if there is only one document to retrieve.  
When documents are retrieved, they're wrapped into a ZIP archive except when only one document id is specified. The tree structure of this archive is as follow:

documents-timestamp.zip
|__ shop_id/
|   |__ image.png
|   |__ image(1).png
|   |__ foo.txt
Returns a `404` if at least one document id or one document type code is invalid

**Call Frequency:** Recommended usage: After each S30 call, when you want to download documents from a storeMaximum usage: After each S30 call, when you want to download documents from a store

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `document_ids` | `query` | No | A list of document identifiers (separated by a comma). It is mandatory to specify either the `shop_ids` or the `document_ids` |
| `type_codes` | `query` | No | A list of document type codes (separated by a comma) |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Ejemplo de Petición HTTP

```http
GET /api/shops/documents/download
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## S33 - Delete a shop document

### `DELETE /api/shops/documents/{document_id}`

- **Código Mirakl:** `S33`
- **Método HTTP:** `DELETE`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/stores/s33)

### Descripción y Especificación Técnica

**Call Frequency:** Recommended usage: At each document deletion from one storeMaximum usage: At each document deletion from one store

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `document_id` | `path` | **Sí** | Document identifier to delete |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `204` | No Content |

### Ejemplo de Petición HTTP

```http
DELETE /api/shops/documents/{document_id}
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

