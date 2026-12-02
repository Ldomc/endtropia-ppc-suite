"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";

interface ModuleDisabledBannerProps {
  moduleName: string;
  actionDescription: string;
  isSuperAdmin?: boolean;
}

export function ModuleDisabledBanner({
  moduleName,
  actionDescription,
  isSuperAdmin = false,
}: ModuleDisabledBannerProps) {
  return (
    <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-700 dark:text-amber-300 flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 shrink-0" />
        <span>
          El módulo <strong>{moduleName}</strong> está desactivado para esta tienda.{" "}
          {isSuperAdmin
            ? `Actívalo en Super Admin ${actionDescription}`
            : `Contacta con administración para activarlo ${actionDescription}`}
        </span>
      </div>
      {isSuperAdmin ? (
        <Link href="/admin" className="font-semibold underline hover:opacity-80">
          Ir a /admin →
        </Link>
      ) : null}
    </div>
  );
}
