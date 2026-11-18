import { createInsForgeServerClient } from "@/lib/insforge/server";
import type { AuthUserSummary, Store, StoreAccess, StoreRole } from "@/types/domain";

interface MemberRow {
  store_id: string;
  role: StoreRole;
}

export interface SessionContext {
  user: AuthUserSummary | null;
  stores: StoreAccess[];
}

export async function getSessionContext(): Promise<SessionContext> {
  const insforge = await createInsForgeServerClient();
  const { data: userData, error: userError } = await insforge.auth.getCurrentUser();

  const rawUser = userData?.user;
  if (userError || !rawUser) {
    return { user: null, stores: [] };
  }

  const user: AuthUserSummary = {
    id: rawUser.id,
    email: rawUser.email,
    name: rawUser.profile?.name ?? null,
  };

  const [storesRes, membersRes, adminRes] = await Promise.all([
    insforge.database
      .from("stores")
      .select("id, slug, name, domain, currency, platform, active, custom_commissions, created_at")
      .eq("active", true)
      .order("name", { ascending: true })
      .limit(100),
    insforge.database
      .from("store_members")
      .select("store_id, role")
      .eq("user_id", user.id)
      .limit(100),
    insforge.database
      .from("platform_admins")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle(),
  ]);

  user.isSuperAdmin = Boolean(adminRes.data?.user_id);

  if (storesRes.error || membersRes.error) {
    return { user, stores: [] };
  }

  const roleByStore = new Map<string, StoreRole>();
  for (const row of (membersRes.data ?? []) as MemberRow[]) {
    roleByStore.set(row.store_id, row.role);
  }

  const stores: StoreAccess[] = ((storesRes.data ?? []) as Store[])
    .filter((store) => roleByStore.has(store.id))
    .map((store) => ({
      ...store,
      role: roleByStore.get(store.id) ?? "viewer",
    }));

  return { user, stores };
}
