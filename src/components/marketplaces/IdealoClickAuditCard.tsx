"use client";

// Endtropia Hub — Forensic Idealo CPC Click Audit Card
// Synced with sidebar calendar, shows billable CPC, invalid traffic/click-fraud bursts, stock-0 leakage, ROAS & CSV

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertOctagon,
  Calendar,
  Download,
  Euro,
  Globe,
  Monitor,
  MousePointerClick,
  RefreshCw,
  ShieldAlert,
  Smartphone,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { IdealoAuditTables } from "./IdealoAuditTables";
import type { IdealoClickAuditSummary } from "@/lib/marketplaces/idealo/types";

interface IdealoClickAuditCardProps {
  storeId: string;
  cpcEur: number;
}

const PERIOD_NAMES: Record<string, string> = {
  this_month: "Este mes",
  last_month: "Mes pasado",
  "7d": "Últimos 7 días",
  "30d": "Últimos 30 días",
  "90d": "Últimos 90 días",
  this_year: "Este año",
  all: "Histórico completo",
  custom: "Rango personalizado",
};

const PAGE_SIZE = 25;

export function IdealoClickAuditCard({ storeId, cpcEur }: IdealoClickAuditCardProps) {
  const searchParams = useSearchParams();
  const period = searchParams.get("period") || "this_month";
  const customStart = searchParams.get("start") || "";
  const customEnd = searchParams.get("end") || "";

  const [activeTab, setActiveTab] = useState<"products" | "daily">("products");
  const [page, setPage] = useState(1);
  const [bleedersOnly, setBleedersOnly] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [summary, setSummary] = useState<IdealoClickAuditSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    setPage(1);
  }, [period, customStart, customEnd, storeId, bleedersOnly]);

  const buildQueryString = useCallback(
    (extra?: Record<string, string>) => {
      const qs = new URLSearchParams({ period });
      if (customStart) qs.set("start", customStart);
      if (customEnd) qs.set("end", customEnd);
      if (searchQuery) qs.set("search", searchQuery);
      if (bleedersOnly) qs.set("bleedersOnly", "1");
      if (extra) {
        for (const [k, v] of Object.entries(extra)) qs.set(k, v);
      }
      return qs.toString();
    },
    [period, customStart, customEnd, searchQuery, bleedersOnly]
  );

  const loadClicks = useCallback(async () => {
    setIsLoading(true);
    try {
      const qs = buildQueryString({ page: String(page), pageSize: String(PAGE_SIZE) });
      const res = await fetch(`/api/stores/${storeId}/marketplaces/idealo/clicks?${qs}`);
      if (res.ok) {
        const json = await res.json();
        setSummary(json.summary as IdealoClickAuditSummary);
      }
    } finally {
      setIsLoading(false);
    }
  }, [storeId, page, buildQueryString]);

  useEffect(() => {
    loadClicks();
  }, [loadClicks]);

  const fmtEur = (n: number) =>
    new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(n);

  const periodLabel =
    period === "custom" && customStart && customEnd
      ? `${customStart} → ${customEnd}`
      : PERIOD_NAMES[period] || "Este mes";

  const csvHref = `/api/stores/${storeId}/marketplaces/idealo/clicks?${buildQueryString({ format: "csv" })}`;
  const invalidTotal = (summary?.botClicks ?? 0) + (summary?.duplicateClicks ?? 0) + (summary?.suspiciousBurstClicks ?? 0);
  const channelRoas =
    summary && summary.estimatedCostEur > 0 ? summary.attributedRevenueEur / summary.estimatedCostEur : 0;

  return (
    <div className="rounded-xl border border-border/70 bg-card p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <MousePointerClick className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold text-foreground">Auditoría Forense de Clics CPC</h2>
          <Badge variant="outline" className="text-[11px] gap-1">
            <Calendar className="h-3 w-3" />
            {periodLabel}
          </Badge>
          <Badge variant="outline" className="text-[11px]">
            Tarifa: {cpcEur.toFixed(2).replace(".", ",")} €/clic
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={csvHref}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-border/70 bg-background text-xs font-medium hover:bg-muted transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            Exportar CSV
          </a>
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

      {/* 4 Executive Forensic KPIs */}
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
            Coste CPC · ROAS Canal
          </div>
          <div className="text-xl font-bold text-foreground mt-1">
            {isLoading ? "—" : fmtEur(summary?.estimatedCostEur ?? 0)}
          </div>
          <div className="text-[11px] text-muted-foreground">
            {summary?.attributedOrders ?? 0} ped. · {fmtEur(summary?.attributedRevenueEur ?? 0)}
            {channelRoas > 0 ? ` (${channelRoas.toFixed(1)}x)` : ""}
          </div>
        </div>

        <div className="rounded-lg border border-border/60 bg-background/60 p-3">
          <div className="text-[11px] text-muted-foreground flex items-center gap-1">
            <ShieldAlert className="h-3.5 w-3.5 text-red-500" />
            Tráfico inválido filtrado
          </div>
          <div className="text-xl font-bold text-foreground mt-1">
            {isLoading ? "—" : invalidTotal.toLocaleString("es-ES")}
          </div>
          <div className="text-[11px] text-muted-foreground">
            Bots: {summary?.botClicks ?? 0} · Dup: {summary?.duplicateClicks ?? 0} · Ráfagas: {summary?.suspiciousBurstClicks ?? 0}
          </div>
        </div>

        <div className="rounded-lg border border-border/60 bg-background/60 p-3">
          <div className="text-[11px] text-muted-foreground flex items-center gap-1">
            <AlertOctagon className="h-3.5 w-3.5 text-amber-500" />
            Fuga en Stock 0
          </div>
          <div className="text-xl font-bold text-amber-600 dark:text-amber-400 mt-1">
            {isLoading ? "—" : fmtEur(summary?.outOfStockCostEur ?? 0)}
          </div>
          <div className="text-[11px] text-muted-foreground">
            {(summary?.outOfStockClicks ?? 0).toLocaleString("es-ES")} clics a productos agotados
          </div>
        </div>
      </div>

      {/* Forensic Signals Strip: Referer Origin & Device Split */}
      <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground bg-muted/30 border border-border/50 rounded-lg px-3 py-2">
        <span className="inline-flex items-center gap-1">
          <Globe className="h-3.5 w-3.5 text-primary" />
          Origen Idealo real: <strong className="text-foreground">{(summary?.idealoRefererClicks ?? 0).toLocaleString("es-ES")}</strong>
          <span>· Directo/Ext: {(summary?.nonIdealoRefererClicks ?? 0).toLocaleString("es-ES")}</span>
        </span>
        <span className="opacity-40">|</span>
        <span className="inline-flex items-center gap-1">
          <Smartphone className="h-3.5 w-3.5" />
          Móvil: <strong className="text-foreground">{(summary?.mobileClicks ?? 0).toLocaleString("es-ES")}</strong>
        </span>
        <span className="inline-flex items-center gap-1">
          <Monitor className="h-3.5 w-3.5" />
          Desktop: <strong className="text-foreground">{(summary?.desktopClicks ?? 0).toLocaleString("es-ES")}</strong>
        </span>
      </div>

      <IdealoAuditTables
        activeTab={activeTab}
        onTabChange={setActiveTab}
        products={summary?.topProducts ?? []}
        dailyBreakdown={summary?.dailyBreakdown ?? []}
        totalProducts={summary?.totalProducts ?? 0}
        bleederCount={summary?.bleederCount ?? 0}
        bleedersOnly={bleedersOnly}
        onToggleBleeders={setBleedersOnly}
        searchInput={searchInput}
        onSearchChange={setSearchInput}
        page={page}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
        isLoading={isLoading}
      />
    </div>
  );
}
