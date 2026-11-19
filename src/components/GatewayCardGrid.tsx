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
import {
  computeGatewayFlags,
  type GatewayFlagKind,
  isGatewayHot,
} from "@/lib/metrics/gatewayFlags";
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

function getFlagBadgeClass(kind: GatewayFlagKind): string {
  switch (kind) {
    case "bad":
      return "bg-rose-500/15 text-rose-700 dark:text-rose-400 border border-rose-500/30";
    case "pend":
      return "bg-sky-500/15 text-sky-700 dark:text-sky-400 border border-sky-500/30";
    case "warn":
      return "bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30";
    case "ok":
      return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30";
    case "mute":
    default:
      return "bg-muted text-muted-foreground border border-border/60";
  }
}

export function GatewayCardGrid({ gateways }: GatewayCardGridProps) {
  return (
    <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
      {gateways.map((gw) => {
        const Icon = getGatewayIcon(gw.key, gw.label);
        const flags = computeGatewayFlags(gw);
        const hot = isGatewayHot(gw);

        const approvalPct = Math.min(100, Math.max(0, gw.approvalRatePct));
        const pendingPct = Math.min(100 - approvalPct, Math.max(0, gw.pendingRatePct));
        const failedPct = Math.min(
          100 - approvalPct - pendingPct,
          Math.max(0, gw.rejectionRatePct)
        );

        return (
          <div
            key={gw.key}
            className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-card p-4 sm:p-5 transition-all duration-200 hover:shadow-md ${
              hot
                ? "border-rose-500/80 ring-1 ring-rose-500/60 shadow-xs"
                : "border-border/80 hover:border-border"
            }`}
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
                <span className="shrink-0 font-mono text-[11px] text-muted-foreground font-medium">
                  {gw.totalAttempts} {gw.totalAttempts === 1 ? "intento" : "intentos"}
                </span>
              </div>

              {/* Status Flags */}
              <div className="mt-2.5 flex flex-wrap gap-1">
                {flags.map((f) => (
                  <span
                    key={f.label}
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-tight ${getFlagBadgeClass(
                      f.kind
                    )}`}
                  >
                    {f.label}
                  </span>
                ))}
              </div>

              {/* 3-Segment Stacked Funnel Bar */}
              <div className="mt-3.5">
                <div className="h-3 w-full rounded-full bg-muted/80 overflow-hidden flex gap-0.5">
                  {approvalPct > 0 ? (
                    <div
                      style={{ width: `${approvalPct}%` }}
                      className="h-full bg-emerald-500"
                      title={`Aprobados: ${approvalPct.toFixed(1)}%`}
                    />
                  ) : null}
                  {pendingPct > 0 ? (
                    <div
                      style={{ width: `${pendingPct}%` }}
                      className="h-full bg-sky-500"
                      title={`Pendientes: ${pendingPct.toFixed(1)}%`}
                    />
                  ) : null}
                  {failedPct > 0 ? (
                    <div
                      style={{ width: `${failedPct}%` }}
                      className="h-full bg-rose-500"
                      title={`Fallidos: ${failedPct.toFixed(1)}%`}
                    />
                  ) : null}
                </div>

                {/* 3 Stats (Aprobados, Pendientes, Fallidos) */}
                <div className="mt-2 grid grid-cols-3 gap-1 font-mono text-[11px]">
                  <div className="text-emerald-600 dark:text-emerald-400">
                    <b className="font-semibold">{gw.approvalRatePct.toFixed(0)}%</b>{" "}
                    <span className="text-[10px] text-muted-foreground">({gw.paidOrders})</span>
                  </div>
                  <div className="text-sky-600 dark:text-sky-400">
                    <b className="font-semibold">{gw.pendingRatePct.toFixed(0)}%</b>{" "}
                    <span className="text-[10px] text-muted-foreground">({gw.pendingOrders})</span>
                  </div>
                  <div className="text-rose-600 dark:text-rose-400 text-right">
                    <b className="font-semibold">{gw.rejectionRatePct.toFixed(0)}%</b>{" "}
                    <span className="text-[10px] text-muted-foreground">({gw.failedOrders})</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Footer: Cobrado vs Sin cobrar */}
            <div className="mt-4 border-t border-border/50 pt-2.5 flex items-center justify-between text-xs font-mono">
              <div className="flex flex-col">
                <span className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground">
                  Cobrado
                </span>
                <b className="font-bold tabular-nums text-foreground">
                  {formatEur(gw.paidRevenue, true)}
                </b>
              </div>

              <div className="flex flex-col text-right">
                <span className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground">
                  Sin cobrar
                </span>
                <b className="font-bold tabular-nums text-amber-600 dark:text-amber-400">
                  {formatEur(gw.trappedRevenue, true)}
                </b>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
