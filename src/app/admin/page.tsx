import { redirect } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { SuperAdminConsole } from "@/components/SuperAdminConsole";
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
      <div className="space-y-6">
        <header className="border-b border-border/80 pb-5">
          <p className="text-xs font-medium uppercase tracking-wider text-amber-600 dark:text-amber-400">
            Super Admin · Plataforma SaaS Multitienda
          </p>
          <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-foreground">
            Gestión Global de Tiendas y Usuarios
          </h1>
        </header>

        <SuperAdminConsole adminEmail={user.email} />
      </div>
    </AppShell>
  );
}
