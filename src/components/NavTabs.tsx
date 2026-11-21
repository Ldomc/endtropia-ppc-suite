"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Crown, Package, Settings2, Zap } from "lucide-react";

interface NavTabsProps {
  storeQuery: string;
  isSuperAdmin?: boolean;
}

export function NavTabs({ storeQuery, isSuperAdmin }: NavTabsProps) {
  const pathname = usePathname();

  const isRendimiento = pathname === "/";
  const isOperaciones = pathname === "/operations";
  const isCatalogo = pathname === "/catalog";
  const isAjustes = pathname === "/stores";
  const isAdmin = pathname.startsWith("/admin");

  return (
    <nav aria-label="Navegación principal" className="flex items-center gap-1">
      <Link
        href={`/${storeQuery}`}
        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
          isRendimiento
            ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-semibold"
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        }`}
      >
        <BarChart3 className="h-3.5 w-3.5" />
        <span>Rendimiento</span>
      </Link>

      <Link
        href={`/operations${storeQuery}`}
        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
          isOperaciones
            ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 font-semibold"
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        }`}
      >
        <Zap className="h-3.5 w-3.5" />
        <span>Operaciones</span>
      </Link>

      <Link
        href={`/catalog${storeQuery}`}
        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
          isCatalogo
            ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-semibold"
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        }`}
      >
        <Package className="h-3.5 w-3.5" />
        <span>Catálogo</span>
      </Link>

      <Link
        href={`/stores${storeQuery}`}
        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
          isAjustes
            ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-semibold"
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        }`}
      >
        <Settings2 className="h-3.5 w-3.5" />
        <span>Ajustes</span>
      </Link>

      {isSuperAdmin ? (
        <Link
          href="/admin"
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all border ${
            isAdmin
              ? "bg-amber-500/15 border-amber-500/40 text-amber-600 dark:text-amber-300 font-semibold"
              : "border-amber-500/20 text-amber-600 dark:text-amber-300 hover:bg-amber-500/10"
          }`}
        >
          <Crown className="h-3.5 w-3.5 text-amber-500" />
          <span>Super Admin</span>
        </Link>
      ) : null}
    </nav>
  );
}
