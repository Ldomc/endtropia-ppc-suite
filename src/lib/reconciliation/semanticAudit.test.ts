// Endtropia Hub — Native Unit Tests for Semantic Stock & Title Reconciliation (Isla 6B)

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  analyzeStoreReconciliation,
  detectTitleConditionIntent,
  extractStorageGb,
} from "./semanticAudit.ts";
import type { ReconciliationProductInput } from "./types.ts";

function makeProduct(overrides: Partial<ReconciliationProductInput> = {}): ReconciliationProductInput {
  return {
    id: "p-1",
    woo_product_id: 101,
    sku: "IPH15-256",
    ean: "0195949019524",
    title: "iPhone 15 256GB Negro",
    condition: "refurbished",
    product_type: "simple",
    regular_price: 750,
    stock_quantity: 5,
    stock_status: "instock",
    status: "publish",
    sync_status: "synced",
    last_sync_error: null,
    attributes: { pa_estado: "Excelente", pa_capacidad: "256 GB" },
    ...overrides,
  };
}

describe("extractStorageGb & detectTitleConditionIntent", () => {
  it("normalizes GB and TB storage capacities", () => {
    assert.equal(extractStorageGb("MacBook Pro 1TB Plata"), 1024);
    assert.equal(extractStorageGb("iPhone 14 Pro 128 GB"), 128);
    assert.equal(extractStorageGb("Cargador USB-C 20W"), null);
  });

  it("distinguishes como nuevo (refurbished) vs nuevo (new)", () => {
    assert.equal(detectTitleConditionIntent("iPhone 15 Como Nuevo 128GB"), "refurbished");
    assert.equal(detectTitleConditionIntent("iPhone 15 Grado B Reacondicionado"), "refurbished");
    assert.equal(detectTitleConditionIntent("iPhone 15 Nuevo Precintado"), "new");
    assert.equal(detectTitleConditionIntent("iPhone 15 256GB Azul"), null);
  });
});

describe("analyzeStoreReconciliation", () => {
  it("reports zero findings on clean catalog and skips variable parents", () => {
    const report = analyzeStoreReconciliation({
      storeId: "s-1",
      moduleEnabled: true,
      nowIso: "2026-11-27T12:00:00Z",
      products: [
        makeProduct(),
        makeProduct({ id: "var-1", product_type: "variable", stock_quantity: 0, stock_status: "outofstock", ean: null }),
      ],
      overrides: [],
      reservations: [],
    });
    assert.equal(report.auditedProducts, 1);
    assert.equal(report.findings.length, 0);
  });

  it("detects stock_status_drift, stale reservations, oversell risk, semantic title/capacity mismatches, missing EAN, and sync errors", () => {
    const report = analyzeStoreReconciliation({
      storeId: "s-1",
      moduleEnabled: true,
      nowIso: "2026-11-27T12:00:00Z",
      products: [
        makeProduct({ id: "p-drift-out", sku: "DRIFT1", stock_quantity: 4, stock_status: "outofstock" }),
        makeProduct({ id: "p-drift-in", sku: "DRIFT2", stock_quantity: 0, stock_status: "instock" }),
        makeProduct({
          id: "p-sem",
          sku: "SEM1",
          title: "iPhone 15 128GB Nuevo Precintado",
          condition: "refurbished",
          attributes: { pa_estado: "Bueno", pa_capacidad: "256GB" },
          ean: "bad",
          sync_status: "error",
          last_sync_error: "[MediaMarkt] Estado sin mapear",
        }),
      ],
      overrides: [],
      reservations: [
        {
          id: "res-stale",
          product_id: "p-drift-out",
          channel_key: "pccomponentes",
          quantity: 1,
          order_reference: "PCC-100",
          status: "reserved",
          expires_at: "2026-11-27T11:30:00Z",
          created_at: "2026-11-27T11:00:00Z",
        },
        {
          id: "res-over",
          product_id: "p-drift-out",
          channel_key: "mediamarkt",
          quantity: 6,
          order_reference: "MM-200",
          status: "reserved",
          expires_at: "2026-11-27T12:45:00Z",
          created_at: "2026-11-27T11:55:00Z",
        },
      ],
    });

    assert.equal(report.staleReservationsCount, 1);
    assert.equal(report.activeReservationsCount, 1);
    assert.ok(report.byCategory.stock_status_drift === 2);
    assert.ok(report.byCategory.oversell_risk === 1);
    assert.ok(report.byCategory.stale_reservation === 1);
    assert.ok(report.byCategory.semantic_title_mismatch === 2); // 128 vs 256 GB + Nuevo vs Bueno
    assert.ok(report.byCategory.missing_ean_or_sku === 1);
    assert.ok(report.byCategory.channel_sync_error === 1);
    assert.equal(report.findings[0]?.severity, "critical");
  });
});
