"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  CreditCard,
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
} from "lucide-react";
import { formatDateTime, formatEur } from "@/lib/format";
import type {
  IdentityCoherenceAudit,
  IdentityVectorMatch,
} from "@/lib/fraud/fraudAuditor";
import type { LinkedOrder } from "@/lib/fraud/identityMatching";
import {
  DEFAULT_GATEWAY_COMMISSIONS,
  FAILED_ORDER_STATUSES,
  PAID_ORDER_STATUSES,
  resolveGatewayKey,
} from "@/lib/metrics/commissions";
import type { OrderRecord } from "@/types/domain";

interface OrderSecurityTabProps {
  currentOrder?: OrderRecord;
  audit: IdentityCoherenceAudit;
  relatedOrders: LinkedOrder<OrderRecord>[];
  succeededOrder: OrderRecord | null;
}

const VECTOR_TITLES: Array<{
  key: keyof IdentityCoherenceAudit["vectors"];
  name: string;
}> = [
  { key: "dni", name: "DNI / NIF" },
  { key: "name", name: "Titular" },
  { key: "phone", name: "Teléfono" },
  { key: "email", name: "Email" },
  { key: "address", name: "Dirección" },
  { key: "ip", name: "IP Pública" },
  { key: "cadence", name: "Cadencia" },
];

function vectorStyle(status: IdentityVectorMatch["status"]): string {
  if (status === "match")
    return "border-emerald-500/30 bg-emerald-500/5 text-emerald-700 dark:text-emerald-300";
  if (status === "mismatch")
    return "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300";
  return "border-border bg-card text-muted-foreground";
}

function getStatusBadgeStyle(status: string): string {
  const s = status.toLowerCase();
  if (PAID_ORDER_STATUSES.has(s)) {
    return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20";
  }
  if (s === "pending" || s === "on-hold" || s === "pendiente") {
    return "bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/20";
  }
  if (FAILED_ORDER_STATUSES.has(s) || s === "cancelled" || s === "failed") {
    return "bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/20";
  }
  return "bg-muted text-muted-foreground border border-border";
}

function getGatewayLabel(method?: string | null, title?: string | null): string {
  if (title && title.trim()) return title.trim();
  if (method && method.trim()) {
    const key = resolveGatewayKey(method, null);
    return DEFAULT_GATEWAY_COMMISSIONS[key]?.label ?? method;
  }
  return "Sin pasarela";
}

