// Endtropia Hub — Pure System Jobs Batch Processor & Cron Auth Helper
// Zero DB I/O so retry/backoff/error transitions are 100% testable with node --test

import { timingSafeEqual } from "node:crypto";
import { computeRetryBackoffSeconds, type SystemJobRecord } from "./types.ts";

export interface JobItemOutcome {
  id: string;
  storeId: string;
  jobType: string;
  outcome: "completed" | "retried" | "failed";
  error?: string;
}

export interface JobBatchDeps {
  executeJob: (job: SystemJobRecord) => Promise<void>;
  markCompleted: (jobId: string) => Promise<void>;
  rescheduleRetry: (jobId: string, nextRunAtIso: string, error: string) => Promise<void>;
  markFailed: (jobId: string, error: string) => Promise<void>;
  nowMs?: () => number;
}

export interface JobBatchSummary {
  claimed: number;
  completed: number;
  retried: number;
  failed: number;
  items: JobItemOutcome[];
}

export async function processJobsBatchCore(
  jobs: SystemJobRecord[],
  deps: JobBatchDeps
): Promise<JobBatchSummary> {
  const getNow = deps.nowMs ?? Date.now;
  const summary: JobBatchSummary = {
    claimed: jobs.length,
    completed: 0,
    retried: 0,
    failed: 0,
    items: [],
  };

  for (const job of jobs) {
    try {
      await deps.executeJob(job);
      await deps.markCompleted(job.id);
      summary.completed += 1;
      summary.items.push({ id: job.id, storeId: job.store_id, jobType: job.job_type, outcome: "completed" });
    } catch (err) {
      const msg = (err instanceof Error ? err.message : "Error desconocido en job").slice(0, 500);
      if (job.attempts < job.max_attempts) {
        const delayMs = computeRetryBackoffSeconds(job.attempts) * 1000;
        const nextRunAtIso = new Date(getNow() + delayMs).toISOString();
        await deps.rescheduleRetry(job.id, nextRunAtIso, msg);
        summary.retried += 1;
        summary.items.push({
          id: job.id,
          storeId: job.store_id,
          jobType: job.job_type,
          outcome: "retried",
          error: msg,
        });
      } else {
        await deps.markFailed(job.id, msg);
        summary.failed += 1;
        summary.items.push({
          id: job.id,
          storeId: job.store_id,
          jobType: job.job_type,
          outcome: "failed",
          error: msg,
        });
      }
    }
  }

  return summary;
}

export function verifyCronRequestSecret(headers: Headers): boolean {
  const configured = (process.env.CRON_SECRET || process.env.CRON_API_KEY || "").trim();
  if (!configured) return process.env.NODE_ENV !== "production";

  const safeEq = (a: string, b: string) => {
    const ba = Buffer.from(a);
    const bb = Buffer.from(b);
    return ba.length === bb.length && timingSafeEqual(ba, bb);
  };

  const auth = headers.get("authorization");
  if (auth?.startsWith("Bearer ") && safeEq(auth.slice(7).trim(), configured)) return true;

  const custom = headers.get("x-cron-secret");
  if (custom && safeEq(custom.trim(), configured)) return true;

  return false;
}
