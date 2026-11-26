"use client";

// Endtropia Hub — Nivel 1: Marketplaces Hub View (My Channels + Expand + Suggest)
// Adapted from UX proposal Main.dc.html with full Light/Dark theme tokens and real store snapshots

import Link from "next/link";
import { AlertTriangle, ArrowRight, CheckCircle2, Clock, PlusCircle, Sparkles } from "lucide-react";
import { CHANNEL_CATALOG, type ChannelCatalogEntry } from "@/lib/marketplaces/channelCatalog";
import type { ChannelRequestRecord, MarketplaceChannelSnapshot } from "./types";

interface MarketplaceHubViewProps {
  storeSlug: string;
  insufficientStockOrdersCount: number;
  snapshots: Record<string, MarketplaceChannelSnapshot>;
  requests: Record<string, ChannelRequestRecord>;
  onOpenChannel: (channelKey: string) => void;
  onOpenCatalog: () => void;
  onRequestChannel: (channel: ChannelCatalogEntry) => void;
  onSuggestChannel: () => void;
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
  const days = Math.floor(hours / 24);
  return `Hace ${days} d`;
}

function formatShortDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("es-ES", { day: "numeric", month: "short" });
  } catch {
    return iso;
  }
}

export function MarketplaceHubView({
  storeSlug,
  insufficientStockOrdersCount,
  snapshots,
  requests,
  onOpenChannel,
  onOpenCatalog,
  onRequestChannel,
  onSuggestChannel,
}: MarketplaceHubViewProps) {
  const activeChannels = CHANNEL_CATALOG.filter((c) => c.implementedInHub);
  const expandChannels = CHANNEL_CATALOG.filter((c) => !c.implementedInHub && c.featuredInExpand).slice(0, 4);
  const liveCount = activeChannels.filter((c) => snapshots[c.key]?.enabled).length;

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {/* Page Header */}
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Marketplaces</h1>
        <p className="text-sm text-muted-foreground">
          {liveCount > 0
            ? `${liveCount} ${liveCount === 1 ? "canal activo" : "canales activos"} · ${activeChannels.length} configurables en tu tienda`
            : `${activeChannels.length} canales disponibles para configurar en tu tienda`}
        </p>
      </header>

      {insufficientStockOrdersCount > 0 && (
        <div role="alert" className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-900 dark:text-amber-200 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <strong>{insufficientStockOrdersCount}</strong> pedido(s) de marketplace sin stock esperando revisión manual.
          </span>
          <Link href={`/marketplace-orders?store=${encodeURIComponent(storeSlug)}`} className="font-semibold underline hover:opacity-80 inline-flex items-center gap-1">
            Abrir Pedidos Marketplaces <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Section 1: Active / Implemented Channels */}
      <section className="space-y-3.5" aria-labelledby="hub-my-channels">
        <h2 id="hub-my-channels" className="text-base font-semibold text-foreground">
          Tus canales
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeChannels.map((channel) => {
            const snap = snapshots[channel.key];
            const isIdealo = channel.key === "idealo";
            const isKuantoKusta = channel.key === "kuantokusta";
            const isFeedChannel = isIdealo || isKuantoKusta;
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
              alertText = isFeedChannel
                ? "Activa el módulo en /admin para servir el XML"
                : "Activa el módulo en /admin para sincronizar ofertas";
            } else if (!isFeedChannel && errorLines > 0) {
              alertText = `${errorLines} ofertas con errores en Mirakl`;
            } else if (!isFeedChannel && unmappedCount > 0) {
              alertText = `${unmappedCount} productos omitidos por estado sin mapear`;
            }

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
              : [
                  ["Ofertas publicadas", String(summary.lines_in_success ?? summary.exported_offers ?? "—"), true],
                  ["Entorno", snap?.environment === "prod" ? "Producción" : "Staging (Eval)"],
                  ["Última sincronización", formatRelativeTime(snap?.lastSyncAt)],
                ];

            return (
              <article
                key={channel.key}
                className="rounded-2xl border border-border/80 bg-card p-5 flex flex-col gap-3.5 shadow-sm hover:border-primary/40 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`h-9 w-9 shrink-0 rounded-xl border flex items-center justify-center text-xs font-bold ${channel.accentClass}`}
                    >
                      {channel.shortCode}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-[15px] font-semibold text-foreground truncate">{channel.name}</h3>
                      <p className="text-[11px] text-muted-foreground truncate">{channel.familyLabel}</p>
                    </div>
                  </div>
                  <span className={`shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-full border ${pillCls}`}>
                    {pillLabel}
                  </span>
                </div>

                {/* Channel-specific key telemetry */}
                <div className="space-y-1.5 text-xs pt-1">
                  {metrics.map(([label, val, mono]) => (
                    <div key={label} className="flex items-center justify-between text-muted-foreground">
                      <span>{label}</span>
                      <strong className={`font-semibold text-foreground ${mono ? "font-mono" : ""}`}>{val}</strong>
                    </div>
                  ))}
                </div>

                {alertText && (
                  <div className="flex items-center gap-2 rounded-lg bg-amber-500/10 border border-amber-500/25 px-3 py-2 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span>{alertText}</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => onOpenChannel(channel.key)}
                  className="mt-auto min-h-[42px] w-full rounded-xl border border-primary/30 bg-primary/10 text-primary hover:bg-primary/15 text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Gestionar canal</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Section 2: Expand Sales Channels */}
      <section className="space-y-3.5" aria-labelledby="hub-expand-channels">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 id="hub-expand-channels" className="text-base font-semibold text-foreground">
              Amplía tus canales de venta
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Solicita nuevos canales y nuestro equipo los activa y configura contigo sobre tu catálogo actual.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCatalog}
            className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1 self-start sm:self-auto cursor-pointer"
          >
            <span>Ver catálogo completo</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {expandChannels.map((channel) => {
            const req = requests[channel.key];
            return (
              <article
                key={channel.key}
                className="rounded-2xl border border-border/80 bg-card p-5 flex flex-col gap-2.5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`h-8 w-8 shrink-0 rounded-lg border flex items-center justify-center text-[11px] font-bold ${channel.accentClass}`}
                    >
                      {channel.shortCode}
                    </span>
                    <h3 className="text-sm font-semibold text-foreground truncate">{channel.name}</h3>
                  </div>
                  {req && (
                    <span className="shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                      En revisión
                    </span>
                  )}
                </div>

                <p className="text-[11px] font-medium text-muted-foreground">{channel.familyLabel}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {req ? `Solicitado el ${formatShortDate(req.requestedAt)} · te avisaremos pronto` : channel.benefit}
                </p>

                {req ? (
                  <button
                    type="button"
                    disabled
                    className="mt-auto min-h-[40px] w-full rounded-xl border border-border/70 bg-muted/60 text-muted-foreground text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-not-allowed"
                  >
                    <Clock className="h-3.5 w-3.5" />
                    <span>Solicitud enviada</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onRequestChannel(channel)}
                    className="mt-auto min-h-[40px] w-full rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Solicitar activación</span>
                  </button>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Section 3: Suggest a Channel Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-dashed border-primary/40 bg-card/80 px-6 py-5">
        <div className="space-y-0.5">
          <div className="text-sm font-semibold text-foreground flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
            <span>¿No ves el canal que necesitas?</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Cuéntanos en qué marketplace o comparador quieres vender y valoramos incorporarlo.
          </p>
        </div>
        <button
          type="button"
          onClick={onSuggestChannel}
          className="min-h-[42px] shrink-0 px-5 rounded-xl border border-primary/35 bg-primary/10 text-primary hover:bg-primary/15 text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Sugerir un canal</span>
        </button>
      </div>
    </div>
  );
}
