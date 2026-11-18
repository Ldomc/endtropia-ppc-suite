import { randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { buildConfiguredWooPlugin } from "@/lib/stores/pluginGenerator";
import { requireStoreRole } from "@/lib/stores/storeAuth";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const admin = createInsForgeAdminClient();
  const [storeRes, intRes] = await Promise.all([
    admin.database.from("stores").select("slug").eq("id", storeId).maybeSingle(),
    admin.database
      .from("store_integrations")
      .select("webhook_secret, woo_feed_secret")
      .eq("store_id", storeId)
      .maybeSingle(),
  ]);

  if (!storeRes.data?.slug || !intRes.data?.webhook_secret) {
    return NextResponse.json(
      { error: "Integración de tienda no encontrada." },
      { status: 404 }
    );
  }

  let feedSecret = intRes.data.woo_feed_secret;
  if (!feedSecret) {
    feedSecret = randomBytes(16).toString("hex");
    await admin.database
      .from("store_integrations")
      .update({ woo_feed_secret: feedSecret })
      .eq("store_id", storeId);
  }

  const templatePath = path.join(
    process.cwd(),
    "wordpress",
    "endtropia-woo-connector.php"
  );
  const templatePhp = await readFile(templatePath, "utf8");
  const appOrigin =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "") ||
    request.nextUrl.origin;

  const phpContent = buildConfiguredWooPlugin(templatePhp, {
    storeSlug: storeRes.data.slug,
    webhookUrl: `${appOrigin}/api/ingest/orders`,
    webhookSecret: intRes.data.webhook_secret,
    feedSecret,
  });

  return new NextResponse(phpContent, {
    status: 200,
    headers: {
      "Content-Type": "text/x-php; charset=utf-8",
      "Content-Disposition": `attachment; filename="endtropia-woo-${storeRes.data.slug}.php"`,
      "Cache-Control": "no-store",
    },
  });
}
