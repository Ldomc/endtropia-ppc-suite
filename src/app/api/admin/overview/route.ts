import { NextResponse, type NextRequest } from "next/server";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { requireSuperAdmin } from "@/lib/stores/adminAuth";

export async function GET(request: NextRequest) {
  const auth = await requireSuperAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const q = request.nextUrl.searchParams.get("q")?.trim() || null;
  const admin = createInsForgeAdminClient();

  const [storesRes, usersRes] = await Promise.all([
    admin.database.rpc("admin_list_stores", { p_search: q, p_limit: 50 }),
    admin.database.rpc("admin_list_users", { p_search: q, p_limit: 50 }),
  ]);

  if (storesRes.error || usersRes.error) {
    console.error("[admin/overview] error:", storesRes.error?.message ?? usersRes.error?.message);
    return NextResponse.json({ error: "No se pudo cargar el panel global." }, { status: 500 });
  }

  return NextResponse.json({
    stores: storesRes.data ?? [],
    users: usersRes.data ?? [],
  });
}
