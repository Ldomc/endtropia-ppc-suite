import assert from "node:assert/strict";
import test from "node:test";
import { auditIdentityCoherence } from "./fraudAuditor.ts";
import { analyzeStoreFraudRadar, isMarketplaceOriginOrder } from "./fraudRadar.ts";
import {
  areNamesSubstantiallyDifferent,
  type FraudOrderInput,
} from "./identityMatching.ts";

function makeFraudOrder(overrides: Partial<FraudOrderInput> = {}): FraudOrderInput {
  return {
    id: 1,
    woo_order_id: 5001,
    revenue: 650,
    currency: "EUR",
    status: "failed",
    customer_name: "María López García",
    customer_email: "maria@example.com",
    customer_phone: "+34 611 222 333",
    customer_dni: "12345678-A",
    customer_address: "Calle Mayor 10",
    customer_city: "Madrid",
    customer_ip: "88.10.20.30",
    ordered_at: "2026-11-18T10:00:00.000Z",
    ...overrides,
  };
}

test("areNamesSubstantiallyDifferent prevents false positives on same DNI or accent/surname variation", () => {
  assert.equal(
    areNamesSubstantiallyDifferent("Miriam Ramos", "Miriam Ramos Marín", null, null),
    false
  );
  assert.equal(
    areNamesSubstantiallyDifferent("Empresa SL", "Carlos Pérez", "12345678A", "12345678-a"),
    false
  );
  assert.equal(
    areNamesSubstantiallyDifferent("Steve Carrieri", "Jordi Francesc Meste", "11111111A", "22222222B"),
    true
  );
});

test("analyzeStoreFraudRadar detects multi-identity by public IP (approved improvement)", () => {
  const orders: FraudOrderInput[] = [
    makeFraudOrder({
      id: 1,
      woo_order_id: 101,
      customer_ip: "91.50.60.70",
      customer_phone: "600111111",
      customer_dni: "11111111A",
      customer_name: "Ana Torres",
    }),
    makeFraudOrder({
      id: 2,
      woo_order_id: 102,
      customer_ip: "91.50.60.70",
      customer_phone: "600222222",
      customer_dni: "22222222B",
      customer_name: "Luis Gómez",
    }),
  ];

  const radar = analyzeStoreFraudRadar(orders);
  const mismatch = radar.recentAlerts.find((a) => a.type === "IDENTITY_MISMATCH");
  assert.ok(mismatch);
  assert.match(mismatch.title, /Multi-Identidad IP/);
});

test("analyzeStoreFraudRadar detects rescue candidates and IP bot bursts", () => {
  const orders: FraudOrderInput[] = [
    makeFraudOrder({ id: 1, woo_order_id: 1, status: "failed", customer_ip: "80.1.1.1" }),
    makeFraudOrder({ id: 2, woo_order_id: 2, status: "cancelled", customer_ip: "80.1.1.1" }),
    makeFraudOrder({ id: 3, woo_order_id: 3, status: "failed", customer_ip: "80.1.1.1" }),
    makeFraudOrder({ id: 4, woo_order_id: 4, status: "failed", customer_ip: "80.1.1.1" }),
  ];

  const radar = analyzeStoreFraudRadar(orders);
  assert.equal(radar.rescueCount, 1);
  assert.ok(radar.recentAlerts.some((a) => a.type === "BOT_ATTACK"));
});

test("auditIdentityCoherence penalizes rapid bursts <60s even with matching DNI (approved improvement)", () => {
  const o1 = makeFraudOrder({ id: 1, woo_order_id: 10, ordered_at: "2026-11-18T10:00:00.000Z" });
  const o2 = makeFraudOrder({ id: 2, woo_order_id: 11, ordered_at: "2026-11-18T10:00:25.000Z" });
  const o3 = makeFraudOrder({ id: 3, woo_order_id: 12, ordered_at: "2026-11-18T10:00:50.000Z" });

  const burstAudit = auditIdentityCoherence(o1, [o2, o3]);
  assert.equal(burstAudit.isRapidBurst, true);
  assert.equal(burstAudit.riskLevel, "MEDIUM");
  assert.equal(burstAudit.trustScore, 55);

  const humanO2 = makeFraudOrder({ id: 2, woo_order_id: 11, ordered_at: "2026-11-18T10:12:00.000Z" });
  const humanAudit = auditIdentityCoherence(o1, [humanO2]);
  assert.equal(humanAudit.isRapidBurst, false);
  assert.equal(humanAudit.riskLevel, "LOW");
  assert.equal(humanAudit.trustScore, 100);
});

