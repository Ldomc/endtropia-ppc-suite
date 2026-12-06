import { NextResponse, type NextRequest } from "next/server";
import { assertSameOriginMutation } from "@/lib/auth/requestGuards";
import { getSessionContext } from "@/lib/stores/getAccessibleStores";
import { requireStoreRole } from "@/lib/stores/storeAuth";
import type { StoreRole } from "@/types/domain";
import { isIncidentCenterEnabled } from "./incidentSync";

export type IncidentRouteAuth =
  | { ok: true; userId: string; role: StoreRole; actorName: string }
  | { ok: false; response: NextResponse };

export async function authorizeIncidentRequest(
  request: NextRequest,
  storeId: string,
  allowedRoles: readonly StoreRole[],
  isMutation: boolean,
  requireJson = true
): Promise<IncidentRouteAuth> {
  if (isMutation) {
    const sameOrigin = assertSameOriginMutation(request, requireJson);
    if (!sameOrigin.ok) {
      return {
        ok: false,
        response: NextResponse.json({ error: sameOrigin.error }, { status: sameOrigin.status }),
      };
    }
  }

  const auth = await requireStoreRole(storeId, allowedRoles);
  if (!auth.ok) {
    return {
      ok: false,
      response: NextResponse.json({ error: auth.error }, { status: auth.status }),
    };
  }

  const enabled = await isIncidentCenterEnabled(storeId);
  if (!enabled) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "El módulo Centro de Incidencias está desactivado para esta tienda." },
        { status: 403 }
      ),
    };
  }

  let actorName = "Equipo Tienda";
  if (isMutation) {
    const session = await getSessionContext();
    actorName = session.user?.name?.trim() || session.user?.email || "Equipo Tienda";
  }

  return { ok: true, userId: auth.userId, role: auth.role, actorName };
}