export function OrderSecurityTab({
  currentOrder,
  audit,
  relatedOrders,
  succeededOrder,
}: OrderSecurityTabProps) {
  const [expandedVector, setExpandedVector] = useState<string | null>(null);

  const riskClass =
    audit.riskLevel === "HIGH"
      ? "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-200"
      : audit.riskLevel === "MEDIUM"
        ? "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200"
        : "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200";

  const RiskIcon =
    audit.riskLevel === "HIGH"
      ? ShieldAlert
      : audit.riskLevel === "MEDIUM"
        ? ShieldQuestion
        : ShieldCheck;

  // Merge current order into cluster list so all orders are visible in one view
  const allClusterOrders = useMemo(() => {
    const list: Array<
      (OrderRecord | LinkedOrder<OrderRecord>) & {
        isCurrent?: boolean;
        matchSignal?: string;
      }
    > = [];
    if (currentOrder) {
      list.push({ ...currentOrder, isCurrent: true });
    }
    for (const r of relatedOrders) {
      if (r.id !== currentOrder?.id) {
        list.push({ ...r, isCurrent: false });
      }
    }
    return list.sort(
      (a, b) => Date.parse(b.ordered_at) - Date.parse(a.ordered_at)
    );
  }, [currentOrder, relatedOrders]);

  return (
    <div className="space-y-4">
      {/* Risk Diagnosis Banner */}
      <div className={`rounded-xl border p-4 ${riskClass}`}>
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-2 text-xs font-semibold">
            <RiskIcon className="h-4 w-4 shrink-0" />
            {audit.diagnosisTitle}
          </span>
          <span className="rounded-full border border-current/30 px-2.5 py-0.5 font-mono text-xs font-bold tabular-nums">
            Trust {audit.trustScore}% · {audit.riskLevel}
          </span>
        </div>
        <p className="mt-2 text-xs leading-relaxed opacity-90">
          {audit.diagnosisText}
        </p>
      </div>

      {/* 7 Forensic Vectors */}
      <div>
        <h4 className="mb-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Matriz Forense de 7 Vectores ({audit.totalClusterOrders} pedidos en
          cluster)
        </h4>
        <div className="grid gap-2 sm:grid-cols-2">
          {VECTOR_TITLES.map(({ key, name }) => {
            const v = audit.vectors[key];
            const hasMultiple = Boolean(v.items && v.items.length > 1);
            const isExpanded = expandedVector === key;

            return (
              <div
                key={key}
                className={`rounded-lg border p-2.5 text-xs transition-all ${vectorStyle(
                  v.status
                )}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] uppercase opacity-75">{name}</span>
                  <span className="font-medium">{v.label}</span>
                </div>

                {hasMultiple ? (
                  <div className="mt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedVector(isExpanded ? null : key)
                      }
                      className="inline-flex items-center gap-1 font-mono text-[11px] underline underline-offset-2 hover:opacity-100 opacity-90 cursor-pointer"
                    >
                      <span>
                        {isExpanded
                          ? "Ocultar detalle"
                          : `${v.detail} (ver ${v.items?.length})`}
                      </span>
                      <ChevronDown
                        className={`h-3 w-3 transition-transform ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {isExpanded && v.items ? (
                      <ul className="mt-2 space-y-1 rounded-md border border-current/20 bg-background/60 p-2 text-[11px] font-mono">
                        {v.items.map((item, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-1.5 text-foreground"
                          >
                            <span className="font-bold opacity-60">
                              #{idx + 1}
                            </span>
                            <span className="break-words">{item}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                ) : (
                  <p className="mt-1 truncate font-mono text-[11px] opacity-85">
                    {v.detail}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {succeededOrder ? (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>
            Venta ya cobrada en el pedido{" "}
            <strong>#{succeededOrder.woo_order_id}</strong> (
            {formatEur(succeededOrder.revenue)}).
          </span>
        </div>
      ) : null}

      {/* Cluster Orders History (including the current open order) */}
      <div className="space-y-2 rounded-xl border border-border bg-card p-3.5">
        <div className="flex items-center justify-between text-xs text-foreground">
          <span className="flex items-center gap-1.5 font-medium">
            <Clock className="h-3.5 w-3.5 text-indigo-500 dark:text-indigo-400" />
            Operaciones del cluster ({allClusterOrders.length} en historial)
          </span>
          <span className="font-mono text-[11px] text-muted-foreground">
            {relatedOrders.length} vinculados + 1 actual
          </span>
        </div>

        {allClusterOrders.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            Único pedido registrado con esta IP, email, teléfono o DNI.
          </p>
        ) : (
          <ul className="max-h-56 space-y-1.5 overflow-y-auto">
            {allClusterOrders.map((ord) => {
              const statusStyle = getStatusBadgeStyle(ord.status);
              const gateway = getGatewayLabel(ord.payment_method, ord.payment_method_title);
              return (
                <li
                  key={ord.id}
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-[11px] transition-colors ${
                    ord.isCurrent
                      ? "border-indigo-500/50 bg-indigo-500/10 shadow-xs"
                      : "border-border bg-muted/40"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-foreground">
                      #{ord.woo_order_id}
                    </span>
                    {ord.isCurrent ? (
                      <span className="rounded bg-indigo-600 px-1.5 py-0.2 text-[9px] font-semibold uppercase text-white">
                        Actual
                      </span>
                    ) : null}
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${statusStyle}`}
                    >
                      {ord.status}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded border border-border/70 bg-background/80 px-1.5 py-0.5 text-[10px] font-medium text-foreground">
                      <CreditCard className="h-2.5 w-2.5 shrink-0 text-muted-foreground" />
                      <span className="max-w-[130px] truncate">{gateway}</span>
                    </span>
                    {ord.matchSignal ? (
                      <span className="text-muted-foreground">
                        {ord.matchSignal}
                      </span>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-2 font-mono tabular-nums text-foreground">
                    <span className="font-medium">
                      {formatEur(ord.revenue, true)}
                    </span>
                    <span className="text-muted-foreground">
                      {formatDateTime(ord.ordered_at)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}