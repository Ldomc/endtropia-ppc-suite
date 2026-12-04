// Endtropia Hub — Native Unit Tests for Mirakl OF61/AF01 Discovery & SSRF Custom URL Guard

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { MiraklMmpClient } from "./client.ts";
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
    assert.equal(
      resolveMiraklEffectiveBaseUrl("mediamarkt", "prod", {
        prod_api_url: "https://mediamarkt.de/api",
        test_api_url: "https://mediamarkt-sandbox.de",
      }),
      "https://mediamarkt.de"
    );
    assert.equal(
      resolveMiraklEffectiveBaseUrl("mediamarkt", "test", {
        prod_api_url: "https://mediamarkt.de",
        test_api_url: "https://mediamarkt-sandbox.de/extra",
      }),
      "https://mediamarkt-sandbox.de"
    );
  });
});

describe("Mirakl OF01 multipart import_mode", () => {
  it("sends import_mode inside multipart FormData without ?mode= query param", async () => {
    const originalFetch = globalThis.fetch;
    let capturedUrl = "";
    let capturedImportMode: FormDataEntryValue | null = null;

    globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
      capturedUrl = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      if (init?.body instanceof FormData) {
        capturedImportMode = init.body.get("import_mode");
      }
      return new Response(JSON.stringify({ import_id: 98765 }), { status: 201 });
    }) as typeof fetch;

    try {
      const client = new MiraklMmpClient({
        apiKey: "test-key",
        channelKey: "mediamarkt",
        environment: "prod",
      });
      const res = await client.uploadOffersCsv("sku;price\r\nA;10.00\r\n", "NORMAL");
      assert.equal(res.import_id, 98765);
      assert.equal(capturedUrl, "https://mediamarktsaturn.mirakl.net/api/offers/imports");
      assert.equal(capturedImportMode, "NORMAL");
    } finally {
      globalThis.fetch = originalFetch;
    }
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
