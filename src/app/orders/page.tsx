import { redirect } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import {
  OrdersHubWorkspace,
  type OrdersHubTab,
} from "@/components/orders/OrdersHubWorkspace";
import { resolveSelectedStore } from "@/lib/auth/redirects";
import { parsePeriodKey } from "@/lib/metrics/periods";
import { getSessionContext } from "@/lib/stores/getAccessibleStores";
import { getStoreMetricsData } from "@/lib/stores/getStoreMetricsData";

interface OrdersPageProps {
  searchParams: Promise<{
    store?: string;
    period?: string;
    start?: string;
    end?: string;
    tab?: string;
  }>;
}

function parseTab(raw?: string): OrdersHubTab {
  if (raw === "marketplaces" || raw === "rescue") return raw;
  return "all";
}

export default async function OrdersPage({ searchParams }: OrdersPageProps) {
  const [{ user, stores }, params] = await Promise.all([
    getSessionContext(),
    searchParams,
  ]);

  if (!user) {
    redirect("/login?next=/orders");
  }

  const activeStore = resolveSelectedStore(stores, params.store);
  const activePeriod = parsePeriodKey(params.period);
  const initialTab = parseTab(params.tab);

  if (!activeStore) {
    return (
      <AppShell user={user} stores={stores} activeStore={null}>
        <section className="rounded-2xl border border-border bg-card p-8 text-center">
          <h1 className="text-lg font-semibold text-foreground">Sin tiendas asignadas</h1>
          <p className="mt-2 text-xs text-muted-foreground">
            Tu cuenta ({user.email}) no tiene acceso asignado en{" "}
            <code className="text-foreground">store_members</code>.
          </p>
        </section>
      </AppShell>
    );
  }

  const data = await getStoreMetricsData(
    activeStore.id,
    activePeriod,
    params.start,
    params.end,
    { includeInsights: false }
  );
  const canEdit = activeStore.role === "owner" || activeStore.role === "admin";

  return (
    <AppShell user={user} stores={stores} activeStore={activeStore}>
      <OrdersHubWorkspace
        key={`${activeStore.id}:${activePeriod}`}
        storeId={activeStore.id}
        storeSlug={activeStore.slug}
        storeName={activeStore.name}
        period={activePeriod}
        canEdit={canEdit}
        isSuperAdmin={Boolean(user.isSuperAdmin)}
        initialTab={initialTab}
        fraudRadar={data.fraudRadar}
        initialOrders={data.initialOrders}
        initialTotal={data.initialOrdersTotal}
        platforms={data.distinctPlatforms}
      />
    </AppShell>
  );
}
