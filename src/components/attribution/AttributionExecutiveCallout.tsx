"use client";

import { Sparkles, AlertTriangle, ArrowRight } from "lucide-react";
import type { AttributionExecutiveReport } from "@/lib/metrics/attributionExecutive";

interface AttributionExecutiveCalloutProps {
  report: AttributionExecutiveReport;
}

export function AttributionExecutiveCallout({
  report,
}: AttributionExecutiveCalloutProps) {
  if (!report.headline && report.insights.length === 0) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Recomendación inteligente de atribución"
      className="relative overflow-hidden rounded-xl border border-indigo-500/25 bg-gradient-to-r from-indigo-500/8 via-indigo-500/5 to-transparent p-4 text-xs text-foreground/90 space-y-2.5 shadow-xs"
    >
      <div className="flex items-start gap-2.5">
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 mt-0.5">
          <Sparkles className="h-3 w-3" />
        </span>
        <div className="space-y-1.5 flex-1 min-w-0">
          <h3 className="font-semibold text-foreground text-xs leading-snug">
            {report.headline}
          </h3>
          <ul className="space-y-1.5 text-muted-foreground text-[11px] leading-relaxed">
            {report.insights.map((insight, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <ArrowRight className="h-3 w-3 shrink-0 text-indigo-500 mt-0.5" />
                <span>{insight}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {report.financingAlert ? (
        <div className="flex items-center gap-2 rounded-lg bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 text-[11px] text-amber-700 dark:text-amber-300">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-500" />
          <span>
            <strong>Atención con {report.financingAlert.platform}:</strong> Su
            exceso de compras sobre entradas indica pasarela de pago o
            financiera, no canal de adquisición directa.
          </span>
        </div>
      ) : null}
    </div>
  );
}
