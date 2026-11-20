import { redirect } from "next/navigation";
import { AdvancedInsightsSection } from "@/components/AdvancedInsightsSection";
import { AppShell } from "@/components/AppShell";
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
  searchParams: Promise<{ store?: string; period?: string; start?: string; end?: string }>;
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
        <section className="rounded-2xl border border-border bg-card/50 p-8 text-center">
          <h1 className="text-lg font-semibold text-foreground">Sin tiendas asignadas</h1>
          <p className="mt-2 text-xs text-muted-foreground">
            Tu cuenta ({user.email}) está autenticada, pero aún no tiene acceso asignado en{" "}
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
    params.end
  );
  const canEdit = activeStore.role === "owner" || activeStore.role === "admin";

  return (
    <AppShell user={user} stores={stores} activeStore={activeStore}>
      <div className="space-y-5">
        {/* Sticky Top Period Filter Bar */}
        <div className="sticky top-14 z-20 -mx-4 px-4 py-2 bg-background/85 backdrop-blur-md border-b border-border/40 shadow-xs transition-all">
          <PeriodFilterBar
            storeSlug={activeStore.slug}
            activePeriod={activePeriod}
            basePath="/"
            customStart={params.start}
            customEnd={params.end}
          />
        </div>

        {/* 1. Top KPI Summary Cards (Facturación cobrada, Tasa de cierre real, AOV, Capital no cobrado con comparativa) */}
        <KpiSummaryCards
          kpi={data.kpi}
          comparison={data.advancedInsights.comparison}
        />

        {/* 2. Pasarelas de Pago & Financiación */}
        <GatewayAnalyticsSection
          gateways={data.gateways}
          storeSlug={activeStore.slug}
        />

        {/* 3. Inteligencia de Pedidos: Horarios / Ciudades / Dispositivos */}
        <AdvancedInsightsSection insights={data.advancedInsights} />

        {/* 4. Atribución Multicanal & P&L Rentabilidad */}
        <div className="grid gap-5">
          <PlatformAttributionTable
            rows={data.attribution}
            crossFlow={data.crossFlow}
            storeId={activeStore.id}
            storeName={activeStore.name}
            canEdit={canEdit}
          />
          <MultichannelPnLSection
            storeId={activeStore.id}
            storeName={activeStore.name}
            canEdit={canEdit}
            pnl={data.pnl}
            expenses={data.expenses}
            availableChannels={data.distinctPlatforms}
          />
        </div>
      </div>
    </AppShell>
  );
}
