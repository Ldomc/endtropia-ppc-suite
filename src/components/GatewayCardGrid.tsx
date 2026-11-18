"use client";

import {
  Building2,
  CreditCard,
  HelpCircle,
  Landmark,
  Smartphone,
  Wallet,
} from "lucide-react";
import { formatEur } from "@/lib/format";
import type { GatewayMetricRow } from "@/lib/metrics/orderMetrics";

interface GatewayCardGridProps {
  gateways: GatewayMetricRow[];
}

function getGatewayIcon(key: string, label: string) {
  const raw = `${key} ${label}`.toLowerCase();
  if (raw.includes("bizum")) return Smartphone;
  if (raw.includes("google") || raw.includes("apple") || raw.includes("wallet")) {
    return Wallet;
  }
  if (raw.includes("cetelem") || raw.includes("sequra") || raw.includes("fraccionado")) {
    return Landmark;
  }
  if (raw.includes("bacs") || raw.includes("transfer")) return Building2;
  if (raw.includes("otros") || raw.includes("sin metodo") || raw.includes("sin pasarela")) {
    return HelpCircle;
  }
  return CreditCard;
}

export function GatewayCardGrid({ gateways }: GatewayCardGridProps) {
  return (
    <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
      {gateways.map((gw) => {
        const Icon = getGatewayIcon(gw.key, gw.label);
        const approvalPct = Math.min(100, Math.max(0, gw.approvalRatePct));
        const rejectionPct = Math.min(100 - approvalPct, Math.max(0, gw.rejectionRatePct));

        return (
          <div
            key={gw.key}
            className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-border/80 bg-card p-4 transition-all duration-200 hover:border-border hover:shadow-md"
          >
            {/* Header: Icon + Name + Attempts */}
            <div>
              <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-2.5">
                <div className="flex items-center gap-2 truncate">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 shrink-0">
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="truncate text-xs font-bold text-foreground">
                    {gw.label}
                  </span>
                </div>
                <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                  {gw.totalAttempts} {gw.totalAttempts === 1 ? "intento" : "intentos"}
                </span>
              </div>

              {/* Dual Visual Progress Bar */}
              <div className="mt-3.5">
                <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted/80 flex">
                  {approvalPct > 0 ? (
                    <div
                      style={{ width: `${approvalPct}%` }}
                      className="h-full bg-emerald-500 transition-all duration-500"
                      title={`Aprobados: ${approvalPct.toFixed(1)}%`}
                    />
                  ) : null}
                  {rejectionPct > 0 ? (
                    <div
                      style={{ width: `${rejectionPct}%` }}
                      className="h-full bg-rose-500 transition-all duration-500"
                      title={`Rechazados: ${rejectionPct.toFixed(1)}%`}
                    />
                  ) : null}
                </div>

                {/* Rates Row */}
                <div className="mt-2 flex items-center justify-between text-xs font-mono tabular-nums">
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                    ✓ {gw.approvalRatePct.toFixed(0)}% aprobados ({gw.paidOrders})
                  </span>
                  <span className="text-rose-600 dark:text-rose-400 font-medium">
                    ✕ {gw.rejectionRatePct.toFixed(0)}% rechazo ({gw.failedOrders})
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Footer: Cobrado vs Capital no cobrado */}
            <div className="mt-4 border-t border-border/50 pt-2.5 flex items-center justify-between text-xs">
              <div className="flex flex-col">
                <span className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground">
                  Cobrado
                </span>
                <span className="font-mono font-semibold tabular-nums text-foreground">
                  {formatEur(gw.paidRevenue, true)}
                </span>
              </div>

              <div className="flex flex-col text-right">
                <span className="text-[10px] uppercase font-medium tracking-wider text-amber-600 dark:text-amber-400">
                  Capital no cobrado
                </span>
                <span className="font-mono font-semibold tabular-nums text-amber-600 dark:text-amber-300">
                  {formatEur(gw.trappedRevenue, true)}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
