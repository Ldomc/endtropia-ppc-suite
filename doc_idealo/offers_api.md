# Idealo Partner Web Service (PWS 2.0) — Especificación de Endpoints de la API

> Base URL de producción: `https://import.idealo.com`
> Todas las llamadas requieren la cabecera: `Authorization: Bearer <TU_ACCESS_TOKEN>`

## Índice de Operaciones
- [1. GET — Consultar Oferta](#1-get--consultar-oferta)
- [2. PUT — Crear o Actualizar Oferta Completa](#2-put--crear-o-actualizar-oferta-completa)
- [3. PATCH — Actualización Parcial (Stock / Precio / Plazo)](#3-patch--actualización-parcial-stock--precio--plazo)
- [4. DELETE — Eliminar una Oferta](#4-delete--eliminar-una-oferta)
- [5. DELETE All — Eliminar Todas las Ofertas](#5-delete-all--eliminar-todas-las-ofertas)

---

## 1. GET — Consultar Oferta

### `GET /shop/{shopId}/offer/{sku}`

Recupera los datos completos de una oferta específica de la tienda.

#### Parámetros de Ruta
| Parámetro | Tipo | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shopId` | `integer` | **Sí** | Identificador numérico de la tienda en Idealo |
| `sku` | `string` | **Sí** | Identificador único de producto del vendedor |

#### Ejemplo de Petición HTTP
```http
GET /shop/12345/offer/SKU-1001 HTTP/1.1
Host: import.idealo.com
Authorization: Bearer <TU_ACCESS_TOKEN>
Accept: application/json
```

#### Respuesta Exitosa (200 OK)
```json
{
  "sku": "SKU-1001",
  "title": "Smartphone 128GB 5G",
  "price": "599.00",
  "formerPrice": "649.00",
  "url": "https://mitienda.com/p/smartphone-128gb",
  "brand": "Samsung",
  "eans": ["8806091234567"],
  "delivery": "1-2 Werktage",
  "deliveryCosts": {
    "DHL": "4.99"
  },
  "fulfillmentType": "PARCEL_SERVICE",
  "conditionType": "NEW"
}
```

---

## 2. PUT — Crear o Actualizar Oferta Completa

### `PUT /shop/{shopId}/offer/{sku}`

Operación **idempotente**. Si el SKU no existe, lo crea; si ya existe, reemplaza todos sus atributos.

> ⚠️ **Importante:** El `sku` especificado en la URL de la ruta **debe coincidir exactamente** con el campo `"sku"` dentro del cuerpo JSON del request. En caso contrario, la API devolverá `400 Bad Request`.

#### Ejemplo de Petición HTTP
```http
PUT /shop/12345/offer/SKU-1001 HTTP/1.1
Host: import.idealo.com
Authorization: Bearer <TU_ACCESS_TOKEN>
Content-Type: application/json

{
  "sku": "SKU-1001",
  "title": "Smartphone 128GB 5G",
  "price": "599.00",
  "formerPrice": "649.00",
  "url": "https://mitienda.com/p/smartphone-128gb",
  "brand": "Samsung",
  "eans": ["8806091234567"],
  "delivery": "24-48 horas",
  "deliveryCosts": {
    "SEUR": "3.99"
  },
  "fulfillmentType": "PARCEL_SERVICE",
  "conditionType": "NEW"
}
```

#### Respuesta Exitosa
```http
HTTP/1.1 200 OK
```

---

## 3. PATCH — Actualización Parcial (Stock / Precio / Plazo)

### `PATCH /shop/{shopId}/offer/{sku}`

Permite actualizar únicamente campos específicos sin necesidad de enviar toda la ficha técnica (ideal para sincronización de stock y precios de alta frecuencia).

#### Ejemplo de Petición HTTP (Actualización de Precio y Disponibilidad)
```http
PATCH /shop/12345/offer/SKU-1001 HTTP/1.1
Host: import.idealo.com
Authorization: Bearer <TU_ACCESS_TOKEN>
Content-Type: application/json

{
  "sku": "SKU-1001",
  "price": "579.00",
  "delivery": "En stock (24h)"
}
```

#### Respuesta Exitosa
```http
HTTP/1.1 200 OK
```

---

## 4. DELETE — Eliminar una Oferta

### `DELETE /shop/{shopId}/offer/{sku}`

Elimina de forma permanente o retira de la comparación de Idealo la oferta especificada.

#### Ejemplo de Petición HTTP
```http
DELETE /shop/12345/offer/SKU-1001 HTTP/1.1
Host: import.idealo.com
Authorization: Bearer <TU_ACCESS_TOKEN>
Accept: application/json
```

#### Respuesta Exitosa
```http
HTTP/1.1 200 OK
```

---

## 5. DELETE All — Eliminar Todas las Ofertas

### `DELETE /shop/{shopId}/offer`

Operación **asíncrona** que elimina todas las ofertas activas de la tienda en Idealo.
Para evitar conflictos de concurrencia, las peticiones subsiguientes serán rechazadas con un código `409 Conflict` hasta que el borrado completo finalice.

#### Ejemplo de Petición HTTP
```http
DELETE /shop/12345/offer HTTP/1.1
Host: import.idealo.com
Authorization: Bearer <TU_ACCESS_TOKEN>
Accept: application/json
```

#### Respuesta Exitosa
```http
HTTP/1.1 202 Accepted
```

