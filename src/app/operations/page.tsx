import { redirect } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { FraudAndOrdersWorkspace } from "@/components/FraudAndOrdersWorkspace";
import { PeriodFilterBar } from "@/components/PeriodFilterBar";
import { WebhookHealthBadge } from "@/components/WebhookHealthBadge";
import { resolveSelectedStore } from "@/lib/auth/redirects";
import { parsePeriodKey } from "@/lib/metrics/periods";
import { getSessionContext } from "@/lib/stores/getAccessibleStores";
import { getStoreMetricsData } from "@/lib/stores/getStoreMetricsData";

interface OperationsPageProps {
  searchParams: Promise<{ store?: string; period?: string }>;
}

export default async function OperationsPage({
  searchParams,
}: OperationsPageProps) {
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
            Tu cuenta ({user.email}) no tiene acceso asignado en{" "}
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
        <header className="space-y-4 border-b border-border/80 pb-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                Consola de Operaciones & Seguridad
              </p>
              <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
                <span>Centinela & Rescate Comercial</span>
                <span className="text-sm font-normal text-muted-foreground">
                  · {activeStore.name}
                </span>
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

        {/* Unified Operations Workspace: Fraud Radar + Interactive Orders Table + Forensic Dialog */}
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
