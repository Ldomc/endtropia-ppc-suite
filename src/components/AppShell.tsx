"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { AppSidebar } from "@/components/navigation/AppSidebar";
import { ThemeToggle } from "@/components/ThemeToggle";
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

  return (
    <div className="min-h-screen bg-background text-foreground antialiased selection:bg-indigo-500/20">
      {/* Persistent Desktop Sidebar & Mobile Drawer */}
      <AppSidebar
        user={user}
        stores={stores}
        activeStore={activeStore}
        isOpenMobile={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
      />

      {/* Main Layout Area: offset by sidebar width on desktop */}
      <div className="flex flex-col min-h-screen md:pl-64 transition-all">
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
            <div className="flex items-center gap-1.5">
              <div className="h-5 w-5 rounded bg-primary flex items-center justify-center text-primary-foreground font-black text-[10px]">
                E
              </div>
              <span className="text-xs font-bold text-foreground truncate max-w-[140px]">
                {activeStore ? activeStore.name : "Endtropia Hub"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
          </div>
        </header>

        {/* Ambient top glow in content area */}
        <div className="pointer-events-none fixed inset-x-0 top-0 h-32 bg-gradient-to-b from-indigo-500/[0.02] via-transparent to-transparent md:pl-64" />

        {/* Content Container */}
        <main className="flex-1 px-4 py-5 sm:px-6 md:px-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
