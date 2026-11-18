import { createInsForgeServerClient } from "@/lib/insforge/server";

export type SuperAdminCheck =
  | { ok: true; userId: string; email: string }
  | { ok: false; status: number; error: string };

export async function requireSuperAdmin(): Promise<SuperAdminCheck> {
  const insforge = await createInsForgeServerClient();
  const { data: userData } = await insforge.auth.getCurrentUser();
  const user = userData?.user;
  if (!user?.id) {
    return { ok: false, status: 401, error: "Authentication required." };
  }

  const { data } = await insforge.database
    .from("platform_admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!data?.user_id) {
    return { ok: false, status: 403, error: "Super Admin access required." };
  }

  return { ok: true, userId: user.id, email: user.email };
}
