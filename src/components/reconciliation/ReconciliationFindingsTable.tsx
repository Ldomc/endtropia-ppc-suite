"use client";

// Endtropia Hub — Semantic Stock & Title Reconciliation Findings Table (Isla 6B)

import type {
  ReconciliationCategory,
  ReconciliationFinding,
  ReconciliationSeverity,
} from "@/lib/reconciliation/types";

interface ReconciliationFindingsTableProps {
  findings: ReconciliationFinding[];
}

const SEVERITY_BADGE: Record<ReconciliationSeverity, { label: string; cls: string }> = {
  critical: {
    label: "Crítico",
    cls: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30",
  },
  warning: {
    label: "Aviso",
    cls: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30",
  },
  info: {
    label: "Info",
    cls: "bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/30",
  },
};

export const CATEGORY_LABELS: Record<ReconciliationCategory, string> = {
  stock_status_drift: "Descuadre stock/estado",
  oversell_risk: "Riesgo sobreventa",
  stale_reservation: "Reserva caducada",
  semantic_title_mismatch: "Semántica título/ficha",
  missing_ean_or_sku: "Falta SKU/EAN",
  channel_sync_error: "Error de canal",
};

export function ReconciliationFindingsTable({ findings }: ReconciliationFindingsTableProps) {
  if (findings.length === 0) {
    return (
      <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-8 text-center text-xs text-emerald-700 dark:text-emerald-300">
        Sin discrepancias para los filtros actuales. Tu inventario y semántica de catálogo están alineados.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border/80 bg-card overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-muted/40 border-b border-border/60 text-muted-foreground">
            <tr>
              <th className="py-3 px-4 font-semibold">Severidad</th>
              <th className="py-3 px-4 font-semibold">Tipo</th>
              <th className="py-3 px-4 font-semibold">SKU / Producto</th>
              <th className="py-3 px-4 font-semibold">Stock / Res.</th>
              <th className="py-3 px-4 font-semibold">Diagnóstico y acción recomendada</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {findings.slice(0, 200).map((f) => {
              const sev = SEVERITY_BADGE[f.severity];
              return (
                <tr key={f.id} className="hover:bg-muted/20 align-top">
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${sev.cls}`}>
                      {sev.label}
                    </span>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap font-medium text-foreground">
                    {CATEGORY_LABELS[f.category]}
                    {f.channelKey && (
                      <div className="text-[10px] font-mono text-muted-foreground mt-0.5">{f.channelKey}</div>
                    )}
                  </td>
                  <td className="py-3 px-4 max-w-[260px]">
                    <div className="font-mono text-[11px] font-semibold text-foreground">{f.sku}</div>
                    <div className="text-muted-foreground line-clamp-2 mt-0.5">{f.title}</div>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap font-mono text-foreground">
                    {f.stockQuantity} / {f.reservedQuantity}
                  </td>
                  <td className="py-3 px-4 space-y-1">
                    <div className="text-foreground">{f.detail}</div>
                    <div className="text-[11px] text-primary font-medium">{f.suggestedAction}</div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {findings.length > 200 && (
        <div className="px-4 py-2.5 border-t border-border/60 bg-muted/20 text-[11px] text-muted-foreground">
          Mostrando los 200 primeros hallazgos de {findings.length}. Usa los filtros superiores para acotar por tipo o SKU.
        </div>
      )}
    </div>
  );
}
