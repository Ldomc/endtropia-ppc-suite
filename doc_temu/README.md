# Documentación Oficial — Temu EU Partner Platform (Product Publishing API V3)

Referencia extraída de:
`https://partner-eu.temu.com/documentation?menu_code=7289390cfd724be4a196f11ebe45a896&sub_menu_code=78893f7b3c5c4249ab246ad2a1210e17`
Última actualización oficial: `2026-07-21`.

---

## 1. Interfaz V3 de Publicación de Producto: `temu.local.goods.v3.add`

### Ventajas Clave frente a V1/V2
- **Sin consulta previa del árbol de categorías:** Pasar string externo en `goodsBasic.extCatName` y Temu clasifica automáticamente.
- **Sin subida previa de imágenes:** Pasar URLs públicas directamente en `goodsCarouselImage`, `detailImage` y `skuList[].images`.
- **Sin plantillas previas de atributos/variaciones:** Enviar pares `{ name, value }` libres; Temu normaliza, enriquece y extrae cumplimiento/fabricante.
- **Valores por defecto automáticos:** Tiempo de preparación (`2 días`), plantilla de envío por defecto de tienda, peso/dimensiones (`100g`, `10x20x30 cm`) si se omiten.

### Esquema de Request (`temu.local.goods.v3.add`)
**Campos estrictamente obligatorios:** `externalGoodsId`, `goodsName`, `externalSkuId`, `images`, `basePrice`.

| Campo | Tipo | Req | Restricciones |
| :--- | :--- | :--- | :--- |
| `language` | OBJECT | No | Idioma preferido; autodetección si se omite |
| `goodsBasic.externalGoodsId` | STRING | **Sí** | Máx. 128 chars; único por tienda |
| `goodsBasic.goodsName` | STRING | **Sí** | Máx. 500 chars; limpia emojis/rich-text |
| `goodsBasic.extCatName` | STRING | No | Máx. 500 chars; ruta de categoría externa para autoclasificación |
| `goodsBasic.goodsDesc` | STRING | No | Máx. 10.000 chars |
| `goodsBasic.goodsCarouselImage` | STRING[] | No | Hasta 10 URLs |
| `goodsBasic.detailImage` | STRING[] | No | Hasta 50 URLs |
| `goodsBasic.productType` | INTEGER | No | `1` Normal, `2` Custom, `3` MTO, **`4` Second-hand / Reacondicionado** |
| `attributes[]` | OBJECT[] | No | Máx. 200 `{ name (<=128), value[] }` (`Brand`, `Origin`, y atributos de segunda mano) |
| `skuList[]` | OBJECT[] | **Sí** | Hasta 500 SKUs por producto |
| `skuList[].externalSkuId` | STRING | **Sí** | Máx. 128 chars; único por tienda |
| `skuList[].images` | STRING[] | **Sí** | Hasta 10 URLs |
| `skuList[].price.basePrice` | OBJECT | **Sí** | `{ amount: STRING, currency: STRING }` |
| `skuList[].price.listPrice` | OBJECT | No | `{ amount: STRING, currency: STRING }` |
| `skuList[].quantity` | LONG | **Sí** | Defecto `0` si se omite |
| `skuList[].packageInfo` | OBJECT | **Sí** | Strings numéricos sin unidades (`weight` g, `length`/`width`/`height` cm) |
| `skuList[].variations[]` | OBJECT[] | **Sí** | Máx. 5 pares `{ name (<=128), value (<=128) }` |
| `skuList[].barCode` | OBJECT | No | `{ barCodeType: "EAN" \| "UPC" \| "ISBN" \| "GTIN-14", barCodeId: STRING[] }` |
| `skuList[].references` | OBJECT | No | `{ code: { name, id } (soporta ASIN), note[] }` |

### Atributos para Reacondicionados / Segunda Mano (`productType: 4`)
- `Second-hand type`: `regular` (`Like New`, `Very Good`, `Good`, `Acceptable`, `Open Box`) | `collectible` o `luxury` (`Like New`, `Very Good`, `Good`, `Acceptable`).
- Coleccionables: `Grading Company` (`PSA` | `BGS` | `SGC` | `CGC`) + `Grade` (`1..10`, `Authentic`).

### Respuesta y Ciclo Asíncrono
- Éxito inicial: `success: true`, `errorCode: 1000000`, `result: { goodsId, externalGoodsId }`.
- Esperar ~**10 minutos** a que Temu enriquezca categoría/atributos y consultar estado mediante `bg.local.goods.list.query` o `temu.local.goods.list.retrieve` (`Draft` si falta algún atributo obligatorio vs `Incomplete` enviado a revisión).

---

## 2. Mapa de las 11 Secciones del Portal Temu EU Partner

1. **Authorization:** OAuth callback, `bg.open.accesstoken.create`, `bg.open.accesstoken.info.get`, `bg.local.mall.info.get`
2. **Product:** `temu.local.goods.v3.add`, `bg.local.goods.{cats.get,category.recommend,stock.edit,partial.update,update,detail.query,list.query,sale.status.set}`, `temu.local.goods.{attributes.edit,missing.attributes.get,list.retrieve,sku.list.retrieve,delete}`
3. **Price:** `bg.local.goods.priceorder.change.sku.price`, `temu.local.goods.{baseprice,recommendedprice}.query`
4. **Order:** `bg.order.{list.v2.get,detail.v2.get,shippinginfo.v2.get,decryptshippinginfo.get}`, `temu.order.amount.v3.query`
5. **Order Cancellation:** Consumer Initiated / Merchant Initiated
6. **Tax & Finance:** Finance overview, Download/Upload Invoice, VAT Report
7. **Fulfillment:** Self-Fulfilled Shipments, Buy-Shipping, Tracking, Co-Warehouse Fulfillment
8. **Return and Refund:** `temu.aftersales.*` & `bg.aftersales.*`
9. **Promotion:** `bg.promotion.activity.{query,goods.query,goods.enroll,goods.update}`
10. **Webhook:** `The event of webhook`, `bg.tmc.message.update`
11. **Ads:** `temu.searchrec.ad.*`
