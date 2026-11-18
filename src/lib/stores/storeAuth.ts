import { z } from "zod";
import { createInsForgeServerClient } from "@/lib/insforge/server";
import type { StoreRole } from "@/types/domain";

const uuidSchema = z.string().uuid();

export type StoreAuthResult =
  | { ok: true; userId: string; role: StoreRole }
  | { ok: false; status: number; error: string };

export async function requireStoreRole(
  storeId: string,
  allowedRoles: readonly StoreRole[]
): Promise<StoreAuthResult> {
  if (!uuidSchema.safeParse(storeId).success) {
    return { ok: false, status: 400, error: "Invalid store id." };
  }

  const insforge = await createInsForgeServerClient();
  const { data: userData } = await insforge.auth.getCurrentUser();
  const userId = userData?.user?.id;
  if (!userId) {
    return { ok: false, status: 401, error: "Authentication required." };
  }

  const { data: membership } = await insforge.database
    .from("store_members")
    .select("role")
    .eq("store_id", storeId)
    .eq("user_id", userId)
    .maybeSingle();

  const role = membership?.role as StoreRole | undefined;
  if (!role || !allowedRoles.includes(role)) {
    return { ok: false, status: 403, error: "Insufficient store permissions." };
  }

  return { ok: true, userId, role };
}
