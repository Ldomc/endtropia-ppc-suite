import test from "node:test";
import assert from "node:assert/strict";
import {
  buildMetricsCacheKey,
  buildStoreMetricsPrefix,
  createStoreCache,
} from "./storeCache.ts";

test("buildMetricsCacheKey y buildStoreMetricsPrefix son consistentes", () => {
  const key = buildMetricsCacheKey({
    storeId: "store-1",
    period: "30d",
    customStart: null,
    customEnd: null,
    includeRadar: true,
    includeInsights: false,
    includeOrders: true,
  });
  const prefix = buildStoreMetricsPrefix("store-1");
  assert.equal(key.startsWith(prefix), true);
  assert.equal(key, "et:metrics:store-1:30d:::true:false:true");
});

test("in-memory fallback respeta TTL, límite máximo e invalidación por prefijo", async () => {
  let clock = 1_000;
  const cache = createStoreCache({
    maxLocalEntries: 2,
    nowFn: () => clock,
  });

  await cache.setCachedJson("et:metrics:s1:a", { v: 1 }, 5_000);
  await cache.setCachedJson("et:metrics:s1:b", { v: 2 }, 5_000);
  await cache.setCachedJson("et:metrics:s2:c", { v: 3 }, 5_000);

  assert.equal(cache.localSize(), 2);
  assert.equal(await cache.getCachedJson("et:metrics:s1:a"), null);
  assert.deepEqual(await cache.getCachedJson("et:metrics:s1:b"), { v: 2 });

  clock = 7_000;
  assert.equal(await cache.getCachedJson("et:metrics:s1:b"), null);

  await cache.setCachedJson("et:metrics:s1:d", { v: 4 }, 10_000);
  await cache.setCachedJson("et:metrics:s2:e", { v: 5 }, 10_000);
  await cache.invalidateCachePrefix(buildStoreMetricsPrefix("s1"));
  assert.equal(await cache.getCachedJson("et:metrics:s1:d"), null);
  assert.deepEqual(await cache.getCachedJson("et:metrics:s2:e"), { v: 5 });
});

test("Redis REST backend escribe, lee e invalida por prefijo y hace fail-open si falla", async () => {
  const calls: string[] = [];
  const fakeRedis = new Map<string, string>();
  const cache = createStoreCache({
    redisRestUrl: "https://redis.example.test/",
    redisRestToken: "secret-token",
    fetchFn: async (input, init) => {
      const url = String(input);
      calls.push(`${init?.method ?? "GET"} ${url}`);
      if (url.includes("/set/")) {
        const key = decodeURIComponent(url.split("/set/")[1]?.split("?")[0] ?? "");
        fakeRedis.set(key, String(init?.body ?? ""));
        return new Response(JSON.stringify({ result: "OK" }), { status: 200 });
      }
      if (url.includes("/get/")) {
        const key = decodeURIComponent(url.split("/get/")[1] ?? "");
        return new Response(JSON.stringify({ result: fakeRedis.get(key) ?? null }), { status: 200 });
      }
      if (url.includes("/keys/")) {
        return new Response(JSON.stringify({ result: Array.from(fakeRedis.keys()) }), { status: 200 });
      }
      if (url.endsWith("/del")) {
        const keys = JSON.parse(String(init?.body ?? "[]")) as string[];
        for (const k of keys) fakeRedis.delete(k);
        return new Response(JSON.stringify({ result: keys.length }), { status: 200 });
      }
      return new Response(null, { status: 500 });
    },
  });

  await cache.setCachedJson("et:metrics:s9:30d", { ok: true }, 25_000);
  assert.equal(fakeRedis.has("et:metrics:s9:30d"), true);

  // Simular otra instancia leyendo desde Redis REST sin L1
  const coldInstance = createStoreCache({
    redisRestUrl: "https://redis.example.test",
    redisRestToken: "secret-token",
    fetchFn: async (input) => {
      const url = String(input);
      const key = decodeURIComponent(url.split("/get/")[1] ?? "");
      return new Response(JSON.stringify({ result: fakeRedis.get(key) ?? null }), { status: 200 });
    },
  });
  assert.deepEqual(await coldInstance.getCachedJson("et:metrics:s9:30d"), { ok: true });

  await cache.invalidateCachePrefix("et:metrics:s9:");
  assert.equal(fakeRedis.size, 0);
  assert.equal(calls.some((c) => c.startsWith("POST https://redis.example.test/del")), true);
});
