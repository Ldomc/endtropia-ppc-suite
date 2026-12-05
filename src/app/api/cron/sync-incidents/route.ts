import { NextResponse, type NextRequest } from "next/server";
import { syncAllActiveIncidentStores } from "@/lib/incidents/incidentChannels";
import { verifyCronRequestSecret } from "@/lib/jobs/queueCore";

async function handleSyncIncidentsCron(request: NextRequest) {
  if (!verifyCronRequestSecret(request.headers)) {
    return NextResponse.json(
      { error: "Unauthorized: Invalid or missing cron secret." },
      { status: 401 }
    );
  }

  try {
    const results = await syncAllActiveIncidentStores();
    const threadsSynced = results.reduce((sum, r) => sum + r.threadsSynced, 0);
    return NextResponse.json(
      {
        ok: true,
        timestamp: new Date().toISOString(),
        stores_checked: results.length,
        threads_synced: threadsSynced,
        results,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error sincronizando incidencias." },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  return handleSyncIncidentsCron(request);
}

export async function POST(request: NextRequest) {
  return handleSyncIncidentsCron(request);
}
