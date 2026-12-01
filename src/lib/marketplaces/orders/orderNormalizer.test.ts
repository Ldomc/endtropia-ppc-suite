import assert from "node:assert/strict";
import test from "node:test";
import {
  buildWooCreateOrderPayload,
  extractMiraklNif,
  formatInsufficientStockTelegramHtml,
  normalizeKuantoKustaOrder,
  normalizeMiraklOrder,
  stripOrderIdSuffix,
} from "./orderNormalizer.ts";
import {
  KuantoKustaOrderAdapter,
  resolveKuantoKustaKmsBaseUrl,
} from "./kuantoKustaAdapter.ts";

test("stripOrderIdSuffix removes configured suffix safely without emptying value", () => {
  assert.equal(stripOrderIdSuffix("12345001", "001"), "12345");
  assert.equal(stripOrderIdSuffix("12345001", ""), "12345001");
  assert.equal(stripOrderIdSuffix("001", "001"), "001");
  assert.equal(stripOrderIdSuffix("998877", "001"), "998877");
});

test("normalizeMiraklOrder handles PcComponentes WAITING_ACCEPTANCE and NIF extraction", () => {
  const order = normalizeMiraklOrder(
    {
      order_id: "PCC-1001-A",
      order_state: "WAITING_ACCEPTANCE",
      created_date: "2026-11-26T10:00:00Z",
      currency_iso_code: "EUR",
      total_price: 299.9,
      customer: {
        firstname: "Ana",
        lastname: "López",
        billing_address: {
          firstname: "Ana",
          lastname: "López",
          street_1: "Calle Mayor 10",
          city: "Madrid",
          state: "Madrid",
          zip_code: "28001",
          country: "ES",
          phone: "600111222",
        },
        shipping_address: {
          firstname: "Ana",
          lastname: "López",
          street_1: "Calle Mayor 10",
          city: "Madrid",
          state: "Madrid",
          zip_code: "28001",
          country: "ES",
          phone: "600111222",
          additional_info: "Nif: 12345678Z",
        },
      },
      order_lines: [
        {
          order_line_id: "PCC-1001-A-1",
          offer_sku: "IP14-128-BLK",
          product_title: "iPhone 14 128GB",
          quantity: 2,
          price_unit: 149.95,
          price: 299.9,
          order_line_state: "WAITING_ACCEPTANCE",
        },
      ],
    },
    "pccomponentes",
    "PcComponentes"
  );

  assert.equal(order.action, "pending_acceptance");
  assert.equal(order.customerNif, "12345678Z");
  assert.equal(order.lines.length, 1);
  assert.equal(order.lines[0]?.lineTotal, 299.9);
  assert.equal(order.paymentMethod, "pccom_mirakl");
});

test("extractMiraklNif reads MediaMarkt mms-customer-tax-id and filters SHIPPING lines", () => {
  const raw = {
    order_id: "MM-2002-A",
    order_state: "SHIPPING",
    total_price: 450,
    order_additional_fields: [{ code: "mms-customer-tax-id", value: "B98765432" }],
    customer: {
      billing_address: { firstname: "Luis", lastname: "Gómez", street_1: "Av. Sol 2", city: "Sevilla", zip_code: "41001", country: "ES" },
      shipping_address: { firstname: "Luis", lastname: "Gómez", street_1: "Av. Sol 2", city: "Sevilla", zip_code: "41001", country: "ES" },
    },
    order_lines: [
      { order_line_id: "L1", offer_sku: "SKU-OK", quantity: 1, price: 450, order_line_state: "SHIPPING" },
      { order_line_id: "L2", offer_sku: "SKU-CANC", quantity: 1, price: 50, order_line_state: "CANCELED" },
    ],
  };

  assert.equal(extractMiraklNif(raw), "B98765432");
  const normalized = normalizeMiraklOrder(raw, "mediamarkt", "MediaMarkt");
  assert.equal(normalized.action, "ready_for_woo");
  assert.equal(normalized.lines.length, 1);
  assert.equal(normalized.lines[0]?.sku, "SKU-OK");

  const payload = buildWooCreateOrderPayload(normalized, [
    { product_id: 55, sku: "SKU-OK", title: "Prod", quantity: 1, subtotal: "450.00", total: "450.00" },
  ]);
  assert.ok(payload);
  assert.equal(payload.payment_method, "mmktsaturn_mirakl");
  assert.ok(payload.meta_data.some((m) => m.key === "_et_marketplace_order_id" && m.value === "MM-2002-A"));
  assert.ok(payload.meta_data.some((m) => m.key === "_billing_nif" && m.value === "B98765432"));
});

