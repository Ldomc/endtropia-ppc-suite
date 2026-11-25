"use client";

// Endtropia Hub — Scalable Idealo CPC Click Audit Card
// Synced with global sidebar date range (?period=&start=&end=), server-paginated via Postgres RPC + CSV export

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Bot,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Euro,
  MousePointerClick,
  RefreshCw,
  Search,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { IdealoClickAuditSummary } from "@/lib/marketplaces/idealo/types";

interface IdealoClickAuditCardProps {
  storeId: string;
  cpcEur: number;
}

const PERIOD_NAMES: Record<string, string> = {
  this_month: "Este mes",
  last_month: "Mes pasado",
  "7d": "Últimos 7 días",
  "30d": "Últimos 30 días",
  "90d": "Últimos 90 días",
  this_year: "Este año",
  all: "Histórico completo",
  custom: "Rango personalizado",
};

const PAGE_SIZE = 25;

export function IdealoClickAuditCard({ storeId, cpcEur }: IdealoClickAuditCardProps) {
  const searchParams = useSearchParams();
  const period = searchParams.get("period") || "this_month";
  const customStart = searchParams.get("start") || "";
  const customEnd = searchParams.get("end") || "";

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [summary, setSummary] = useState<IdealoClickAuditSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Debounce search input and reset to page 1 when filters/date range change
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    setPage(1);
  }, [period, customStart, customEnd, storeId]);

  const buildQueryString = useCallback(
    (extra?: Record<string, string>) => {
      const qs = new URLSearchParams({ period });
      if (customStart) qs.set("start", customStart);
      if (customEnd) qs.set("end", customEnd);
      if (searchQuery) qs.set("search", searchQuery);
      if (extra) {
        for (const [k, v] of Object.entries(extra)) qs.set(k, v);
      }
      return qs.toString();
    },
    [period, customStart, customEnd, searchQuery]
  );

  const loadClicks = useCallback(async () => {
    setIsLoading(true);
    try {
      const qs = buildQueryString({ page: String(page), pageSize: String(PAGE_SIZE) });
      const res = await fetch(`/api/stores/${storeId}/marketplaces/idealo/clicks?${qs}`);
      if (res.ok) {
        const json = await res.json();
        setSummary(json.summary as IdealoClickAuditSummary);
      }
    } finally {
      setIsLoading(false);
    }
  }, [storeId, page, buildQueryString]);

  useEffect(() => {
    loadClicks();
  }, [loadClicks]);

  const fmtEur = (n: number) =>
    new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(n);

  const totalProducts = summary?.totalProducts ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalProducts / PAGE_SIZE));
  const periodLabel =
    period === "custom" && customStart && customEnd
      ? `${customStart} → ${customEnd}`
      : PERIOD_NAMES[period] || "Este mes";

  const csvHref = `/api/stores/${storeId}/marketplaces/idealo/clicks?${buildQueryString({ format: "csv" })}`;

  return (
    <div className="rounded-xl border border-border/70 bg-card p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <MousePointerClick className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold text-foreground">Auditoría de Clics CPC</h2>
          <Badge variant="outline" className="text-[11px] gap-1">
            <Calendar className="h-3 w-3" />
            {periodLabel}
          </Badge>
          <Badge variant="outline" className="text-[11px]">
            Tarifa: {cpcEur.toFixed(2).replace(".", ",")} €/clic
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={csvHref}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-border/70 bg-background text-xs font-medium hover:bg-muted transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            Exportar CSV
          </a>
          <button
            type="button"
            onClick={loadClicks}
            disabled={isLoading}
            title="Actualizar auditoría"
            className="p-1.5 rounded-md border border-border/70 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* KPI Grid (Computed 100% in PostgreSQL — no 5k cap) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-lg border border-border/60 bg-background/60 p-3">
          <div className="text-[11px] text-muted-foreground flex items-center gap-1">
            <MousePointerClick className="h-3.5 w-3.5 text-emerald-500" />
            Clics facturables
          </div>
          <div className="text-xl font-bold text-foreground mt-1">
            {isLoading ? "—" : (summary?.billableClicks ?? 0).toLocaleString("es-ES")}
          </div>
          <div className="text-[11px] text-muted-foreground">
            Brutos: {(summary?.totalClicks ?? 0).toLocaleString("es-ES")}
          </div>
        </div>

        <div className="rounded-lg border border-border/60 bg-background/60 p-3">
          <div className="text-[11px] text-muted-foreground flex items-center gap-1">
            <Euro className="h-3.5 w-3.5 text-primary" />
            Coste CPC estimado
          </div>
          <div className="text-xl font-bold text-foreground mt-1">
            {isLoading ? "—" : fmtEur(summary?.estimatedCostEur ?? 0)}
          </div>
          <div className="text-[11px] text-muted-foreground">
            Bruto sin filtro: {fmtEur(summary?.grossCostEur ?? 0)}
          </div>
        </div>

        <div className="rounded-lg border border-border/60 bg-background/60 p-3">
          <div className="text-[11px] text-muted-foreground flex items-center gap-1">
            <Bot className="h-3.5 w-3.5 text-amber-500" />
            Bots filtrados
          </div>
          <div className="text-xl font-bold text-foreground mt-1">
            {isLoading ? "—" : (summary?.botClicks ?? 0).toLocaleString("es-ES")}
          </div>
          <div className="text-[11px] text-muted-foreground">Crawlers / previews / HEAD</div>
        </div>

        <div className="rounded-lg border border-border/60 bg-background/60 p-3">
          <div className="text-[11px] text-muted-foreground flex items-center gap-1">
            <Copy className="h-3.5 w-3.5 text-sky-500" />
            Duplicados (&lt;5m)
          </div>
          <div className="text-xl font-bold text-foreground mt-1">
            {isLoading ? "—" : (summary?.duplicateClicks ?? 0).toLocaleString("es-ES")}
          </div>
          <div className="text-[11px] text-muted-foreground">Misma IP + producto</div>
        </div>
      </div>

      {/* Search + Pagination Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Buscar producto o SKU..."
            className="w-full rounded-lg border border-border/70 bg-background pl-8 pr-3 py-1.5 text-xs"
          />
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>
            {totalProducts.toLocaleString("es-ES")} productos · Pág. {page} de {totalPages}
          </span>
          <button
            type="button"
            disabled={page <= 1 || isLoading}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="p-1 rounded-md border border-border/70 hover:bg-muted disabled:opacity-40"
            title="Página anterior"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={page >= totalPages || isLoading}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="p-1 rounded-md border border-border/70 hover:bg-muted disabled:opacity-40"
            title="Página siguiente"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Server-paginated product table */}
      {summary && summary.topProducts.length > 0 ? (
        <div className="overflow-x-auto border border-border/60 rounded-lg">
          <table className="w-full text-xs">
            <thead className="bg-muted/50 text-muted-foreground">
              <tr>
                <th className="text-left px-3 py-2 font-medium">Producto</th>
                <th className="text-left px-3 py-2 font-medium">SKU</th>
                <th className="text-right px-3 py-2 font-medium">Facturables</th>
                <th className="text-right px-3 py-2 font-medium">Bots/Dup</th>
                <th className="text-right px-3 py-2 font-medium">Coste est.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {summary.topProducts.map((p) => (
                <tr key={`${p.productId ?? p.sku}`} className="hover:bg-muted/20">
                  <td className="px-3 py-2 font-medium text-foreground max-w-[280px] truncate">{p.title}</td>
                  <td className="px-3 py-2 font-mono text-muted-foreground">{p.sku}</td>
                  <td className="px-3 py-2 text-right font-semibold">{p.billableClicks.toLocaleString("es-ES")}</td>
                  <td className="px-3 py-2 text-right text-muted-foreground">{(p.botClicks + p.duplicateClicks).toLocaleString("es-ES")}</td>
                  <td className="px-3 py-2 text-right font-semibold text-primary">{fmtEur(p.estimatedCostEur)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-xs text-muted-foreground text-center py-4 border border-dashed border-border/70 rounded-lg">
          {isLoading
            ? "Cargando auditoría de clics..."
            : searchQuery
              ? `No hay clics que coincidan con "${searchQuery}" en este periodo.`
              : "Aún no se han registrado clics a través del Click Tracker en este periodo."}
        </div>
      )}
    </div>
  );
}
