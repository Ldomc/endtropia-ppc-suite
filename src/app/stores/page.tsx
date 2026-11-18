import { redirect } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { NewStoreDialog } from "@/components/NewStoreDialog";
import { StoreIntegrationCard } from "@/components/StoreIntegrationCard";
import { StoreMembersSection } from "@/components/StoreMembersSection";
import { isPublicSignupEnabled } from "@/lib/auth/invitations";
import { resolveSelectedStore } from "@/lib/auth/redirects";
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
  const canCreateStore =
    Boolean(user.isSuperAdmin) || isPublicSignupEnabled(process.env.ALLOW_PUBLIC_SIGNUP);

  return (
    <AppShell user={user} stores={stores} activeStore={activeStore}>
      <div className="space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border/80 pb-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Onboarding Multitienda & Accesos RLS
            </p>
            <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-foreground">
              {activeStore ? activeStore.name : "Gestión de Tiendas"}
            </h1>
          </div>
          {canCreateStore ? <NewStoreDialog /> : null}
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
          <>
            <StoreIntegrationCard
              storeId={activeStore.id}
              storeSlug={activeStore.slug}
              canEdit={isOwner}
            />
            <StoreMembersSection storeId={activeStore.id} isOwner={isOwner} />
          </>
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
