"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Crown,
  LogOut,
  Package,
  Settings2,
  ShoppingBag,
  User,
  X,
  Zap,
} from "lucide-react";
import { signOutAction } from "@/app/actions/auth";
import { StoreSwitcher } from "@/components/StoreSwitcher";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AuthUserSummary, StoreAccess } from "@/types/domain";

interface AppSidebarProps {
  user: AuthUserSummary;
  stores: StoreAccess[];
  activeStore: StoreAccess | null;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export function AppSidebar({
  user,
  stores,
  activeStore,
  isOpenMobile,
  onCloseMobile,
}: AppSidebarProps) {
  const pathname = usePathname();
  const storeQuery = activeStore
    ? `?store=${encodeURIComponent(activeStore.slug)}`
    : "";

  const navGroups = [
    {
      title: "Analítica & Pedidos",
      items: [
        {
          label: "Rendimiento",
          href: `/${storeQuery}`,
          icon: BarChart3,
          active: pathname === "/",
        },
        {
          label: "Operaciones",
          href: `/operations${storeQuery}`,
          icon: Zap,
          active: pathname === "/operations",
        },
      ],
    },
    {
      title: "Catálogo & Canales",
      items: [
        {
          label: "Catálogo Maestro",
          href: `/catalog${storeQuery}`,
          icon: Package,
          active: pathname === "/catalog",
        },
        {
          label: "Marketplaces",
          href: `#`,
          icon: ShoppingBag,
          active: false,
          badge: "Fase 5",
        },
      ],
    },
    {
      title: "Configuración",
      items: [
        {
          label: "Ajustes de Tienda",
          href: `/stores${storeQuery}`,
          icon: Settings2,
          active: pathname === "/stores",
        },
        ...(user.isSuperAdmin
          ? [
              {
                label: "Super Admin",
                href: `/admin${storeQuery}`,
                icon: Crown,
                active: pathname.startsWith("/admin"),
              },
            ]
          : []),
      ],
    },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-card">
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
        {/* Brand Header */}
        <div className="flex items-center justify-between pb-2">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-md bg-primary flex items-center justify-center text-primary-foreground font-black text-xs">
              E
            </div>
            <div>
              <span className="text-sm font-bold tracking-tight text-foreground">
                Endtropia Hub
              </span>
              <span className="block text-[10px] text-muted-foreground font-mono">
                v0.6.4 SaaS
              </span>
            </div>
          </div>
          {/* Mobile close button */}
          <button
            type="button"
            onClick={onCloseMobile}
            className="md:hidden rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Cerrar menú"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Store Switcher */}
        <div className="space-y-1">
          <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground px-1">
            Tienda Activa
          </label>
          <div className="w-full">
            <StoreSwitcher stores={stores} activeSlug={activeStore?.slug ?? null} />
          </div>
        </div>

        {/* Navigation Groups */}
        <nav className="space-y-5">
          {navGroups.map((group) => (
            <div key={group.title} className="space-y-1.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground px-2">
                {group.title}
              </span>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isBlocked = item.href === "#";

                  if (isBlocked) {
                    return (
                      <div
                        key={item.label}
                        className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground/60 cursor-not-allowed select-none"
                      >
                        <div className="flex items-center gap-2">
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
                      onClick={onCloseMobile}
                      className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        item.active
                          ? "bg-primary/10 text-primary font-semibold"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      }`}
                    >
                      <div className="flex items-center gap-2">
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
      </div>

      {/* Footer Profile & Logout */}
      <div className="border-t border-border/80 p-3 bg-muted/20 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <div className="h-7 w-7 rounded-full bg-muted flex items-center justify-center shrink-0">
              <User className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-foreground">
                {user.email}
              </p>
              {user.isSuperAdmin && (
                <Badge variant="warning" className="px-1 py-0 text-[8px] uppercase font-mono">
                  Super Admin
                </Badge>
              )}
            </div>
          </div>
          <ThemeToggle />
        </div>

        <form action={signOutAction} className="pt-1">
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
      {/* Desktop Persistent Sidebar (md:flex) */}
      <aside className="hidden md:fixed md:inset-y-0 md:left-0 md:z-30 md:flex md:w-64 md:flex-col border-r border-border/80 shadow-sm">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer (with backdrop) */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-background/80 backdrop-blur-sm transition-opacity"
            onClick={onCloseMobile}
          />
          {/* Drawer panel */}
          <div className="fixed inset-y-0 left-0 w-3/4 max-w-xs shadow-2xl transition-transform animate-in slide-in-from-left duration-200 border-r border-border">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
