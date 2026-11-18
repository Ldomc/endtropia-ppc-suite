"use client";

import { CheckCircle2, Clock, ShieldAlert, ShieldCheck, ShieldQuestion } from "lucide-react";
import { formatDateTime, formatEur } from "@/lib/format";
import type { IdentityCoherenceAudit, IdentityVectorMatch } from "@/lib/fraud/fraudAuditor";
import type { LinkedOrder } from "@/lib/fraud/identityMatching";
import { PAID_ORDER_STATUSES } from "@/lib/metrics/commissions";
import type { OrderRecord } from "@/types/domain";

interface OrderSecurityTabProps {
  audit: IdentityCoherenceAudit;
  relatedOrders: LinkedOrder<OrderRecord>[];
  succeededOrder: OrderRecord | null;
}

const VECTOR_TITLES: Array<{ key: keyof IdentityCoherenceAudit["vectors"]; name: string }> = [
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

export function OrderSecurityTab({
  audit,
  relatedOrders,
  succeededOrder,
}: OrderSecurityTabProps) {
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

  return (
    <div className="space-y-4">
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
        <p className="mt-2 text-xs leading-relaxed opacity-90">{audit.diagnosisText}</p>
      </div>

      <div>
        <h4 className="mb-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Matriz Forense de 7 Vectores ({audit.totalClusterOrders} pedidos en cluster)
        </h4>
        <div className="grid gap-2 sm:grid-cols-2">
          {VECTOR_TITLES.map(({ key, name }) => {
            const v = audit.vectors[key];
            return (
              <div key={key} className={`rounded-lg border p-2.5 text-xs ${vectorStyle(v.status)}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] uppercase opacity-75">{name}</span>
                  <span className="font-medium">{v.label}</span>
                </div>
                <p className="mt-1 truncate font-mono text-[11px] opacity-85">{v.detail}</p>
              </div>
            );
          })}
        </div>
      </div>

      {succeededOrder ? (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>
            Venta ya cobrada en el pedido <strong>#{succeededOrder.woo_order_id}</strong> (
            {formatEur(succeededOrder.revenue)}).
          </span>
        </div>
      ) : null}

      <div className="space-y-2 rounded-xl border border-border bg-card p-3.5">
        <div className="flex items-center justify-between text-xs text-foreground">
          <span className="flex items-center gap-1.5 font-medium">
            <Clock className="h-3.5 w-3.5 text-indigo-500 dark:text-indigo-400" />
            Intentos vinculados en historial
          </span>
          <span className="font-mono text-[11px] text-muted-foreground">
            {relatedOrders.length} vinculados
          </span>
        </div>

        {relatedOrders.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            Único pedido registrado con esta IP, email, teléfono o DNI.
          </p>
        ) : (
          <ul className="max-h-44 space-y-1.5 overflow-y-auto">
            {relatedOrders.map((rel) => {
              const paid = PAID_ORDER_STATUSES.has(rel.status.toLowerCase());
              return (
                <li
                  key={rel.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 px-2.5 py-1.5 text-[11px]"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-foreground">
                      #{rel.woo_order_id}
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 uppercase ${
                        paid
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                      }`}
                    >
                      {rel.status}
                    </span>
                    {rel.matchSignal ? (
                      <span className="text-muted-foreground">{rel.matchSignal}</span>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-2 font-mono tabular-nums text-foreground">
                    <span>{formatEur(rel.revenue, true)}</span>
                    <span className="text-muted-foreground">{formatDateTime(rel.ordered_at)}</span>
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
