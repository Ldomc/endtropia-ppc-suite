"use client";

import { Search, RotateCcw } from "lucide-react";

interface CatalogFilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  stockStatus: string;
  onStockStatusChange: (value: string) => void;
  onReset: () => void;
}

export function CatalogFilterBar({
  search,
  onSearchChange,
  status,
  onStatusChange,
  stockStatus,
  onStockStatusChange,
  onReset,
}: CatalogFilterBarProps) {
  const hasActiveFilters = Boolean(search || (status && status !== "all") || (stockStatus && stockStatus !== "all"));

  return (
    <div className="flex flex-col gap-2.5 rounded-lg border border-border/70 bg-card p-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col sm:flex-row flex-1 items-stretch sm:items-center gap-2">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar por título, SKU o EAN..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full rounded-md border border-border bg-background py-1.5 pl-8 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <select
            value={status}
            onChange={(e) => onStatusChange(e.target.value)}
            className="w-full sm:w-auto rounded-md border border-border bg-background px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="all">Todos los estados</option>
            <option value="publish">Publicados</option>
            <option value="draft">Borradores</option>
            <option value="pending">Pendientes</option>
          </select>

          <select
            value={stockStatus}
            onChange={(e) => onStockStatusChange(e.target.value)}
            className="w-full sm:w-auto rounded-md border border-border bg-background px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="all">Todo el stock</option>
            <option value="instock">En stock (&gt;0)</option>
            <option value="outofstock">Agotado (0)</option>
          </select>
        </div>
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={onReset}
          className="self-end sm:self-auto inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <RotateCcw className="h-3 w-3" />
          Limpiar
        </button>
      )}
    </div>
  );
}
