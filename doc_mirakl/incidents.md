# Mirakl MMP API — Módulo: Incidents

> Documentación detallada con especificación de endpoints, parámetros de consulta, esquemas de datos JSON y ejemplos de integración.
> Total de endpoints documentados: **1**

## Índice de Operaciones

- [**OR64**: `PUT /api/orders/{order_id}/lines/{line}/resolve_incident`](#or64-mark-an-incident-as-resolved) — OR64 - Mark an incident as resolved

---

## OR64 - Mark an incident as resolved

### `PUT /api/orders/{order_id}/lines/{line}/resolve_incident`

- **Código Mirakl:** `OR64`
- **Método HTTP:** `PUT`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/incidents/or64)

### Descripción y Especificación Técnica

**Call Frequency:** Recommended usage: At each incident resolution on an order lineMaximum usage: At each incident resolution on an order line
**Read More:** - More context

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `order_id` | `path` | **Sí** | Order identifier |
| `line` | `path` | **Sí** | Order line identifier |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `204` | No Content |

### Ejemplo de Petición HTTP

```http
PUT /api/orders/{order_id}/lines/{line}/resolve_incident
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

