import assert from "node:assert/strict";
import test from "node:test";
import { buildOrderUpsertRow, incomingOrderSchema } from "./ordersIngest.ts";

test("incomingOrderSchema coerces string revenue from real conversion_update webhook", () => {
  const parsed = incomingOrderSchema.parse({
    event: "conversion_update",
    client_slug: "movilines",
    order_id: 84099,
    estado: "processing",
    revenue: "135",
    moneda: "EUR",
    customer_name: "Antonio Fernandez",
    customer_email: "antonio@example.com",
    customer_phone: "+34 627 636 562",
    customer_city: "Madrid",
    payment_method: "bizumredsys",
    payment_method_title: "Bizum",
  });

  assert.equal(parsed.order_id, 84099);
  assert.equal(parsed.revenue, 135);
  assert.equal(parsed.customer_city, "Madrid");
});

test("buildOrderUpsertRow preserves attribution on conversion_update", () => {
  const inserted = buildOrderUpsertRow(
    "store-movilines",
    incomingOrderSchema.parse({
      event: "conversion_insert",
      client_slug: "movilines",
      order_id: 84099,
      estado: "pending",
      revenue: 135,
      moneda: "EUR",
      first_platform: "Idealo",
      last_platform: "Directo",
      utm_source: "idealo",
      customer_ip: "88.1.2.3",
      days_to_purchase: 2.5,
    }),
    null
  );

  const updated = buildOrderUpsertRow(
    "store-movilines",
    incomingOrderSchema.parse({
      event: "conversion_update",
      client_slug: "movilines",
      order_id: 84099,
      estado: "processing",
      revenue: "135",
      moneda: "EUR",
      customer_phone: "34627636562",
      customer_city: "Madrid",
      payment_method: "bizumredsys",
      payment_method_title: "Bizum",
    }),
    inserted
  );

  assert.equal(updated.status, "processing");
  assert.equal(updated.first_platform, "Idealo");
  assert.equal(updated.last_platform, "Directo");
  assert.equal(updated.utm_source, "idealo");
  assert.equal(updated.customer_ip, "88.1.2.3");
  assert.equal(updated.days_to_purchase, 2.5);
  assert.equal(updated.customer_phone, "627636562");
  assert.equal(updated.customer_city, "Madrid");
  assert.equal(updated.payment_method_title, "Bizum");
});

test("buildOrderUpsertRow persists device_type and custom_fields", () => {
  const row = buildOrderUpsertRow(
    "store-movilines",
    incomingOrderSchema.parse({
      event: "conversion_insert",
      client_slug: "movilines",
      order_id: 84100,
      estado: "completed",
      revenue: 299,
      device_type: "mobile",
      custom_fields: { delivery_slot: "morning", company_vat: "B12345678" },
    }),
    null
  );

  assert.equal(row.device_type, "mobile");
  assert.deepEqual(row.custom_fields, {
    delivery_slot: "morning",
    company_vat: "B12345678",
  });
});
