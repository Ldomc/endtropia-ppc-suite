// Endtropia Hub — Native Unit Tests for Mirakl OF61/AF01 Discovery & SSRF Custom URL Guard

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  parseAf01OfferFieldsResponse,
  parseOf61StatesResponse,
  recommendCsvProfileFromAf01,
  resolveMiraklEffectiveBaseUrl,
  validateCustomMiraklUrl,
} from "./platformDiscovery.ts";

describe("validateCustomMiraklUrl", () => {
  it("accepts clean HTTPS URLs and normalizes to origin", () => {
    assert.deepEqual(validateCustomMiraklUrl("https://api.marketplace.elcorteingles.es/extra/path"), {
      ok: true,
      url: "https://api.marketplace.elcorteingles.es",
    });
    assert.deepEqual(validateCustomMiraklUrl("   "), { ok: true, url: null });
    assert.deepEqual(validateCustomMiraklUrl(null), { ok: true, url: null });
  });

  it("blocks HTTP, embedded credentials, localhost, RFC1918 and link-local SSRF vectors", () => {
    for (const bad of [
      "http://worten-prod.mirakl.net",
      "https://user:pass@worten-prod.mirakl.net",
      "https://localhost:8443",
      "https://127.0.0.1",
      "https://192.168.1.40:54329",
      "https://10.0.0.1",
      "https://169.254.169.254",
      "https://hub.internal",
    ]) {
      assert.equal(validateCustomMiraklUrl(bad).ok, false, `Expected rejection for ${bad}`);
    }
  });
});

describe("resolveMiraklEffectiveBaseUrl", () => {
  it("uses validated custom URL override when provided, and fails closed without sandbox URL", () => {
    assert.equal(
      resolveMiraklEffectiveBaseUrl("decathlon", "test", "https://decathlon-preprod.mirakl.net/"),
      "https://decathlon-preprod.mirakl.net"
    );
    assert.throws(
      () => resolveMiraklEffectiveBaseUrl("decathlon", "test"),
      /no tiene URL Staging\/Test verificada/
    );
    assert.equal(
      resolveMiraklEffectiveBaseUrl("decathlon", "prod"),
      "https://marketplace-decathlon-eu.mirakl.net"
    );
  });
});

describe("OF61 & AF01 parsers (doc_mirakl/platform_settings.md)", () => {
  it("parses OF61 offer_states payload and ignores non-numeric entries", () => {
    const states = parseOf61StatesResponse({
      offer_states: [
        { code: "11", label: "Nuevo" },
        { code: 10, label: "Reacondicionado Excelente" },
        { code: "bad", label: "Ignorar" },
      ],
      total_count: 3,
    });
    assert.deepEqual(states, [
      { code: 11, label: "11 — Nuevo" },
      { code: 10, label: "10 — Reacondicionado Excelente" },
    ]);
  });

  it("parses AF01 OFFER fields and recommends matching CSV profile", () => {
    const fields = parseAf01OfferFieldsResponse({
      additional_fields: [
        { code: "canon", label: "Canon digital", type: "NUMERIC", required: true, entity: "OFFER" },
        { code: "tipo-iva", label: "Tipo IVA", type: "LIST", required: true, entity: "OFFER" },
        { code: "shop-note", label: "Nota tienda", type: "STRING", required: false, entity: "SHOP" },
      ],
    });
    assert.equal(fields.length, 2);
    assert.equal(fields[0]?.code, "canon");
    assert.equal(recommendCsvProfileFromAf01(fields), "es_fiscal");
    assert.equal(
      recommendCsvProfileFromAf01([{ code: "strike-price-type", label: "Strike", type: "LIST", required: false, entity: "OFFER" }]),
      "mediamarkt"
    );
    assert.equal(recommendCsvProfileFromAf01([]), "standard");
  });
});
