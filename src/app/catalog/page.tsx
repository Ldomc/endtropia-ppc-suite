import { redirect } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { CatalogSection } from "@/components/catalog/CatalogSection";
import { resolveSelectedStore } from "@/lib/auth/redirects";
import { getSessionContext } from "@/lib/stores/getAccessibleStores";

interface CatalogPageProps {
  searchParams: Promise<{ store?: string }>;
}

export default async function CatalogPage({ searchParams }: CatalogPageProps) {
  const { user, stores } = await getSessionContext();

  if (!user) {
    redirect("/login?next=/catalog");
  }

  if (stores.length === 0) {
    return (
      <AppShell user={user} stores={stores} activeStore={null}>
        <div className="rounded-xl border border-border/70 bg-card p-12 text-center text-muted-foreground">
          No tienes tiendas asignadas para gestionar catálogo.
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
          No tienes tiendas asignadas para gestionar catálogo.
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell user={user} stores={stores} activeStore={activeStore}>
      <CatalogSection storeId={activeStore.id} storeSlug={activeStore.slug} />
    </AppShell>
  );
}
