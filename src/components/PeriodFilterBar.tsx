"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { PeriodKey } from "@/types/domain";

interface PeriodFilterBarProps {
  storeId: string;
  storeSlug: string;
  activePeriod: PeriodKey;
  canSync: boolean;
}

const PERIOD_OPTIONS: Array<{ key: PeriodKey; label: string }> = [
  { key: "7d", label: "7 días" },
  { key: "30d", label: "30 días" },
  { key: "90d", label: "90 días" },
  { key: "this_month", label: "Este mes" },
  { key: "last_month", label: "Mes ant." },
  { key: "this_year", label: "Este año" },
  { key: "all", label: "Histórico" },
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
      {/* Segmented control bar */}
      <nav
        aria-label="Filtro de periodo"
        className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-border bg-card/60 p-1 backdrop-blur-sm"
      >
        {PERIOD_OPTIONS.map((option) => {
          const isActive = option.key === activePeriod;
          return (
            <Link
              key={option.key}
              href={`/?store=${encodeURIComponent(storeSlug)}&period=${option.key}`}
              className={`relative inline-flex items-center justify-center rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
                isActive
                  ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/30"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              {option.label}
            </Link>
          );
        })}
      </nav>

      <div className="flex items-center gap-3">
        {feedback ? (
          <Badge variant="info" className="gap-1 px-2.5 py-1 text-xs">
            <Check className="h-3 w-3" />
            <span>{feedback}</span>
          </Badge>
        ) : null}

        {canSync ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleSync}
            disabled={syncing}
            className="gap-2 text-xs border-border hover:border-indigo-500/50 hover:bg-muted"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 text-indigo-500 dark:text-indigo-400 ${
                syncing ? "animate-spin" : ""
              }`}
            />
            <span>{syncing ? "Sincronizando..." : "Sync WooCommerce"}</span>
          </Button>
        ) : null}
      </div>
    </div>
  );
}
