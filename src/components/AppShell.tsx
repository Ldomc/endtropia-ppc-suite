import Link from "next/link";
import { BarChart3, Crown, LogOut, Settings2, ShieldCheck } from "lucide-react";
import { signOutAction } from "@/app/actions/auth";
import { StoreSwitcher } from "@/components/StoreSwitcher";
import type { AuthUserSummary, StoreAccess } from "@/types/domain";

interface AppShellProps {
  user: AuthUserSummary;
  stores: StoreAccess[];
  activeStore: StoreAccess | null;
  children: React.ReactNode;
}

export function AppShell({
  user,
  stores,
  activeStore,
  children,
}: AppShellProps) {
  const storeQuery = activeStore ? `?store=${encodeURIComponent(activeStore.slug)}` : "";

  return (
    <div className="min-h-screen bg-[#0b0d12] text-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-[#0b0d12]/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-4">
            <Link href={`/${storeQuery}`} className="flex items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-400">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <span className="text-sm font-semibold tracking-tight text-white">
                Endtropia Hub
              </span>
            </Link>

            <StoreSwitcher stores={stores} activeSlug={activeStore?.slug ?? null} />

            <nav aria-label="Navegación principal" className="flex items-center gap-1">
              <Link
                href={`/${storeQuery}`}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 transition hover:bg-slate-900 hover:text-white"
              >
                <BarChart3 className="h-3.5 w-3.5 text-indigo-400" />
                KPIs
              </Link>
              <Link
                href={`/stores${storeQuery}`}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 transition hover:bg-slate-900 hover:text-white"
              >
                <Settings2 className="h-3.5 w-3.5 text-slate-400" />
                Tiendas
              </Link>
              {user.isSuperAdmin ? (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-amber-300 transition hover:bg-amber-500/10 hover:text-amber-200"
                >
                  <Crown className="h-3.5 w-3.5 text-amber-400" />
                  Admin
                </Link>
              ) : null}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-slate-400 sm:inline">
              {user.email}
            </span>
            <form action={signOutAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 px-2.5 py-1.5 text-xs text-slate-300 transition hover:border-slate-700 hover:bg-slate-900 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                Salir
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
