import { redirect } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { FraudAndOrdersWorkspace } from "@/components/FraudAndOrdersWorkspace";
import { GatewayAnalyticsSection } from "@/components/GatewayAnalyticsSection";
import { KpiSummaryCards } from "@/components/KpiSummaryCards";
import { MultichannelPnLSection } from "@/components/MultichannelPnLSection";
import { PeriodFilterBar } from "@/components/PeriodFilterBar";
import { PlatformAttributionTable } from "@/components/PlatformAttributionTable";
import { resolveSelectedStore } from "@/lib/auth/redirects";
import { parsePeriodKey } from "@/lib/metrics/periods";
import { getSessionContext } from "@/lib/stores/getAccessibleStores";
import { getStoreMetricsData } from "@/lib/stores/getStoreMetricsData";

interface HomePageProps {
  searchParams: Promise<{ store?: string; period?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const [{ user, stores }, params] = await Promise.all([
    getSessionContext(),
    searchParams,
  ]);

  if (!user) {
    redirect("/login");
  }

  const activeStore = resolveSelectedStore(stores, params.store);
  const activePeriod = parsePeriodKey(params.period);

  if (!activeStore) {
    return (
      <AppShell user={user} stores={stores} activeStore={null}>
        <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-8 text-center">
          <h1 className="text-lg font-semibold text-white">Sin tiendas asignadas</h1>
          <p className="mt-2 text-xs text-slate-400">
            Tu cuenta ({user.email}) está autenticada, pero aún no tiene acceso asignado a
            Movilines o Zomvy en <code className="text-slate-200">store_members</code>.
          </p>
        </section>
      </AppShell>
    );
  }

  const data = await getStoreMetricsData(activeStore.id, activePeriod);
  const canEdit = activeStore.role === "owner" || activeStore.role === "admin";

  return (
    <AppShell user={user} stores={stores} activeStore={activeStore}>
      <div className="space-y-6">
        <header className="space-y-4 border-b border-slate-800/80 pb-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-indigo-400">
              KPIs de Pedidos WooCommerce
            </p>
            <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-white">
              {activeStore.name}
            </h1>
          </div>
          <PeriodFilterBar
            storeId={activeStore.id}
            storeSlug={activeStore.slug}
            activePeriod={activePeriod}
            canSync={canEdit}
          />
        </header>

        <KpiSummaryCards kpi={data.kpi} />

        <div className="grid gap-6 xl:grid-cols-2">
          <PlatformAttributionTable rows={data.attribution} />
          <GatewayAnalyticsSection gateways={data.gateways} />
        </div>

        <MultichannelPnLSection
          storeId={activeStore.id}
          storeName={activeStore.name}
          canEdit={canEdit}
          pnl={data.pnl}
          expenses={data.expenses}
        />

        <FraudAndOrdersWorkspace
          storeId={activeStore.id}
          storeName={activeStore.name}
          period={activePeriod}
          canEdit={canEdit}
          fraudRadar={data.fraudRadar}
          initialOrders={data.initialOrders}
          initialTotal={data.initialOrdersTotal}
          platforms={data.distinctPlatforms}
        />
      </div>
    </AppShell>
  );
}
