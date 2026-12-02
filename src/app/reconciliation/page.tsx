import { redirect } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { ReconciliationWorkspace } from "@/components/reconciliation/ReconciliationWorkspace";
import { resolveSelectedStore } from "@/lib/auth/redirects";
import { getSessionContext } from "@/lib/stores/getAccessibleStores";

interface ReconciliationPageProps {
  searchParams: Promise<{ store?: string }>;
}

export default async function ReconciliationPage({ searchParams }: ReconciliationPageProps) {
  const [{ user, stores }, { store: requestedStore }] = await Promise.all([
    getSessionContext(),
    searchParams,
  ]);

  if (!user) {
    redirect("/login?next=/reconciliation");
  }

  const activeStore = resolveSelectedStore(stores, requestedStore);
  if (!activeStore) {
    return (
      <AppShell user={user} stores={stores} activeStore={null}>
        <div className="rounded-xl border border-border/70 bg-card p-12 text-center text-muted-foreground">
          No tienes tiendas asignadas para auditar conciliación de stock.
        </div>
      </AppShell>
    );
  }

  const canEdit = activeStore.role === "owner" || activeStore.role === "admin";

  return (
    <AppShell user={user} stores={stores} activeStore={activeStore}>
      <ReconciliationWorkspace
        key={activeStore.id}
        storeId={activeStore.id}
        storeSlug={activeStore.slug}
        storeName={activeStore.name}
        canEdit={canEdit}
        isSuperAdmin={Boolean(user.isSuperAdmin)}
      />
    </AppShell>
  );
}
