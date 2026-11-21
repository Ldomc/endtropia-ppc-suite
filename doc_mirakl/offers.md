# Mirakl MMP API — Módulo: Offers

> Total operaciones disponibles: **19**

## `POST /api/offers/imports` — OF01 - Import a file to create, update or delete offers

- **Código Mirakl:** `OF01`
- **Método HTTP:** `POST`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/of01)

---

## `GET /api/offers/imports` — OF04 - Get information and statistics about offer imports

- **Código Mirakl:** `OF04`
- **Método HTTP:** `GET`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/of04)

**Descripción:**
Call FrequencyRecommended usage: Every 5 minutesMaximum usage: Once per minuteRead MoreMore contextPaginationThis resource supports seek pagination (see documentation)Sort fieldssort field can have the following values:dateCreated (Default) - Sort by creation date (desc by default)

---

## `GET /api/offers/imports/{import}` — OF02 - Get information and statistics about an offer import

- **Código Mirakl:** `OF02`
- **Método HTTP:** `GET`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/of02)

**Descripción:**
Call FrequencyRecommended usage: After each OF01 call, every 5 minutesMaximum usage: Once per minuteRead MoreMore context

---

## `GET /api/offers/imports/{import}/error_report` — OF03 - Get the error report file for an offer import

- **Código Mirakl:** `OF03`
- **Método HTTP:** `GET`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/of03)

---

## `GET /api/offers` — OF21 - List offers of a shop

- **Código Mirakl:** `OF21`
- **Método HTTP:** `GET`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/of21)

**Descripción:**
Call FrequencyRecommended usage: On each shop's offers page viewMaximum usage: On each shop's offers page viewRead MoreIf the "Price approval" option is activated, read this pagePrice prioritization for Advanced PricingPaginationThis resource supports offset pagination (see documentation)Sort fieldssort field can have the following values:totalPrice (Default) - Sort by total price (asc by default)price - Sort by price, total price (asc by default)productTitle - Sort by product title, total price (asc by default)LocalizationThis resource supports locale parameter (see documentation)Localized output fields will be highlighted with an icon: 

---

## `POST /api/offers` — OF24 - Create, update, or delete offers

- **Código Mirakl:** `OF24`
- **Método HTTP:** `POST`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/of24)

---

## `GET /api/offers/{offer}` — OF22 - Get information about an offer

- **Código Mirakl:** `OF22`
- **Método HTTP:** `GET`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/of22)

**Descripción:**
Call FrequencyRecommended usage: At each offer page displayMaximum usage: At each offer page displayRead MoreIf the "Price approval" option is activated, read this pagePrice prioritization for Advanced PricingLocalizationThis resource supports locale parameter (see documentation)Localized output fields will be highlighted with an icon: 

---

## `POST /api/offers/export/async` — OF52 - Export offers CSV or JSON file asynchronously

- **Código Mirakl:** `OF52`
- **Método HTTP:** `POST`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/of52)

---

## `GET /api/offers/export/async/status/{tracking_id}` — OF53 - Poll the status of an asynchronous offer export (OF52)

- **Código Mirakl:** `OF53`
- **Método HTTP:** `GET`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/of53)

---

## `GET /dynamic-url/The+URL+is+retrieved+from+OF53+output/OF54` — OF54 - Retrieve offer files once asynchronous offer export is complete (OF52)

- **Código Mirakl:** `OF54`
- **Método HTTP:** `GET`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/of54)

---

## `GET /api/products/offers` — P11 - List offers for each given product

- **Código Mirakl:** `P11`
- **Método HTTP:** `GET`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/p11)

**Descripción:**
Call FrequencyRecommended usage: Every 1 minuteMaximum usage: 5 per minuteRead MoreIf the "Price approval" option is activated, read this pagePrice prioritization for Advanced PricingAdvanced Pricing in P11PaginationThis resource supports offset pagination (see documentation)Sort fieldssort field can have the following values:bestPrice (Default) - Sorts by product sku and then by total price, premium information, shop grade (asc by default)bestEvaluation - Sorts by product sku and then by shop grade, total price, premium information (asc by default)LocalizationThis resource supports locale parameter (see documentation)Localized output fields will be highlighted with an icon: 

---

## `POST /api/offers/pricing/imports` — PRI01 - Import a price file

- **Código Mirakl:** `PRI01`
- **Método HTTP:** `POST`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/pri01)

---

## `GET /api/offers/pricing/imports` — PRI02 - Get information and statistics about an offer pricing import

- **Código Mirakl:** `PRI02`
- **Método HTTP:** `GET`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/pri02)

**Descripción:**
Call FrequencyRecommended usage: After each PRI01 call, every 5 minutesMaximum usage: Once per minuteRead MoreImporting pricesPaginationThis resource supports seek pagination (see documentation)Sort fieldssort field can have the following values:dateCreated (Default) - Sort by creation date (desc by default)

---

## `GET /api/offers/pricing/imports/{import_id}/error_report` — PRI03 - Get the error report for a price import in CSV format

- **Código Mirakl:** `PRI03`
- **Método HTTP:** `GET`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/pri03)

---

## `POST /api/offers/stock/imports` — STO01 - Import a stock file

- **Código Mirakl:** `STO01`
- **Método HTTP:** `POST`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/sto01)

---

## `GET /api/offers/stock/imports/{import_id}/status` — STO02 - Get information and statistics about an offer stock import

- **Código Mirakl:** `STO02`
- **Método HTTP:** `GET`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/sto02)

**Descripción:**
Call FrequencyRecommended usage: After each STO01 call, every 5 minutesMaximum usage: Once every 15 secondsRead MoreMore context

---

## `GET /api/offers/stock/imports/{import_id}/error_report` — STO03 - Get the error report for a stock import in CSV format

- **Código Mirakl:** `STO03`
- **Método HTTP:** `GET`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/sto03)

---

## `GET /api/offers/{offer}/quantity` — OF26 - Get the quantity of stock available for an offer.

- **Código Mirakl:** `OF26`
- **Método HTTP:** `GET`
- **Estado:** ⚠️ *DEPRECATED*
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/of26)

---

## `GET /api/offers/export` — OF51 - Get offers CSV file

- **Código Mirakl:** `OF51`
- **Método HTTP:** `GET`
- **Estado:** ⚠️ *DEPRECATED*
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/offers/of51)

**Descripción:**
Deprecated endpoint

---

