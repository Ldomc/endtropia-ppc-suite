import { NextResponse, type NextRequest } from "next/server";
import { getStoreThreadDetail } from "@/lib/incidents/incidentService";
import { requireStoreRole } from "@/lib/stores/storeAuth";

interface RouteContext {
  params: Promise<{ id: string; threadId: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id: storeId, threadId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin", "viewer"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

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
