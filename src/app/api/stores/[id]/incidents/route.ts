import { NextResponse, type NextRequest } from "next/server";
import {
  createManualStoreIncident,
  listStoreIncidents,
  syncStoreMiraklInbox,
} from "@/lib/incidents/incidentService";
import { createManualIncidentSchema } from "@/lib/incidents/types";
import { requireStoreRole } from "@/lib/stores/storeAuth";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin", "viewer"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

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
  const auth = await requireStoreRole(storeId, ["owner", "admin"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const rawBody = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!rawBody) {
    return NextResponse.json({ error: "Cuerpo JSON inválido." }, { status: 400 });
  }

  if (rawBody.action === "sync") {
    try {
      const result = await syncStoreMiraklInbox(storeId);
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
      isIncident: parsed.data.is_incident,
      body: parsed.data.body,
      actorName: "Equipo Tienda",
    });
    return NextResponse.json({ ok: true, ...created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "No se pudo crear la incidencia." },
      { status: 500 }
    );
  }
}
