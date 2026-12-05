import { NextResponse, type NextRequest } from "next/server";
import { getStoreThreadDetail } from "@/lib/incidents/incidentService";
import { authorizeIncidentRequest } from "@/lib/incidents/routeGuard";

interface RouteContext {
  params: Promise<{ id: string; threadId: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  const { id: storeId, threadId } = await context.params;
  const auth = await authorizeIncidentRequest(request, storeId, ["owner", "admin", "viewer"], false);
  if (!auth.ok) return auth.response;

  try {
    const detail = await getStoreThreadDetail(storeId, threadId);
    if (!detail) {
      return NextResponse.json({ error: "Hilo no encontrado." }, { status: 404 });
    }
    return NextResponse.json(detail, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error cargando conversación." },
      { status: 500 }
    );
  }
}
