import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildChannelStateRows } from "./channelStateStore.ts";

describe("product_channel_states builder", () => {
  it("isolates synced and error states per channel_key without overwriting other channels", () => {
    const nowIso = "2026-11-29T12:00:00.000Z";
    const bmRows = buildChannelStateRows({
      storeId: "store-1",
      channelKey: "backmarket",
      exportedIds: ["p-1", "p-2"],
      productErrors: [{ productId: "p-3", reason: "Sin category_id BackMarket" }],
      nowIso,
    });

    const pcRows = buildChannelStateRows({
      storeId: "store-1",
      channelKey: "pccomponentes",
      exportedIds: ["p-3"],
      productErrors: [{ productId: "p-1", reason: "Estado sin mapear en PcComponentes" }],
      nowIso,
    });

    assert.equal(bmRows.length, 3);
    assert.equal(pcRows.length, 2);

    const bmP1 = bmRows.find((r) => r.product_id === "p-1");
    const pcP1 = pcRows.find((r) => r.product_id === "p-1");
    assert.equal(bmP1?.channel_key, "backmarket");
    assert.equal(bmP1?.sync_status, "synced");
    assert.equal(bmP1?.last_sync_error, null);

    assert.equal(pcP1?.channel_key, "pccomponentes");
    assert.equal(pcP1?.sync_status, "error");
    assert.equal(pcP1?.last_sync_error, "Estado sin mapear en PcComponentes");
  });
});
