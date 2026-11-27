import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { assertSameOriginMutation } from "@/lib/auth/requestGuards";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import {
  MODULE_REGISTRY,
  resolveModuleEnabled,
} from "@/lib/modules/moduleRegistry";
import { requireSuperAdmin } from "@/lib/stores/adminAuth";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const storeIdSchema = z.string().uuid();

const toggleModuleSchema = z.object({
  module_key: z.string().trim().min(1),
  enabled: z.boolean(),
  settings: z.record(z.unknown()).optional(),
});

interface StoreModuleDbRow {
  store_id: string;
  module_key: string;
  enabled: boolean;
  settings: Record<string, unknown> | null;
  updated_at: string;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const auth = await requireSuperAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id: rawStoreId } = await context.params;
  const storeParsed = storeIdSchema.safeParse(rawStoreId);
  if (!storeParsed.success) {
    return NextResponse.json({ error: "ID de tienda inválido." }, { status: 400 });
  }
  const storeId = storeParsed.data;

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

  const rows = (dbModules ?? []) as StoreModuleDbRow[];
  const dbMap = new Map(rows.map((m) => [m.module_key, m]));
  const dbStateMap = new Map(rows.map((m) => [m.module_key, m.enabled]));

  const merged = Object.values(MODULE_REGISTRY).map((def) => {
    const keys = [def.key, ...(def.legacyKeys ?? [])];
    const existing = keys.map((k) => dbMap.get(k)).find(Boolean);
    return {
      key: def.key,
      name: def.name,
      description: def.description,
      category: def.category,
      enabled: resolveModuleEnabled(def, dbStateMap),
      implemented: def.implemented,
      badgeHint: def.badgeHint,
      settings: existing?.settings ?? {},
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

  const { id: rawStoreId } = await context.params;
  const storeParsed = storeIdSchema.safeParse(rawStoreId);
  if (!storeParsed.success) {
    return NextResponse.json({ error: "ID de tienda inválido." }, { status: 400 });
  }
  const storeId = storeParsed.data;

  const bodyRaw = await request.json().catch(() => ({}));
  const parsed = toggleModuleSchema.safeParse(bodyRaw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Datos de módulo inválidos." }, { status: 400 });
  }

  const moduleKey = parsed.data.module_key;
  const def = Object.hasOwn(MODULE_REGISTRY, moduleKey)
    ? MODULE_REGISTRY[moduleKey]
    : undefined;
  if (!def) {
    return NextResponse.json({ error: "Módulo desconocido." }, { status: 400 });
  }

  if (!def.implemented) {
    return NextResponse.json(
      { error: "Este módulo aún no está implementado y no puede habilitarse (Próximamente)." },
      { status: 400 }
    );
  }

  const admin = createInsForgeAdminClient();
  const nowIso = new Date().toISOString();
  const upsertRow: Record<string, unknown> = {
    store_id: storeId,
    module_key: def.key,
    enabled: parsed.data.enabled,
    updated_at: nowIso,
  };
  if (parsed.data.settings !== undefined) {
    upsertRow.settings = parsed.data.settings;
  }

  const { data, error } = await admin.database
    .from("store_modules")
    .upsert(upsertRow, { onConflict: "store_id,module_key" })
    .select()
    .single();

  if (error) {
    return NextResponse.json(
      { error: "Error al actualizar módulo.", details: error.message },
      { status: 500 }
    );
  }

  if (def.legacyKeys && def.legacyKeys.length > 0) {
    await admin.database
      .from("store_modules")
      .update({ enabled: parsed.data.enabled, updated_at: nowIso })
      .eq("store_id", storeId)
      .in("module_key", def.legacyKeys);
  }

  return NextResponse.json({ ok: true, module: data });
}
