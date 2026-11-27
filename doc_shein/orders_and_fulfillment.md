# SHEIN Open Platform — Pedidos, Logística y Devoluciones

Todos los endpoints requieren las cabeceras estándar:
`Content-Type: application/json`, `x-lt-openKeyId`, `x-lt-timestamp`, `x-lt-signature`.

---

## 1. Listado de Pedidos (`3001921`)

- **Endpoint:** `POST /open-api/order/order-list`
- **Modos:** Self-operated, Semi-managed · **Límite:** `100` QPS.

### Request Body
| Campo | Tipo | Req | Detalles |
| :--- | :--- | :--- | :--- |
| `queryType` | integer | Sí | `1` = fecha de creación del pedido, `2` = fecha de actualización |
| `startTime` | string | Sí | Formato `yyyy-MM-dd HH:mm:ss` en **zona horaria UTC+8** |
| `endTime` | string | Sí | **Ventana máxima de 48 horas** respecto a `startTime` (máx. 10.000 resultados) |
| `page` | integer | Sí | Número de página |
| `pageSize` | integer | Sí | Tamaño de página: `1` a **`30`** |
| `orderStatus` | integer | No | `1` Pending processing, `2` Pending shipment, `3` Pending shein shipment, `4` Shipped, `5` Delivered, `6` User refunded, `7` Pending collection, `8` Reported damage, `9` Rejected |
| `queryOrderType` | integer | No | `1` Certified WH, `2` SHEIN WH, `3` Merchant WH, `4` All |

### Response Body (`info`)
- `count`: total de pedidos encontrados.
- `orderList[]`: `{ orderNo, orderStatus, orderCreateTime, orderUpdateTime }`.

---

## 2. Árbol de Endpoints de Pedidos, Logística y Postventa (`/open-api`)

- **Detalle y Direcciones:**
  - `3002102`: Query order detail (`/order/order-detail`) — líneas SKU, importes y `timeOutTime`
  - `3001924`: Export address (`/order/export-address`)
- **Envío y Logística:**
  - `3001916`: Express channel (`/order/express-channel`)
  - `3001274`: Upload express info (`/order/import-batch-multiple-express`)
  - `3001925`: Print express info (`/order/print-express-info`)
  - `3001923`: Sync invoice info (`/order/sync-invoice-info`)
  - `3002107`: Customer order logistics tracking (`/gsp/logistics-track`)
  - `3002101` / `3001815` / `3002106` / `3001918` / `3002103`: Almacén GSP, canales y envío online
- **Excepciones y Postventa:**
  - `3002104`: Confirm no stock (`/order/confirm-no-stock`)
  - `3001279` / `3001280`: Cancelar / Confirmar división de paquetes
  - `3002085` / `3002109`: After-sales order list & details (`/after-sales-order/list`, `/details`)
  - `3001281` / `3002108` / `3001283`: Return order list, details & sign return (`/return-order/list`, `/details`, `/sign-return-order`)
