# SHEIN Open Platform — Webhooks y Notificaciones (`msgdoc`)

Fuentes oficiales:
- Doc `3000910` (`https://open.sheincorp.com/documents/msgdoc/detail/3000910`, act. `2025-02-12`)
- Guía técnica de Webhooks (`https://open.sheincorp.com/documents/system/3b13b1c5-525a-4758-a2b1-056bde083e2c`)

---

## 1. Transporte, Firma y Descifrado de Webhooks

- **Método:** `POST` al endpoint callback configurado (timeout de respuesta estricto de **1.5 segundos**; responder `2xx` de inmediato y encolar el procesado).
- **Cabeceras:**
  - `x-lt-openKeyId`: `openKeyId` del vendedor
  - `x-lt-eventCode`: código de evento (ej. `order-change`)
  - `x-lt-appid`: `appid` de desarrollador
  - `x-lt-timestamp`: timestamp en ms
  - `x-lt-signature`: firmado con **`appId` + `appSecretKey`** y el `requestURI` del callback (NO usar `openKeyId`+`secretKey` para verificar webhooks). Extraer `randomKey = sig.slice(0, 5)` y comparar firma exacta.
- **Body (`multipart/form-data`):** parámetro `eventData` cifrado en `AES/CBC/PKCS5Padding` (128-bit, primeros 16 bytes UTF-8 de `APP_SECRET_KEY`, IV `"space-station-de"`).
- **Política de reintentos:** Mensajes no-pedido reintentan **1 vez**; eventos de pedido reintentan **2 veces**, entre **30 min y 1 h** después.

### IPs Origen Oficiales de Push SHEIN (24 IPs)
```text
120.24.77.228, 8.129.229.113, 8.129.226.74, 8.129.9.82, 8.129.7.84, 47.106.180.122,
120.79.71.235, 47.112.201.95, 47.112.17.164, 47.106.77.136, 8.138.164.6, 8.134.140.235,
8.219.56.57, 8.219.138.159, 47.244.123.114, 8.210.12.12, 52.34.71.36, 44.229.47.182,
52.40.22.133, 34.208.2.54, 52.37.43.177, 100.20.197.247, 52.21.82.95, 44.218.161.133
```

---

## 2. Evento Enlazado: Product Receive Notification (`3000910`)

- **Evento:** `/product_document_receive_status_notice`
- **Propósito:** Notifica si SHEIN recibió correctamente el envío de creación/edición de producto (`spu_name`, `version`) y entrega los códigos generados (`document_sn`, `skc_name`, `sku_code`, `seller_sku`) o `failed_reason`.

```json
{
  "spu_name": "s23121872106",
  "version": "SPMP231218173254739",
  "received_success": true,
  "document_details": [
    {
      "document_sn": "SPMPA320231218041879",
      "skc_name": "ss2312187210636233",
      "sku_list": [
        { "sku_code": "I41y8oidji5y", "seller_sku": "ieu8o1231123y" }
      ]
    }
  ],
  "failed_reason": null
}
```

---

## 3. Catálogo Completo de los 26 Webhooks Oficiales

URL base de cada ficha: `https://open.sheincorp.com/documents/msgdoc/detail/{id}`

### Producto y Precios
| ID | Evento | Descripción |
| :--- | :--- | :--- |
| `3000910` | `/product_document_receive_status_notice` | Recepción de publicación/edición |
| `3001449` | `/product_document_audit_status_notice_all_channels` | Revisión de documento (todos los canales) |
| `3001450` | `/product_document_audit_status_notice` | Resultado de auditoría de producto |
| `3000912` | `/product_price_audit_status_notice` | Auditoría de cambio de precio |
| `3000804` | `/product_prices_abnormal_notice` | Alerta de precio anómalo |
| `3001792` | `/product_rrp_review_status_changed` | Cambio revisión RRP |
| `3001793` | `/product_rrp_validity_changed` | Cambio validez RRP |
| `3000848` | `/product_shelves_notice` | Alta/baja de producto en estantería |
| `3001061` | `/product_quota_change_notice` | Cambio de cuota de producto |
| `3001903` | `/product_delete_audit` | Revisión de borrado de producto |
| `3002022` | `/product_video_conversion_completed` | Conversión de vídeo completada |
| `3001104` | `/product_compliance_change_notice` | Cambio de cumplimiento/compliance |

### Pedidos, Logística y Postventa
| ID | Evento | Descripción |
| :--- | :--- | :--- |
| `3001442` | `/order_push_notice` | Sincronización de nuevo/cambio pedido |
| `3001461` | `/logistics_order_result_notice` | Resultado orden logística SHEIN |
| `3002066` | `/pickup_appointment_notice` | Notificación de cita de recogida |
| `3001082` | `/invoice_status_notice` | Notificación de factura CTE |
| `3000914` | `/return_order_push_notice` | Sincronización de pedido de devolución |
| `3002058` | `/aftersales_push_notice` | Notificación de orden postventa |

### Inventario, Órdenes de Compra y Autorización
| ID | Evento | Descripción |
| :--- | :--- | :--- |
| `3001048` | `/out_of_stock_notice` | Demanda por rotura de stock |
| `3001068` | `/inventory_warning_notice` | Alerta de inventario bajo por SKU |
| `3001967` | — | Aviso de orden de compra (Purchase Order) |
| `3001441` | — | Modificación de entrega |
| `3001765` | — | Previsión logística |
| `3001744` | — | Solicitud de devolución PO |
| `3001801` | — | Estado de devolución PO |
| `3001503` | `/authorization_change_notice` | Cambio de autorización OAuth de tienda |
