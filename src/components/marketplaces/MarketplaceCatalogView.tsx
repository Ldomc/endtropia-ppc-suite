"use client";

// Endtropia Hub — Nivel 3: Full Channel Catalog View (Search, Status Chips, Type Filter)
// Adapted from UX proposal Catalogo.dc.html

import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Clock, PlusCircle, Search } from "lucide-react";
import {
  CHANNEL_CATALOG,
  type ChannelCatalogEntry,
  type ChannelFamily,
} from "@/lib/marketplaces/channelCatalog";
import type { ChannelRequestRecord, MarketplaceChannelSnapshot } from "./types";

interface MarketplaceCatalogViewProps {
  snapshots: Record<string, MarketplaceChannelSnapshot>;
  requests: Record<string, ChannelRequestRecord>;
  onBack: () => void;
  onOpenChannel: (channelKey: string) => void;
  onRequestChannel: (channel: ChannelCatalogEntry) => void;
  onSuggestChannel: () => void;
}

type StatusFilter = "all" | "active" | "available" | "review";

function formatShortDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("es-ES", { day: "numeric", month: "short" });
  } catch {
    return iso;
  }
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
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [familyFilter, setFamilyFilter] = useState<"all" | ChannelFamily>("all");

  const counts = useMemo(() => {
    let active = 0;
    let available = 0;
    let review = 0;
    for (const ch of CHANNEL_CATALOG) {
      if (ch.implementedInHub) active += 1;
      else if (requests[ch.key]) review += 1;
      else available += 1;
    }
    return { total: CHANNEL_CATALOG.length, active, available, review };
  }, [requests]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CHANNEL_CATALOG.filter((ch) => {
      if (familyFilter !== "all" && ch.family !== familyFilter) return false;
      if (statusFilter === "active" && !ch.implementedInHub) return false;
      if (statusFilter === "review" && (ch.implementedInHub || !requests[ch.key])) return false;
      if (statusFilter === "available" && (ch.implementedInHub || Boolean(requests[ch.key]))) return false;
      if (q) {
        return (
          ch.name.toLowerCase().includes(q) ||
          ch.familyLabel.toLowerCase().includes(q) ||
          ch.benefit.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [query, statusFilter, familyFilter, requests]);

  const activeList = filtered.filter((c) => c.implementedInHub);
  const availableList = filtered.filter((c) => !c.implementedInHub);

  const chips: Array<{ id: StatusFilter; label: string; count: number }> = [
    { id: "all", label: "Todos", count: counts.total },
    { id: "active", label: "Activos", count: counts.active },
    { id: "available", label: "Disponibles", count: counts.available },
    { id: "review", label: "En revisión", count: counts.review },
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header */}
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

      {/* Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar canal…"
            aria-label="Buscar canal"
            className="w-full min-h-[42px] rounded-xl border border-border/80 bg-card pl-9 pr-3 text-xs text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {chips.map((chip) => {
            const on = statusFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setStatusFilter(chip.id)}
                className={`min-h-[40px] px-3.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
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

        <select
          aria-label="Tipo de canal"
          value={familyFilter}
          onChange={(e) => setFamilyFilter(e.target.value as "all" | ChannelFamily)}
          className="lg:ml-auto min-h-[42px] rounded-xl border border-border/80 bg-card px-3 text-xs text-foreground focus:border-primary focus:outline-none"
        >
          <option value="all">Tipo: todos</option>
          <option value="mirakl">Marketplace · Mirakl</option>
          <option value="comparator_cpc">Comparador CPC</option>
          <option value="feed_ftp">Comparador · Feed FTP</option>
          <option value="catalog_feed">Feed · XML / JSONL (IA)</option>
          <option value="marketplace_api">Marketplace · API</option>
        </select>
      </div>

      {/* Group 1: Implemented / Active */}
      {activeList.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-foreground">
            Disponibles en tu tienda ({activeList.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeList.map((ch) => {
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
                      {isLive ? "Activo" : "Configurado"}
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

      {/* Group 2: Requestable Roadmap Channels */}
      {availableList.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-foreground">
            Disponibles para solicitar ({availableList.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableList.map((ch) => {
              const req = requests[ch.key];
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
                    {req && (
                      <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                        En revisión
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] font-medium text-muted-foreground">{ch.familyLabel}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {req ? `Solicitado el ${formatShortDate(req.requestedAt)}` : ch.benefit}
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
                      onClick={() => onRequestChannel(ch)}
                      className="mt-auto min-h-[40px] w-full rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-semibold transition-colors cursor-pointer shadow-sm"
                    >
                      Solicitar activación
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {activeList.length === 0 && availableList.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border/80 bg-card p-10 text-center text-xs text-muted-foreground">
          No hay canales que coincidan con tu búsqueda o filtros.
        </div>
      )}

      {/* Bottom Suggest Banner */}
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
