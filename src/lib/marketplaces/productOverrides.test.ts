import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  channelSupportsCustomTitle,
  computeEffectiveChannelStock,
  isDefaultOverride,
  productOverrideInputSchema,
  sortChannelsForProductTab,
} from "./productOverrides.ts";

describe("productOverrideInputSchema", () => {
  it("normalizes empty strings to null, comma decimals, and rounds to 2 decimals", () => {
    const parsed = productOverrideInputSchema.parse({
      channel_key: "idealo",
      custom_title: "  iPhone 15 Pro 256GB  ",
      custom_price: "799,956",
      safety_stock: "3",
      publish_status: "published",
    });

    assert.deepEqual(parsed, {
      channel_key: "idealo",
      custom_title: "iPhone 15 Pro 256GB",
      custom_price: 799.96,
      safety_stock: 3,
      publish_status: "published",
    });
  });

  it("strips custom_title on Mirakl channels where OF01 CSV does not transmit titles", () => {
    const parsed = productOverrideInputSchema.parse({
      channel_key: "pccomponentes",
      custom_title: "Ignored title",
      custom_price: "499.90",
      safety_stock: 1,
      publish_status: "paused",
    });

    assert.equal(parsed.custom_title, null);
    assert.equal(parsed.custom_price, 499.9);
    assert.equal(parsed.publish_status, "paused");
    assert.equal(channelSupportsCustomTitle("mirakl"), false);
    assert.equal(channelSupportsCustomTitle("comparator_cpc"), true);
    assert.equal(channelSupportsCustomTitle("feed_ftp"), true);
  });

  it("normalizes blank fields to defaults suitable for clean deletion", () => {
    const parsed = productOverrideInputSchema.parse({
      channel_key: "kuantokusta",
      custom_title: "   ",
      custom_price: "",
      safety_stock: "",
      publish_status: "published",
    });

    assert.equal(isDefaultOverride(parsed), true);
  });

  it("rejects non-implemented channels, zero/negative price, and negative/decimal safety stock", () => {
    assert.equal(
      productOverrideInputSchema.safeParse({ channel_key: "amazon" }).success,
      false
    );
    assert.equal(
      productOverrideInputSchema.safeParse({ channel_key: "idealo", custom_price: 0 }).success,
      false
    );
    assert.equal(
      productOverrideInputSchema.safeParse({ channel_key: "idealo", custom_price: -10 }).success,
      false
    );
    assert.equal(
      productOverrideInputSchema.safeParse({ channel_key: "mediamarkt", safety_stock: -1 }).success,
      false
    );
    assert.equal(
      productOverrideInputSchema.safeParse({ channel_key: "mediamarkt", safety_stock: 1.5 }).success,
      false
    );
  });
});

describe("computeEffectiveChannelStock", () => {
  it("subtracts active reservations and safety stock and clamps at 0", () => {
    assert.equal(computeEffectiveChannelStock(10, 2, 3, "published"), 5);
    assert.equal(computeEffectiveChannelStock(4, 2, 5, "published"), 0);
  });

  it("forces 0 when paused or excluded regardless of physical stock", () => {
    assert.equal(computeEffectiveChannelStock(25, 0, 0, "paused"), 0);
    assert.equal(computeEffectiveChannelStock(25, 0, 0, "excluded"), 0);
  });
});

describe("sortChannelsForProductTab", () => {
  it("places fully active channels first, module-enabled/paused second, inactive last", () => {
    const ordered = sortChannelsForProductTab({
      idealo: { channel_key: "idealo", module_enabled: false, config_enabled: false },
      pccomponentes: { channel_key: "pccomponentes", module_enabled: true, config_enabled: false },
      mediamarkt: { channel_key: "mediamarkt", module_enabled: true, config_enabled: true },
      kuantokusta: { channel_key: "kuantokusta", module_enabled: true, config_enabled: true },
    });

    assert.deepEqual(
      ordered.map((c) => c.key),
      [
        "mediamarkt",
        "kuantokusta",
        "pccomponentes",
        "idealo",
        "carrefour",
        "phonehouse",
        "worten",
        "elcorteingles",
        "conforama",
        "decathlon",
        "pixmania",
        "google_shopping",
        "meta_catalog",
        "openai_feed",
        "backmarket",
      ]
    );
  });
});
