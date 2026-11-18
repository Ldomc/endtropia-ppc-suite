import Link from "next/link";
import {
  BarChart3,
  Crown,
  LogOut,
  Settings2,
  ShieldCheck,
  User,
  Zap,
} from "lucide-react";
import { signOutAction } from "@/app/actions/auth";
import { StoreSwitcher } from "@/components/StoreSwitcher";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  const storeQuery = activeStore
    ? `?store=${encodeURIComponent(activeStore.slug)}`
    : "";

  return (
    <div className="min-h-screen bg-background text-foreground antialiased selection:bg-indigo-500/20">
      {/* Top ambient aura */}
      <div className="pointer-events-none fixed inset-x-0 top-0 h-40 bg-gradient-to-b from-indigo-500/[0.04] via-transparent to-transparent" />

      <header className="sticky top-0 z-30 border-b border-border/80 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href={`/${storeQuery}`}
              className="group flex items-center gap-2.5 focus:outline-none"
            >
              <span className="relative flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/20 to-indigo-600/10 border border-indigo-500/30 text-indigo-500 dark:text-indigo-400 shadow-sm transition-transform duration-200 group-hover:scale-105">
                <ShieldCheck className="h-4.5 w-4.5 transition-transform duration-200 group-hover:rotate-6" />
                <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-background" />
              </span>
              <div className="flex flex-col">
                <span className="text-sm font-bold tracking-tight text-foreground flex items-center gap-1.5">
                  Endtropia Hub
                </span>
                <span className="text-[10px] font-mono text-muted-foreground tracking-wider">
                  v3.0 · E-COMMERCE SUITE
                </span>
              </div>
            </Link>

            <div className="h-5 w-px bg-border hidden sm:block" />

            <StoreSwitcher stores={stores} activeSlug={activeStore?.slug ?? null} />

            <nav aria-label="Navegación principal" className="flex items-center gap-1">
              <Link
                href={`/${storeQuery}`}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
              >
                <BarChart3 className="h-3.5 w-3.5 text-indigo-500 dark:text-indigo-400" />
                <span>Rendimiento</span>
              </Link>
              <Link
                href={`/operations${storeQuery}`}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
              >
                <Zap className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400" />
                <span>Operaciones</span>
              </Link>
              <Link
                href={`/stores${storeQuery}`}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
              >
                <Settings2 className="h-3.5 w-3.5 text-muted-foreground" />
                <span>Tiendas</span>
              </Link>
              {user.isSuperAdmin ? (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-amber-600 dark:text-amber-300 transition-all hover:bg-amber-500/10 hover:text-amber-700 dark:hover:text-amber-200 border border-amber-500/20"
                >
                  <Crown className="h-3.5 w-3.5 text-amber-500" />
                  <span>Super Admin</span>
                </Link>
              ) : null}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden sm:flex items-center gap-2 rounded-lg border border-border bg-card/60 px-2.5 py-1 text-xs text-foreground">
              <User className="h-3 w-3 text-muted-foreground" />
              <span className="font-mono text-[11px] text-muted-foreground max-w-[180px] truncate">
                {user.email}
              </span>
              {user.isSuperAdmin ? (
                <Badge variant="warning" className="px-1.5 py-0 text-[9px] uppercase font-mono">
                  Admin
                </Badge>
              ) : null}
            </div>

            <ThemeToggle />

            <form action={signOutAction}>
              <Button
                type="submit"
                variant="outline"
                size="sm"
                className="gap-1.5 text-xs text-muted-foreground hover:text-destructive hover:border-destructive/30"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Salir</span>
              </Button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
