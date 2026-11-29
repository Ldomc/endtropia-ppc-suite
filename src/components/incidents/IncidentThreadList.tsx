"use client";

import { AlertTriangle, Inbox, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { MarketplaceThreadRow } from "@/lib/incidents/types";

interface IncidentThreadListProps {
  threads: MarketplaceThreadRow[];
  selectedId: string | null;
  loading: boolean;
  query: string;
  statusFilter: string;
  onQueryChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onSelect: (id: string) => void;
}

const STATUS_TABS = [
  { key: "all", label: "Todos" },
  { key: "awaiting_shop", label: "Pendientes" },
  { key: "open", label: "Abiertos" },
  { key: "resolved", label: "Resueltos" },
];

export function IncidentThreadList({
  threads,
  selectedId,
  loading,
  query,
  statusFilter,
  onQueryChange,
  onStatusChange,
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
          threads.map((thread) => (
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
              <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted-foreground">
                <span>{new Date(thread.last_message_at).toLocaleDateString("es-ES")}</span>
                {thread.is_incident && (
                  <span className="inline-flex items-center gap-1 font-medium text-rose-600">
                    <AlertTriangle className="h-3 w-3" />
                    Incidencia
                  </span>
                )}
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
