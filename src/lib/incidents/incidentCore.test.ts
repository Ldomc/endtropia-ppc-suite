import test from "node:test";
import assert from "node:assert/strict";
import {
  formatBackMarketSavDate,
  normalizeBackMarketCareFolder,
} from "./backmarketSavNormalizer.ts";
import { validateReplyFileMeta } from "./replyFiles.ts";
import {
  computeIncidentSummary,
  createManualIncidentSchema,
  formatReplyWaitLabel,
  normalizeMiraklThread,
  replyThreadSchema,
  resolveReplyRecipients,
} from "./types.ts";

test("normalizeMiraklThread detecta awaiting_shop, incidencia por REASON_CODE y orden cronológico", () => {
  const normalized = normalizeMiraklThread({
    id: "thr-9001",
    date_created: "2026-11-28T10:00:00Z",
    date_updated: "2026-11-29T09:15:00Z",
    entities: [
      { id: "ORD-5541-A", type: "MMP_ORDER", label: "Pedido ORD-5541-A" },
      { id: "ORD-5541-A-1", type: "MMP_ORDER_LINE", label: "Línea 1" },
    ],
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
  assert.equal(normalized.order_line_id, "ORD-5541-A-1");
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
  const manual = createManualIncidentSchema.safeParse({
    subject: "Retraso entrega SEUR",
    body: "Cliente reclama entrega tardía.",
  });
  assert.equal(manual.success, true);
  if (manual.success) {
    assert.equal(manual.data.recipient_type, "CUSTOMER");
  }
});

test("formatReplyWaitLabel calcula SLA y urgencia correctamente", () => {
  const now = Date.parse("2026-12-05T12:00:00Z");
  assert.equal(formatReplyWaitLabel(null, now), null);
  assert.equal(formatReplyWaitLabel("fecha-invalida", now), null);
  assert.deepEqual(formatReplyWaitLabel("2026-12-05T11:35:00Z", now), {
    label: "< 1h",
    urgent: false,
  });
  assert.deepEqual(formatReplyWaitLabel("2026-12-05T08:00:00Z", now), {
    label: "4h",
    urgent: false,
  });
  assert.deepEqual(formatReplyWaitLabel("2026-12-04T20:00:00Z", now), {
    label: "16h",
    urgent: true,
  });
  assert.deepEqual(formatReplyWaitLabel("2026-12-03T10:00:00Z", now), {
    label: "2d",
    urgent: true,
  });
});

test("normalizeBackMarketCareFolder y formatBackMarketSavDate normalizan SAV correctamente", () => {
  assert.equal(formatBackMarketSavDate("2026-12-05T14:05:30Z"), "2026-12-05-14-05");
  assert.equal(formatBackMarketSavDate("invalida"), null);

  const openFolder = normalizeBackMarketCareFolder({
    id: 105_432_100,
    state: 0,
    client: { first_name: "Carlos", last_name: "Ruiz" },
    orderline: { id: 9981, order: 554433 },
    lines: [{ issues: [{ customerIssue: "Batería defectuosa" }] }],
    date_last_message: "2026-12-05T10:00:00Z",
    messages: [
      {
        id: 2,
        initiator: "CLIENT",
        message: "Adjunto foto del fallo.",
        date_creation: "2026-12-05T10:00:00Z",
        attachments: [{ id: 77, attachment: "https://www.backmarket.fr/files/foto.jpg" }],
      },
      {
        id: 1,
        initiator: "MERCHANT",
        message: "Hola Carlos, revisamos tu caso.",
        date_creation: "2026-12-04T09:00:00Z",
      },
    ],
  });

  assert.equal(openFolder.external_thread_id, "105432100");
  assert.equal(openFolder.entity_type, "BACKMARKET_SAV");
  assert.equal(openFolder.external_order_id, "554433");
  assert.equal(openFolder.order_line_id, "9981");
  assert.equal(openFolder.subject, "Batería defectuosa");
  assert.equal(openFolder.customer_name, "Carlos Ruiz");
  assert.equal(openFolder.status, "awaiting_shop");
  assert.equal(openFolder.messages[0]?.sender_type, "SHOP");
  assert.equal(openFolder.messages[1]?.sender_type, "CUSTOMER");
  assert.equal(openFolder.messages[1]?.attachments[0]?.name, "foto.jpg");

  const closedFolder = normalizeBackMarketCareFolder({
    id: 105_432_101,
    state: 9,
    messages: [],
  });
  assert.equal(closedFolder.status, "resolved");
  assert.equal(closedFolder.unread_count, 0);
});

test("validateReplyFileMeta restringe MIME, 3 MB y máx. 3 archivos", () => {
  assert.equal(
    validateReplyFileMeta([{ name: "factura.pdf", type: "application/pdf", size: 512_000 }]).ok,
    true
  );
  assert.equal(
    validateReplyFileMeta([{ name: "evil.svg", type: "image/svg+xml", size: 120 }]).ok,
    false
  );
  assert.equal(
    validateReplyFileMeta([{ name: "grande.png", type: "image/png", size: 4 * 1024 * 1024 }]).ok,
    false
  );
  assert.equal(
    validateReplyFileMeta([
      { name: "1.jpg", type: "image/jpeg", size: 100 },
      { name: "2.jpg", type: "image/jpeg", size: 100 },
      { name: "3.jpg", type: "image/jpeg", size: 100 },
      { name: "4.jpg", type: "image/jpeg", size: 100 },
    ]).ok,
    false
  );
});
