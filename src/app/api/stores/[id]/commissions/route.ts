import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { assertSameOriginMutation } from "@/lib/auth/requestGuards";
import { createInsForgeServerClient } from "@/lib/insforge/server";
import { requireStoreRole } from "@/lib/stores/storeAuth";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const commissionItemSchema = z.object({
  label: z.string().trim().max(60).optional(),
  percentRate: z.number().min(0).max(1),
  fixedFeeEur: z.number().min(0).max(500),
});

const updateCommissionsSchema = z.object({
  commissions: z.record(z.string().min(1).max(64), commissionItemSchema),
});

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin", "viewer"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const insforge = await createInsForgeServerClient();
  const { data, error } = await insforge.database
    .from("stores")
    .select("custom_commissions")
    .eq("id", storeId)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: "No se pudieron obtener las comisiones." }, { status: 500 });
  }

  return NextResponse.json(
    { commissions: data?.custom_commissions ?? {} },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = updateCommissionsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Estructura de comisiones no válida." },
      { status: 400 }
    );
  }

  const insforge = await createInsForgeServerClient();
  const { error } = await insforge.database
    .from("stores")
    .update({ custom_commissions: parsed.data.commissions })
    .eq("id", storeId);

  if (error) {
    return NextResponse.json({ error: "No se pudieron guardar las comisiones." }, { status: 500 });
  }

  return NextResponse.json({ ok: true, commissions: parsed.data.commissions });
}
