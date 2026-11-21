import { redirect } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { SuperAdminConsole } from "@/components/SuperAdminConsole";
import { StoreModulesManager } from "@/components/admin/StoreModulesManager";
import { getSessionContext } from "@/lib/stores/getAccessibleStores";

export default async function AdminPage() {
  const { user, stores } = await getSessionContext();

  if (!user) {
    redirect("/login?next=/admin");
  }

  if (!user.isSuperAdmin) {
    redirect("/");
  }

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

        {/* 1. Module Feature Flags Manager per store */}
        <StoreModulesManager stores={stores} />

        {/* 2. Global directory & Store onboarding */}
        <SuperAdminConsole adminEmail={user.email} />
      </div>
    </AppShell>
  );
}
