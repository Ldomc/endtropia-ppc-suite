import test from "node:test";
import assert from "node:assert/strict";
import { groupChannelPills } from "./channelPills.ts";

test("groupChannelPills agrupa por producto, ordena error > omitido > publicado y añade motivo", () => {
  const grouped = groupChannelPills([
    { product_id: "p1", channel_key: "backmarket", sync_status: "synced", last_sync_error: null },
    { product_id: "p1", channel_key: "pccomponentes", sync_status: "error", last_sync_error: "EAN inválido" },
    { product_id: "p1", channel_key: "mediamarkt", sync_status: "omitted", last_sync_error: null },
    { product_id: "p2", channel_key: "nuevo_canal", sync_status: "synced", last_sync_error: null },
  ]);

  assert.deepEqual(
    grouped["p1"]?.map((p) => p.code),
    ["Pc", "MM", "BM"]
  );
  assert.equal(grouped["p1"]?.[0]?.title, "PcComponentes: Error — EAN inválido");
  assert.equal(grouped["p2"]?.[0]?.code, "NU");
  assert.equal(grouped["p3"], undefined);
});
