import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { assertSameOriginMutation } from "@/lib/auth/requestGuards";
import { createInsForgeServerClient } from "@/lib/insforge/server";

const crmUpdateSchema = z.object({
  store_id: z.string().uuid(),
  lead_status: z.enum(["pending", "contacted", "recovered", "discarded", "fraud"]),
  crm_notes: z.string().trim().max(1000).nullable().optional(),
});

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  const { id } = await context.params;
  const orderRowId = Number(id);
  if (!Number.isInteger(orderRowId) || orderRowId <= 0) {
    return NextResponse.json({ error: "Invalid order id." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const parsed = crmUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid CRM payload." },
      { status: 400 }
    );
  }

  const insforge = await createInsForgeServerClient();
  const { data: userData } = await insforge.auth.getCurrentUser();
  if (!userData?.user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const updatePayload: { lead_status: string; crm_notes?: string | null } = {
    lead_status: parsed.data.lead_status,
  };
  if (parsed.data.crm_notes !== undefined) {
    updatePayload.crm_notes = parsed.data.crm_notes;
  }

  // RLS + column grants enforce owner/admin role and restrict updates strictly to lead_status and crm_notes.
  const { data, error } = await insforge.database
    .from("orders")
    .update(updatePayload)
    .eq("id", orderRowId)
    .eq("store_id", parsed.data.store_id)
    .select("id, woo_order_id, lead_status, crm_notes")
    .maybeSingle();

  if (error) {
    console.error("[orders/crm] PATCH error:", error.message);
    return NextResponse.json({ error: "No tienes permisos para editar el CRM." }, { status: 403 });
  }
  if (!data) {
    return NextResponse.json({ error: "Order not found or not editable." }, { status: 404 });
  }

  return NextResponse.json({ order: data });
}