test("normalizeKuantoKustaOrder strips id_suffix, splits customerName and maps Approved", () => {
  const order = normalizeKuantoKustaOrder(
    {
      orderId: "KK-9001",
      orderState: "Approved",
      totalPrice: 199.5,
      createdAt: "2026-11-26T11:30:00Z",
      billingAddress: {
        customerName: "João Silva Pereira",
        address1: "Rua das Flores 12",
        city: "Porto",
        zipCode: "4000-001",
        country: "PT",
        contact: "910000111",
        vat: "245678901",
      },
      deliveryAddress: {
        customerName: "João Silva Pereira",
        address1: "Rua das Flores 12",
        city: "Porto",
        zipCode: "4000-001",
        country: "PT",
        contact: "910000111",
      },
      products: [
        { sellerProductId: "8421001", offerSku: "8421001", name: "Pixel 8", quantity: 1, price: 199.5 },
      ],
    },
    "001"
  );

  assert.equal(order.action, "ready_for_woo");
  assert.equal(order.customerNif, "245678901");
  assert.equal(order.billing?.first_name, "João");
  assert.equal(order.billing?.last_name, "Silva Pereira");
  assert.equal(order.lines[0]?.wooProductIdHint, 8421);
  assert.equal(order.lines[0]?.sku, "8421");
});

test("formatInsufficientStockTelegramHtml escapes HTML safely", () => {
  const order = normalizeKuantoKustaOrder({
    orderId: "KK-<1>",
    orderState: "WaitingApproval",
    totalPrice: 99,
    commission: { totalValue: 8.53 },
    deliveryAddress: {
      customerName: "Ana Costa",
      address1: "Rua Central 1",
      city: "Lisboa",
      zipCode: "1000-001",
      country: "PT",
      servicePoint: { id: "sp-1", name: "DHL Parcel Shop Chiado" },
    },
    products: [{ sellerProductId: "10", name: "Phone <Pro>", quantity: 2, price: 49.5 }],
  });
  assert.equal(order.action, "pending_acceptance");
  assert.equal(order.commissionTotal, 8.53);
  assert.equal(order.servicePointName, "DHL Parcel Shop Chiado");
  assert.ok(order.shipping?.address_2.includes("DHL: DHL Parcel Shop Chiado"));
  const html = formatInsufficientStockTelegramHtml({
    storeName: "Movilines & Co",
    order,
    shortages: [{ sku: "SKU<1>", title: "Phone <Pro>", requested: 2, available: 1, reason: "insufficient_stock" }],
  });
  assert.ok(html.includes("Movilines &amp; Co"));
  assert.ok(html.includes("KK-&lt;1&gt;"));
  assert.ok(html.includes("pedido: 2, disp.: 1"));
});

