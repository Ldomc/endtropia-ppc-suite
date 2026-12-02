"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, CheckCircle2, PlusCircle } from "lucide-react";
import { CHANNEL_CATALOG, type ChannelCatalogEntry } from "@/lib/marketplaces/channelCatalog";
import {
  partitionAndFilterChannels,
  type ChannelUiFamily,
} from "@/lib/marketplaces/hubCatalog";
import { ChannelFilterControls } from "./ChannelFilterControls";
import { ExpandChannelCard } from "./ExpandChannelCard";
import { MarketplaceOpsBridgeBar } from "./MarketplaceOpsBridgeBar";
import { buildHubCardPresentation } from "./hubCardMeta";
import type { ChannelRequestRecord, MarketplaceChannelSnapshot } from "./types";

interface MarketplaceHubViewProps {
  storeSlug: string;
  isSuperAdmin?: boolean;
  insufficientStockOrdersCount: number;
  snapshots: Record<string, MarketplaceChannelSnapshot>;
  requests: Record<string, ChannelRequestRecord>;
  onOpenChannel: (channelKey: string) => void;
  onOpenCatalog: () => void;
  onRequestChannel: (channel: ChannelCatalogEntry) => void;
  onSuggestChannel: () => void;
}

export function MarketplaceHubView({
  storeSlug,
  isSuperAdmin = false,
  insufficientStockOrdersCount,
  snapshots,
  requests,
  onOpenChannel,
  onOpenCatalog,
  onRequestChannel,
  onSuggestChannel,
}: MarketplaceHubViewProps) {
  const [query, setQuery] = useState("");
  const [uiFamily, setUiFamily] = useState<"all" | ChannelUiFamily>("all");

  const { myChannels, expandChannels, counts } = useMemo(
    () => partitionAndFilterChannels(CHANNEL_CATALOG, snapshots, requests, { query, uiFamily }),
    [snapshots, requests, query, uiFamily]
  );

  const liveCount = useMemo(
    () => CHANNEL_CATALOG.filter((c) => c.implementedInHub && snapshots[c.key]?.moduleEnabled && snapshots[c.key]?.enabled).length,
    [snapshots]
  );

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Marketplaces</h1>
          <p className="text-sm text-muted-foreground">
            {counts.contracted > 0
              ? `${liveCount} ${liveCount === 1 ? "canal activo" : "canales activos"} · ${counts.contracted} contratados · ${counts.expand} disponibles para ampliar`
              : `0 canales contratados en esta tienda · ${counts.expand} canales disponibles para solicitar`}
          </p>
        </div>

        <MarketplaceOpsBridgeBar
          current="marketplaces"
          storeSlug={storeSlug}
          insufficientStockOrdersCount={insufficientStockOrdersCount}
        />
      </header>

      {insufficientStockOrdersCount > 0 && (
        <div
          role="alert"
          className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-900 dark:text-amber-200 flex flex-wrap items-center justify-between gap-2"
        >
          <span className="inline-flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <strong>{insufficientStockOrdersCount}</strong> pedido(s) de marketplace sin stock esperando revisión manual.
          </span>
          <Link
            href={`/marketplace-orders?store=${encodeURIComponent(storeSlug)}`}
            className="font-semibold underline hover:opacity-80 inline-flex items-center gap-1"
          >
            Abrir Pedidos Marketplaces <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      <ChannelFilterControls
        query={query}
        onQueryChange={setQuery}
        uiFamily={uiFamily}
        onUiFamilyChange={setUiFamily}
      />

      {/* Section 1: Contracted Channels (strictly moduleEnabled === true) */}
      <section className="space-y-3.5" aria-labelledby="hub-my-channels">
        <div className="flex items-baseline justify-between gap-2">
          <h2 id="hub-my-channels" className="text-base font-semibold text-foreground">
            Tus canales ({myChannels.length})
          </h2>
        </div>

        {counts.contracted === 0 ? (
          <div className="rounded-2xl border border-dashed border-border/80 bg-card/70 p-6 text-xs text-muted-foreground">
            Todavía no tienes canales contratados en esta tienda. Elige cualquiera de los canales en{" "}
            <strong className="text-foreground">Amplía tus canales de venta</strong> para solicitar su activación.
          </div>
        ) : myChannels.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border/80 bg-card/70 p-6 text-xs text-muted-foreground">
            Ninguno de tus canales contratados coincide con el buscador o filtro de familia actual.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {myChannels.map((channel) => {
              const { pillLabel, pillCls, alertText, metrics } = buildHubCardPresentation(
                channel,
                snapshots[channel.key],
                isSuperAdmin
              );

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
        )}
      </section>

      {/* Section 2: Expand Sales Channels */}
      <section className="space-y-3.5" aria-labelledby="hub-expand-channels">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 id="hub-expand-channels" className="text-base font-semibold text-foreground">
              Amplía tus canales de venta ({expandChannels.length})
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

        {expandChannels.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border/80 bg-card/70 p-6 text-xs text-muted-foreground">
            No hay canales de expansión que coincidan con tu búsqueda o filtro de familia.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {expandChannels.map((channel) => (
              <ExpandChannelCard
                key={channel.key}
                channel={channel}
                request={requests[channel.key]}
                onRequestChannel={onRequestChannel}
              />
            ))}
          </div>
        )}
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
