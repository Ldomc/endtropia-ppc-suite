"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import type {
  IncidentCenterSummary,
  MarketplaceMessageRow,
  MarketplaceThreadRow,
} from "@/lib/incidents/types";
import { IncidentThreadDetail } from "./IncidentThreadDetail";
import { IncidentThreadList } from "./IncidentThreadList";
import { NewIncidentDialog } from "./NewIncidentDialog";

interface IncidentCenterWorkspaceProps {
  storeId: string;
  storeName: string;
  canEdit: boolean;
}

const EMPTY_SUMMARY: IncidentCenterSummary = {
  total: 0,
  awaitingShop: 0,
  openIncidents: 0,
  resolved: 0,
};

export function IncidentCenterWorkspace({
  storeId,
  storeName,
  canEdit,
}: IncidentCenterWorkspaceProps) {
  const [threads, setThreads] = useState<MarketplaceThreadRow[]>([]);
  const [summary, setSummary] = useState<IncidentCenterSummary>(EMPTY_SUMMARY);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedThread, setSelectedThread] = useState<MarketplaceThreadRow | null>(null);
  const [messages, setMessages] = useState<MarketplaceMessageRow[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [loadingList, setLoadingList] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const loadThreads = useCallback(async () => {
    setLoadingList(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (query.trim()) params.set("q", query.trim());
      const res = await fetch(`/api/stores/${storeId}/incidents?${params.toString()}`, {
        cache: "no-store",
      });
      const json = (await res.json()) as {
        threads?: MarketplaceThreadRow[];
        summary?: IncidentCenterSummary;
        error?: string;
      };
      if (!res.ok) throw new Error(json.error || "Error cargando bandeja.");
      setThreads(json.threads ?? []);
      setSummary(json.summary ?? EMPTY_SUMMARY);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Error cargando bandeja.");
    } finally {
      setLoadingList(false);
    }
  }, [storeId, statusFilter, query]);

  const loadDetail = useCallback(
    async (threadId: string) => {
      setLoadingDetail(true);
      try {
        const res = await fetch(`/api/stores/${storeId}/incidents/${threadId}`, {
          cache: "no-store",
        });
        const json = (await res.json()) as {
          thread?: MarketplaceThreadRow;
          messages?: MarketplaceMessageRow[];
        };
        if (res.ok && json.thread) {
          setSelectedThread(json.thread);
          setMessages(json.messages ?? []);
        }
      } finally {
        setLoadingDetail(false);
      }
    },
    [storeId]
  );

  useEffect(() => {
    void loadThreads();
  }, [loadThreads]);

  useEffect(() => {
    if (selectedId) {
      void loadDetail(selectedId);
    } else {
      setSelectedThread(null);
      setMessages([]);
    }
  }, [selectedId, loadDetail]);

  async function handleSync() {
    setSyncing(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/stores/${storeId}/incidents`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "sync" }),
      });
      const json = (await res.json()) as {
        channelsChecked?: number;
        threadsSynced?: number;
        errors?: Array<{ channel: string; error: string }>;
        error?: string;
      };
      if (!res.ok) throw new Error(json.error || "Fallo sincronizando.");
      const errCount = json.errors?.length ?? 0;
      setFeedback(
        `Sincronización completada: ${json.threadsSynced ?? 0} hilos en ${json.channelsChecked ?? 0} canales${
          errCount > 0 ? ` (${errCount} con aviso)` : ""
        }.`
      );
      await loadThreads();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Error al sincronizar.");
    } finally {
      setSyncing(false);
    }
  }

  async function handleReply(body: string, recipientType?: "CUSTOMER" | "OPERATOR") {
    if (!selectedId) return;
    const res = await fetch(`/api/stores/${storeId}/incidents/${selectedId}/reply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body, recipient_type: recipientType }),
    });
    const json = (await res.json()) as { deliveredRemotely?: boolean; error?: string };
    if (!res.ok) {
      setFeedback(json.error || "No se pudo enviar la respuesta.");
      return;
    }
    setFeedback(
      json.deliveredRemotely
        ? "Respuesta enviada al marketplace (Mirakl M12) y guardada."
        : "Respuesta guardada en el historial local."
    );
    await Promise.all([loadThreads(), loadDetail(selectedId)]);
  }

  async function handleResolve(orderLineId?: string, note?: string) {
    if (!selectedId) return;
    const res = await fetch(`/api/stores/${storeId}/incidents/${selectedId}/resolve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order_line_id: orderLineId, note }),
    });
    const json = (await res.json()) as { resolvedRemotely?: boolean; error?: string };
    if (!res.ok) {
      setFeedback(json.error || "No se pudo resolver la incidencia.");
      return;
    }
    setFeedback(
      json.resolvedRemotely
        ? "Incidencia resuelta en Mirakl (OR64) y cerrada en el Hub."
        : "Hilo marcado como resuelto."
    );
    await Promise.all([loadThreads(), loadDetail(selectedId)]);
  }

  async function handleCreateManual(payload: {
    channel_key: string;
    subject: string;
    customer_name?: string;
    external_order_id?: string;
    is_incident: boolean;
    body: string;
  }) {
    const res = await fetch(`/api/stores/${storeId}/incidents`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = (await res.json()) as { threadId?: string; error?: string };
    if (!res.ok) throw new Error(json.error || "Error creando ticket.");
    await loadThreads();
    if (json.threadId) setSelectedId(json.threadId);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            Centro de Incidencias &amp; Mensajería
          </h1>
          <p className="text-sm text-muted-foreground">
            Bandeja unificada multi-marketplace para {storeName} (Mirakl M11/M12/OR64 + tickets internos).
          </p>
        </div>

        {canEdit && (
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={syncing}
              onClick={handleSync}
              className="gap-1.5"
            >
              <RefreshCw className={`h-4 w-4 ${syncing ? "animate-spin" : ""}`} />
              {syncing ? "Sincronizando..." : "Sincronizar Mirakl"}
            </Button>
            <Button type="button" size="sm" onClick={() => setDialogOpen(true)} className="gap-1.5">
              <Plus className="h-4 w-4" />
              Nueva incidencia
            </Button>
          </div>
        )}
      </div>

      {feedback && (
        <div className="rounded-lg border border-border/70 bg-muted/50 px-3.5 py-2 text-xs text-foreground">
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-border/70 bg-card p-3.5">
          <p className="text-xs text-muted-foreground">Hilos totales</p>
          <p className="mt-1 text-2xl font-bold">{summary.total}</p>
        </div>
        <div className="rounded-xl border border-border/70 bg-card p-3.5">
          <p className="text-xs text-muted-foreground">Pendientes de respuesta</p>
          <p className="mt-1 text-2xl font-bold text-amber-600">{summary.awaitingShop}</p>
        </div>
        <div className="rounded-xl border border-border/70 bg-card p-3.5">
          <p className="text-xs text-muted-foreground">Incidencias abiertas</p>
          <p className="mt-1 text-2xl font-bold text-rose-600">{summary.openIncidents}</p>
        </div>
        <div className="rounded-xl border border-border/70 bg-card p-3.5">
          <p className="text-xs text-muted-foreground">Resueltos</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">{summary.resolved}</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
        <IncidentThreadList
          threads={threads}
          selectedId={selectedId}
          loading={loadingList}
          query={query}
          statusFilter={statusFilter}
          onQueryChange={setQuery}
          onStatusChange={setStatusFilter}
          onSelect={setSelectedId}
        />

        <IncidentThreadDetail
          thread={selectedThread}
          messages={messages}
          loading={loadingDetail}
          canEdit={canEdit}
          onReply={handleReply}
          onResolve={handleResolve}
        />
      </div>

      <NewIncidentDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onCreate={handleCreateManual}
      />
    </div>
  );
}
