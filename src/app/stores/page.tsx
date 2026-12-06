import { redirect } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { NewStoreDialog } from "@/components/NewStoreDialog";
import { StoreGatewayCommissionsCard } from "@/components/StoreGatewayCommissionsCard";
import { StoreIntegrationCard } from "@/components/StoreIntegrationCard";
import { StoreMembersSection } from "@/components/StoreMembersSection";
import { StoreStorageR2Card } from "@/components/StoreStorageR2Card";
import { SyncOrdersButton } from "@/components/SyncOrdersButton";
import { WebhookHealthBadge } from "@/components/WebhookHealthBadge";
import { isPublicSignupEnabled } from "@/lib/auth/invitations";
import { resolveSelectedStore } from "@/lib/auth/redirects";
import { createInsForgeServerClient } from "@/lib/insforge/server";
import { getSessionContext } from "@/lib/stores/getAccessibleStores";

interface StoresPageProps {
  searchParams: Promise<{ store?: string; created?: string }>;
}

export default async function StoresPage({ searchParams }: StoresPageProps) {
  const [{ user, stores }, params] = await Promise.all([
    getSessionContext(),
    searchParams,
  ]);

  if (!user) {
    redirect("/login?next=/stores");
  }

  const activeStore = resolveSelectedStore(stores, params.store);
  const isOwner = activeStore?.role === "owner";
  const canEdit = isOwner || activeStore?.role === "admin";
  const canCreateStore =
    Boolean(user.isSuperAdmin) || isPublicSignupEnabled(process.env.ALLOW_PUBLIC_SIGNUP);

  let latestOrder: { wooOrderId: number; status: string; orderedAt: string } | null = null;
  if (activeStore) {
    const insforge = await createInsForgeServerClient();
    const { data: latestRow } = await insforge.database
      .from("orders")
      .select("woo_order_id, status, ordered_at")
      .eq("store_id", activeStore.id)
      .order("ordered_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (latestRow) {
      latestOrder = {
        wooOrderId: Number(latestRow.woo_order_id),
        status: String(latestRow.status),
        orderedAt: String(latestRow.ordered_at),
      };
    }
  }

  return (
    <AppShell user={user} stores={stores} activeStore={activeStore}>
      <div className="space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border/80 pb-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Ajustes de Tienda & Configuración
            </p>
            <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-foreground">
              {activeStore ? activeStore.name : "Gestión de Tiendas"}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {activeStore ? (
              <>
                <WebhookHealthBadge
                  storeSlug={activeStore.slug}
                  latestOrder={latestOrder}
                  hideLink
                />
                {canEdit ? <SyncOrdersButton storeId={activeStore.id} /> : null}
              </>
            ) : null}
            {canCreateStore ? <NewStoreDialog /> : null}
          </div>
        </header>

        {params.created === "1" && activeStore ? (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-700 dark:text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>
              Tienda <strong>{activeStore.name}</strong> creada. Descarga ahora su plugin
              WordPress preconfigurado, instálalo y pulsa <strong>Probar conexión</strong>.
            </span>
          </div>
        ) : null}

        {activeStore ? (
          <div className="space-y-6">
            <StoreIntegrationCard
              storeId={activeStore.id}
              storeSlug={activeStore.slug}
              canEdit={isOwner}
            />

            <StoreStorageR2Card storeId={activeStore.id} canEdit={isOwner} />

            <StoreGatewayCommissionsCard
              storeId={activeStore.id}
              canEdit={canEdit}
              initialCommissions={activeStore.custom_commissions ?? {}}
            />

            <StoreMembersSection storeId={activeStore.id} callerRole={activeStore.role} />
          </div>
        ) : (
          <section className="rounded-2xl border border-border bg-card/50 p-8 text-center">
            <h2 className="text-base font-semibold text-foreground">
              Crea tu primera tienda en menos de 2 minutos
            </h2>
            <p className="mt-2 text-xs text-muted-foreground">
              Pulsa <strong>Nueva tienda</strong> arriba para generar automáticamente sus
              claves, acceso owner y plugin WooCommerce preconfigurado.
            </p>
          </section>
        )}
      </div>
    </AppShell>
  );
}
