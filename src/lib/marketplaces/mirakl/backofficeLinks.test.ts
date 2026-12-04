import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildMiraklBackofficeLinks } from "./backofficeLinks.ts";

describe("buildMiraklBackofficeLinks", () => {
  it("builds all 8 operational and accounting deep-links from verified prod host", () => {
    const res = buildMiraklBackofficeLinks({
      channelKey: "pccomponentes",
      environment: "prod",
    });

    assert.equal(res.origin, "https://pccomponentes-prod.mirakl.net");
    assert.equal(res.links.length, 8);
    assert.equal(
      res.links.find((l) => l.id === "orders")?.href,
      "https://pccomponentes-prod.mirakl.net/mmp/shop/order/all"
    );
    assert.equal(
      res.links.find((l) => l.id === "billing")?.href,
      "https://pccomponentes-prod.mirakl.net/sellerpayment/shop/shop-billing-cycles"
    );
    assert.equal(
      res.links.find((l) => l.id === "transactions")?.href,
      "https://pccomponentes-prod.mirakl.net/sellerpayment/shop/transaction"
    );
  });

  it("uses SSRF-validated custom_api_url origin when provided and ignores path/query", () => {
    const res = buildMiraklBackofficeLinks({
      channelKey: "carrefour",
      environment: "test",
      customApiUrl: "https://carrefoures-prod.mirakl.net/api/offers",
    });

    assert.equal(res.origin, "https://carrefoures-prod.mirakl.net");
    assert.equal(
      res.links.find((l) => l.id === "incidents")?.href,
      "https://carrefoures-prod.mirakl.net/mmp/shop/incident"
    );
  });

  it("falls back safely to prod portal when test has no sandbox or custom url is unsafe", () => {
    const res = buildMiraklBackofficeLinks({
      channelKey: "phonehouse",
      environment: "test",
      customApiUrl: "http://127.0.0.1:8080",
    });

    assert.equal(res.origin, "https://phonehousespain-prod.mirakl.net");
    assert.equal(res.links.length, 8);
  });

  it("resolves per-environment prod_api_url and test_api_url from extraSettings", () => {
    const prodRes = buildMiraklBackofficeLinks({
      channelKey: "mediamarkt",
      environment: "prod",
      extraSettings: {
        prod_api_url: "https://mediamarktsaturn.mirakl.net",
        test_api_url: "https://mediamarkt-sandbox.mirakl.net",
      },
    });
    assert.equal(prodRes.origin, "https://mediamarktsaturn.mirakl.net");

    const testRes = buildMiraklBackofficeLinks({
      channelKey: "mediamarkt",
      environment: "test",
      extraSettings: {
        prod_api_url: "https://mediamarktsaturn.mirakl.net",
        test_api_url: "https://mediamarkt-sandbox.mirakl.net/path",
      },
    });
    assert.equal(testRes.origin, "https://mediamarkt-sandbox.mirakl.net");
  });

  it("returns empty links for non-Mirakl channels", () => {
    const res = buildMiraklBackofficeLinks({ channelKey: "backmarket" });
    assert.equal(res.origin, null);
    assert.deepEqual(res.links, []);
  });
});
