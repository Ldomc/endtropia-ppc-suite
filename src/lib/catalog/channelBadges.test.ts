import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  formatChannelPillText,
  formatChannelStatusLabel,
  getChannelDisplayName,
  getChannelPillClasses,
  getChannelShortCode,
  getChannelStatusVariant,
} from "./channelBadges.ts";

describe("channelBadges formatting and styling helpers", () => {
  it("resolves short codes correctly for known and fallback channels", () => {
    assert.equal(getChannelShortCode("backmarket"), "BM");
    assert.equal(getChannelShortCode("pccomponentes"), "Pc");
    assert.equal(getChannelShortCode("mediamarkt"), "MM");
    assert.equal(getChannelShortCode("idealo"), "Id");
    assert.equal(getChannelShortCode("kuantokusta"), "KK");
    assert.equal(getChannelShortCode("google_shopping"), "GS");
    assert.equal(getChannelShortCode("meta_shop"), "Mt");
    assert.equal(getChannelShortCode("openai_shopping"), "AI");
    assert.equal(getChannelShortCode("unknown_channel"), "UN");
  });

  it("formats channel status labels correctly", () => {
    assert.equal(formatChannelStatusLabel("synced"), "OK");
    assert.equal(formatChannelStatusLabel("error"), "Err");
    assert.equal(formatChannelStatusLabel("omitted"), "Omit");
    assert.equal(formatChannelStatusLabel(null), "—");
    assert.equal(formatChannelStatusLabel(undefined), "—");
  });

  it("formats channel pill text correctly", () => {
    assert.equal(formatChannelPillText("backmarket", "synced"), "BM · OK");
    assert.equal(formatChannelPillText("pccomponentes", "error"), "Pc · Err");
    assert.equal(formatChannelPillText("idealo", "omitted"), "Id · Omit");
  });

  it("maps variants and styles reliably", () => {
    assert.equal(getChannelStatusVariant("synced"), "success");
    assert.equal(getChannelStatusVariant("error"), "error");
    assert.equal(getChannelStatusVariant("omitted"), "muted");
    assert.equal(getChannelStatusVariant("unknown"), "pending");

    assert.equal(getChannelPillClasses("success").includes("emerald"), true);
    assert.equal(getChannelPillClasses("error").includes("destructive"), true);
    assert.equal(getChannelPillClasses("muted").includes("muted"), true);
  });

  it("resolves human readable names", () => {
    assert.equal(getChannelDisplayName("backmarket"), "BackMarket");
    assert.equal(getChannelDisplayName("pccomponentes"), "PcComponentes");
    assert.equal(getChannelDisplayName("google_shopping"), "Google Shopping");
  });
});
