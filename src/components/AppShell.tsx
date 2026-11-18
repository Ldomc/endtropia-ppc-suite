import { LogOut, User } from "lucide-react";
import { signOutAction } from "@/app/actions/auth";
import { NavTabs } from "@/components/NavTabs";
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
      <div className="pointer-events-none fixed inset-x-0 top-0 h-36 bg-gradient-to-b from-indigo-500/[0.03] via-transparent to-transparent" />

      <header className="sticky top-0 z-30 border-b border-border/80 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <div className="flex flex-wrap items-center gap-3 sm:gap-5">
            {/* White-Label Store Protagonist */}
            <StoreSwitcher stores={stores} activeSlug={activeStore?.slug ?? null} />

            <div className="h-5 w-px bg-border/80 hidden sm:block" />

            {/* Navigation Tabs with Active Highlights */}
            <NavTabs storeQuery={storeQuery} isSuperAdmin={user.isSuperAdmin} />
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Discreet watermark */}
            <span className="hidden lg:inline-flex items-center gap-1 font-mono text-[10px] text-muted-foreground/60 border border-border/60 rounded-md px-1.5 py-0.5">
              Endtropia Hub v3.0
            </span>

            <div className="hidden sm:flex items-center gap-2 rounded-lg border border-border bg-card/60 px-2.5 py-1 text-xs text-foreground">
              <User className="h-3 w-3 text-muted-foreground" />
              <span className="font-mono text-[11px] text-muted-foreground max-w-[160px] truncate">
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
                className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-destructive hover:border-destructive/30 px-2.5"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Salir</span>
              </Button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6">{children}</main>
    </div>
  );
}
