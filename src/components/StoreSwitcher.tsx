"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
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
  collapsed?: boolean;
}

export function StoreSwitcher({ stores, activeSlug, collapsed = false }: StoreSwitcherProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (stores.length === 0) {
    if (collapsed) {
      return (
        <span
          title="Sin tiendas asignadas"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-muted/60 text-muted-foreground mx-auto"
        >
          <StoreIcon className="h-4 w-4 text-muted-foreground" />
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-2 rounded-xl border border-border bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground">
        <StoreIcon className="h-4 w-4 text-muted-foreground" />
        <span>Sin tiendas asignadas</span>
      </span>
    );
  }

  const currentStore =
    stores.find((s) => s.slug === activeSlug) ?? stores[0] ?? null;

  function handleSelect(slug: string) {
    const validPaths = ["/stores", "/operations", "/catalog", "/marketplaces", "/admin"];
    const targetPath = validPaths.includes(pathname) ? pathname : "/";
    const p = new URLSearchParams(searchParams.toString());
    p.set("store", slug);
    router.push(`${targetPath}?${p.toString()}`);
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {collapsed ? (
          <button
            type="button"
            aria-label="Cambiar tienda activa"
            title={`Tienda activa: ${currentStore?.name ?? "Seleccionar tienda"}`}
            className="group flex h-9 w-9 items-center justify-center rounded-xl border border-border/80 bg-card/90 text-foreground transition-all hover:border-indigo-500/40 hover:bg-muted/80 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 shadow-xs mx-auto"
          >
            <span className="relative flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500/20 to-indigo-600/10 border border-indigo-500/30 text-indigo-600 dark:text-indigo-400">
              <StoreIcon className="h-3.5 w-3.5 transition-transform duration-150 group-hover:scale-110" />
              <span className="absolute -top-0.5 -right-0.5 h-1.5 w-1.5 rounded-full bg-emerald-500 ring-1 ring-background" />
            </span>
          </button>
        ) : (
          <button
            type="button"
            aria-label="Cambiar tienda activa"
            className="group inline-flex w-full items-center justify-between gap-2.5 rounded-xl border border-border/80 bg-card/90 px-3 py-2 text-xs font-medium text-foreground transition-all hover:border-indigo-500/40 hover:bg-muted/80 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 shadow-xs"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500/20 to-indigo-600/10 border border-indigo-500/30 text-indigo-600 dark:text-indigo-400">
                <StoreIcon className="h-3.5 w-3.5 transition-transform duration-150 group-hover:scale-110" />
                <span className="absolute -top-0.5 -right-0.5 h-1.5 w-1.5 rounded-full bg-emerald-500 ring-1 ring-background" />
              </span>

              <div className="flex flex-col text-left min-w-0">
                <span className="text-xs font-bold tracking-tight text-foreground truncate max-w-[125px]">
                  {currentStore?.name ?? "Seleccionar tienda"}
                </span>
                <span className="text-[10px] font-mono text-muted-foreground/80 leading-none truncate max-w-[125px]">
                  {currentStore?.domain ? currentStore.domain : "Tienda activa"}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {currentStore ? (
                <Badge
                  variant={
                    currentStore.role === "owner"
                      ? "success"
                      : currentStore.role === "admin"
                      ? "info"
                      : "secondary"
                  }
                  className="px-1.5 py-0 text-[9px] uppercase font-mono tracking-tight"
                >
                  {currentStore.role}
                </Badge>
              ) : null}
              <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground ml-0.5" />
            </div>
          </button>
        )}
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className="w-60">
        <DropdownMenuLabel className="text-xs text-muted-foreground">
          Tus Tiendas ({stores.length})
        </DropdownMenuLabel>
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
                <StoreIcon className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                <span className="truncate font-medium text-xs">{store.name}</span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0 ml-2">
                <Badge
                  variant="outline"
                  className="px-1 py-0 text-[9px] uppercase font-mono text-muted-foreground"
                >
                  {store.role}
                </Badge>
                {isSelected ? (
                  <Check className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                ) : null}
              </div>
            </DropdownMenuItem>
          );
        })}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => router.push("/stores")}
          className="flex items-center gap-2 py-1.5 text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 cursor-pointer text-xs"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Gestionar tiendas...</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
