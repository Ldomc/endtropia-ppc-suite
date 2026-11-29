export interface MetricsCacheKeyInput {
  storeId: string;
  period: string;
  customStart?: string | null;
  customEnd?: string | null;
  includeRadar: boolean;
  includeInsights: boolean;
  includeOrders: boolean;
}

export function buildMetricsCacheKey(input: MetricsCacheKeyInput): string {
  return `et:metrics:${input.storeId}:${input.period}:${input.customStart ?? ""}:${input.customEnd ?? ""}:${input.includeRadar}:${input.includeInsights}:${input.includeOrders}`;
}

export function buildStoreMetricsPrefix(storeId: string): string {
  return `et:metrics:${storeId}:`;
}

interface CacheEntry {
  expiresAt: number;
  raw: string;
}

export interface StoreCacheConfig {
  redisRestUrl?: string;
  redisRestToken?: string;
  maxLocalEntries?: number;
  fetchFn?: typeof fetch;
  nowFn?: () => number;
}

const DEFAULT_MAX_LOCAL_ENTRIES = 300;
const REDIS_TIMEOUT_MS = 1500;

export function createStoreCache(config: StoreCacheConfig = {}) {
  const local = new Map<string, CacheEntry>();
  const maxEntries = config.maxLocalEntries ?? DEFAULT_MAX_LOCAL_ENTRIES;
  const now = config.nowFn ?? (() => Date.now());
  const doFetch = config.fetchFn ?? fetch;

  function getRedisConfig(): { url: string; token: string } | null {
    const url = (config.redisRestUrl ?? process.env.REDIS_REST_URL ?? "").trim().replace(/\/+$/, "");
    const token = (config.redisRestToken ?? process.env.REDIS_REST_TOKEN ?? "").trim();
    if (!url || !token) return null;
    return { url, token };
  }

  function setLocal(key: string, raw: string, ttlMs: number) {
    if (ttlMs <= 0) return;
    if (local.size >= maxEntries && !local.has(key)) {
      const oldestKey = local.keys().next().value;
      if (oldestKey) local.delete(oldestKey);
    }
    local.set(key, { expiresAt: now() + ttlMs, raw });
  }

  async function redisRequest(path: string, init: RequestInit = {}): Promise<unknown | null> {
    const redis = getRedisConfig();
    if (!redis) return null;
    try {
      const res = await doFetch(`${redis.url}${path}`, {
        ...init,
        headers: {
          Authorization: `Bearer ${redis.token}`,
          ...(init.headers ?? {}),
        },
        signal: AbortSignal.timeout(REDIS_TIMEOUT_MS),
        cache: "no-store",
      });
      if (!res.ok) return null;
      const json = (await res.json()) as { result?: unknown };
      return json.result ?? null;
    } catch {
      // ponytail: fail-open on Redis REST timeout/error so dashboard never breaks
      return null;
    }
  }

  async function getCachedJson<T>(key: string): Promise<T | null> {
    const hit = local.get(key);
    if (hit) {
      if (hit.expiresAt > now()) {
        try {
          return JSON.parse(hit.raw) as T;
        } catch {
          local.delete(key);
        }
      } else {
        local.delete(key);
      }
    }

    const remote = await redisRequest(`/get/${encodeURIComponent(key)}`);
    if (typeof remote !== "string" || !remote) return null;
    try {
      const parsed = JSON.parse(remote) as T;
      setLocal(key, remote, 15_000);
      return parsed;
    } catch {
      return null;
    }
  }

  async function setCachedJson<T>(key: string, value: T, ttlMs: number): Promise<void> {
    if (ttlMs <= 0) return;
    const raw = JSON.stringify(value);
    setLocal(key, raw, ttlMs);
    if (getRedisConfig()) {
      await redisRequest(`/set/${encodeURIComponent(key)}?PX=${Math.max(1, Math.round(ttlMs))}`, {
        method: "POST",
        body: raw,
      });
    }
  }

  async function invalidateCachePrefix(prefix?: string): Promise<void> {
    if (!prefix) {
      local.clear();
    } else {
      for (const key of local.keys()) {
        if (key.startsWith(prefix)) {
          local.delete(key);
        }
      }
    }

    if (!getRedisConfig()) return;
    const pattern = prefix ? `${prefix}*` : "et:metrics:*";
    const keys = await redisRequest(`/keys/${encodeURIComponent(pattern)}`);
    if (!Array.isArray(keys) || keys.length === 0) return;
    const validKeys = keys.filter((item): item is string => typeof item === "string" && item.length > 0);
    if (validKeys.length === 0) return;
    await redisRequest(`/del`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(validKeys),
    });
  }

  return {
    getCachedJson,
    setCachedJson,
    invalidateCachePrefix,
    localSize: () => local.size,
  };
}

export const storeCache = createStoreCache();
