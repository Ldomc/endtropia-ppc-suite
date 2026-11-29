import { NextResponse, type NextRequest } from "next/server";
import { resolveStoreThreadIncident } from "@/lib/incidents/incidentService";
import { resolveIncidentSchema } from "@/lib/incidents/types";
import { requireStoreRole } from "@/lib/stores/storeAuth";

interface RouteContext {
  params: Promise<{ id: string; threadId: string }>;
}

export async function POST(request: NextRequest, context: RouteContext) {
  const { id: storeId, threadId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const rawBody = (await request.json().catch(() => ({}))) ?? {};
  const parsed = resolveIncidentSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Parámetros inválidos." },
      { status: 400 }
    );
  }

  try {
    const result = await resolveStoreThreadIncident({
      storeId,
      threadId,
      orderLineId: parsed.data.order_line_id,
      note: parsed.data.note,
      actorName: "Equipo Tienda",
    });
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "No se pudo resolver la incidencia." },
      { status: 500 }
    );
  }
}
