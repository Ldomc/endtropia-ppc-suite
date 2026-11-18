"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import type { PeriodKey } from "@/types/domain";

interface PeriodFilterBarProps {
  storeId: string;
  storeSlug: string;
  activePeriod: PeriodKey;
  canSync: boolean;
}

const PERIOD_OPTIONS: Array<{ key: PeriodKey; label: string }> = [
  { key: "7d", label: "7d" },
  { key: "30d", label: "30d" },
  { key: "90d", label: "90d" },
  { key: "this_month", label: "Este mes" },
  { key: "last_month", label: "Mes ant." },
  { key: "this_year", label: "Este año" },
  { key: "all", label: "Todo" },
];

export function PeriodFilterBar({
  storeId,
  storeSlug,
  activePeriod,
  canSync,
}: PeriodFilterBarProps) {
  const router = useRouter();
  const [syncing, setSyncing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleSync() {
    setSyncing(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/stores/${storeId}/sync-orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ maxPages: 5 }),
      });
      const json = (await res.json()) as {
        processed?: number;
        error?: string;
      };
      if (!res.ok) {
        setFeedback(json.error ?? "No se pudo sincronizar WooCommerce.");
      } else {
        setFeedback(`Sincronizados ${json.processed ?? 0} pedidos.`);
        router.refresh();
      }
    } catch {
      setFeedback("Error de red al sincronizar pedidos.");
    } finally {
      setSyncing(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <nav aria-label="Filtro de periodo" className="flex flex-wrap items-center gap-1.5">
        {PERIOD_OPTIONS.map((option) => {
          const isActive = option.key === activePeriod;
          return (
            <Link
              key={option.key}
              href={`/?store=${encodeURIComponent(storeSlug)}&period=${option.key}`}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                isActive
                  ? "border-indigo-500/60 bg-indigo-500/15 text-indigo-200"
                  : "border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-slate-200"
              }`}
            >
              {option.label}
            </Link>
          );
        })}
      </nav>

      <div className="flex items-center gap-3">
        {feedback ? (
          <span role="status" className="text-xs text-slate-300">
            {feedback}
          </span>
        ) : null}

        {canSync ? (
          <button
            type="button"
            onClick={handleSync}
            disabled={syncing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-indigo-500/60 hover:text-white disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`} />
            {syncing ? "Sincronizando..." : "Sync WooCommerce"}
          </button>
        ) : null}
      </div>
    </div>
  );
}
