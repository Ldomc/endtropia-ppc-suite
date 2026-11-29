// Endtropia Hub — Transactional System Jobs Queue Types & Retry Math
// Pure module (.ts imports for native node --test)

import { z } from "zod";

export const systemJobTypeSchema = z.enum([
  "marketplace_sync",
  "marketplace_poll",
  "orders_process",
  "refresh_daily_kpis",
]);
export type SystemJobType = z.infer<typeof systemJobTypeSchema>;

export const marketplaceJobPayloadSchema = z.object({
  channel_key: z.string().trim().min(1).max(64),
});

export interface SystemJobRecord {
  id: string;
  store_id: string;
  job_type: string;
  payload: Record<string, unknown>;
  idempotency_key: string | null;
  status: "pending" | "processing" | "completed" | "failed";
  attempts: number;
  max_attempts: number;
  run_at: string;
  last_error: string | null;
  created_at: string;
  updated_at: string;
}

/** Exponential backoff in seconds (30s, 60s, 120s, 240s...), capped at 1 hour. */
export function computeRetryBackoffSeconds(attempts: number): number {
  const safeAttempt = Math.max(1, Math.trunc(attempts));
  return Math.min(3600, 30 * 2 ** (safeAttempt - 1));
}
