"use client";

// Endtropia Hub — Idealo CPC Click Audit Card
// Displays billable clicks, filtered bots/duplicates, estimated CPC spend, and top clicked products

import { useCallback, useEffect, useState } from "react";
import { MousePointerClick, Bot, Euro, RefreshCw, Copy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { IdealoClickAuditSummary } from "@/lib/marketplaces/idealo/types";

interface IdealoClickAuditCardProps {
  storeId: string;
  cpcEur: number;
}

type AuditPeriod = "this_month" | "7d" | "30d";

const PERIOD_LABELS: Array<{ key: AuditPeriod; label: string }> = [
  { key: "this_month", label: "Este mes" },
  { key: "7d", label: "7 días" },
  { key: "30d", label: "30 días" },
];

export function IdealoClickAuditCard({ storeId, cpcEur }: IdealoClickAuditCardProps) {
  const [period, setPeriod] = useState<AuditPeriod>("this_month");
  const [summary, setSummary] = useState<IdealoClickAuditSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadClicks = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/stores/${storeId}/marketplaces/idealo/clicks?period=${period}`);
      if (res.ok) {
        const json = await res.json();
        setSummary(json.summary as IdealoClickAuditSummary);
      }
    } finally {
      setIsLoading(false);
    }
  }, [storeId, period]);

  useEffect(() => {
    loadClicks();
  }, [loadClicks]);

  const fmtEur = (n: number) =>
    new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(n);

  return (
    <div className="rounded-xl border border-border/70 bg-card p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MousePointerClick className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold text-foreground">Auditoría de Clics CPC</h2>
          <Badge variant="outline" className="text-[11px]">
            Tarifa actual: {cpcEur.toFixed(2).replace(".", ",")} €/clic
          </Badge>
        </div>

        <div className="flex items-center gap-1.5">
          {PERIOD_LABELS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setPeriod(item.key)}
              className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors ${
                period === item.key
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted/60 text-muted-foreground hover:bg-muted"
              }`}
            >
              {item.label}
            </button>
          ))}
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

      {/* KPI Grid */}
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

      {/* Top clicked products */}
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
                  <td className="px-3 py-2 font-medium text-foreground max-w-[260px] truncate">{p.title}</td>
                  <td className="px-3 py-2 font-mono text-muted-foreground">{p.sku}</td>
                  <td className="px-3 py-2 text-right font-semibold">{p.billableClicks}</td>
                  <td className="px-3 py-2 text-right text-muted-foreground">{p.botClicks + p.duplicateClicks}</td>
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
            : "Aún no se han registrado clics a través del Click Tracker en este periodo."}
        </div>
      )}
    </div>
  );
}
