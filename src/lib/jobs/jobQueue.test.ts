import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { processJobsBatchCore } from "./queueCore.ts";
import { computeRetryBackoffSeconds, type SystemJobRecord } from "./types.ts";

function makeJob(overrides: Partial<SystemJobRecord> = {}): SystemJobRecord {
  return {
    id: "job-1",
    store_id: "store-1",
    job_type: "marketplace_sync",
    payload: { channel_key: "pccomponentes" },
    idempotency_key: "sync:store-1:pccomponentes",
    status: "processing",
    attempts: 1,
    max_attempts: 3,
    run_at: "2026-11-29T12:00:00.000Z",
    last_error: null,
    created_at: "2026-11-29T12:00:00.000Z",
    updated_at: "2026-11-29T12:00:00.000Z",
    ...overrides,
  };
}

describe("System Jobs Queue Core (Bloque 1)", () => {
  it("computes exponential retry backoff capped at 3600s", () => {
    assert.equal(computeRetryBackoffSeconds(1), 30);
    assert.equal(computeRetryBackoffSeconds(2), 60);
    assert.equal(computeRetryBackoffSeconds(3), 120);
    assert.equal(computeRetryBackoffSeconds(10), 3600);
  });

  it("transitions completed, retried (with backoff), and permanent failed jobs accurately", async () => {
    const completed: string[] = [];
    const retried: Array<{ id: string; nextRunAt: string; error: string }> = [];
    const failed: Array<{ id: string; error: string }> = [];

    const summary = await processJobsBatchCore(
      [
        makeJob({ id: "j-ok", attempts: 1, max_attempts: 3 }),
        makeJob({ id: "j-retry", attempts: 2, max_attempts: 3 }),
        makeJob({ id: "j-dead", attempts: 3, max_attempts: 3 }),
      ],
      {
        nowMs: () => Date.parse("2026-11-29T12:00:00.000Z"),
        executeJob: async (job) => {
          if (job.id !== "j-ok") throw new Error(`Boom on ${job.id}`);
        },
        markCompleted: async (id) => { completed.push(id); },
        rescheduleRetry: async (id, nextRunAt, error) => { retried.push({ id, nextRunAt, error }); },
        markFailed: async (id, error) => { failed.push({ id, error }); },
      }
    );

    assert.equal(summary.claimed, 3);
    assert.equal(summary.completed, 1);
    assert.equal(summary.retried, 1);
    assert.equal(summary.failed, 1);
    assert.deepEqual(completed, ["j-ok"]);
    assert.equal(retried[0]?.id, "j-retry");
    // attempts=2 => 60s backoff
    assert.equal(retried[0]?.nextRunAt, "2026-11-29T12:01:00.000Z");
    assert.equal(failed[0]?.id, "j-dead");
  });
});
