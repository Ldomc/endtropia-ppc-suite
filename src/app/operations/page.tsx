import { redirect } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { FraudAndOrdersWorkspace } from "@/components/FraudAndOrdersWorkspace";
import { PeriodFilterBar } from "@/components/PeriodFilterBar";
import { resolveSelectedStore } from "@/lib/auth/redirects";
import { parsePeriodKey } from "@/lib/metrics/periods";
import { getSessionContext } from "@/lib/stores/getAccessibleStores";
import { getStoreMetricsData } from "@/lib/stores/getStoreMetricsData";

interface OperationsPageProps {
  searchParams: Promise<{ store?: string; period?: string; start?: string; end?: string }>;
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
        {/* Sticky Top Period Filter Bar (Preserves /operations path) */}
        <div className="sticky top-14 z-20 -mx-4 px-4 py-2 bg-background/85 backdrop-blur-md border-b border-border/40 shadow-xs transition-all">
          <PeriodFilterBar
            storeSlug={activeStore.slug}
            activePeriod={activePeriod}
            basePath="/operations"
            customStart={params.start}
            customEnd={params.end}
          />
        </div>

        {/* Unified Operations Workspace: Centinela Antifraude + Rescate Comercial + Tabla de Pedidos */}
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
