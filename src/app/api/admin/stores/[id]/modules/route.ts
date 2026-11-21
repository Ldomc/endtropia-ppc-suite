import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { assertSameOriginMutation } from "@/lib/auth/requestGuards";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { MODULE_REGISTRY, isKnownModule } from "@/lib/modules/moduleRegistry";
import { requireSuperAdmin } from "@/lib/stores/adminAuth";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const toggleModuleSchema = z.object({
  module_key: z.string().trim(),
  enabled: z.boolean(),
  settings: z.record(z.unknown()).optional(),
});

export async function GET(_request: NextRequest, context: RouteContext) {
  const auth = await requireSuperAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id: storeId } = await context.params;
  const admin = createInsForgeAdminClient();

  const { data: dbModules, error } = await admin.database
    .from("store_modules")
    .select("store_id, module_key, enabled, settings, updated_at")
    .eq("store_id", storeId);

  if (error) {
    return NextResponse.json(
      { error: "Error al consultar módulos de la tienda.", details: error.message },
      { status: 500 }
    );
  }

  const dbMap = new Map((dbModules || []).map((m) => [m.module_key, m]));

  const merged = Object.values(MODULE_REGISTRY).map((def) => {
    const existing = dbMap.get(def.key);
    return {
      key: def.key,
      name: def.name,
      description: def.description,
      category: def.category,
      enabled: existing ? existing.enabled : def.defaultEnabled,
      settings: existing?.settings || {},
      requiresIntegration: def.requiresIntegration || false,
    };
  });

  return NextResponse.json({ modules: merged });
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  const auth = await requireSuperAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id: storeId } = await context.params;
  const bodyRaw = await request.json().catch(() => ({}));
  const parsed = toggleModuleSchema.safeParse(bodyRaw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Datos de módulo inválidos." }, { status: 400 });
  }

  if (!isKnownModule(parsed.data.module_key)) {
    return NextResponse.json({ error: "Módulo desconocido." }, { status: 400 });
  }

  const admin = createInsForgeAdminClient();

  const { data, error } = await admin.database
    .from("store_modules")
    .upsert(
      {
        store_id: storeId,
        module_key: parsed.data.module_key,
        enabled: parsed.data.enabled,
        settings: parsed.data.settings || {},
        updated_at: new Date().toISOString(),
      },
      { onConflict: "store_id,module_key" }
    )
    .select()
    .single();

  if (error) {
    return NextResponse.json(
      { error: "Error al actualizar módulo.", details: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, module: data });
}
