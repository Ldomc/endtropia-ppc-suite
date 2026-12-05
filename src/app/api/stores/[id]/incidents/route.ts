import { NextResponse, type NextRequest } from "next/server";
import { syncStoreAllIncidentChannels } from "@/lib/incidents/incidentChannels";
import {
  createManualStoreIncident,
  listStoreIncidents,
} from "@/lib/incidents/incidentService";
import { authorizeIncidentRequest } from "@/lib/incidents/routeGuard";
import { createManualIncidentSchema } from "@/lib/incidents/types";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  const { id: storeId } = await context.params;
  const auth = await authorizeIncidentRequest(request, storeId, ["owner", "admin", "viewer"], false);
  if (!auth.ok) return auth.response;

  const sp = request.nextUrl.searchParams;
  try {
    const data = await listStoreIncidents(storeId, {
      status: sp.get("status") ?? undefined,
      channel: sp.get("channel") ?? undefined,
      q: sp.get("q") ?? undefined,
      onlyIncidents: sp.get("onlyIncidents") === "true",
    });
    return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error cargando incidencias." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest, context: RouteContext) {
  const { id: storeId } = await context.params;
  const auth = await authorizeIncidentRequest(request, storeId, ["owner", "admin"], true);
  if (!auth.ok) return auth.response;

  const rawBody = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!rawBody) {
    return NextResponse.json({ error: "Cuerpo JSON inválido." }, { status: 400 });
  }

  if (rawBody.action === "sync") {
    const target =
      rawBody.target === "mirakl" || rawBody.target === "backmarket" ? rawBody.target : "all";
    try {
      const result = await syncStoreAllIncidentChannels(storeId, {
        fullSync: rawBody.fullSync === true,
        target,
      });
      return NextResponse.json({ ok: true, ...result }, { headers: { "Cache-Control": "no-store" } });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Error sincronizando mensajería." },
        { status: 500 }
      );
    }
  }

  const parsed = createManualIncidentSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos inválidos." },
      { status: 400 }
    );
  }

  try {
    const created = await createManualStoreIncident({
      storeId,
      channelKey: parsed.data.channel_key,
      subject: parsed.data.subject,
      customerName: parsed.data.customer_name,
      externalOrderId: parsed.data.external_order_id,
      orderLineId: parsed.data.order_line_id,
      recipientType: parsed.data.recipient_type,
      isIncident: parsed.data.is_incident,
      body: parsed.data.body,
      actorName: auth.actorName,
    });
    return NextResponse.json({ ok: true, ...created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "No se pudo crear la incidencia." },
      { status: 500 }
    );
  }
}
