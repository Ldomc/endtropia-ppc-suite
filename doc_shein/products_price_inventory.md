# SHEIN Open Platform — Catálogo, Precios e Inventario

Todos los endpoints normales requieren las cabeceras:
`Content-Type: application/json`, `x-lt-openKeyId`, `x-lt-timestamp`, `x-lt-signature` (+ opcional `language` / `x-lt-language`).

---

## 1. Consulta Completa de Productos (`3001938`)

- **Endpoint:** `POST /open-api/goods/searchProduct`
- **Modos:** Self-operated, Fully-managed, Semi-managed, POP.
- **Request Body:**
  - `pageNum` (req, int ≥ 1), `pageSize` (req, int ≤ **10**)
  - Filtros opcionales combinados con AND (máx. **10** IDs cada uno): `categoryIds`, `spuNameList`, `skcNameList`, `skuCodeList`, `skcSupplierCodeList`, `supplierSkuList`, `skcShelfStatus` (`0` baja, `1` activo), `languageList` (máx. 5), `createTimeStart/End`, `updateTimeStart/End` (`yyyy-MM-dd HH:mm:ss`; `updateTime` excluye cambios de precio/stock).
- **Response (`info`):** `meta.count`, `data[]` a nivel SPU (`spuName`, `spuShelfStatus`, `categoryId`, `skcList[]` con `skcName`, `supplierCode`, `skcMainPicUrl`, `skcSiteShelfStatusList[]`, `activityLockList[]` con `priceLockType` `0`=desbloqueado / `1`=subida bloqueada / `2`=aviso, y `skuList[]` con `skuCode`, `supplierSku`, precios e inventario).

---

## 2. Actualización de Precios (`3002105`)

- **Endpoint:** `POST /open-api/openapi-business-backend/product/price/save`
- **Modos:** Self-operated · **Límite:** `40` QPS.
- **Body (`productPriceList[]`, máx. `100` ítems):**
  - `productCode` (req): `sku_code` de SHEIN.
  - `currencyCode` (req): `EUR`, `USD`, `MXN`, `BRL`, etc.
  - `site` (req): código de subsitio (ej. `shein-us`, obtenido en `/open-api/goods/query-site-list`).
  - `shopPrice` (req, double): precio base (máx. 2 decimales; entero en JPY).
  - `specialPrice` (opt, double): precio promocional. **Si se omite o va nulo, pasa a `0` y vende al `shopPrice`.**
  - `riseReason` (opt, string): `1` aumento de coste, `2` logística, `3` fin de evento, `4` otro, `5` ajuste logístico.
- **Respuesta (`info.data[]`):** `productCode`, `site`, `success`, `status` (`0` fallido, `1` aplicado, `2` pendiente de auditoría → escuchar webhook `/product_price_audit_status_notice`).
- **Restricción:** No enviar peticiones concurrentes de precio para distintos SKUs de un mismo SKC; agruparlos en la misma llamada.

---

## 3. Consulta de Inventario (`3001695`)

- **Endpoint:** `POST /open-api/stock/stock-query` (Todos los modos)
- **Body:** Pasar **exactamente una** lista (`skuCodeList`, `skcNameList` o `spuNameList`, máx. `100`); `warehouseType` (`1`=almacén prep. SHEIN, `2`=virtual semi-managed/self-op, `3`=virtual fully-managed — deprecado `2026-12-31`); `invType` (`PI`=físico SHEIN, `VI`=virtual vendedor, `JI`=JIT vendedor — tiene prioridad sobre `warehouseType`).
- **Response (`info[].goodsInventory[]`):** `spuName`, `skcName`, `skuList[]` (`skuCode`, `totalInventoryQuantity`, `totalLockedQuantity`, `totalTempLockQuantity`, `totalUsableInventory`, `totalTransitQuantity`, `warehouseInventoryList[]` por `warehouseCode`).

---

## 4. Actualización de Inventario v2 (`3001738`)

- **Endpoint:** `POST /open-api/stock/change-inventory/v2`
- **Modos:** Self-operated, Semi-managed · **Límite:** `50` QPS.
- **Aviso de ciclo de vida:** Reemplaza a `/open-api/gsp/goods/change-inventory` (que caduca el **2026-12-31**).
- **Body (`updateSkuInventoryQuantityRequests[]`, máx. `100` SKUs):**
  - `idempotencyKey` (req, string): clave idempotente de deduplicación.
  - `skuCode` (req, string): `skuCode` aprobado en SHEIN.
  - `invType` (req, string): `VI` (inventario virtual) o `JI` (JIT).
  - `warehouseCode` (opt, string): obligatorio en `VI` multi-almacén; omitir en `JI`.
  - `changeType` (req, string): `ADD`, `SUB` (máx. = disponible) o `OVERWRITE` (fija total = disponible + reservado + ocupado; no puede ser menor que reservado+ocupado).
  - `changeQuantity` (req, integer): entero positivo.
  - `changeReason` (opt, string).
- **Response:** `info.failedList[]` (`skuCode`, `code`, `reason`); array vacío = todo actualizado con éxito.

---

## 5. Árbol de Endpoints Relacionados (Prefijo `/open-api`)

- **Tienda:** `3001499` `/openapi-business-backend/query-store-info`
- **Producto:**
  - `3002111` `/goods/product/publishOrEdit` · `3002087` `/goods/product/partialEdit`
  - `3001589` / `3001380` `/goods/product/check-publish-permission` y `/check-edit-permission`
  - `3002088` `/goods/query-document-state` (estado de auditoría)
  - `3001239` `/openapi-business-backend/product/query`
  - `3002089` `/goods/modify-skc-shelf` · `3002090` `/goods/spu-info`
  - `3002091` `/goods/query-publish-fill-in-standard` · `3002092` `/goods/query-category-tree`
  - `3002110` `/goods/query-attribute-template` · `3001249` `/goods/query-site-list`
  - `3001900` `/goods/query-brand-list` · `3001901` `/goods/query-ip-list`
  - `3001360` `/goods/transform-pic` · `3001359` `/goods/upload-pic`
  - `3001486` `/goods/number-list` · borrado: `3001904` / `3001905` / `3001906`
- **Precio:** `3002105` `/openapi-business-backend/product/price/save` · `3001941` `/goods/update-cost` · RRP: `3001893`, `3002033`, `3001895`, `3001890`
- **Inventario:** `3002013` `/msc/warehouse/list` · `3001695` `/stock/stock-query` · `3001738` `/stock/change-inventory/v2` · `3001304` `/goods/stock-update` (SHEIN-Owned/Agency) · `3001305` `/goods/query-sku-sales`
