import test from "node:test";
import assert from "node:assert/strict";
import {
  computeIncidentSummary,
  createManualIncidentSchema,
  normalizeMiraklThread,
  replyThreadSchema,
  resolveReplyRecipients,
} from "./types.ts";

test("normalizeMiraklThread detecta awaiting_shop, incidencia por REASON_CODE y orden cronológico", () => {
  const normalized = normalizeMiraklThread({
    id: "thr-9001",
    date_created: "2026-11-28T10:00:00Z",
    date_updated: "2026-11-29T09:15:00Z",
    entities: [{ id: "ORD-5541-A", type: "MMP_ORDER", label: "Pedido ORD-5541-A" }],
    topic: { type: "REASON_CODE", value: "Producto defectuoso" },
    current_participants: [
      { id: "cust-1", type: "CUSTOMER", display_name: "Ana García" },
      { id: "shop-1", type: "SHOP", display_name: "Movilines" },
    ],
    metadata: {
      last_message_date: "2026-11-29T09:15:00Z",
      shop_reply_needed_since: "2026-11-29T09:15:00Z",
      total_count: 2,
    },
    messages: [
      {
        id: "m-2",
        body: "La pantalla no enciende al cargarlo.",
        date_created: "2026-11-29T09:15:00Z",
        from: { id: "cust-1", type: "CUSTOMER", display_name: "Ana García" },
      },
      {
        id: "m-1",
        body: "Hola, ¿puedes enviarnos foto del paquete?",
        date_created: "2026-11-28T12:00:00Z",
        from: { id: "shop-1", type: "SHOP", display_name: "Movilines" },
      },
    ],
  });

  assert.equal(normalized.external_thread_id, "thr-9001");
  assert.equal(normalized.external_order_id, "ORD-5541-A");
  assert.equal(normalized.customer_name, "Ana García");
  assert.equal(normalized.status, "awaiting_shop");
  assert.equal(normalized.is_incident, true);
  assert.equal(normalized.unread_count, 1);
  assert.equal(normalized.messages[0]?.external_message_id, "m-1");
  assert.equal(normalized.messages[1]?.external_message_id, "m-2");
});

test("resolveReplyRecipients prioriza cliente y cae a operador si no hay cliente", () => {
  const toCustomer = resolveReplyRecipients([
    { id: "shop-1", type: "SHOP", display_name: "Tienda" },
    { id: "cust-7", type: "CUSTOMER", display_name: "Luis" },
    { id: null, type: "OPERATOR", display_name: "PcComponentes" },
  ]);
  assert.deepEqual(toCustomer, [{ id: "cust-7", type: "CUSTOMER" }]);

  const toOperator = resolveReplyRecipients(
    [{ id: null, type: "OPERATOR", display_name: "PcComponentes" }],
    "OPERATOR"
  );
  assert.deepEqual(toOperator, [{ type: "OPERATOR" }]);
});

test("computeIncidentSummary y validaciones Zod funcionan correctamente", () => {
  const summary = computeIncidentSummary([
    { status: "awaiting_shop", is_incident: true },
    { status: "open", is_incident: false },
    { status: "resolved", is_incident: true },
  ]);
  assert.deepEqual(summary, { total: 3, awaitingShop: 1, openIncidents: 1, resolved: 1 });

  assert.equal(replyThreadSchema.safeParse({ body: "   " }).success, false);
  assert.equal(replyThreadSchema.safeParse({ body: "Enviamos reemplazo hoy." }).success, true);
  assert.equal(
    createManualIncidentSchema.safeParse({
      subject: "Retraso entrega SEUR",
      body: "Cliente reclama entrega tardía.",
    }).success,
    true
  );
});
