"use client";

import { Suspense, useState } from "react";
import { Menu } from "lucide-react";
import { AppSidebar } from "@/components/navigation/AppSidebar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { usePersistentState } from "@/lib/hooks/usePersistentState";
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
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = usePersistentState<boolean>(
    "endtropia_sidebar_collapsed",
    false
  );

  return (
    <div className="min-h-screen bg-background text-foreground antialiased selection:bg-primary/15">
      {/* Persistent Desktop Sidebar & Mobile Drawer */}
      <Suspense fallback={null}>
        <AppSidebar
          user={user}
          stores={stores}
          activeStore={activeStore}
          isOpenMobile={isMobileOpen}
          onCloseMobile={() => setIsMobileOpen(false)}
          isCollapsed={isCollapsed}
          onToggleCollapse={() => setIsCollapsed((prev) => !prev)}
        />
      </Suspense>

      {/* Main Layout Area: offset by sidebar width on desktop */}
      <div
        className={`flex flex-col min-h-screen transition-all duration-200 ${
          isCollapsed ? "md:pl-16" : "md:pl-64"
        }`}
      >
        {/* Mobile Sticky Top Header (strictly md:hidden) */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-border/80 bg-background/95 px-4 backdrop-blur-md md:hidden">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsMobileOpen(true)}
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground focus:outline-none"
              aria-label="Abrir menú de navegación"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-semibold text-foreground truncate max-w-[180px]">
              {activeStore ? activeStore.name : "Endtropia Hub"}
            </span>
          </div>

          <ThemeToggle />
        </header>

        {/* Content Container */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-[1360px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
