"use client";

import { Suspense, useMemo } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  User,
  X,
} from "lucide-react";
import { signOutAction } from "@/app/actions/auth";
import { StoreSwitcher } from "@/components/StoreSwitcher";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SidebarPeriodSelector } from "./SidebarPeriodSelector";
import { buildNavGroups } from "./navConfig";
import type { AuthUserSummary, StoreAccess } from "@/types/domain";

interface AppSidebarProps {
  user: AuthUserSummary;
  stores: StoreAccess[];
  activeStore: StoreAccess | null;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export function AppSidebar({
  user,
  stores,
  activeStore,
  isOpenMobile,
  onCloseMobile,
  isCollapsed,
  onToggleCollapse,
}: AppSidebarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const storeQuery = useMemo(() => {
    if (!activeStore) return "";
    const p = new URLSearchParams();
    p.set("store", activeStore.slug);
    const period = searchParams.get("period");
    if (period) p.set("period", period);
    const start = searchParams.get("start");
    if (start) p.set("start", start);
    const end = searchParams.get("end");
    if (end) p.set("end", end);
    return `?${p.toString()}`;
  }, [activeStore, searchParams]);
  const navGroups = buildNavGroups(pathname, storeQuery, user);

  // Desktop Collapsed View (w-16)
  const collapsedDesktopContent = (
    <div className="flex h-full flex-col justify-between bg-card py-3 px-2">
      <div className="space-y-4">
        <div className="flex justify-center">
          <button
            type="button"
            onClick={onToggleCollapse}
            title="Desplegar menú lateral"
            aria-label="Desplegar menú lateral"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <PanelLeftOpen className="h-5 w-5" />
          </button>
        </div>

        <div className="flex justify-center">
          <StoreSwitcher stores={stores} activeSlug={activeStore?.slug ?? null} collapsed={true} />
        </div>

        <div className="h-px bg-border/80 w-8 mx-auto" />

        <nav className="space-y-2">
          {navGroups.flatMap((g) => g.items).map((item) => {
            const Icon = item.icon;
            if (item.href === "#") {
              return (
                <div
                  key={item.label}
                  title={`${item.label} (${item.badge ?? "Próximamente"})`}
                  className="flex h-9 w-9 mx-auto items-center justify-center rounded-lg text-muted-foreground/40 cursor-not-allowed select-none"
                >
                  <Icon className="h-4 w-4" />
                </div>
              );
            }

            return (
              <Link
                key={item.label}
                href={item.href}
                title={item.label}
                className={`flex h-9 w-9 mx-auto items-center justify-center rounded-lg transition-colors ${
                  item.active
                    ? "bg-primary/10 text-primary font-semibold"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
              </Link>
            );
          })}
        </nav>

        {activeStore && (
          <div className="flex justify-center pt-1">
            <Suspense fallback={null}>
              <SidebarPeriodSelector storeSlug={activeStore.slug} isCollapsed={true} />
            </Suspense>
          </div>
        )}
      </div>

      <div className="flex flex-col items-center gap-2 border-t border-border/80 pt-3">
        <ThemeToggle />
        <form action={signOutAction}>
          <button
            type="submit"
            title="Cerrar Sesión"
            aria-label="Cerrar Sesión"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );

  // Full Expanded Content (Desktop Expanded and Mobile Drawer)
  const fullContent = (isMobile: boolean) => (
    <div className="flex h-full flex-col justify-between bg-card">
      <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex-1 min-w-0">
            <StoreSwitcher stores={stores} activeSlug={activeStore?.slug ?? null} collapsed={false} />
          </div>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground shrink-0"
              aria-label="Cerrar menú"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Plegar menú lateral"
              aria-label="Plegar menú lateral"
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground shrink-0 transition-colors"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        <nav className="space-y-4">
          {navGroups.map((group) => (
            <div key={group.title} className="space-y-1">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground px-2">
                {group.title}
              </span>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  if (item.href === "#") {
                    return (
                      <div
                        key={item.label}
                        className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground/60 cursor-not-allowed select-none"
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon className="h-4 w-4" />
                          <span>{item.label}</span>
                        </div>
                        {item.badge && (
                          <Badge variant="outline" className="text-[9px] px-1 py-0 opacity-70">
                            {item.badge}
                          </Badge>
                        )}
                      </div>
                    );
                  }

                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={isMobile ? onCloseMobile : undefined}
                      className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        item.active
                          ? "bg-primary/10 text-primary font-semibold"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {activeStore && (
          <div className="pt-2">
            <Suspense fallback={null}>
              <SidebarPeriodSelector storeSlug={activeStore.slug} isCollapsed={false} />
            </Suspense>
          </div>
        )}
      </div>

      <div className="border-t border-border/80 p-3 bg-muted/20 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <div className="h-7 w-7 rounded-full bg-muted flex items-center justify-center shrink-0">
              <User className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-foreground">{user.email}</p>
              {user.isSuperAdmin && (
                <Badge variant="warning" className="px-1 py-0 text-[8px] uppercase font-mono">
                  Super Admin
                </Badge>
              )}
            </div>
          </div>
          <ThemeToggle />
        </div>

        <form action={signOutAction} className="pt-0.5">
          <Button
            type="submit"
            variant="ghost"
            size="sm"
            className="w-full justify-start h-8 text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10 px-2"
          >
            <LogOut className="h-3.5 w-3.5 mr-2" />
            Cerrar Sesión
          </Button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden md:fixed md:inset-y-0 md:left-0 md:z-30 md:flex md:flex-col border-r border-border/80 shadow-xs transition-all duration-200 ${
          isCollapsed ? "md:w-16" : "md:w-64"
        }`}
      >
        {isCollapsed ? collapsedDesktopContent : fullContent(false)}
      </aside>

      {isOpenMobile && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="fixed inset-0 bg-background/80 backdrop-blur-sm transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="fixed inset-y-0 left-0 w-3/4 max-w-xs shadow-2xl transition-transform animate-in slide-in-from-left duration-200 border-r border-border">
            {fullContent(true)}
          </div>
        </div>
      )}
    </>
  );
}
