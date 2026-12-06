"use client";

import { AlertTriangle, Clock, Inbox, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatReplyWaitLabel, type MarketplaceThreadRow } from "@/lib/incidents/types";

interface IncidentThreadListProps {
  threads: MarketplaceThreadRow[];
  selectedId: string | null;
  loading: boolean;
  query: string;
  statusFilter: string;
  channelFilter: string;
  onlyIncidents: boolean;
  onQueryChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onChannelChange: (value: string) => void;
  onOnlyIncidentsChange: (value: boolean) => void;
  onSelect: (id: string) => void;
}

const STATUS_TABS = [
  { key: "all", label: "Todos" },
  { key: "awaiting_shop", label: "Pendientes" },
  { key: "awaiting_customer", label: "Esperando cliente" },
  { key: "open", label: "Abiertos" },
  { key: "resolved", label: "Resueltos" },
];

const CHANNEL_OPTIONS = [
  { key: "all", label: "Todos los canales" },
  { key: "pccomponentes", label: "PcComponentes" },
  { key: "mediamarkt", label: "MediaMarkt" },
  { key: "carrefour", label: "Carrefour" },
  { key: "phonehouse", label: "PhoneHouse" },
  { key: "worten", label: "Worten" },
  { key: "elcorteingles", label: "El Corte Inglés" },
  { key: "conforama", label: "Conforama" },
  { key: "decathlon", label: "Decathlon" },
  { key: "pixmania", label: "Pixmania" },
  { key: "backmarket", label: "BackMarket" },
  { key: "kuantokusta", label: "KuantoKusta" },
  { key: "manual", label: "Interno / WooCommerce" },
];

export function IncidentThreadList({
  threads,
  selectedId,
  loading,
  query,
  statusFilter,
  channelFilter,
  onlyIncidents,
  onQueryChange,
  onStatusChange,
  onChannelChange,
  onOnlyIncidentsChange,
  onSelect,
}: IncidentThreadListProps) {
  return (
    <div className="flex flex-col rounded-xl border border-border/70 bg-card">
      <div className="space-y-2 border-b border-border/70 p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Buscar pedido, cliente o asunto..."
            className="w-full rounded-lg border border-border bg-background pl-8 pr-3 py-1.5 text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => onStatusChange(tab.key)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                statusFilter === tab.key
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted/60 text-muted-foreground hover:bg-muted"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Filtrar por canal"
            value={channelFilter}
            onChange={(e) => onChannelChange(e.target.value)}
            className="min-w-0 flex-1 rounded-md border border-border bg-background px-2 py-1 text-xs text-foreground"
          >
            {CHANNEL_OPTIONS.map((ch) => (
              <option key={ch.key} value={ch.key}>
                {ch.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => onOnlyIncidentsChange(!onlyIncidents)}
            className={`shrink-0 inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium transition-colors ${
              onlyIncidents
                ? "border-rose-500/40 bg-rose-500/15 text-rose-600 dark:text-rose-400"
                : "border-border bg-background text-muted-foreground hover:bg-muted"
            }`}
          >
            <AlertTriangle className="h-3 w-3" />
            Incidencias
          </button>
        </div>
      </div>

      <div className="divide-y divide-border/60 overflow-y-auto max-h-[520px]">
        {loading ? (
          <p className="p-4 text-sm text-muted-foreground">Cargando hilos...</p>
        ) : threads.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 p-8 text-center text-sm text-muted-foreground">
            <Inbox className="h-7 w-7 opacity-40" />
            <span>Sin conversaciones para este filtro.</span>
          </div>
        ) : (
          threads.map((thread) => {
            const sla =
              thread.status === "awaiting_shop"
                ? formatReplyWaitLabel(thread.reply_needed_since)
                : null;
            return (
              <button
                key={thread.id}
                type="button"
                onClick={() => onSelect(thread.id)}
                className={`w-full px-3.5 py-3 text-left transition-colors hover:bg-muted/50 ${
                  selectedId === thread.id ? "bg-muted/80" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-medium text-foreground">
                    {thread.subject}
                  </span>
                  <Badge variant="outline" className="shrink-0 uppercase text-[10px]">
                    {thread.channel_key}
                  </Badge>
                </div>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                  {thread.customer_name || "Cliente"}
                  {thread.external_order_id ? ` · ${thread.external_order_id}` : ""}
                </p>
                {thread.last_message_preview && (
                  <p className="mt-1 line-clamp-1 text-xs text-muted-foreground/90">
                    {thread.last_message_preview}
                  </p>
                )}
                <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                  <span>{new Date(thread.last_message_at).toLocaleDateString("es-ES")}</span>
                  <div className="flex items-center gap-2">
                    {sla && (
                      <span
                        className={`inline-flex items-center gap-0.5 font-medium ${
                          sla.urgent
                            ? "text-rose-600 dark:text-rose-400"
                            : "text-amber-600 dark:text-amber-400"
                        }`}
                      >
                        <Clock className="h-3 w-3" />
                        {sla.label}
                      </span>
                    )}
                    {thread.is_incident && (
                      <span className="inline-flex items-center gap-1 font-medium text-rose-600 dark:text-rose-400">
                        <AlertTriangle className="h-3 w-3" />
                        Incidencia
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
