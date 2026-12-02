// Endtropia Hub — Pure Hub Card Status & Telemetry Resolver
// Keeps MarketplaceHubView concise while supporting Mirakl, CPC, KuantoKusta, and Catalog/AI feeds

import type { ChannelCatalogEntry } from "@/lib/marketplaces/channelCatalog";
import type { MarketplaceChannelSnapshot } from "./types";

export interface HubCardPresentation {
  pillLabel: string;
  pillCls: string;
  alertText: string | null;
  metrics: Array<[string, string, boolean?]>;
}

function formatRelativeTime(iso?: string | null): string {
  if (!iso) return "Sin sincronizar";
  const diffMs = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(diffMs) || diffMs < 0) return "Reciente";
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Hace instantes";
  if (mins < 60) return `Hace ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `Hace ${hours} h`;
  return `Hace ${Math.floor(hours / 24)} d`;
}

export function buildHubCardPresentation(
  channel: ChannelCatalogEntry,
  snap?: MarketplaceChannelSnapshot,
  isSuperAdmin = false
): HubCardPresentation {
  const isIdealo = channel.key === "idealo";
  const isKuantoKusta = channel.key === "kuantokusta";
  const isCatalogFeed = channel.family === "catalog_feed";
  const isBackMarket = channel.key === "backmarket";
  const isFeedChannel = isIdealo || isKuantoKusta || isCatalogFeed;
  const summary = snap?.lastSyncSummary ?? {};
  const unmappedCount = summary.skipped_unmapped_condition ?? 0;
  const errorLines = summary.lines_in_error ?? 0;

  let pillLabel = "Pausado";
  let pillCls = "bg-muted text-muted-foreground border-border/60";
  if (snap && !snap.moduleEnabled) {
    pillLabel = "Módulo inactivo";
    pillCls = "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30";
  } else if (snap?.lastSyncStatus === "running") {
    pillLabel = "Sincronizando";
    pillCls = "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30";
  } else if (snap?.lastSyncStatus === "failed") {
    pillLabel = "Con errores";
    pillCls = "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30";
  } else if (snap?.enabled) {
    pillLabel = "Activo";
    pillCls = "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30";
  } else if (!isFeedChannel && !snap?.lastSyncAt) {
    pillLabel = "Sin sincronizar";
    pillCls = "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30";
  }

  let alertText: string | null = null;
  if (snap && !snap.moduleEnabled) {
    if (isSuperAdmin) {
      alertText = isFeedChannel
        ? `Activa el módulo en /admin para servir el ${snap.feedFormat ?? "XML"}`
        : "Activa el módulo en /admin para sincronizar ofertas";
    } else {
      alertText = isFeedChannel
        ? `Módulo desactivado; contacta con administración para servir el ${snap.feedFormat ?? "XML"}`
        : "Módulo desactivado; contacta con administración para activarlo";
    }
  } else if (!isFeedChannel && errorLines > 0) {
    alertText = `${errorLines} ofertas con errores en Mirakl`;
  } else if (!isFeedChannel && unmappedCount > 0) {
    alertText = `${unmappedCount} productos omitidos por estado sin mapear`;
  }

  const filterLabel =
    snap?.categoryFilterMode === "include"
      ? `Solo ${snap.selectedCategoriesCount ?? 0} cat.`
      : snap?.categoryFilterMode === "exclude"
      ? `Excluye ${snap.selectedCategoriesCount ?? 0} cat.`
      : "Todo el catálogo";

  const metrics: Array<[string, string, boolean?]> = isIdealo
    ? [
        ["Tarifa CPC", `${(snap?.cpcEur ?? 0.31).toFixed(2).replace(".", ",")} €/clic`, true],
        ["Click Tracker", snap?.useClickTracker !== false ? "Activado" : "Directo"],
        ["Estados mapeados", `${snap?.mappedConditionsCount ?? 0} reglas`],
      ]
    : isKuantoKusta
    ? [
        ["Plan tarifario", (snap?.tariffPlan ?? "mkp").toUpperCase()],
        ["Comisión neta base", `${(snap?.effectiveMarkupPct ?? 7).toFixed(2).replace(".", ",")}%`, true],
        ["Estados mapeados", `${snap?.mappedConditionsCount ?? 0} reglas`],
      ]
    : isCatalogFeed
    ? [
        ["Formato", snap?.feedFormat ?? (channel.key === "openai_feed" ? "JSONL" : "XML"), true],
        ["Filtro categorías", filterLabel],
        ["Estados mapeados", `${snap?.mappedConditionsCount ?? 0} reglas`],
      ]
    : isBackMarket
    ? [
        ["Ofertas exportadas", String(summary.exported_offers ?? "—"), true],
        ["Mercados UE", `${snap?.backmarketMarketsCount ?? 1} activos`],
        ["Última sincronización", formatRelativeTime(snap?.lastSyncAt)],
      ]
    : [
        ["Ofertas publicadas", String(summary.lines_in_success ?? summary.exported_offers ?? "—"), true],
        ["Entorno", snap?.environment === "prod" ? "Producción" : "Staging (Eval)"],
        ["Última sincronización", formatRelativeTime(snap?.lastSyncAt)],
      ];

  return { pillLabel, pillCls, alertText, metrics };
}
