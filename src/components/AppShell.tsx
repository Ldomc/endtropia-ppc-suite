import { LogOut, ShieldCheck } from "lucide-react";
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
  return (
    <div className="min-h-screen bg-[#0b0d12] text-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-[#0b0d12]/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-400">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <span className="text-sm font-semibold tracking-tight text-white">
                Endtropia Hub
              </span>
            </div>
            <StoreSwitcher stores={stores} activeSlug={activeStore?.slug ?? null} />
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
