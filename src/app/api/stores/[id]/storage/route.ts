import { NextResponse, type NextRequest } from "next/server";
import { assertSameOriginMutation, getTrustedAppOrigin } from "@/lib/auth/requestGuards";
import {
  getStoreR2ConfigSummary,
  saveStoreR2Config,
  verifyAndConfigureR2Bucket,
} from "@/lib/storage/r2Service";
import { buildR2CorsPolicyJson, saveStoreR2ConfigSchema } from "@/lib/storage/types";
import { requireStoreRole } from "@/lib/stores/storeAuth";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const storage = await getStoreR2ConfigSummary(storeId);
    const corsSnippet = buildR2CorsPolicyJson([getTrustedAppOrigin(request)]);
    return NextResponse.json(
      { storage, corsSnippet },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "No se pudo leer configuración R2." },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = saveStoreR2ConfigSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Configuración R2 inválida." },
      { status: 400 }
    );
  }

  try {
    const storage = await saveStoreR2Config(storeId, parsed.data);
    return NextResponse.json({ ok: true, storage });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "No se pudo guardar R2." },
      { status: 400 }
    );
  }
}

export async function POST(request: NextRequest, context: RouteContext) {
  const csrf = assertSameOriginMutation(request, false);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  const { id: storeId } = await context.params;
  const auth = await requireStoreRole(storeId, ["owner"]);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const result = await verifyAndConfigureR2Bucket(storeId, [getTrustedAppOrigin(request)]);
    const storage = await getStoreR2ConfigSummary(storeId);
    return NextResponse.json(
      { ...result, storage },
      { status: result.ok ? 200 : 400, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Error probando R2." },
      { status: 500 }
    );
  }
}
