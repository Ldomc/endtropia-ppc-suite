import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { assertSameOriginMutation } from "@/lib/auth/requestGuards";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { sanitizeCatalogItem, type RawWooCatalogItem } from "@/lib/catalog/productMappers";
import { requireStoreRole } from "@/lib/stores/storeAuth";
import { assertSafeExternalUrl } from "@/lib/stores/urlSafety";

const MAX_FEED_BYTES = 4 * 1024 * 1024;

const syncCatalogBodySchema = z.object({
  startPage: z.coerce.number().int().min(1).default(1),
  maxPages: z.coerce.number().int().min(1).max(25).default(1),
  limitPerPage: z.coerce.number().int().min(10).max(250).default(100),
  modifiedAfter: z.string().trim().max(64).optional(),
});

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, context: RouteContext) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const bodyRaw = await request.json().catch(() => ({}));
  const parsedBody = syncCatalogBodySchema.safeParse(bodyRaw);
  if (!parsedBody.success) {
    return NextResponse.json({ error: "Parámetros de sincronización inválidos." }, { status: 400 });
  }

  const admin = createInsForgeAdminClient();

  // Verify woo_sync module is enabled
  const { data: moduleRow } = await admin.database
    .from("store_modules")
    .select("enabled")
    .eq("store_id", storeId)
    .eq("module_key", "woo_sync")
    .maybeSingle();

  if (moduleRow && !moduleRow.enabled) {
    return NextResponse.json(
      { error: "El módulo de sincronización WooCommerce está desactivado para esta tienda." },
      { status: 403 }
    );
  }

  const { data: integration } = await admin.database
    .from("store_integrations")
    .select("woo_base_url, woo_feed_secret")
    .eq("store_id", storeId)
    .maybeSingle();

  if (!integration?.woo_base_url || !integration.woo_feed_secret) {
    return NextResponse.json(
      { error: "WooCommerce feed URL o secret no configurados para esta tienda." },
      { status: 422 }
    );
  }

  const urlCheck = await assertSafeExternalUrl(integration.woo_base_url);
  if (!urlCheck.ok) {
    return NextResponse.json({ error: urlCheck.error }, { status: 400 });
  }

  let totalProcessed = 0;
  let totalInserted = 0;
  let totalUpdated = 0;
  let totalUnchanged = 0;
  let pagesSynced = 0;
  const startPage = parsedBody.data.startPage;
  const maxPages = parsedBody.data.maxPages;
  const endPage = startPage + maxPages - 1;
  let totalPages = startPage;

  try {
    for (let page = startPage; page <= endPage && page <= totalPages; page++) {
      const feedUrl = new URL(
        "/wp-json/endtropia/v1/catalog-feed",
        integration.woo_base_url.replace(/\/+$/, "")
      );
      feedUrl.searchParams.set("page", String(page));
      feedUrl.searchParams.set("limit", String(parsedBody.data.limitPerPage));
      if (parsedBody.data.modifiedAfter) {
        feedUrl.searchParams.set("modified_after", parsedBody.data.modifiedAfter);
      }

      const res = await fetch(feedUrl.toString(), {
        method: "GET",
        headers: {
          "x-feed-secret": integration.woo_feed_secret,
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(15000),
      });

      if (!res.ok) {
        const errorText = await res.text().catch(() => "");
        return NextResponse.json(
          {
            error: `Error al consultar catálogo WooCommerce: HTTP ${res.status}`,
            details: errorText.slice(0, 300),
            pagesSynced,
            totalProcessed,
          },
          { status: 502 }
        );
      }

      const totalHeader = res.headers.get("x-wp-totalpages");
      if (totalHeader && Number(totalHeader) > 0) {
        totalPages = Number(totalHeader);
      }

      const buffer = await res.arrayBuffer();
      if (buffer.byteLength > MAX_FEED_BYTES) {
        return NextResponse.json(
          { error: "El payload del feed de catálogo excede el límite seguro (4MB)." },
          { status: 413 }
        );
      }

      const text = new TextDecoder().decode(buffer);
      const rawProducts: unknown = JSON.parse(text);

      if (!Array.isArray(rawProducts)) {
        return NextResponse.json(
          { error: "Formato de feed inválido: se esperaba una lista de productos." },
          { status: 502 }
        );
      }

      if (rawProducts.length === 0) break;

      const sanitized = (rawProducts as RawWooCatalogItem[]).map(sanitizeCatalogItem);

      // Call database batch upsert RPC
      const rpcRes = await admin.database.rpc("upsert_products_batch", {
        p_store_id: storeId,
        p_products: sanitized,
      });

      if (rpcRes.error) {
        return NextResponse.json(
          { error: "Error de base de datos al guardar productos.", details: rpcRes.error.message },
          { status: 500 }
        );
      }

      const counts = rpcRes.data as { inserted?: number; updated?: number; unchanged?: number } | null;
      totalInserted += counts?.inserted || 0;
      totalUpdated += counts?.updated || 0;
      totalUnchanged += counts?.unchanged || 0;
      totalProcessed += sanitized.length;
      pagesSynced++;
    }

    const hasMore = startPage + pagesSynced - 1 < totalPages;

    // Log completion in system_jobs when fully finished or standalone batch
    if (!hasMore || pagesSynced > 1) {
      await admin.database.from("system_jobs").insert({
        store_id: storeId,
        job_type: "sync_catalog",
        status: "completed",
        payload: {
          total_processed: totalProcessed,
          inserted: totalInserted,
          updated: totalUpdated,
          unchanged: totalUnchanged,
          pages_synced: pagesSynced,
          total_pages: totalPages,
          start_page: startPage,
        },
      });
    }

    return NextResponse.json({
      ok: true,
      startPage,
      pagesSynced,
      totalPages,
      totalProcessed,
      inserted: totalInserted,
      updated: totalUpdated,
      unchanged: totalUnchanged,
      hasMore,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error desconocido en sync";
    await admin.database.from("system_jobs").insert({
      store_id: storeId,
      job_type: "sync_catalog",
      status: "failed",
      last_error: message,
      payload: { pages_synced: pagesSynced, total_processed: totalProcessed },
    });

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
