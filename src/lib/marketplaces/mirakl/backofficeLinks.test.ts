import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildMiraklBackofficeLinks } from "./backofficeLinks.ts";

describe("buildMiraklBackofficeLinks", () => {
  it("omits returns and links offers to /mmp/shop/offer on pccomponentes (7 links)", () => {
    const res = buildMiraklBackofficeLinks({
      channelKey: "pccomponentes",
      environment: "prod",
    });

    assert.equal(res.origin, "https://pccomponentes-prod.mirakl.net");
    assert.equal(res.links.length, 7);
    assert.equal(res.links.some((l) => l.id === "returns"), false);
    assert.equal(
      res.links.find((l) => l.id === "offers")?.href,
      "https://pccomponentes-prod.mirakl.net/mmp/shop/offer"
    );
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

  it("includes returns and offers (/mmp/shop/offer) on mediamarkt & carrefour (8 links)", () => {
    const mm = buildMiraklBackofficeLinks({
      channelKey: "mediamarkt",
      environment: "prod",
    });
    assert.equal(mm.links.length, 8);
    assert.equal(
      mm.links.find((l) => l.id === "returns")?.href,
      "https://mediamarktsaturn.mirakl.net/mmp/shop/return/all"
    );
    assert.equal(
      mm.links.find((l) => l.id === "offers")?.href,
      "https://mediamarktsaturn.mirakl.net/mmp/shop/offer"
    );

    const res = buildMiraklBackofficeLinks({
      channelKey: "carrefour",
      environment: "test",
      customApiUrl: "https://carrefoures-prod.mirakl.net/api/offers",
    });

    assert.equal(res.origin, "https://carrefoures-prod.mirakl.net");
    assert.equal(res.links.length, 8);
    assert.equal(
      res.links.find((l) => l.id === "incidents")?.href,
      "https://carrefoures-prod.mirakl.net/mmp/shop/incident"
    );
  });

  it("falls back safely to prod portal and omits returns on phonehouse (7 links)", () => {
    const res = buildMiraklBackofficeLinks({
      channelKey: "phonehouse",
      environment: "test",
      customApiUrl: "http://127.0.0.1:8080",
    });

    assert.equal(res.origin, "https://phonehousespain-prod.mirakl.net");
    assert.equal(res.links.length, 7);
    assert.equal(res.links.some((l) => l.id === "returns"), false);
    assert.equal(
      res.links.find((l) => l.id === "offers")?.href,
      "https://phonehousespain-prod.mirakl.net/mmp/shop/offer"
    );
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
