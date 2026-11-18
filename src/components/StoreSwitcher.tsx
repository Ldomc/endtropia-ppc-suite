"use client";

import { usePathname, useRouter } from "next/navigation";
import { Check, ChevronsUpDown, Plus, Store as StoreIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import type { StoreAccess } from "@/types/domain";

interface StoreSwitcherProps {
  stores: StoreAccess[];
  activeSlug: string | null;
}

export function StoreSwitcher({ stores, activeSlug }: StoreSwitcherProps) {
  const router = useRouter();
  const pathname = usePathname();

  if (stores.length === 0) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800/80 bg-slate-900/60 px-2.5 py-1 text-xs text-slate-400">
        <StoreIcon className="h-3.5 w-3.5 text-slate-500" />
        Sin tiendas asignadas
      </span>
    );
  }

  const currentStore =
    stores.find((s) => s.slug === activeSlug) ?? stores[0] ?? null;

  function handleSelect(slug: string) {
    const targetPath =
      pathname === "/stores"
        ? "/stores"
        : pathname === "/operations"
        ? "/operations"
        : "/";
    router.push(`${targetPath}?store=${encodeURIComponent(slug)}`);
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Cambiar tienda activa"
          className="group inline-flex items-center gap-2 rounded-lg border border-slate-800/80 bg-slate-900/70 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-all hover:border-slate-700 hover:bg-slate-800/80 hover:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-md bg-indigo-500/10 text-indigo-400 group-hover:bg-indigo-500/20">
            <StoreIcon className="h-3 w-3" />
          </span>
          <span className="font-semibold text-slate-100 max-w-[140px] truncate">
            {currentStore?.name ?? "Seleccionar tienda"}
          </span>
          {currentStore ? (
            <Badge
              variant={
                currentStore.role === "owner"
                  ? "success"
                  : currentStore.role === "admin"
                  ? "info"
                  : "secondary"
              }
              className="px-1.5 py-0 text-[10px] uppercase font-mono tracking-tight"
            >
              {currentStore.role}
            </Badge>
          ) : null}
          <ChevronsUpDown className="h-3.5 w-3.5 text-slate-400 group-hover:text-slate-200 ml-0.5" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className="w-56">
        <DropdownMenuLabel>Tus Tiendas ({stores.length})</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {stores.map((store) => {
          const isSelected = store.slug === currentStore?.slug;
          return (
            <DropdownMenuItem
              key={store.id}
              onClick={() => handleSelect(store.slug)}
              className="flex items-center justify-between py-2 cursor-pointer"
            >
              <div className="flex items-center gap-2 truncate">
                <StoreIcon className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span className="truncate font-medium">{store.name}</span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0 ml-2">
                <Badge
                  variant="outline"
                  className="px-1 py-0 text-[9px] uppercase font-mono text-slate-400"
                >
                  {store.role}
                </Badge>
                {isSelected ? (
                  <Check className="h-3.5 w-3.5 text-indigo-400" />
                ) : null}
              </div>
            </DropdownMenuItem>
          );
        })}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => router.push("/stores")}
          className="flex items-center gap-2 py-1.5 text-indigo-400 hover:text-indigo-300 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Configurar tiendas...</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