test("normalizeMiraklOrder maps Carrefour & PhoneHouse OR11 metadata and NIF cleanly", () => {
  const cfOrder = normalizeMiraklOrder(
    {
      order_id: "CF-3001-A",
      order_state: "SHIPPING",
      total_price: 399,
      customer: {
        billing_address: { firstname: "Lucía", lastname: "Ruiz", street_1: "Gran Vía 5", city: "Madrid", zip_code: "28013", country: "ES" },
        shipping_address: { firstname: "Lucía", lastname: "Ruiz", street_1: "Gran Vía 5", city: "Madrid", zip_code: "28013", country: "ES", additional_info: "Nif: 44556677K" },
      },
      order_lines: [{ order_line_id: "CF-L1", offer_sku: "SKU-CF", quantity: 1, price: 399, order_line_state: "SHIPPING" }],
    },
    "carrefour",
    "Carrefour"
  );
  assert.equal(cfOrder.paymentMethod, "carrefour_mirakl");
  assert.equal(cfOrder.sourceDomain, "carrefour.es");
  assert.equal(cfOrder.externalOrderMetaKey, "ID Pedido Carrefour");
  assert.equal(cfOrder.billing?.email, "no-reply@carrefour.es");
  assert.equal(cfOrder.customerNif, "44556677K");

  const phOrder = normalizeMiraklOrder(
    {
      order_id: "PH-4001-A",
      order_state: "WAITING_ACCEPTANCE",
      total_price: 249,
      customer: {
        billing_address: { firstname: "Carlos", lastname: "Sánchez", street_1: "Calle Colón 8", city: "Valencia", zip_code: "46004", country: "ES" },
        shipping_address: { firstname: "Carlos", lastname: "Sánchez", street_1: "Calle Colón 8", city: "Valencia", zip_code: "46004", country: "ES", additional_info: "Nif: 11223344M" },
      },
      order_lines: [{ order_line_id: "PH-L1", offer_sku: "SKU-PH", quantity: 1, price: 249, order_line_state: "WAITING_ACCEPTANCE" }],
    },
    "phonehouse",
    "PhoneHouse"
  );
  assert.equal(phOrder.action, "pending_acceptance");
  assert.equal(phOrder.paymentMethod, "phonehouse_mirakl");
  assert.equal(phOrder.sourceDomain, "phonehouse.es");
  assert.equal(phOrder.externalOrderMetaKey, "ID Pedido PhoneHouse");
  assert.equal(phOrder.billing?.email, "no-reply@phonehouse.es");
  assert.equal(phOrder.customerNif, "11223344M");

  const phPayload = buildWooCreateOrderPayload(phOrder, [
    { product_id: 88, sku: "SKU-PH", title: "Phone", quantity: 1, subtotal: "249.00", total: "249.00" },
  ]);
  assert.ok(phPayload);
  assert.equal(phPayload.payment_method, "phonehouse_mirakl");
  assert.ok(phPayload.meta_data.some((m) => m.key === "ID Pedido PhoneHouse" && m.value === "PH-4001-A"));
});

test("KuantoKustaOrderAdapter resolves prod/sandbox URLs, retries 429 and calls count/reasons/cancel", async () => {
  assert.equal(resolveKuantoKustaKmsBaseUrl("prod"), "https://seller.kuantokusta.pt");
  assert.equal(resolveKuantoKustaKmsBaseUrl("test"), "https://seller-sandbox.kuantokusta.pt");

  const originalFetch = globalThis.fetch;
  const calls: Array<{ url: string; method: string; body?: string }> = [];
  let countAttempt = 0;

  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    const method = init?.method ?? "GET";
    calls.push({ url, method, body: typeof init?.body === "string" ? init.body : undefined });

    if (url.endsWith("/api/kms/orders/count")) {
      countAttempt += 1;
      if (countAttempt === 1) {
        return new Response(JSON.stringify({ error: { code: "KMS0429" } }), {
          status: 429,
          headers: { "Retry-After": "1" },
        });
      }
      return new Response(JSON.stringify({ count: 14 }), { status: 200 });
    }
    if (url.includes("/api/kms/cancellation-reasons")) {
      return new Response(JSON.stringify([{ id: "R1", reason: "Out of stock" }]), { status: 200 });
    }
    if (url.endsWith("/api/kms/orders/KK-55/cancel") && method === "PATCH") {
      return new Response(null, { status: 200 });
    }
    return new Response("Not found", { status: 404 });
  }) as typeof fetch;

  try {
    const adapter = new KuantoKustaOrderAdapter({
      kmsApiKey: "kk-test-key",
      environment: "test",
      pageDelayMs: 0,
      max429RetryMs: 50,
    });
    assert.equal(await adapter.getOrdersCount(), 14);
    assert.equal(countAttempt, 2);
    const reasons = await adapter.getCancellationReasons();
    assert.deepEqual(reasons, [{ id: "R1", reason: "Out of stock" }]);
    await adapter.cancelOrder("KK-55", "R1");
    assert.ok(
      calls.some(
        (c) =>
          c.url.startsWith("https://seller-sandbox.kuantokusta.pt/api/kms/orders/KK-55/cancel") &&
          c.body === '{"reasonId":"R1"}'
      )
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
