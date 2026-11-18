import { redirect } from "next/navigation";
import { CheckCircle2, Database, Layers, Shield } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { resolveSelectedStore } from "@/lib/auth/redirects";
import { getSessionContext } from "@/lib/stores/getAccessibleStores";

interface HomePageProps {
  searchParams: Promise<{ store?: string }>;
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

  return (
    <AppShell user={user} stores={stores} activeStore={activeStore}>
      <section className="space-y-6">
        <header className="flex flex-col gap-1 border-b border-slate-800/80 pb-5">
          <p className="text-xs font-medium uppercase tracking-wider text-indigo-400">
            Fase 0 — Cimientos Multi-Tenant Activos
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            {activeStore ? activeStore.name : "Bienvenido a Endtropia Hub"}
          </h1>
          <p className="text-sm text-slate-400">
            {activeStore
              ? `Rol activo: ${activeStore.role} · Moneda: ${activeStore.currency} · Plataforma: ${activeStore.platform}`
              : "Tu cuenta está autenticada, pero aún no tiene tiendas asignadas en store_members."}
          </p>
        </header>

        <div className="grid gap-4 md:grid-cols-3">
          <article className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <div className="flex items-center gap-2 text-emerald-400">
              <Shield className="h-4 w-4" />
              <h2 className="text-sm font-medium text-white">Aislamiento RLS Activo</h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Solo recibes tiendas y filas donde tu usuario existe en{" "}
              <code className="text-slate-200">store_members</code>. Los secretos de
              integración permanecen bloqueados en servidor.
            </p>
          </article>

          <article className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <div className="flex items-center gap-2 text-indigo-400">
              <Database className="h-4 w-4" />
              <h2 className="text-sm font-medium text-white">Esquema Base InsForge</h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Tablas <code className="text-slate-200">stores</code>,{" "}
              <code className="text-slate-200">orders</code> y{" "}
              <code className="text-slate-200">channel_expenses</code> listas para recibir
              pedidos reales de WooCommerce.
            </p>
          </article>

          <article className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <div className="flex items-center gap-2 text-amber-400">
              <Layers className="h-4 w-4" />
              <h2 className="text-sm font-medium text-white">Siguiente: Fase 1</h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Ingesta WooCommerce, KPIs de facturación y cierre por plataforma, pasarelas
              de pago y CPA/ROAS por marketplace.
            </p>
          </article>
        </div>

        {activeStore ? (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3 text-xs text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>
              Tenant seleccionado:{" "}
              <strong>
                {activeStore.name} ({activeStore.slug})
              </strong>
              {activeStore.domain ? ` — ${activeStore.domain}` : ""}
            </span>
          </div>
        ) : null}
      </section>
    </AppShell>
  );
}
