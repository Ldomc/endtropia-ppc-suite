// Endtropia Hub — Transactional System Jobs Worker Cron (/api/cron/process-jobs)
// Drains pending system_jobs (marketplace_sync, marketplace_poll, orders_process) via FOR UPDATE SKIP LOCKED

import { NextResponse, type NextRequest } from "next/server";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { verifyCronRequestSecret } from "@/lib/jobs/queueCore";
import { runSystemJobsWorker } from "@/lib/jobs/jobWorker";

async function handleProcessJobs(request: NextRequest) {
  if (!verifyCronRequestSecret(request.headers)) {
    return NextResponse.json({ error: "Unauthorized: Invalid or missing cron secret." }, { status: 401 });
  }

  const rawLimit = Number(request.nextUrl.searchParams.get("limit") ?? 10);
  const limit = Number.isFinite(rawLimit) ? Math.min(50, Math.max(1, Math.trunc(rawLimit))) : 10;

  const admin = createInsForgeAdminClient();
  const summary = await runSystemJobsWorker({ admin, limit });

  return NextResponse.json({
    ok: true,
    timestamp: new Date().toISOString(),
    ...summary,
  });
}

export async function GET(request: NextRequest) {
  return handleProcessJobs(request);
}

export async function POST(request: NextRequest) {
  return handleProcessJobs(request);
}
