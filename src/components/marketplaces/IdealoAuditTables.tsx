"use client";

// Endtropia Hub — Idealo Forensic Audit Sub-Views (Products with ROAS/Bleeders + Daily Invoice Breakdown)

import { CalendarDays, ChevronLeft, ChevronRight, Flame, Package, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { IdealoDailyClickRow, IdealoTopProductClick } from "@/lib/marketplaces/idealo/types";

interface IdealoAuditTablesProps {
  activeTab: "products" | "daily";
  onTabChange: (tab: "products" | "daily") => void;
  products: IdealoTopProductClick[];
  dailyBreakdown: IdealoDailyClickRow[];
  totalProducts: number;
  bleederCount: number;
  bleedersOnly: boolean;
  onToggleBleeders: (next: boolean) => void;
  searchInput: string;
  onSearchChange: (val: string) => void;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  isLoading: boolean;
}

const fmtEur = (n: number) => new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(n);

export function IdealoAuditTables({
  activeTab,
  onTabChange,
  products,
  dailyBreakdown,
  totalProducts,
  bleederCount,
  bleedersOnly,
  onToggleBleeders,
  searchInput,
  onSearchChange,
  page,
  pageSize,
  onPageChange,
  isLoading,
}: IdealoAuditTablesProps) {
  const totalPages = Math.max(1, Math.ceil(totalProducts / pageSize));

  return (
    <div className="space-y-3">
      {/* Sub-tabs & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onTabChange("products")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              activeTab === "products" ? "bg-primary text-primary-foreground" : "bg-muted/60 text-muted-foreground hover:bg-muted"
            }`}
          >
            <Package className="h-3.5 w-3.5" />
            Por producto ({totalProducts})
          </button>
          <button
            type="button"
            onClick={() => onTabChange("daily")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              activeTab === "daily" ? "bg-primary text-primary-foreground" : "bg-muted/60 text-muted-foreground hover:bg-muted"
            }`}
          >
            <CalendarDays className="h-3.5 w-3.5" />
            Desglose diario ({dailyBreakdown.length}d)
          </button>

          {activeTab === "products" && (
            <button
              type="button"
              onClick={() => onToggleBleeders(!bleedersOnly)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border text-xs font-medium transition-colors ${
                bleedersOnly
                  ? "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/40"
                  : "border-border/70 text-muted-foreground hover:bg-muted"
              }`}
              title="Productos con >= 30 clics o >= 10 € gastados y 0 ventas en el periodo"
            >
              <Flame className="h-3.5 w-3.5 text-red-500" />
              Solo sangradores ({bleederCount})
            </button>
          )}
        </div>

        {activeTab === "products" && (
          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-52">
              <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Buscar producto o SKU..."
                className="w-full rounded-lg border border-border/70 bg-background pl-8 pr-2.5 py-1.5 text-xs"
              />
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
              <span>{page}/{totalPages}</span>
              <button type="button" disabled={page <= 1 || isLoading} onClick={() => onPageChange(Math.max(1, page - 1))} className="p-1 rounded border border-border/70 hover:bg-muted disabled:opacity-40" title="Anterior">
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button type="button" disabled={page >= totalPages || isLoading} onClick={() => onPageChange(Math.min(totalPages, page + 1))} className="p-1 rounded border border-border/70 hover:bg-muted disabled:opacity-40" title="Siguiente">
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Tab 1: Paginated Products with Stock-0, Cost, Orders & ROAS */}
      {activeTab === "products" ? (
        products.length > 0 ? (
          <div className="overflow-x-auto border border-border/60 rounded-lg">
            <table className="w-full text-xs">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="text-left px-3 py-2 font-medium">Producto</th>
                  <th className="text-left px-3 py-2 font-medium">SKU</th>
                  <th className="text-right px-3 py-2 font-medium">Facturables</th>
                  <th className="text-right px-3 py-2 font-medium">Stock 0</th>
                  <th className="text-right px-3 py-2 font-medium">Inválidos</th>
                  <th className="text-right px-3 py-2 font-medium">Coste CPC</th>
                  <th className="text-right px-3 py-2 font-medium">Ventas / ROAS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {products.map((p) => {
                  const roas = p.estimatedCostEur > 0 ? p.revenueEur / p.estimatedCostEur : 0;
                  const invalid = p.botClicks + p.duplicateClicks + p.burstClicks;
                  return (
                    <tr key={`${p.productId ?? p.sku}`} className={p.isBleeder ? "bg-red-500/5 hover:bg-red-500/10" : "hover:bg-muted/20"}>
                      <td className="px-3 py-2 font-medium text-foreground max-w-[260px]">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate">{p.title}</span>
                          {p.isBleeder && (
                            <Badge variant="outline" className="text-[10px] py-0 px-1.5 bg-red-500/10 text-red-600 border-red-500/30 shrink-0">
                              Sangrador
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-2 font-mono text-muted-foreground">{p.sku}</td>
                      <td className="px-3 py-2 text-right font-semibold">{p.billableClicks.toLocaleString("es-ES")}</td>
                      <td className={`px-3 py-2 text-right ${p.outOfStockClicks > 0 ? "text-amber-600 font-semibold" : "text-muted-foreground"}`}>
                        {p.outOfStockClicks}
                      </td>
                      <td className="px-3 py-2 text-right text-muted-foreground">{invalid}</td>
                      <td className="px-3 py-2 text-right font-semibold text-primary">{fmtEur(p.estimatedCostEur)}</td>
                      <td className="px-3 py-2 text-right">
                        {p.ordersCount > 0 ? (
                          <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                            {p.ordersCount} ({fmtEur(p.revenueEur)} · {roas.toFixed(1)}x)
                          </span>
                        ) : (
                          <span className="text-muted-foreground">0 ventas</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-xs text-muted-foreground text-center py-4 border border-dashed border-border/70 rounded-lg">
            {isLoading ? "Cargando auditoría..." : "Sin productos que coincidan con este filtro en el periodo."}
          </div>
        )
      ) : dailyBreakdown.length > 0 ? (
        <div className="overflow-x-auto border border-border/60 rounded-lg">
          <table className="w-full text-xs">
            <thead className="bg-muted/50 text-muted-foreground">
              <tr>
                <th className="text-left px-3 py-2 font-medium">Día (Madrid)</th>
                <th className="text-right px-3 py-2 font-medium">Brutos</th>
                <th className="text-right px-3 py-2 font-medium">Facturables</th>
                <th className="text-right px-3 py-2 font-medium">Inválidos (Bots/Dup/Ráfagas)</th>
                <th className="text-right px-3 py-2 font-medium">En Stock 0</th>
                <th className="text-right px-3 py-2 font-medium">Coste CPC est.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {dailyBreakdown.map((d) => (
                <tr key={d.day} className="hover:bg-muted/20">
                  <td className="px-3 py-2 font-mono font-medium text-foreground">{d.day}</td>
                  <td className="px-3 py-2 text-right text-muted-foreground">{d.totalClicks.toLocaleString("es-ES")}</td>
                  <td className="px-3 py-2 text-right font-semibold">{d.billableClicks.toLocaleString("es-ES")}</td>
                  <td className="px-3 py-2 text-right text-muted-foreground">{d.invalidClicks.toLocaleString("es-ES")}</td>
                  <td className={`px-3 py-2 text-right ${d.outOfStockClicks > 0 ? "text-amber-600 font-semibold" : "text-muted-foreground"}`}>
                    {d.outOfStockClicks}
                  </td>
                  <td className="px-3 py-2 text-right font-semibold text-primary">{fmtEur(d.estimatedCostEur)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-xs text-muted-foreground text-center py-4 border border-dashed border-border/70 rounded-lg">
          {isLoading ? "Cargando desglose diario..." : "Sin clics registrados en este periodo."}
        </div>
      )}
    </div>
  );
}
