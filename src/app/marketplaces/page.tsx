import { redirect } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { MarketplaceSection } from "@/components/marketplaces/MarketplaceSection";
import { resolveSelectedStore } from "@/lib/auth/redirects";
import { getSessionContext } from "@/lib/stores/getAccessibleStores";

interface MarketplacesPageProps {
  searchParams: Promise<{ store?: string }>;
}

export default async function MarketplacesPage({ searchParams }: MarketplacesPageProps) {
  const { user, stores } = await getSessionContext();

  if (!user) {
    redirect("/login?next=/marketplaces");
  }

  if (stores.length === 0) {
    return (
      <AppShell user={user} stores={stores} activeStore={null}>
        <div className="rounded-xl border border-border/70 bg-card p-12 text-center text-muted-foreground">
          No tienes tiendas asignadas para configurar marketplaces.
        </div>
      </AppShell>
    );
  }

  const { store: requestedStore } = await searchParams;
  const activeStore = resolveSelectedStore(stores, requestedStore);

  if (!activeStore) {
    return (
      <AppShell user={user} stores={stores} activeStore={null}>
        <div className="rounded-xl border border-border/70 bg-card p-12 text-center text-muted-foreground">
          No tienes tiendas asignadas para configurar marketplaces.
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell user={user} stores={stores} activeStore={activeStore}>
      <MarketplaceSection storeId={activeStore.id} storeSlug={activeStore.slug} />
    </AppShell>
  );
}
