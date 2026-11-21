# Mirakl MMP API — Módulo: Promotions

> Documentación detallada con especificación de endpoints, parámetros de consulta, esquemas de datos JSON y ejemplos de integración.
> Total de endpoints documentados: **3**

## Índice de Operaciones

- [**PR01**: `GET /api/promotions`](#pr01-list-promotions) — PR01 - List promotions
- [**PR03**: `POST /api/promotions`](#pr03-create-a-promotion) — PR03 - Create a promotion
- [**PR04**: `PUT /api/promotions/{promotion_internal_id}`](#pr04-update-a-promotion) — PR04 - Update a promotion

---

## PR01 - List promotions

### `GET /api/promotions`

- **Código Mirakl:** `PR01`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/promotions/pr01)

### Descripción y Especificación Técnica

**Call Frequency:** Recommended usage: At each display of a promotions list page or on-promo offer detail page.Maximum usage: At each display of a promotions list page or on-promo offer detail page.
**Pagination:** This resource supports offset pagination (see documentation)

**Sort fields:** `sort` field can have the following values:- **startDate** (Default) - Sort by promotion activity start date (Newest first) (desc by default)
- **endDate** - Sort by promotion activity end date (Newest first) (desc by default)
- **dateCreated** - Sort by promotion creation date (Newest first) (desc by default)

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `ids` | `query` | No | A comma separated list of identifiers for a promotion |
| `types` | `query` | No | A comma separated list of types for a promotion [AMOUNT_OFF\|FREE_ITEMS\|PERCENTAGE_OFF\|REDUCED_UNIT_PRICE] |
| `states` | `query` | No | A comma separated list of states for a promotion [PENDING\|ACTIVE\|EXPIRED\|PENDING_APPROVAL\|REJECTED\|ALL] |
| `ending_after` | `query` | No | Returns promotions which ended or will end after this date |
| `starting_before` | `query` | No | Returns promotions which started or will start before this date |
| `date_created_from` | `query` | No | Filter promotion creation date lower limit |
| `date_created_to` | `query` | No | Filter promotion creation date upper limit |
| `last_request_date` | `query` | No | Last request date and time. We recommend using the differential mode along with the `states` parameter. |
| `locale` | `query` | No | The locale to filter the medias and the public descriptions with. If not specified, medias and public descriptions of all locales are returned.If specified, only the media and the public description matching the locale will be returned, or, if not exist, the one matching the platform default locale. |
| `trigger_offer_ids` | `query` | No | Promotion-triggering offer ids, separated by commas |
| `reward_offer_ids` | `query` | No | Promotion reward offer ids, separated by commas |
| `channel_codes` | `query` | No | Channel codes on which promotions apply, separated by commas |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`PR01_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `promotions` | `array<PR01_Response_200_Promotions>` | List of promotions |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `promotions.amount_off` | `number` | The amount off of the promotion. Only applicable when promotion is of type `AMOUNT_OFF`, null otherwise |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `promotions.application_to_cart` | `array<PR01_Response_200_Promotions_ApplicationToCart>` | If applicable, returns promo code associated to the promotion |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `promotions.campaign` | `PR01_Response_200_Promotions_Campaign` | Campaign information, if applicable |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `promotions.channels` | `array<PR01_Response_200_Promotions_Channels>` | Channels on which the promotion is applied. If none, promotion applied on all channels |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `promotions.customer_group_ids` | `array` | The customer groups on which the promotion is applied. If none, promotion applies to all customer groups. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `promotions.customer_organization_ids` | `array` | The customer organizations on which the promotion is applied. If none, promotion applies to all customer organizations. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `promotions.date_created` | `string` | Creation date of the promotion |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `promotions.end_date` | `string` | End date of the promotion period of activity |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `promotions.free_items_quantity` | `integer` | The free item target quantity of the promotion. Only applicable when promotion is of type `FREE_ITEMS`, null otherwise |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `promotions.internal_description` | `string` | Internal description of the promotion, set by the shop |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `promotions.internal_id` | `string` | Promotion identifier |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `promotions.last_updated` | `string` | Last update date of the promotion |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `promotions.max_quantity_to_discount` | `integer` | Maximum quantity of items on which a percentage off discount applies. Only applicable when promotion is of type PERCENTAGE_OFF, null otherwise |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `promotions.medias` | `array<PR01_Response_200_Promotions_Medias>` | The medias associated with this promotion, with the locales they apply to |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `promotions.percentage_off` | `number` | The percentage off of the promotion. Only applicable when promotion is of type `PERCENTAGE_OFF`, null otherwise |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `promotions.public_descriptions` | `array<PR01_Response_200_Promotions_PublicDescriptions>` | The public descriptions of the promotion, with the locales they apply to |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `promotions.reduced_unit_price` | `number` | The new offer’s unit price triggered by the promotion. Only applicable when promotion is of type `REDUCED_UNIT_PRICE`, null otherwise. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `promotions.reward_offer_ids` | `array` | Offers used as reward in the promotion, according to the requested reward_offer_ids |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `promotions.reward_on_purchased_items` | `boolean` | Specifies if the promotion's reward applies to purchased items or to a specific selection |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `promotions.start_date` | `string` | Start date of the promotion period of activity |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `promotions.state` | `string` | Promotion state

Enum: "ACTIVE"``, "PENDING"``, "PENDING_APPROVAL"``, "REJECTED"``, "EXPIRED"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `promotions.trigger_offer_ids` | `array` | Offers which trigger the promotion, according to the requested trigger_offer_ids |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `promotions.triggers` | `array<PR01_Response_200_Promotions_Triggers>` | Triggers of the promotion |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `promotions.type` | `string` | Promotion type

Enum: "AMOUNT_OFF"``, "FREE_ITEMS"``, "PERCENTAGE_OFF"``, "REDUCED_UNIT_PRICE"`` |
| `total_count` | `integer` | - |

### Ejemplo de Petición HTTP

```http
GET /api/promotions
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## PR03 - Create a promotion

### `POST /api/promotions`

- **Código Mirakl:** `PR03`
- **Método HTTP:** `POST`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/promotions/pr03)

### Descripción y Especificación Técnica

**Call Frequency:** Maximum usage: Once per minute
**Read More:** - More context

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `201` | Created |

### Ejemplo de Petición HTTP

```http
POST /api/promotions
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## PR04 - Update a promotion

### `PUT /api/promotions/{promotion_internal_id}`

- **Código Mirakl:** `PR04`
- **Método HTTP:** `PUT`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/promotions/pr04)

### Descripción y Especificación Técnica

**Call Frequency:** Maximum usage: Once per minute
**Read More:** - More context

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `promotion_internal_id` | `path` | **Sí** | Promotion internal identifier |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Ejemplo de Petición HTTP

```http
PUT /api/promotions/{promotion_internal_id}
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

