import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CHANNEL_CATALOG } from "./channelCatalog.ts";
import {
  CHANNEL_UI_FAMILIES,
  getChannelUiFamily,
  isChannelContracted,
  partitionAndFilterChannels,
} from "./hubCatalog.ts";

describe("hubCatalog SaaS visibility and 3-family mapping", () => {
  it("maps internal ChannelFamily values into the 3 business UI families", () => {
    assert.deepEqual(
      CHANNEL_UI_FAMILIES.map((f) => f.label),
      ["Mirakl", "Feeds XML/IA", "APIs Propias"]
    );
    assert.equal(getChannelUiFamily("mirakl"), "mirakl");
    assert.equal(getChannelUiFamily("comparator_cpc"), "feeds_xml_ia");
    assert.equal(getChannelUiFamily("feed_ftp"), "feeds_xml_ia");
    assert.equal(getChannelUiFamily("catalog_feed"), "feeds_xml_ia");
    assert.equal(getChannelUiFamily("marketplace_api"), "apis_propias");
  });

  it("partitions strictly by implementedInHub && moduleEnabled === true", () => {
    const snapshots = {
      pccomponentes: { moduleEnabled: true, enabled: false },
      idealo: { moduleEnabled: true, enabled: true },
      mediamarkt: { moduleEnabled: false, enabled: false },
      amazon: { moduleEnabled: true, enabled: true }, // unimplemented must NEVER enter myChannels
    };

    const result = partitionAndFilterChannels(CHANNEL_CATALOG, snapshots);

    assert.deepEqual(
      result.myChannels.map((c) => c.key),
      ["idealo", "pccomponentes"]
    );
    assert.equal(result.counts.contracted, 2);
    assert.equal(result.counts.expand, CHANNEL_CATALOG.length - 2);
    assert.equal(
      result.expandChannels.some((c) => c.key === "mediamarkt"),
      true
    );
    assert.equal(
      result.expandChannels.some((c) => c.key === "amazon"),
      true
    );
    assert.equal(
      isChannelContracted(CHANNEL_CATALOG.find((c) => c.key === "mediamarkt")!, snapshots),
      false
    );
  });

  it("moves all channels to expandChannels when store has 0 enabled modules (movilines freeze)", () => {
    const result = partitionAndFilterChannels(CHANNEL_CATALOG, {});
    assert.equal(result.myChannels.length, 0);
    assert.equal(result.expandChannels.length, CHANNEL_CATALOG.length);
    assert.equal(result.counts.upcoming, 4); // fnac, amazon, miravia, wallapop
    assert.equal(result.counts.available, CHANNEL_CATALOG.length - 4);
  });

  it("filters by 3 UI families, search query, and request status", () => {
    const snapshots = {
      pccomponentes: { moduleEnabled: true, enabled: true },
      google_shopping: { moduleEnabled: true, enabled: true },
      backmarket: { moduleEnabled: false, enabled: false },
    };
    const requests = {
      amazon: { channelKey: "amazon" },
    };

    const miraklOnly = partitionAndFilterChannels(CHANNEL_CATALOG, snapshots, requests, {
      uiFamily: "mirakl",
    });
    assert.deepEqual(
      miraklOnly.myChannels.map((c) => c.key),
      ["pccomponentes"]
    );
    assert.equal(
      miraklOnly.expandChannels.every((c) => c.family === "mirakl"),
      true
    );

    const feedsByQuery = partitionAndFilterChannels(CHANNEL_CATALOG, snapshots, requests, {
      uiFamily: "feeds_xml_ia",
      query: "chatgpt",
    });
    assert.equal(feedsByQuery.myChannels.length, 0);
    assert.deepEqual(
      feedsByQuery.expandChannels.map((c) => c.key),
      ["openai_feed"]
    );

    const reviewOnly = partitionAndFilterChannels(CHANNEL_CATALOG, snapshots, requests, {
      status: "review",
    });
    assert.deepEqual(
      reviewOnly.expandChannels.map((c) => c.key),
      ["amazon"]
    );

    const upcomingOnly = partitionAndFilterChannels(CHANNEL_CATALOG, snapshots, requests, {
      status: "upcoming",
    });
    assert.deepEqual(
      upcomingOnly.expandChannels.map((c) => c.key),
      ["fnac", "miravia", "wallapop"]
    );
  });

  it("preserves CHANNEL_CATALOG.featuredInExpand for esFiscalCsv compatibility", () => {
    const expandFeatured = CHANNEL_CATALOG.filter((c) => !c.implementedInHub && c.featuredInExpand);
    assert.ok(expandFeatured.length >= 3 && expandFeatured.length <= 4);
  });
});
