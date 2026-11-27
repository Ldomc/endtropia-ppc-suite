"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, PlusCircle } from "lucide-react";
import {
  CHANNEL_CATALOG,
  type ChannelCatalogEntry,
} from "@/lib/marketplaces/channelCatalog";
import {
  partitionAndFilterChannels,
  type ChannelUiFamily,
  type HubStatusFilter,
} from "@/lib/marketplaces/hubCatalog";
import { ChannelFilterControls } from "./ChannelFilterControls";
import { ExpandChannelCard } from "./ExpandChannelCard";
import type { ChannelRequestRecord, MarketplaceChannelSnapshot } from "./types";

interface MarketplaceCatalogViewProps {
  snapshots: Record<string, MarketplaceChannelSnapshot>;
  requests: Record<string, ChannelRequestRecord>;
  onBack: () => void;
  onOpenChannel: (channelKey: string) => void;
  onRequestChannel: (channel: ChannelCatalogEntry) => void;
  onSuggestChannel: () => void;
}

export function MarketplaceCatalogView({
  snapshots,
  requests,
  onBack,
  onOpenChannel,
  onRequestChannel,
  onSuggestChannel,
}: MarketplaceCatalogViewProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<HubStatusFilter>("all");
  const [uiFamily, setUiFamily] = useState<"all" | ChannelUiFamily>("all");

  const { myChannels, expandChannels, counts } = useMemo(
    () =>
      partitionAndFilterChannels(CHANNEL_CATALOG, snapshots, requests, {
        query,
        uiFamily,
        status: statusFilter,
      }),
    [snapshots, requests, query, uiFamily, statusFilter]
  );

  const chips: Array<{ id: HubStatusFilter; label: string; count: number }> = [
    { id: "all", label: "Todos", count: counts.total },
    { id: "active", label: "Contratados", count: counts.contracted },
    { id: "available", label: "Disponibles", count: counts.available },
    { id: "upcoming", label: "Próximamente", count: counts.upcoming },
    { id: "review", label: "En revisión", count: counts.review },
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <header className="space-y-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Volver a Marketplaces</span>
        </button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Catálogo de canales</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Canales disponibles para tu tienda. Nuestro equipo activa y configura los que solicites.
          </p>
        </div>
      </header>

      <div className="space-y-3">
        <ChannelFilterControls
          query={query}
          onQueryChange={setQuery}
          uiFamily={uiFamily}
          onUiFamilyChange={setUiFamily}
        />

        <div className="flex flex-wrap items-center gap-2">
          {chips.map((chip) => {
            const on = statusFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setStatusFilter(chip.id)}
                className={`min-h-[36px] px-3.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  on
                    ? "bg-foreground text-background border-foreground"
                    : "bg-card text-muted-foreground border-border/80 hover:bg-muted/60 hover:text-foreground"
                }`}
              >
                {chip.label} <span className="opacity-75 ml-0.5">{chip.count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {myChannels.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-foreground">
            Tus canales ({myChannels.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {myChannels.map((ch) => {
              const snap = snapshots[ch.key];
              const isLive = Boolean(snap?.enabled);
              return (
                <article
                  key={ch.key}
                  className="rounded-2xl border border-border/80 bg-card p-5 flex flex-col gap-2.5 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`h-8 w-8 shrink-0 rounded-lg border flex items-center justify-center text-xs font-bold ${ch.accentClass}`}
                      >
                        {ch.shortCode}
                      </span>
                      <h3 className="text-sm font-semibold text-foreground truncate">{ch.name}</h3>
                    </div>
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                        isLive
                          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                          : "bg-muted text-muted-foreground border-border/60"
                      }`}
                    >
                      {isLive ? "Activo" : "Contratado"}
                    </span>
                  </div>
                  <p className="text-[11px] font-medium text-muted-foreground">{ch.familyLabel}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">{ch.benefit}</p>
                  <button
                    type="button"
                    onClick={() => onOpenChannel(ch.key)}
                    className="mt-auto min-h-[40px] w-full rounded-xl border border-primary/30 bg-primary/10 text-primary hover:bg-primary/15 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>Gestionar canal</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {expandChannels.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-foreground">
            Amplía tus canales de venta ({expandChannels.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {expandChannels.map((ch) => (
              <ExpandChannelCard
                key={ch.key}
                channel={ch}
                request={requests[ch.key]}
                onRequestChannel={onRequestChannel}
              />
            ))}
          </div>
        </section>
      )}

      {myChannels.length === 0 && expandChannels.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border/80 bg-card p-10 text-center text-xs text-muted-foreground">
          No hay canales que coincidan con tu búsqueda o filtros.
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-dashed border-primary/40 bg-card/80 px-6 py-4">
        <p className="text-xs text-muted-foreground">
          ¿Falta algún marketplace o comparador que necesites para tu tienda? Cuéntanoslo.
        </p>
        <button
          type="button"
          onClick={onSuggestChannel}
          className="min-h-[40px] shrink-0 px-4 rounded-xl border border-primary/35 bg-primary/10 text-primary hover:bg-primary/15 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Sugerir un canal</span>
        </button>
      </div>
    </div>
  );
}
