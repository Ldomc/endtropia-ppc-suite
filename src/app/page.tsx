import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Phone } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { GatewayAnalyticsSection } from "@/components/GatewayAnalyticsSection";
import { KpiSummaryCards } from "@/components/KpiSummaryCards";
import { MultichannelPnLSection } from "@/components/MultichannelPnLSection";
import { PeriodFilterBar } from "@/components/PeriodFilterBar";
import { PlatformAttributionTable } from "@/components/PlatformAttributionTable";
import { WebhookHealthBadge } from "@/components/WebhookHealthBadge";
import { formatEur } from "@/lib/format";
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

  const data = await getStoreMetricsData(activeStore.id, activePeriod);
  const canEdit = activeStore.role === "owner" || activeStore.role === "admin";

  return (
    <AppShell user={user} stores={stores} activeStore={activeStore}>
      <div className="space-y-6">
        {/* Header with Title and Webhook Health */}
        <header className="space-y-4 border-b border-border/80 pb-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Rendimiento & Finanzas
                </p>
              </div>
              <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
                <span>{activeStore.name}</span>
              </h1>
            </div>

            <WebhookHealthBadge
              storeSlug={activeStore.slug}
              latestOrder={data.latestOrder}
            />
          </div>

          <PeriodFilterBar
            storeId={activeStore.id}
            storeSlug={activeStore.slug}
            activePeriod={activePeriod}
            canSync={canEdit}
          />
        </header>

        {/* Commercial Rescue Alert Banner (Bridge to Operations) */}
        {data.fraudRadar.rescueCount > 0 ? (
          <Link
            href={`/operations?store=${encodeURIComponent(
              activeStore.slug
            )}&period=${activePeriod}`}
            className="group flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent p-4 transition-all duration-200 hover:border-amber-500/50 hover:from-amber-500/15"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-300 border border-amber-500/30 shadow-sm">
                <Phone className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-bold text-foreground flex items-center gap-2">
                  <span>{data.fraudRadar.rescueCount} clientes listos para rescate comercial</span>
                  <span className="font-mono text-amber-600 dark:text-amber-300 font-semibold">
                    ({formatEur(data.fraudRadar.failedRevenue, true)} en compras caídas)
                  </span>
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Intentos fallidos con pasarela sin compra cobrada. Pasa a la consola de Operaciones para contactar por WhatsApp en 1 clic.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-300 group-hover:translate-x-1 transition-transform">
              <span>Abrir Operaciones</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        ) : null}

        {/* 1. Top KPI Summary Cards */}
        <KpiSummaryCards kpi={data.kpi} />

        {/* 2. Pasarelas de Pago & Financiación (Directly explains the close rate!) */}
        <GatewayAnalyticsSection gateways={data.gateways} />

        {/* 3. Platform Attribution & P&L Multichannel */}
        <div className="grid gap-6">
          <PlatformAttributionTable rows={data.attribution} />
          <MultichannelPnLSection
            storeId={activeStore.id}
            storeName={activeStore.name}
            canEdit={canEdit}
            pnl={data.pnl}
            expenses={data.expenses}
          />
        </div>
      </div>
    </AppShell>
  );
}
