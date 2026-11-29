import { redirect } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { IncidentCenterWorkspace } from "@/components/incidents/IncidentCenterWorkspace";
import { resolveSelectedStore } from "@/lib/auth/redirects";
import { getSessionContext } from "@/lib/stores/getAccessibleStores";

interface IncidentsPageProps {
  searchParams: Promise<{ store?: string }>;
}

export default async function IncidentsPage({ searchParams }: IncidentsPageProps) {
  const [{ user, stores }, { store: requestedStore }] = await Promise.all([
    getSessionContext(),
    searchParams,
  ]);

  if (!user) {
    redirect("/login?next=/incidents");
  }

  const activeStore = resolveSelectedStore(stores, requestedStore);
  if (!activeStore) {
    return (
      <AppShell user={user} stores={stores} activeStore={null}>
        <div className="rounded-xl border border-border/70 bg-card p-12 text-center text-muted-foreground">
          No tienes tiendas asignadas para gestionar incidencias y mensajería.
        </div>
      </AppShell>
    );
  }

  const canEdit = activeStore.role === "owner" || activeStore.role === "admin";

  return (
    <AppShell user={user} stores={stores} activeStore={activeStore}>
      <IncidentCenterWorkspace
        key={activeStore.id}
        storeId={activeStore.id}
        storeName={activeStore.name}
        canEdit={canEdit}
      />
    </AppShell>
  );
}
