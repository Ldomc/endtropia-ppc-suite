import { NextResponse, type NextRequest } from "next/server";
import { replyToStoreThread } from "@/lib/incidents/incidentService";
import { authorizeIncidentRequest } from "@/lib/incidents/routeGuard";
import { replyThreadSchema } from "@/lib/incidents/types";

interface RouteContext {
  params: Promise<{ id: string; threadId: string }>;
}

export async function POST(request: NextRequest, context: RouteContext) {
  const { id: storeId, threadId } = await context.params;
  const auth = await authorizeIncidentRequest(request, storeId, ["owner", "admin"], true);
  if (!auth.ok) return auth.response;

  const rawBody = await request.json().catch(() => null);
  const parsed = replyThreadSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Respuesta inválida." },
      { status: 400 }
    );
  }

  try {
    const result = await replyToStoreThread({
      storeId,
      threadId,
      body: parsed.data.body,
      recipientType: parsed.data.recipient_type,
      senderName: auth.actorName,
    });
    return NextResponse.json({ ok: true, ...result }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "No se pudo enviar la respuesta." },
      { status: 500 }
    );
  }
}
