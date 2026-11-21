# Mirakl MMP API — Módulo: Messages

> Documentación detallada con especificación de endpoints, parámetros de consulta, esquemas de datos JSON y ejemplos de integración.
> Total de endpoints documentados: **8**

## Índice de Operaciones

- [**M10**: `GET /api/inbox/threads/{thread_id}`](#m10-retrieve-a-thread) — M10 - Retrieve a thread
- [**M11**: `GET /api/inbox/threads`](#m11-list-all-threads) — M11 - List all threads
- [**M14**: `POST /api/inbox/threads`](#m14-create-a-thread-with-the-operator) — M14 - Create a thread with the operator
- [**M12**: `POST /api/inbox/threads/{thread_id}/message`](#m12-reply-to-a-thread) — M12 - Reply to a thread
- [**M13**: `GET /api/inbox/threads/{attachment_id}/download`](#m13-download-an-attachment) — M13 - Download an attachment
- [**OR43**: `POST /api/orders/{order_id}/threads`](#or43-create-a-thread-on-an-order) — OR43 - Create a thread on an order
- [**M01**: `GET /api/messages`](#m01-list-messages-linked-to-orders-and-offers) — M01 - List messages linked to orders and offers
- [**OR42**: `POST /api/orders/{order_id}/messages`](#or42-post-a-message-on-an-order) — OR42 - Post a message on an order

---

## M10 - Retrieve a thread

### `GET /api/inbox/threads/{thread_id}`

- **Código Mirakl:** `M10`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/messages/m10)

### Descripción y Especificación Técnica

**Call Frequency:** Recommended usage: Synchronous only - At each page that includes a message thread displayMaximum usage: Synchronous only - At each page that includes a message thread display

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `thread_id` | `path` | **Sí** | The identifier of the thread to retrieve. |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`M10_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `authorized_participants` | `array<M10_Response_200_AuthorizedParticipants>` | Thread authorized participantsThose are the participants who are authorized to join the thread. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `authorized_participants.display_name` | `string` | Participant display name |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `authorized_participants.id` | `string` | Participant idWhen `type` equals `OPERATOR`, no id will be returned. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `authorized_participants.type` | `string` | Participant type

Enum: "OPERATOR"``, "SHOP"``, "CUSTOMER"`` |
| `current_participants` | `array<M10_Response_200_CurrentParticipants>` | Thread current participantsThose are the participants who have actually participated in the thread, meaning that they are either sender or receivers of at least one message of the thread.These participants must be on the list of the `authorized_participants` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `current_participants.display_name` | `string` | Participant display name |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `current_participants.id` | `string` | Participant idWhen `type` equals `OPERATOR`, no id will be returned. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `current_participants.type` | `string` | Participant type

Enum: "OPERATOR"``, "SHOP"``, "CUSTOMER"`` |
| `customer_organization` | `M10_Response_200_CustomerOrganization` | Data related to the customer organization (B2B transactions) |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `customer_organization.display_name` | `string` | Customer organization name |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `customer_organization.id` | `string` | Customer organization id |
| `date_created` | `string` | Thread created date |
| `date_updated` | `string` | Thread updated date |
| `entities` | `array<M10_Response_200_Entities>` | Thread entities |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `entities.id` | `string` | Entity id |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `entities.label` | `string` | Entity label |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `entities.type` | `string` | Entity type |
| `id` | `string` | Thread id |
| `messages` | `array<M10_Response_200_Messages>` | Thread messages |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.attachments` | `array<M10_Response_200_Messages_Attachments>` | Message attachments |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.body` | `string` | Message body |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.date_created` | `string` | Message creation date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.from` | `M10_Response_200_Messages_From` | Message sender |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.id` | `string` | Message id |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.to` | `array<M10_Response_200_Messages_To>` | Message recipients |
| `metadata` | `M10_Response_200_Metadata` | Thread metadata |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `metadata.last_message_date` | `string` | Date of the last message |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `metadata.last_sender` | `M10_Response_200_Metadata_LastSender` | Last message sender |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `metadata.shop_reply_needed_since` | `string` | Date since the latest unanswered message awaiting a shop reply. Null when the shop has replied. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `metadata.total_count` | `integer` | Number of messages in the thread |
| `no_store_reply_needed` | `array<M10_Response_200_NoStoreReplyNeeded>` | Thread "no store reply needed" actions. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `no_store_reply_needed.date` | `string` | No store reply needed action date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `no_store_reply_needed.user_type` | `string` | Entity that operated "no store reply needed" action.

Enum: "OPERATOR"``, "SHOP"`` |
| `topic` | `M10_Response_200_Topic` | Thread topic |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `topic.type` | `string` | Topic type

Enum: "FREE_TEXT"``, "REASON_CODE"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `topic.value` | `string` | Topic value |

### Ejemplo de Petición HTTP

```http
GET /api/inbox/threads/{thread_id}
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## M11 - List all threads

### `GET /api/inbox/threads`

- **Código Mirakl:** `M11`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/messages/m11)

### Descripción y Especificación Técnica

**Description:** You may want to retrieve the threads linked to a specific entity, using both `entity_type` and `entity_id`.For example, to retrieve threads for an order, use `entity_type=MMP_ORDER&entity_id=my-order-1`.Available values for `entity_type` are:

- `MMP_ORDER`: for threads on product orders
- `MMP_OFFER`: for threads on offers
- `MPS_ORDER`: for threads on service orders
- `MPS_SERVICE`: for threads on services
- `SELLER_OPERATOR`: for threads between sellers and operator
This resource uses seek pagination. The default value for parameter `limit` is 50.

**Call Frequency:** Recommended usage: Synchronous only - At each page that includes an inbox displayMaximum usage: Synchronous only - At each page that includes an inbox display
**Pagination:** This resource supports seek pagination (see documentation)

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `entity_type` | `query` | No | Entity type to include in result (default: include all). Available values: MMP_ORDER, MMP_OFFER, MPS_ORDER, MPS_SERVICE, SELLER_OPERATOR |
| `entity_id` | `query` | No | Comma separated list of Entity id to include in result (default: include all). The entity_type must be specified to use this filter, otherwise an error 400 will be returned. Example of an entity_id query: entity_id=order1-A,order20-A,order13-A&entity_type=MMP_ORDER |
| `updated_since` | `query` | No | Retrieve threads modified at or after this date. |
| `with_messages` | `query` | No | True to include message details. Limited to the last 100 messages received on each thread. |
| `channel_codes` | `query` | No | List of the channel codes to filter with, using a comma (,) as a separator. If specified, only order messages linked to the given channels will be returned (Whatever the value of `entity_type`). Otherwise, messages will be returned regardless of their channels. |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`M11_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `data` | `array<M11_Response_200_Data>` | Page of data |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.authorized_participants` | `array<M11_Response_200_Data_AuthorizedParticipants>` | Thread authorized participantsThose are the participants who are authorized to join the thread. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.current_participants` | `array<M11_Response_200_Data_CurrentParticipants>` | Thread current participantsThose are the participants who have actually participated in the thread, meaning that they are either sender or receivers of at least one message of the thread.These participants must be on the list of the `authorized_participants` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.customer_organization` | `M11_Response_200_Data_CustomerOrganization` | Data related to the customer organization (B2B transactions) |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.date_created` | `string` | Thread created date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.date_updated` | `string` | Thread updated date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.entities` | `array<M11_Response_200_Data_Entities>` | Thread entities |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.id` | `string` | Thread id |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.messages` | `array<M11_Response_200_Data_Messages>` | Thread messages. Limited to the last 100 messages of the thread. Present if with_messages query parameter has been set to true |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.metadata` | `M11_Response_200_Data_Metadata` | Thread metadata |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.no_store_reply_needed` | `array<M11_Response_200_Data_NoStoreReplyNeeded>` | Thread "no store reply needed" actions. Present if "with_messages" query parameter has been set to true. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `data.topic` | `M11_Response_200_Data_Topic` | Thread topic |
| `next_page_token` | `string` | Token to access the next page. Absent if the current page is the last one. |
| `previous_page_token` | `string` | Token to access the previous page. Absent if the current page is the first one. |

### Ejemplo de Petición HTTP

```http
GET /api/inbox/threads
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## M14 - Create a thread with the operator

### `POST /api/inbox/threads`

- **Código Mirakl:** `M14`
- **Método HTTP:** `POST`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/messages/m14)

### Descripción y Especificación Técnica

**Description:** Create a thread with the operator and send a first message

**Call Frequency:** Recommended usage: Synchronous only - At each threadMaximum usage: Synchronous only - At each thread answer

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `201` | Created |

### Esquema del Payload de Respuesta JSON (`M12_Response_201`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `message_id` | `string` | Id of the message |
| `thread_id` | `string` | Id of the thread |

### Ejemplo de Petición HTTP

```http
POST /api/inbox/threads
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## M12 - Reply to a thread

### `POST /api/inbox/threads/{thread_id}/message`

- **Código Mirakl:** `M12`
- **Método HTTP:** `POST`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/messages/m12)

### Descripción y Especificación Técnica

**Description:** Maximum of 1000 messages on a thread

**Call Frequency:** Recommended usage: Synchronous only - At each thread answerMaximum usage: Synchronous only - At each thread answer

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `thread_id` | `path` | **Sí** | The ID of the thread to reply to. |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `201` | Created |

### Esquema del Payload de Respuesta JSON (`M12_Response_201`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `message_id` | `string` | Id of the message |
| `thread_id` | `string` | Id of the thread |

### Ejemplo de Petición HTTP

```http
POST /api/inbox/threads/{thread_id}/message
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## M13 - Download an attachment

### `GET /api/inbox/threads/{attachment_id}/download`

- **Código Mirakl:** `M13`
- **Método HTTP:** `GET`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/messages/m13)

### Descripción y Especificación Técnica

**Call Frequency:** Recommended usage: Synchronous only - At each message attachment downloadMaximum usage: Synchronous only - At each message attachment download

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `attachment_id` | `path` | **Sí** | The identifier of the attachment to retrieve. |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Ejemplo de Petición HTTP

```http
GET /api/inbox/threads/{attachment_id}/download
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OR43 - Create a thread on an order

### `POST /api/orders/{order_id}/threads`

- **Código Mirakl:** `OR43`
- **Método HTTP:** `POST`
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/messages/or43)

### Descripción y Especificación Técnica

**Description:** Each message has a 30 Megabyte size limit, regardless of the number of attachments in the message.

**Call Frequency:** Recommended usage: At each new thread posted on an orderMaximum usage: At each new thread posted on an order

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `order_id` | `path` | **Sí** | Identifier of the order on which the thread is created |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `201` | Created |

### Esquema del Payload de Respuesta JSON (`OR43_Response_201`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `message_id` | `string` | Id of the first message created on the thread |
| `thread_id` | `string` | Id of the created thread |

### Ejemplo de Petición HTTP

```http
POST /api/orders/{order_id}/threads
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## M01 - List messages linked to orders and offers

### `GET /api/messages`

- **Código Mirakl:** `M01`
- **Método HTTP:** `GET`
- **Estado:** ⚠️ *DEPRECATED*
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/messages/m01)

### Descripción y Especificación Técnica

**Deprecated endpoint:** This API is going to be permanently removed **on April 5 2027**, please use M10 and M11 instead.

**Description:** Returns messages received or sent to the shop. By default, returns only messages that are received by the shop.

**Call Frequency:** Recommended usage: Synchronous only - at each message list displayMaximum usage: Synchronous only - at each message list display
**Pagination:** This resource supports offset pagination (see documentation)

**Sort fields:** `sort` field can have the following values:- **dateCreated** (Default) - Sort by creation date (desc by default)

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `customer_id` | `query` | No | Returns messages concerned by this `customer_id` |
| `received` | `query` | No | -  If `TRUE`: returns only messages received by shop. -  If `FALSE`: returns only messages sent to the shop. |
| `order_id` | `query` | No | Order identifier |
| `offer_id` | `query` | No | Offer identifier |
| `start_date` | `query` | No | Start creation date for filtering |
| `end_date` | `query` | No | End creation date for filtering |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `200` | OK |

### Esquema del Payload de Respuesta JSON (`M01_Response_200`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `messages` | `array<M01_Response_200_Messages>` | List of messages |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.archived` | `boolean` | Will be removed in next version |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.body` | `string` | Message body |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.commercial_id` | `string` | Order commercial ID. Used only when retrieving messages of an order. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.date_created` | `string` | Message creation date |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.documents` | `array<M01_Response_200_Messages_Documents>` | Documents list |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.from_id` | `string` | Sender user identifier |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.from_name` | `string` | Sender user name |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.from_type` | `string` | Sender user type

Enum: "OPERATOR"``, "SHOP"``, "CUSTOMER"`` |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.id` | `integer` | Message identifier |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.offer_id` | `integer` | Identifier of offer : this value is not fixed and can changed after a long period |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.order_id` | `string` | Order ID. Used only when retrieving messages of an order. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.read` | `boolean` | Will be removed in next version |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.subject` | `string` | Message subject |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.to_customer_archived` | `boolean` | Will be removed in next version |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.to_customer_id` | `string` | Recipient customer ID |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.to_customer_name` | `string` | Recipient customer name |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.to_operator` | `boolean` | Indicates the message sent to operator. Used only when retrieving messages of an order. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.to_operator_archived` | `boolean` | Will be removed in next version |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.to_shop_archived` | `boolean` | Will be removed in next version |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.to_shop_id` | `integer` | Recipient shop ID |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.to_shop_name` | `string` | Recipient shop name |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `messages.visible` | `boolean` | States whether or not the message is visible (public). Only relevant for messages on offers and always null for messages on orders. |
| `total_count` | `integer` | Messages total count |

### Ejemplo de Petición HTTP

```http
GET /api/messages
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

## OR42 - Post a message on an order

### `POST /api/orders/{order_id}/messages`

- **Código Mirakl:** `OR42`
- **Método HTTP:** `POST`
- **Estado:** ⚠️ *DEPRECATED*
- **Enlace oficial portal:** [Ver en developer.mirakl.com](https://developer.mirakl.com/content/product/mmp/rest/seller/openapi3/messages/or42)

### Descripción y Especificación Técnica

**Deprecated endpoint:** This API will be removed in a future version. Use OR43 and M12 instead.

**Description:** Maximum of 1000 messages on a thread

**Call Frequency:** Recommended usage: At each new message posted on an orderMaximum usage: At each new message posted on an order
**Read More:** - More context

### Parámetros de Petición

| Parámetro | Ubicación | Obligatorio | Descripción |
| :--- | :---: | :---: | :--- |
| `order_id` | `path` | **Sí** | Order identifier |
| `shop_id` | `query` | No | Use this parameter when your user has access to several shops. If not specified, the shop_id from your default shop will be used. |

### Códigos de Respuesta HTTP

| Código | Descripción |
| :---: | :--- |
| `201` | Created |

### Esquema del Payload de Respuesta JSON (`OR42_Response_201`)

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `id` | `integer` | Identifier of the message created |

### Ejemplo de Petición HTTP

```http
POST /api/orders/{order_id}/messages
Host: your-instance.mirakl.net
Authorization: <TU_API_KEY>
Accept: application/json
```

---

