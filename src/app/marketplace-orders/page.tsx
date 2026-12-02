import { redirect } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { MarketplaceOrdersWorkspace } from "@/components/marketplaces/orders/MarketplaceOrdersWorkspace";
import { resolveSelectedStore } from "@/lib/auth/redirects";
import { getSessionContext } from "@/lib/stores/getAccessibleStores";

interface MarketplaceOrdersPageProps {
  searchParams: Promise<{ store?: string }>;
}

export default async function MarketplaceOrdersPage({
  searchParams,
}: MarketplaceOrdersPageProps) {
  const [{ user, stores }, { store: requestedStore }] = await Promise.all([
    getSessionContext(),
    searchParams,
  ]);

  if (!user) {
    redirect("/login?next=/marketplace-orders");
  }

  const activeStore = resolveSelectedStore(stores, requestedStore);
  if (!activeStore) {
    return (
      <AppShell user={user} stores={stores} activeStore={null}>
        <div className="rounded-xl border border-border/70 bg-card p-12 text-center text-muted-foreground">
          No tienes tiendas asignadas para gestionar pedidos de marketplaces.
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell user={user} stores={stores} activeStore={activeStore}>
      <MarketplaceOrdersWorkspace
        key={activeStore.id}
        storeId={activeStore.id}
        storeSlug={activeStore.slug}
        storeName={activeStore.name}
        isSuperAdmin={Boolean(user.isSuperAdmin)}
      />
    </AppShell>
  );
}
