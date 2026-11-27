"use client";

// Endtropia Hub — Radar de Conciliación Semántica de Stock y Títulos (Isla 6B)

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, AlertTriangle, Clock, RefreshCw, Scale, Search, Unlock } from "lucide-react";
import type {
  ReconciliationCategory,
  ReconciliationReport,
  ReconciliationSeverity,
} from "@/lib/reconciliation/types";
import { CATEGORY_LABELS, ReconciliationFindingsTable } from "./ReconciliationFindingsTable";
import { MarketplaceOpsBridgeBar } from "../marketplaces/MarketplaceOpsBridgeBar";

interface ReconciliationWorkspaceProps {
  storeId: string;
  storeSlug: string;
  storeName: string;
  canEdit: boolean;
}

export function ReconciliationWorkspace({ storeId, storeSlug, storeName, canEdit }: ReconciliationWorkspaceProps) {
  const [report, setReport] = useState<ReconciliationReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isReleasing, setIsReleasing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [severityFilter, setSeverityFilter] = useState<"all" | ReconciliationSeverity>("all");
  const [categoryFilter, setCategoryFilter] = useState<"all" | ReconciliationCategory>("all");
  const [query, setQuery] = useState("");

  const fetchReport = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await fetch(`/api/stores/${storeId}/reconciliation`);
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "No se pudo ejecutar la auditoría de conciliación.");
      setReport(json.report as ReconciliationReport);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Error de red al auditar stock.");
    } finally {
      setIsLoading(false);
    }
  }, [storeId]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const handleRelease = async (payload: { mode: "expired_all" } | { mode: "single"; reservation_id: string }) => {
    setIsReleasing(true);
    setErrorMessage(null);
    try {
      const res = await fetch(`/api/stores/${storeId}/reconciliation/release`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "No se pudo liberar la reserva.");
      await fetchReport();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Error al liberar reservas.");
    } finally {
      setIsReleasing(false);
    }
  };

  const filteredFindings = useMemo(() => {
    if (!report) return [];
    const q = query.trim().toLowerCase();
    return report.findings.filter((f) => {
      if (severityFilter !== "all" && f.severity !== severityFilter) return false;
      if (categoryFilter !== "all" && f.category !== categoryFilter) return false;
      if (q) {
        return (
          f.sku.toLowerCase().includes(q) ||
          f.title.toLowerCase().includes(q) ||
          f.detail.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [report, severityFilter, categoryFilter, query]);

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
            <Scale className="h-6 w-6 text-primary" />
            <span>Conciliación Semántica de Stock</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Auditoría pasiva de inventario, reservas efímeras y coherencia título/atributos en <strong>{storeName}</strong>.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {canEdit && (report?.staleReservationsCount ?? 0) > 0 && (
            <button
              type="button"
              disabled={isReleasing || isLoading}
              onClick={() => handleRelease({ mode: "expired_all" })}
              className="min-h-[40px] px-4 rounded-xl bg-amber-500/15 border border-amber-500/35 text-amber-800 dark:text-amber-200 hover:bg-amber-500/20 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Unlock className="h-3.5 w-3.5" />
              <span>Liberar {report?.staleReservationsCount} caducadas</span>
            </button>
          )}
          <button
            type="button"
            disabled={isLoading}
            onClick={fetchReport}
            className="min-h-[40px] px-4 rounded-xl border border-border/80 bg-card hover:bg-muted/60 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
            <span>Re-auditar ahora</span>
          </button>
        </div>
      </header>

      <MarketplaceOpsBridgeBar current="reconciliation" storeSlug={storeSlug} />

      {errorMessage && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-600 dark:text-red-400 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {isLoading && !report ? (
        <div className="h-64 rounded-2xl border border-border/60 bg-card animate-pulse" />
      ) : report && !report.moduleEnabled ? (
        <div className="rounded-2xl border border-amber-500/35 bg-amber-500/10 p-6 text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>El módulo <code>stock_reconciliation</code> está desactivado en <code>/admin</code> para esta tienda.</span>
        </div>
      ) : report ? (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="rounded-xl border border-border/70 bg-card p-4">
              <div className="text-muted-foreground">Productos auditados</div>
              <div className="text-xl font-bold font-mono text-foreground mt-1">{report.auditedProducts}</div>
            </div>
            <div className="rounded-xl border border-red-500/30 bg-red-500/5 p-4">
              <div className="text-red-700 dark:text-red-300 font-medium">Críticos</div>
              <div className="text-xl font-bold font-mono text-red-600 dark:text-red-400 mt-1">{report.totals.critical}</div>
            </div>
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
              <div className="text-amber-700 dark:text-amber-300 font-medium">Avisos</div>
              <div className="text-xl font-bold font-mono text-amber-600 dark:text-amber-400 mt-1">{report.totals.warning}</div>
            </div>
            <div className="rounded-xl border border-border/70 bg-card p-4">
              <div className="text-muted-foreground">Reservas activas / caducadas</div>
              <div className="text-xl font-bold font-mono text-foreground mt-1">
                {report.activeReservationsCount} / <span className={report.staleReservationsCount > 0 ? "text-amber-500" : ""}>{report.staleReservationsCount}</span>
              </div>
            </div>
          </div>

          {report.reservations.length > 0 && (
            <section className="rounded-2xl border border-border/80 bg-card p-5 space-y-3 shadow-sm">
              <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" />
                <span>Reservas temporales activas y caducadas ({report.reservations.length})</span>
              </h2>
              <div className="divide-y divide-border/50 rounded-xl border border-border/70 text-xs">
                {report.reservations.map((r) => (
                  <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
                    <div className="min-w-0">
                      <span className="font-mono font-semibold text-foreground">{r.productSku}</span> ·{" "}
                      <span className="text-muted-foreground">{r.productTitle}</span>
                      <div className="text-[11px] text-muted-foreground">
                        Canal <code>{r.channel_key}</code> · {r.quantity} uds · {r.isExpired ? "CADUCADA" : "Vigente"} ({new Date(r.expires_at).toLocaleString("es-ES")})
                      </div>
                    </div>
                    {canEdit && (
                      <button
                        type="button"
                        disabled={isReleasing}
                        onClick={() => handleRelease({ mode: "single", reservation_id: r.id })}
                        className="min-h-[32px] px-3 rounded-lg border border-border/80 bg-background hover:bg-muted/60 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <Unlock className="h-3 w-3" />
                        <span>Liberar</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filtrar por SKU, título o motivo..."
                className="w-full min-h-[40px] rounded-xl border border-border/80 bg-card pl-9 pr-3 text-xs text-foreground focus:border-primary focus:outline-none"
              />
            </div>
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as "all" | ReconciliationSeverity)}
              className="min-h-[40px] rounded-xl border border-border/80 bg-card px-3 text-xs text-foreground"
            >
              <option value="all">Severidad: todas</option>
              <option value="critical">Críticos ({report.totals.critical})</option>
              <option value="warning">Avisos ({report.totals.warning})</option>
              <option value="info">Info ({report.totals.info})</option>
            </select>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as "all" | ReconciliationCategory)}
              className="min-h-[40px] rounded-xl border border-border/80 bg-card px-3 text-xs text-foreground"
            >
              <option value="all">Categoría: todas ({report.findings.length})</option>
              {(Object.keys(CATEGORY_LABELS) as ReconciliationCategory[]).map((cat) => (
                <option key={cat} value={cat}>
                  {CATEGORY_LABELS[cat]} ({report.byCategory[cat]})
                </option>
              ))}
            </select>
          </div>

          <ReconciliationFindingsTable findings={filteredFindings} />
        </>
      ) : null}
    </div>
  );
}
