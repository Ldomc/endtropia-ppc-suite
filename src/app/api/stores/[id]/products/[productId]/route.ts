import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { assertSameOriginMutation } from "@/lib/auth/requestGuards";
import { createInsForgeAdminClient, createInsForgeServerClient } from "@/lib/insforge/server";
import { computeProductContentHash } from "@/lib/catalog/contentHash";
import { requireStoreRole } from "@/lib/stores/storeAuth";
import { assertSafeExternalUrl } from "@/lib/stores/urlSafety";

const updateProductSchema = z.object({
  regular_price: z.coerce.number().min(0).optional(),
  sale_price: z.coerce.number().min(0).nullable().optional(),
  stock_quantity: z.coerce.number().int().min(0).optional(),
  status: z.enum(["publish", "draft", "pending", "private"]).optional(),
  title: z.string().trim().min(1).max(250).optional(),
});

interface RouteContext {
  params: Promise<{ id: string; productId: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  const { id: storeId, productId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const bodyRaw = await request.json().catch(() => ({}));
  const parsed = updateProductSchema.safeParse(bodyRaw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Datos de producto inválidos.", details: parsed.error.format() }, { status: 400 });
  }

  const client = await createInsForgeServerClient();

  const { data: currentProduct, error: fetchError } = await client.database
    .from("products")
    .select("id, woo_product_id, regular_price, sale_price, stock_quantity, status, version")
    .eq("store_id", storeId)
    .eq("id", productId)
    .maybeSingle();

  if (fetchError || !currentProduct) {
    return NextResponse.json({ error: "Producto no encontrado." }, { status: 404 });
  }

  const newRegular = parsed.data.regular_price ?? currentProduct.regular_price;
  const newSale = parsed.data.sale_price !== undefined ? parsed.data.sale_price : currentProduct.sale_price;
  const newStock = parsed.data.stock_quantity ?? currentProduct.stock_quantity;
  const newStatus = parsed.data.status ?? currentProduct.status;
  const newStockStatus = newStock > 0 ? "instock" : "outofstock";

  const newHash = computeProductContentHash({
    regular_price: newRegular,
    sale_price: newSale,
    stock_quantity: newStock,
    status: newStatus,
  });

  const updateFields: Record<string, unknown> = {
    regular_price: newRegular,
    sale_price: newSale,
    stock_quantity: newStock,
    stock_status: newStockStatus,
    status: newStatus,
    content_hash: newHash,
    version: (currentProduct.version || 1) + 1,
    sync_status: "pending",
    updated_at: new Date().toISOString(),
  };

  if (parsed.data.title) {
    updateFields.title = parsed.data.title;
  }

  const { data: updatedProduct, error: updateError } = await client.database
    .from("products")
    .update(updateFields)
    .eq("store_id", storeId)
    .eq("id", productId)
    .select()
    .single();

  if (updateError || !updatedProduct) {
    return NextResponse.json({ error: "Error al actualizar producto en base de datos." }, { status: 500 });
  }

  // Push update to WooCommerce if woo_sync is enabled
  const admin = createInsForgeAdminClient();
  const [{ data: moduleRow }, { data: integration }] = await Promise.all([
    admin.database.from("store_modules").select("enabled").eq("store_id", storeId).eq("module_key", "woo_sync").maybeSingle(),
    admin.database.from("store_integrations").select("woo_base_url, woo_feed_secret").eq("store_id", storeId).maybeSingle(),
  ]);

  if (moduleRow?.enabled && integration?.woo_base_url && integration.woo_feed_secret) {
    const urlCheck = await assertSafeExternalUrl(integration.woo_base_url);
    if (urlCheck.ok) {
      try {
        const updateUrl = new URL("/wp-json/endtropia/v1/product-update", integration.woo_base_url.replace(/\/+$/, ""));
        const wooRes = await fetch(updateUrl.toString(), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-feed-secret": integration.woo_feed_secret,
            "X-Sync-Origin": "hub",
          },
          body: JSON.stringify({
            product_id: currentProduct.woo_product_id,
            regular_price: newRegular,
            sale_price: newSale,
            stock_quantity: newStock,
            status: newStatus,
            ...(parsed.data.title ? { title: parsed.data.title } : {}),
          }),
          signal: AbortSignal.timeout(10000),
        });

        if (wooRes.ok) {
          await admin.database
            .from("products")
            .update({ sync_status: "synced", last_sync_error: null, last_synced_at: new Date().toISOString() })
            .eq("id", productId);
          updatedProduct.sync_status = "synced";
        } else {
          const errText = await wooRes.text().catch(() => "");
          const errMsg = `WooCommerce HTTP ${wooRes.status}: ${errText.slice(0, 100)}`;
          await admin.database
            .from("products")
            .update({ sync_status: "error", last_sync_error: errMsg })
            .eq("id", productId);
          updatedProduct.sync_status = "error";
          updatedProduct.last_sync_error = errMsg;
        }
      } catch (pushErr) {
        const errMsg = pushErr instanceof Error ? pushErr.message : "Error de conexión con WooCommerce";
        await admin.database
          .from("products")
          .update({ sync_status: "error", last_sync_error: errMsg })
          .eq("id", productId);
        updatedProduct.sync_status = "error";
        updatedProduct.last_sync_error = errMsg;
      }
    }
  }

  return NextResponse.json({ ok: true, product: updatedProduct });
}
