import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { requireStoreRole } from "@/lib/stores/storeAuth";
import type { StoreRole } from "@/types/domain";

const addMemberSchema = z.object({
  email: z.string().trim().email("Introduce un correo electrónico válido."),
  role: z.enum(["owner", "admin", "viewer"]).default("viewer"),
});

const patchMemberSchema = z.object({
  member_id: z.string().uuid(),
  role: z.enum(["owner", "admin", "viewer"]),
});

interface RouteContext {
  params: Promise<{ id: string }>;
}

interface MemberWithEmail {
  id: string;
  store_id: string;
  user_id: string;
  email: string;
  role: StoreRole;
  created_at: string;
}

async function countOwners(storeId: string): Promise<number> {
  const admin = createInsForgeAdminClient();
  const { count } = await admin.database
    .from("store_members")
    .select("id", { count: "exact", head: true })
    .eq("store_id", storeId)
    .eq("role", "owner");
  return count ?? 0;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner", "admin", "viewer"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const admin = createInsForgeAdminClient();
  const { data, error } = await admin.database.rpc("get_store_members_with_email", {
    p_store_id: storeId,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    members: (data ?? []) as MemberWithEmail[],
    callerRole: auth.role,
  });
}

export async function POST(request: NextRequest, context: RouteContext) {
  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = addMemberSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos inválidos." },
      { status: 400 }
    );
  }

  const admin = createInsForgeAdminClient();
  const { data: targetUserId, error: lookupError } = await admin.database.rpc(
    "resolve_user_id_by_email",
    { p_email: parsed.data.email }
  );

  if (lookupError || !targetUserId) {
    return NextResponse.json(
      {
        error: `No existe una cuenta registrada con ${parsed.data.email}. El usuario debe crearse primero en InsForge Auth.`,
      },
      { status: 404 }
    );
  }

  const { error: upsertError } = await admin.database
    .from("store_members")
    .upsert(
      [{ store_id: storeId, user_id: String(targetUserId), role: parsed.data.role }],
      { onConflict: "store_id,user_id" }
    );

  if (upsertError) {
    return NextResponse.json({ error: upsertError.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = patchMemberSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Parámetros inválidos." }, { status: 400 });
  }

  const admin = createInsForgeAdminClient();
  const { data: current } = await admin.database
    .from("store_members")
    .select("role")
    .eq("id", parsed.data.member_id)
    .eq("store_id", storeId)
    .maybeSingle();

  if (!current) {
    return NextResponse.json({ error: "Miembro no encontrado." }, { status: 404 });
  }

  if (current.role === "owner" && parsed.data.role !== "owner") {
    if ((await countOwners(storeId)) <= 1) {
      return NextResponse.json(
        { error: "No puedes quitar el rol owner al último propietario de la tienda." },
        { status: 400 }
      );
    }
  }

  const { error } = await admin.database
    .from("store_members")
    .update({ role: parsed.data.role })
    .eq("id", parsed.data.member_id)
    .eq("store_id", storeId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const memberId = request.nextUrl.searchParams.get("member_id");
  if (!memberId || !z.string().uuid().safeParse(memberId).success) {
    return NextResponse.json({ error: "Valid member_id required." }, { status: 400 });
  }

  const admin = createInsForgeAdminClient();
  const { data: current } = await admin.database
    .from("store_members")
    .select("role")
    .eq("id", memberId)
    .eq("store_id", storeId)
    .maybeSingle();

  if (!current) {
    return NextResponse.json({ error: "Miembro no encontrado." }, { status: 404 });
  }

  if (current.role === "owner" && (await countOwners(storeId)) <= 1) {
    return NextResponse.json(
      { error: "No puedes eliminar al último propietario de la tienda." },
      { status: 400 }
    );
  }

  const { error } = await admin.database
    .from("store_members")
    .delete()
    .eq("id", memberId)
    .eq("store_id", storeId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
