# Idealo Partner Web Service (PWS 2.0) — Referencia de Campos del Offer (Catálogo)

> Fuente oficial: [idealo.github.io/partner-web-service/docs/v2](https://idealo.github.io/partner-web-service/docs/v2/) + [schema.json](schema.json)

## Campos Requeridos vs Opcionales
Para publicar una oferta en Idealo, ciertos campos son obligatorios para el servicio de Comparador de Precios (`Price Comparison`), mientras que otros son obligatorios dependiendo de la categoría (por ejemplo, `eans` para electrónica o `kbas` para neumáticos/automoción).

## Formato de Precios
- En las peticiones HTTP (PUT/PATCH), el campo `price` se envía como **string con 2 decimales** (ej. `"12.80"` cumpliendo el regex `^\d{1,9}\.\d{2}$`).
- En el esquema JSON nativo (`schema.json`), los importes monetarios como `deposit` o `twoManHandlingFee` se representan en céntimos (enteros).

## Enums Clave (Condición, Estado y Logística)
- **`conditionType`**: Tipo de producto:
  - `NEW` — Nuevo
  - `AS_NEW` — Como nuevo (abierto/reacondicionado)
  - `REFURBISHED` — Reacondicionado certificado
  - `USED` — Usado / Segunda mano
- **`condition`**: Grado estético (especialmente útil si es usado/reacondicionado):
  - `EXCELLENT`
  - `VERY_GOOD`
  - `GOOD`
  - `ACCEPTABLE`
  - `UNDEFINED`
- **`fulfillmentType`**: Modalidad de entrega:
  - `PARCEL_SERVICE` — Paquetería estándar (SEUR, Correos, DHL, etc.)
  - `FREIGHT_FORWARDER` — Agencia de transporte pesado / paletería
  - `LETTER` — Envío postal / carta
  - `DOWNLOAD` — Descarga digital / software
  - `OTHER` — Otro método

## Tabla Completa de Campos de la Oferta

| Campo | Tipo | Obligatorio para Servicio | Obligatorio para Categoría | Ejemplo | Descripción |
| :--- | :---: | :---: | :---: | :--- | :--- |
| `sku` | `String` | **Price Comparison** | - | `"ABC-1322-2-17"` | A unique and shop specific identifier which can be chosen freely by the merchant. Please provide it without spaces otherwise, it will be rejected. Please note that this is also used in the URL so the rules for the URL Format apply. Recommendation is to use text only ([A-Z],[a-z],[0-9]) and underscores, dots and dashes. |
| `title` | `String` | **Price Comparison** | - | `"Canada Goose Carson down-jacket men, navy blue, Size: XXL"` | The title of the offer as shown at idealo. The title should contain relevant product attributes and be unique. |
| `price` | `String` | **Price Comparison** | - | `"177.99"` | The price of the offer. Please provide a positive price amount in the format ^d{1,9}.d{2}$. |
| `formerPrice` | `String` | **Price Comparison** | - | `"197.99"` | The original price of the offer before any price reduction is applied. The price will not be displayed on idealo.de but is required by us for price comparison purposes. Please provide a positive price amount in the format ^d{1,9}.d{2}$. |
| `url` | `String` | **Price Comparison** | - | `"http://example.com"` | The URL to the offer page in the merchant&#8217;s shop. For the URLs the RFC 3986 standard applies (urls have to start with https:// or http://). For product variants, please use parameterized URLs directing to the respective variant. |
| `basePrice` | `String` | - | - | `"1,99€ / 100g"` | The price per unit. Required for offers with labeling obligation. |
| `packagingUnit` | `Number` | - | - | `5` | The number of items comprising the offer. Required for multi-packs. |
| `voucherCode` | `String` | - | - | `"CAR10 (10% discount for any articles of the category tyres until Dec 31st!)"` | The code of the voucher applicable to the offer. The actual code has to be part of this field. Note: the price field needs to contain a discounted price. |
| `branchId` | `String` | **Required for local inventory offers.** | - | `"some-id-identifying-your-branch"` | The branch identifier of a shop in order to list an offer as local inventory at idealo. Please ensure that the SKU is globally unique across all branches. If a branchId is set the deliveryCosts must be LOCAL and/or PICKUP. |
| `brand` | `String` | - | - | `"Sony"` | The name of the brand/manufacturer. Providing the brand is importing for mapping an offer to the idealo product catalog. |
| `oens` | `Array` | - | - | `["VW,123 615 301", "BMW,876 647 9879"]` | The original replacement part number as provided by the car manufacturer. |
| `categoryPath` | `Array` | - | - | `["Clothes, Shoes &amp; Accessories &gt; Men's Clothing &gt; Shorts", "Men's Outdoor &gt; Shorts"]` | The offers category in the merchants shop. |
| `description` | `String` | - | - | `"Digital Camera EOS D5300 with 24 MP and optical Image stabilization, including telephoto lens"` | A short description of the offer. |
| `imageUrls` | `Array` | - | - | `["https://example.com/philips-hue-weiss-und-farbig-10w-e27.jpg", "https://example.com/produktbild_max/philips-hue-schwarz-10w-e27.jpg"]` | A list of image urls for the offer. The first one will be the main picture. Please use standard web formats (png or jpg). The RFC 3986 standard applies. |
| `eans` | `Array` | - | - | `["123456789012", "4006381333931"]` | A list of GTINs / EANs for the offer. |
| `hans` | `Array` | - | - | `["DMC-TZ10EB-K", "DMC-AB567C-J"]` | A list of manufacturer article numbers (HANs). Please provide the complete HANs. |
| `pzns` | `Array` | - | - | `["03919011", "06893269"]` | A list of "Pharmazentralnummern" (PZNs). Please provide valid PZNs. |
| `kbas` | `Array` | - | - | `["46988 205/55R16"]` | A KBA is a unique number that identifies a specific car type at "Kraftfahrt-Bundesamt". Those number consists of HSN and TSN. The KBA is used to identify the correct car spare parts. Please provide a list of valid KBAs for spare parts. |
| `merchantName` | `String` | **Price Comparison** | - | `"Example merchant"` | The name of the merchant is necessary if you are a marketplace. The correct merchant&#8217;s name. |
| `merchantId` | `String` | - | - | `"12345" or "merchant12x"` | The merchant Id is necessary if you are a marketplace. It has to be a unique identifier. The corresponding unique merchant id. |
| `paymentCosts` | `Object` | **Price Comparison** | - | `{"CASH_IN_ADVANCE": "0.00", "PAYPAL": "1.23", "INVOICE": "0.00", "CREDIT_CARD": "2.99"}` | A list of payment methods and corresponding costs. Please include all payment methods that are supported. Costs can be zero (0.00). At least one of CLICK_AND_BUY, CREDIT_CARD, CASH_IN_ADVANCE, CASH_ON_DELIVERY, DIRECT_DEBIT, GOOGLE_CHECKOUT, GIROPAY, INVOICE, MONEYBOOKERS, POSTAL_ORDER, POSTPAY, PAYPAL,PAYSAFECARD, SOFORTUEBERWEISUNG, AMAZON_PAYMENT, ECOTAX, ICLEAR, ELECTRONIC_PAYMENT_STANDARD, BIZUM. |
| `deliveryCosts` | `Object` | **Price Comparison** | - | `{"DHL": "4.90", "FEDEX": "6.90", "SPEDITION": "20.00"}` | A list of delivery types and corresponding costs. At least one of DEUTSCHE_POST, DHL, DHL_EXPRESS, DHL_GO_GREEN, DHL_PACKSTATION, DOWNLOAD, DPD, FEDEX, GERMAN_EXPRESS_LOGISTICS, GLS, GLS_THINK_GREEN, HERMES, PICK_POINT, SPEDITION, TNT, TRANS_O_FLEX, UPS. For offers that are listed as local inventory at least one of LOCAL or PICKUP must be given. |
| `deliveryComment` | `String` | - | - | `"Store pickup possible", "Shipping includes waste disposal"` | Further information about payment / shipping. |
| `delivery` | `String` | - | - | `"1-3 working days"` | Delivery time information for the offer. Please provide precise information. Imprecise phrases like "ready for shipment" or qualifying additions like "presumably" are disallowed. |
| `maxOrderProcessingTime` | `Number` | - | - | `1` | The maximum number of working days required to prepare the order before shipping. The minimum for this value is 1. Same-day shipping, i.e. a maxOrderProcessingTime of 0, can be implemented by transmitting a maxOrderProcessingTime of 1 and an additional configuration of the cut-off time in idealo business. |
| `freeReturnDays` | `Number` | - | - | `14` | The amount of days within free return is granted. |
| `fulfillmentType` | `String` | - | - | `"FREIGHT_FORWARDER"` | For a better representation of the possible delivery options, it is highly recommended to specify the shipping method. Allowed values: "FREIGHT_FORWARDER", "PARCEL_SERVICE", "DOWNLOAD", "LETTER". |
| `twoManHandlingFee` | `String` | - | - | `"20.00"` | Additional costs incl. VAT for the optional forwarding service "Delivery to the installation site". Please provide the fee in the format ^d{1,9}.d{2}$. Possible values (in EUR) are: - If "delivery to the installation site" is possible and free of charge, then the value 0.00 should be entered in this field. - If costs are incurred for "delivery to the installation site", then the corresponding numerical value must be entered. - If this field is left blank, it is assumed that the option "delivery to the installation site" is not applicable. |
| `disposalFee` | `String` | - | - | `"3.79"` | Additional costs incl. VAT for the optional service "old appliance collection". Please provide the fee in the format ^d{1,9}.d{2}$. Possible values (in EUR) are: - If "old appliance collection" is possible and free of charge, then the value 0.00 is to be entered in this field. - If costs are incurred for the "old appliance collection", then the corresponding numerical value is to be entered. - If this field is left blank, it is assumed that the option "old appliance collection" is not applicable. |
| `eec` | `String` | - | **Required for offers with labeling obligation.** | `"A+"+` | The energy label. Deprecated. Please use energyLabels instead. |
| `energyLabels[]` | `Array` | - | **Required for offers with labeling obligation.** | `[{ "efficiencyClass":"A","spectrum":"A-G","labelUrl":"http://www.example.com/label.jpg","dataSheetUrl":"http://www.example.com/datasheet.pdf","version":1}]` | A list of energy labels. |
| `energyLabels[].efficiencyClass` | `String` | - | **Required for offers with labeling obligation.** | `"A"` | Classification of the energy consumption according to EU regulations. Required for offers with labeling obligation. Allowed values if energyLabels[].version=1 : A, B, C, D, E, F, G Allowed values if energyLabels[].version=0 : A&#43;&#43;&#43;, A&#43;&#43;, A&#43;, A, B, C, D, E, F, G |
| `energyLabels[].spectrum` | `String` | - | **Required for offers with labeling obligation.** | `"A-G"` | The classification spectrum of the given product-category. Required for offers with labeling obligation. Allowed values if energyLabels[].version=1 : A, B, C, D, E, F, G Allowed values if energyLabels[].version=0 : A&#43;&#43;&#43;, A&#43;&#43;, A&#43;, A, B, C, D, E, F, G For a range: separated with - (minus) |
| `energyLabels[].fuelEfficiencyClass` | `String` | - | **Required for offers for tyres with labeling obligation.** | `"A"` | The applicable fuel efficiency class of the tyre according to Regulation (EU) 2020/740 (letter "A" to "E") |
| `energyLabels[].wetGripClass` | `String` | - | **Required for offers for tyres with labeling obligation.** | `"B"` | The applicable wet grip class of the tyre according to Regulation (EU) 2020/740 (letter "A" to "E") |
| `energyLabels[].externalRollingNoise` | `Number` | - | **Required for offers for tyres with labeling obligation.** | `71` | The external rolling noise measured value (N, in dB(A)) in decibels of the tyre according to Regulation (EU) 2020/740 |
| `energyLabels[].externalRollingNoiseClass` | `String` | - | **Required for offers for tyres with labeling obligation.** | `"B"` | The applicable external rolling noise class of the tyre according to Regulation (EU) 2020/740 (letter "A" to "C") |
| `energyLabels[].snowGrip` | `Boolean` | - | **Required for offers for tyres with labeling obligation.** | `true` | Indication of whether the tyre satisfies the minimum snow grip index values set out in UNECE Regulation No 117. |
| `energyLabels[].iceGrip` | `Boolean` | - | **Required for offers for tyres with labeling obligation.** | `false` | Indication of whether the tyre satisfies the relevant minimum ice grip index values. |
| `energyLabels[].labelUrl` | `String` | - | **Required for offers with labeling obligation.** | `"http://www.example.com/label.jpg"` | The image URL of the EEC-label. Please ensure that the image resolution is high enough, so the QR code can be scanned. Required for offers with labeling obligation. |
| `energyLabels[].dataSheetUrl` | `String` | - | **Required for offers with labeling obligation.** | `"http://www.example.com/datasheet.pdf"` | The URL of the EEC datasheet (PDF). Required for offers with labeling obligation. |
| `energyLabels[].version` | `Number` | - | - | `1` | Optional: This information helps idealo identifying the label version, to ensure that it is displayed correctly. 0 = old label version, 1 = new label version. Null if not applicable or present. |
| `deposit` | `String` | - | - | `"20.00"` | The deposit price. Required for offers with an obligatory deposit fee. Please provide the fee in the format ^d{1,9}.d{2}$. |
| `size` | `String` | - | - | `"medium", "52", "XL"` | The offers indication of the size. Please avoid abbreviations (eg. S/M/L) if possible. Please provide separate offers for each size variant. |
| `colour` | `String` | - | - | `"red", "yellow/black"` | The offers indication of colour. Please provide separate offers for each colour variant. A colour variant could also be a combination of several colours. |
| `gender` | `String` | - | - | `"female", "male"` | The offers indication of gender, if applicable. Please write out the gender if possible. Please provide separate offers for each gender variant. |
| `material` | `String` | - | - | `"80% cotton, 20% polyester"` | The offers indication of material. Required for offers with labeling obligation. Please provide separate offers for each material variant. |
| `replica` | `Boolean` | - | - | `true` | Indication whether this offer is a replica (as opposed to original). Allowed values: true / false. Omitting these fields is equivalent to false. |
| `used` | `Boolean` | - | - | `true` | Indication whether this offer is used (as opposed to new). Allowed values: true / false. Omitting these fields is equivalent to false. Deprecated, use conditionType and condition instead. |
| `conditionType` | `String` | - | - | `REFURBISHED` | Condition of article. Use in combination with condition . Allowed values: NEW, AS_NEW, REFURBISHED, USED. |
| `condition` | `String` | - | - | `EXCELLENT` | State the article is in. Use in combination with conditionType . Allowed values: EXCELLENT, VERY_GOOD, GOOD, ACCEPTABLE, UNDEFINED. |
| `download` | `Boolean` | - | - | `true` | Indicates whether this offer is downloadable (as opposed to physical goods). Allowed values: true / false. Omitting these fields is equivalent to false. |
| `dynamicProductAttributes` | `Object` | - | - | `{ "22337": ["6"], "19326": ["39"] }` | A list of product attributes specific to this offer (e.g. UK and EU shoe size). This information should help our users to find the offers relevant to their needs. Please provide separate offers for each variant. For a list of possible attribute names, please contact tam@idealo.de . |
