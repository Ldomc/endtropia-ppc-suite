"use client";

import { useMemo } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { signOutAction } from "@/app/actions/auth";
import { StoreSwitcher } from "@/components/StoreSwitcher";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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

  const { periodQuery, storeOnlyQuery } = useMemo(() => {
    if (!activeStore) return { periodQuery: "", storeOnlyQuery: "" };
    const base = new URLSearchParams();
    base.set("store", activeStore.slug);
    const storeOnly = `?${base.toString()}`;

    const withPeriod = new URLSearchParams(base);
    const period = searchParams.get("period");
    if (period) withPeriod.set("period", period);
    const start = searchParams.get("start");
    if (start) withPeriod.set("start", start);
    const end = searchParams.get("end");
    if (end) withPeriod.set("end", end);
    return { periodQuery: `?${withPeriod.toString()}`, storeOnlyQuery: storeOnly };
  }, [activeStore, searchParams]);

  const navGroups = buildNavGroups(pathname, periodQuery, storeOnlyQuery, user);
  const isSecurityActive = pathname.startsWith("/security");
  const securityHref = `/security${storeOnlyQuery}`;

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
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        </div>

        <div className="flex justify-center">
          <StoreSwitcher stores={stores} activeSlug={activeStore?.slug ?? null} collapsed={true} />
        </div>

        <div className="h-px bg-border/80 w-8 mx-auto" />

        <nav className="space-y-1.5" aria-label="Navegación principal">
          {navGroups.flatMap((g) => g.items).map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                title={item.label}
                aria-current={item.active ? "page" : undefined}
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
      </div>

      <div className="flex flex-col items-center gap-1.5 border-t border-border/80 pt-3">
        <Link
          href={securityHref}
          title="Seguridad 2FA"
          aria-label="Seguridad 2FA"
          aria-current={isSecurityActive ? "page" : undefined}
          className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
            isSecurityActive
              ? "bg-primary/10 text-primary"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          }`}
        >
          <ShieldCheck className="h-4 w-4" />
        </Link>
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
      <div className="flex-1 overflow-y-auto px-3.5 py-3.5 space-y-5">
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

        <nav className="space-y-5" aria-label="Navegación principal">
          {navGroups.map((group) => (
            <div key={group.title} className="space-y-1">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/80 px-2.5">
                {group.title}
              </span>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={isMobile ? onCloseMobile : undefined}
                      aria-current={item.active ? "page" : undefined}
                      className={`flex items-center justify-between rounded-lg px-2.5 py-2 text-[13px] transition-colors ${
                        item.active
                          ? "bg-primary/10 text-primary font-semibold"
                          : "font-medium text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* User Profile Footer: Account Info, Theme, 2FA & Sign Out */}
      <div className="border-t border-border/80 p-3 bg-muted/20 space-y-2">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <div className="flex items-center gap-2 min-w-0">
            <div className="h-7 w-7 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <User className="h-3.5 w-3.5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-foreground">{user.email}</p>
              {user.isSuperAdmin && (
                <Badge variant="warning" className="mt-0.5 px-1.5 py-0 text-[9px] uppercase font-mono">
                  Super Admin
                </Badge>
              )}
            </div>
          </div>
          <ThemeToggle />
        </div>

        <div className="grid grid-cols-2 gap-1 pt-0.5">
          <Link
            href={securityHref}
            onClick={isMobile ? onCloseMobile : undefined}
            aria-current={isSecurityActive ? "page" : undefined}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg h-8 px-2 text-xs font-medium transition-colors ${
              isSecurityActive
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            <span>Seguridad 2FA</span>
          </Link>

          <form action={signOutAction}>
            <Button
              type="submit"
              variant="ghost"
              size="sm"
              className="w-full justify-center h-8 text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10 px-2"
            >
              <LogOut className="h-3.5 w-3.5 mr-1.5 shrink-0" />
              Salir
            </Button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden md:fixed md:inset-y-0 md:left-0 md:z-30 md:flex md:flex-col border-r border-border/80 transition-all duration-200 ${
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