test("auditIdentityCoherence flags multi-DNI as HIGH risk with score 15", () => {
  const o1 = makeFraudOrder({ id: 1, woo_order_id: 20, customer_dni: "11111111A" });
  const o2 = makeFraudOrder({ id: 2, woo_order_id: 21, customer_dni: "99999999Z" });
  const audit = auditIdentityCoherence(o1, [o2]);
  assert.equal(audit.riskLevel, "HIGH");
  assert.equal(audit.trustScore, 15);
});

test("analyzeStoreFraudRadar catches name mismatch even when only one order has a DNI (SEC-07)", () => {
  const orders: FraudOrderInput[] = [
    makeFraudOrder({
      id: 1,
      woo_order_id: 301,
      customer_ip: "91.50.60.71",
      customer_phone: "600333333",
      customer_dni: "11111111A",
      customer_name: "Ana Torres",
    }),
    makeFraudOrder({
      id: 2,
      woo_order_id: 302,
      customer_ip: "91.50.60.71",
      customer_phone: "600333333",
      customer_dni: null,
      customer_name: "Roberto Márquez",
    }),
  ];

  const radar = analyzeStoreFraudRadar(orders);
  assert.ok(radar.recentAlerts.some((a) => a.type === "IDENTITY_MISMATCH"));
});

test("auditIdentityCoherence flags multiple shipping addresses even when DNI matches (SEC-07)", () => {
  const o1 = makeFraudOrder({
    id: 1,
    woo_order_id: 401,
    customer_address: "Calle Mayor 10",
    ordered_at: "2026-11-18T10:00:00.000Z",
  });
  const o2 = makeFraudOrder({
    id: 2,
    woo_order_id: 402,
    customer_address: "Avenida Diagonal 500",
    ordered_at: "2026-11-18T10:20:00.000Z",
  });
  const audit = auditIdentityCoherence(o1, [o2]);
  assert.equal(audit.riskLevel, "MEDIUM");
  assert.equal(audit.trustScore, 60);
});

test("analyzeStoreFraudRadar excludes marketplace orders and fraud-tagged leads from rescue", () => {
  assert.equal(isMarketplaceOriginOrder(makeFraudOrder({ first_platform: "PcComponentes" })), true);
  assert.equal(isMarketplaceOriginOrder(makeFraudOrder({ payment_method: "mirakl_mediamarkt" })), true);
  assert.equal(isMarketplaceOriginOrder(makeFraudOrder({ first_platform: "Google Organic" })), false);

  const orders: FraudOrderInput[] = [
    makeFraudOrder({
      id: 10,
      woo_order_id: 901,
      first_platform: "PcComponentes",
      customer_ip: "91.50.60.99",
      customer_email: "mkp@example.com",
    }),
    makeFraudOrder({
      id: 11,
      woo_order_id: 902,
      first_platform: "PcComponentes",
      customer_ip: "91.50.60.99",
      customer_email: "mkp@example.com",
    }),
    makeFraudOrder({
      id: 12,
      woo_order_id: 903,
      first_platform: "Directo",
      customer_email: "fraudster@example.com",
      customer_phone: "600999888",
      lead_status: "fraud",
    }),
    makeFraudOrder({
      id: 13,
      woo_order_id: 904,
      first_platform: "Directo",
      customer_email: "fraudster@example.com",
      customer_phone: "600999888",
      lead_status: "fraud",
    }),
  ];

  const radar = analyzeStoreFraudRadar(orders);
  assert.equal(radar.totalOrders, 2);
  assert.equal(radar.rescueCount, 0);
});
