# Mirakl MMP API — Módulo: Invoicing and Accounting

> Total operaciones disponibles: **12**

## `GET /api/document-request/requests` — DR11 - List accounting documents requests

- **Código Mirakl:** `DR11`
- **Método HTTP:** `GET`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/invoicing-and-accounting/dr11)

**Descripción:**
PaginationThis resource supports seek pagination (see documentation)Sort fieldssort field can have the following values:dateCreated (Default) - Sort by creation date (desc by default)

---

## `GET /api/document-request/{document_request_id}/lines` — DR12 - List lines of a document request

- **Código Mirakl:** `DR12`
- **Método HTTP:** `GET`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/invoicing-and-accounting/dr12)

**Descripción:**
PaginationThis resource supports seek pagination (see documentation)Sort fieldssort field can have the following values:dateCreated - Sort by creation date (asc by default)

---

## `GET /api/document-request/documents/download` — DR73 - Download accounting documents

- **Código Mirakl:** `DR73`
- **Método HTTP:** `GET`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/invoicing-and-accounting/dr73)

---

## `POST /api/document-request/documents/upload` — DR74 - Upload accounting documents

- **Código Mirakl:** `DR74`
- **Método HTTP:** `POST`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/invoicing-and-accounting/dr74)

---

## `POST /api/document-request/documents/confirm-issuance` — DR75 - Confirm accounting documents issuance

- **Código Mirakl:** `DR75`
- **Método HTTP:** `POST`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/invoicing-and-accounting/dr75)

---

## `GET /api/invoices` — IV01 - List accounting documents

- **Código Mirakl:** `IV01`
- **Método HTTP:** `GET`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/invoicing-and-accounting/iv01)

---

## `GET /api/invoices/{accounting_document_id}` — IV02 - Download an accounting document

- **Código Mirakl:** `IV02`
- **Método HTTP:** `GET`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/invoicing-and-accounting/iv02)

---

## `GET /api/seller-billing-cycles` — SBC11 - List seller billing cycles

- **Código Mirakl:** `SBC11`
- **Método HTTP:** `GET`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/invoicing-and-accounting/sbc11)

---

## `GET /api/sellerpayment/transactions_logs` — TL02 - List transaction lines

- **Código Mirakl:** `TL02`
- **Método HTTP:** `GET`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/invoicing-and-accounting/tl02)

---

## `POST /api/sellerpayment/transactions_logs/async` — TL03 - Export transaction lines JSON file asynchronously

- **Código Mirakl:** `TL03`
- **Método HTTP:** `POST`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/invoicing-and-accounting/tl03)

---

## `GET /api/sellerpayment/transactions_logs/async/status/{tracking_id}` — TL04 - Poll the status of an asynchronous transaction log export (TL03)

- **Código Mirakl:** `TL04`
- **Método HTTP:** `GET`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/invoicing-and-accounting/tl04)

---

## `GET /dynamic-url/The+URL+is+retrieved+from+TL04+output/TL05` — TL05 - Retrieve transaction logs files once asynchronous transaction logs export is complete (TL04)

- **Código Mirakl:** `TL05`
- **Método HTTP:** `GET`
- **Enlace Portal:** [Ver en Mirakl Developer](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/invoicing-and-accounting/tl05)

---

