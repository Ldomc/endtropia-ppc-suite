import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { assertSameOriginMutation } from "@/lib/auth/requestGuards";
import { createInsForgeServerClient } from "@/lib/insforge/server";
import { normalizeChannelSlug } from "@/lib/metrics/commissions";

const expenseUpsertSchema = z.object({
  store_id: z.string().uuid(),
  channel_name: z.string().trim().min(1, "Nombre de canal obligatorio").max(80),
  channel_slug: z.string().trim().max(80).optional(),
  period_year: z.coerce.number().int().min(2020).max(2050),
  period_month: z.coerce.number().int().min(1).max(12),
  cost_eur: z.coerce
    .number()
    .min(0, "El importe no puede ser negativo")
    .max(99_999_999.99, "Importe fuera de rango"),
  invoice_number: z.string().trim().max(80).optional().nullable(),
  notes: z.string().trim().max(300).optional().nullable(),
});

const deleteQuerySchema = z.object({
  id: z.string().uuid(),
  store_id: z.string().uuid(),
});

export async function GET(request: NextRequest) {
  const storeId = request.nextUrl.searchParams.get("store_id");
  if (!storeId || !z.string().uuid().safeParse(storeId).success) {
    return NextResponse.json({ error: "Valid store_id is required." }, { status: 400 });
  }

  const insforge = await createInsForgeServerClient();
  const { data: userData } = await insforge.auth.getCurrentUser();
  if (!userData?.user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { data, error } = await insforge.database
    .from("channel_expenses")
    .select("id, store_id, channel_slug, channel_name, period_year, period_month, cost_eur, invoice_number, notes")
    .eq("store_id", storeId)
    .order("period_year", { ascending: false })
    .order("period_month", { ascending: false })
    .limit(500);

  if (error) {
    console.error("[expenses] GET error:", error.message);
    return NextResponse.json({ error: "No se pudieron consultar los gastos." }, { status: 403 });
  }

  return NextResponse.json({ expenses: data ?? [] });
}

export async function POST(request: NextRequest) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = expenseUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos inválidos." },
      { status: 400 }
    );
  }

  const insforge = await createInsForgeServerClient();
  const { data: userData } = await insforge.auth.getCurrentUser();
  if (!userData?.user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const slug = normalizeChannelSlug(parsed.data.channel_slug || parsed.data.channel_name);
  const row = {
    store_id: parsed.data.store_id,
    channel_slug: slug,
    channel_name: parsed.data.channel_name,
    period_year: parsed.data.period_year,
    period_month: parsed.data.period_month,
    cost_eur: Number(parsed.data.cost_eur.toFixed(2)),
    invoice_number: parsed.data.invoice_number || null,
    notes: parsed.data.notes || null,
  };

  const { data, error } = await insforge.database
    .from("channel_expenses")
    .upsert([row], { onConflict: "store_id,channel_slug,period_year,period_month" })
    .select("id, store_id, channel_slug, channel_name, period_year, period_month, cost_eur, invoice_number, notes")
    .single();

  if (error) {
    console.error("[expenses] POST error:", error.message);
    return NextResponse.json({ error: "Sin permisos o error al guardar el gasto." }, { status: 403 });
  }

  return NextResponse.json({ expense: data }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  const csrf = assertSameOriginMutation(request, false);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  const parsed = deleteQuerySchema.safeParse({
    id: request.nextUrl.searchParams.get("id"),
    store_id: request.nextUrl.searchParams.get("store_id"),
  });
  if (!parsed.success) {
    return NextResponse.json({ error: "Valid id and store_id are required." }, { status: 400 });
  }

  const insforge = await createInsForgeServerClient();
  const { data: userData } = await insforge.auth.getCurrentUser();
  if (!userData?.user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { error } = await insforge.database
    .from("channel_expenses")
    .delete()
    .eq("id", parsed.data.id)
    .eq("store_id", parsed.data.store_id);

  if (error) {
    console.error("[expenses] DELETE error:", error.message);
    return NextResponse.json({ error: "Sin permisos o error al eliminar el gasto." }, { status: 403 });
  }

  return NextResponse.json({ ok: true });
}
