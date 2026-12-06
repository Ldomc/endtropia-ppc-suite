"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, ExternalLink, Paperclip } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  formatReplyWaitLabel,
  type MarketplaceMessageRow,
  type MarketplaceThreadRow,
} from "@/lib/incidents/types";
import { IncidentReplyComposer } from "./IncidentReplyComposer";

interface IncidentThreadDetailProps {
  storeId: string;
  thread: MarketplaceThreadRow | null;
  messages: MarketplaceMessageRow[];
  loading: boolean;
  canEdit: boolean;
  onReply: (body: string, recipientType?: "CUSTOMER" | "OPERATOR", files?: File[]) => Promise<void>;
  onResolve: (orderLineId?: string, note?: string) => Promise<void>;
}

const STATUS_LABEL: Record<MarketplaceThreadRow["status"], string> = {
  open: "Abierto",
  awaiting_shop: "Pendiente respuesta",
  awaiting_customer: "Esperando cliente",
  resolved: "Resuelto",
  closed: "Cerrado",
};

export function IncidentThreadDetail({
  storeId,
  thread,
  messages,
  loading,
  canEdit,
  onReply,
  onResolve,
}: IncidentThreadDetailProps) {
  const [showResolveBox, setShowResolveBox] = useState(false);
  const [resolveLineId, setResolveLineId] = useState(thread?.order_line_id ?? "");
  const [resolveNote, setResolveNote] = useState("");
  const [resolving, setResolving] = useState(false);

  if (!thread) {
    return (
      <div className="flex h-full min-h-[420px] items-center justify-center rounded-xl border border-border/70 bg-card p-8 text-center text-sm text-muted-foreground">
        Selecciona una conversación de la bandeja para ver el historial y responder.
      </div>
    );
  }

  async function handleConfirmResolve(e: React.FormEvent) {
    e.preventDefault();
    if (resolving) return;
    setResolving(true);
    try {
      await onResolve(
        resolveLineId.trim() || undefined,
        resolveNote.trim() || "Resuelta desde Endtropia Hub"
      );
      setShowResolveBox(false);
    } finally {
      setResolving(false);
    }
  }

  const isBackMarket = thread.channel_key === "backmarket";
  const isClosed = thread.status === "resolved" || thread.status === "closed";
  const sla =
    thread.status === "awaiting_shop" ? formatReplyWaitLabel(thread.reply_needed_since) : null;

  return (
    <div className="flex h-full min-h-[520px] flex-col rounded-xl border border-border/70 bg-card">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/70 px-4 py-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate text-base font-semibold text-foreground">{thread.subject}</h2>
            <Badge variant="outline" className="uppercase text-[10px]">
              {thread.channel_key}
            </Badge>
            <Badge variant={thread.status === "awaiting_shop" ? "destructive" : "secondary"}>
              {STATUS_LABEL[thread.status]}
            </Badge>
            {sla && (
              <Badge variant="outline" className="text-[10px]">
                Esperando {sla.label}
              </Badge>
            )}
            {thread.is_incident && (
              <Badge variant="destructive" className="gap-1">
                <AlertTriangle className="h-3 w-3" />
                Incidencia
              </Badge>
            )}
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
            <span>{thread.customer_name ? `Cliente: ${thread.customer_name}` : "Sin nombre de cliente"}</span>
            {thread.external_order_id && (
              <Link
                href={`/orders?store=${storeId}&tab=marketplaces`}
                className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
              >
                Pedido: {thread.external_order_id}
                <ExternalLink className="h-3 w-3" />
              </Link>
            )}
            {thread.order_line_id && <span>· Línea: {thread.order_line_id}</span>}
          </p>
        </div>

        {canEdit && !isClosed && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setShowResolveBox((v) => !v)}
            className="gap-1.5"
          >
            <CheckCircle2 className="h-4 w-4" />
            {showResolveBox ? "Cancelar cierre" : "Marcar resuelto"}
          </Button>
        )}
      </div>

      {canEdit && !isClosed && showResolveBox && (
        <form
          onSubmit={handleConfirmResolve}
          className={`grid gap-2 border-b border-border/70 bg-muted/40 px-4 py-3 ${
            isBackMarket ? "sm:grid-cols-[1fr_auto]" : "sm:grid-cols-[180px_1fr_auto]"
          }`}
        >
          {!isBackMarket && (
            <input
              type="text"
              value={resolveLineId}
              onChange={(e) => setResolveLineId(e.target.value)}
              placeholder="ID línea (OR64 opcional)"
              className="rounded-md border border-border bg-background px-2.5 py-1.5 text-xs"
            />
          )}
          <input
            type="text"
            value={resolveNote}
            onChange={(e) => setResolveNote(e.target.value)}
            placeholder={
              isBackMarket
                ? "Nota interna SAV (opcional, /note en BackMarket)"
                : "Nota interna de resolución (opcional)"
            }
            className="rounded-md border border-border bg-background px-2.5 py-1.5 text-xs"
          />
          <Button type="submit" size="sm" disabled={resolving}>
            {resolving ? "Cerrando..." : "Confirmar cierre"}
          </Button>
        </form>
      )}

      <div className="flex-1 space-y-3 overflow-y-auto p-4 max-h-[420px]">
        {loading ? (
          <p className="text-sm text-muted-foreground">Cargando mensajes...</p>
        ) : messages.length === 0 ? (
          <p className="text-sm text-muted-foreground">Sin mensajes registrados en este hilo.</p>
        ) : (
          messages.map((msg) => {
            const isShop = msg.sender_type === "SHOP";
            const isSystem = msg.sender_type === "SYSTEM";
            const attachments = Array.isArray(msg.attachments) ? msg.attachments : [];
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  isShop ? "items-end" : isSystem ? "items-center" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm ${
                    isShop
                      ? "bg-primary text-primary-foreground"
                      : isSystem
                      ? "bg-muted/70 text-muted-foreground text-xs"
                      : "bg-muted text-foreground"
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between gap-3 text-[11px] opacity-80">
                    <span className="font-medium">{msg.sender_name || msg.sender_type}</span>
                    <span>{new Date(msg.sent_at).toLocaleString("es-ES")}</span>
                  </div>
                  <p className="whitespace-pre-wrap break-words">{msg.body}</p>
                  {attachments.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5 border-t border-current/15 pt-1.5">
                      {attachments.map((att, idx) =>
                        att.id ? (
                          <a
                            key={`${att.id}-${idx}`}
                            href={`/api/stores/${storeId}/incidents/${thread.id}/attachments/${encodeURIComponent(att.id)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded border border-current/25 px-2 py-0.5 text-[11px] hover:opacity-80"
                          >
                            <Paperclip className="h-3 w-3" />
                            {att.name || `Adjunto ${idx + 1}`}
                          </a>
                        ) : (
                          <span key={`sent-${idx}`} className="inline-flex items-center gap-1 rounded border border-current/25 px-2 py-0.5 text-[11px] opacity-90">
                            <Paperclip className="h-3 w-3" />
                            {att.name || `Adjunto ${idx + 1}`}
                          </span>
                        )
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {canEdit && (
        <IncidentReplyComposer
          isBackMarket={isBackMarket}
          isClosed={isClosed}
          onReply={onReply}
        />
      )}
    </div>
  );
}
