import { NextResponse, type NextRequest } from "next/server";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { requireStoreRole } from "@/lib/stores/storeAuth";
import { validateExternalStoreUrl } from "@/lib/stores/urlSafety";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(_request: NextRequest, context: RouteContext) {
  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const admin = createInsForgeAdminClient();
  const { data: integration } = await admin.database
    .from("store_integrations")
    .select("woo_base_url, woo_feed_secret")
    .eq("store_id", storeId)
    .maybeSingle();

  if (!integration?.woo_base_url || !integration.woo_feed_secret) {
    return NextResponse.json(
      { error: "Configura primero la URL de WooCommerce y guarda los cambios." },
      { status: 422 }
    );
  }

  const urlCheck = validateExternalStoreUrl(integration.woo_base_url);
  if (!urlCheck.ok) {
    return NextResponse.json({ error: urlCheck.error }, { status: 400 });
  }

  const endpoint = new URL("/wp-json/endtropia/v1/orders-feed", urlCheck.url.origin);
  endpoint.searchParams.set("limit", "1");
  endpoint.searchParams.set("page", "1");

  const startedAt = Date.now();
  try {
    const res = await fetch(endpoint.toString(), {
      headers: {
        "x-feed-secret": integration.woo_feed_secret,
        Accept: "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });

    const latencyMs = Date.now() - startedAt;
    if (!res.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: `WooCommerce respondió HTTP ${res.status}. Verifica que el plugin esté activo y el ET_FEED_SECRET coincida.`,
          latencyMs,
        },
        { status: 502 }
      );
    }

    const totalOrders = Number(res.headers.get("X-WP-Total") ?? "0") || 0;
    const totalPages = Number(res.headers.get("X-WP-TotalPages") ?? "1") || 1;

    return NextResponse.json({
      ok: true,
      totalOrders,
      totalPages,
      latencyMs,
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "No se pudo conectar con WooCommerce (timeout o DNS inaccesible).",
      },
      { status: 502 }
    );
  }
}
