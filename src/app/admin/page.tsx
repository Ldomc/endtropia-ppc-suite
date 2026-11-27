import { redirect } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { SuperAdminConsole } from "@/components/SuperAdminConsole";
import { StoreModulesManager } from "@/components/admin/StoreModulesManager";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { getSessionContext } from "@/lib/stores/getAccessibleStores";

interface AdminStoreRow {
  id: string;
  name: string;
  slug: string;
}

export default async function AdminPage() {
  const { user, stores } = await getSessionContext();

  if (!user) {
    redirect("/login?next=/admin");
  }

  if (!user.isSuperAdmin) {
    redirect("/");
  }

  const admin = createInsForgeAdminClient();
  const { data: adminStores } = await admin.database.rpc("admin_list_stores", {
    p_search: null,
    p_limit: 200,
  });

  const allStores: AdminStoreRow[] =
    Array.isArray(adminStores) && adminStores.length > 0
      ? (adminStores as AdminStoreRow[]).map((s) => ({
          id: s.id,
          name: s.name,
          slug: s.slug,
        }))
      : stores.map((s) => ({ id: s.id, name: s.name, slug: s.slug }));

  return (
    <AppShell user={user} stores={stores} activeStore={stores[0] ?? null}>
      <div className="space-y-8">
        <header className="border-b border-border/80 pb-5">
          <p className="text-xs font-medium uppercase tracking-wider text-amber-600 dark:text-amber-400">
            Super Admin · Plataforma SaaS Multitienda
          </p>
          <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-foreground">
            Gobernanza Global y Control de Módulos
          </h1>
        </header>

        {/* 1. Module Feature Flags Manager across all SaaS stores */}
        <StoreModulesManager stores={allStores} />

        {/* 2. Global directory & Store onboarding */}
        <SuperAdminConsole adminEmail={user.email} />
      </div>
    </AppShell>
  );
}
