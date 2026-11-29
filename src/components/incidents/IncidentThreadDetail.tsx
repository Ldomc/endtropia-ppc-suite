"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Send } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { MarketplaceMessageRow, MarketplaceThreadRow } from "@/lib/incidents/types";

interface IncidentThreadDetailProps {
  thread: MarketplaceThreadRow | null;
  messages: MarketplaceMessageRow[];
  loading: boolean;
  canEdit: boolean;
  onReply: (body: string, recipientType?: "CUSTOMER" | "OPERATOR") => Promise<void>;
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
  thread,
  messages,
  loading,
  canEdit,
  onReply,
  onResolve,
}: IncidentThreadDetailProps) {
  const [replyBody, setReplyBody] = useState("");
  const [recipientType, setRecipientType] = useState<"CUSTOMER" | "OPERATOR">("CUSTOMER");
  const [sending, setSending] = useState(false);
  const [resolving, setResolving] = useState(false);

  if (!thread) {
    return (
      <div className="flex h-full min-h-[420px] items-center justify-center rounded-xl border border-border/70 bg-card p-8 text-center text-sm text-muted-foreground">
        Selecciona una conversación de la bandeja para ver el historial y responder.
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!replyBody.trim() || sending) return;
    setSending(true);
    try {
      await onReply(replyBody.trim(), recipientType);
      setReplyBody("");
    } finally {
      setSending(false);
    }
  }

  async function handleResolve() {
    if (resolving) return;
    setResolving(true);
    try {
      await onResolve(thread?.order_line_id ?? undefined, "Resuelta desde Endtropia Hub");
    } finally {
      setResolving(false);
    }
  }

  const isClosed = thread.status === "resolved" || thread.status === "closed";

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
            {thread.is_incident && (
              <Badge variant="destructive" className="gap-1">
                <AlertTriangle className="h-3 w-3" />
                Incidencia
              </Badge>
            )}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {thread.customer_name ? `Cliente: ${thread.customer_name}` : "Sin nombre de cliente"}
            {thread.external_order_id ? ` · Pedido: ${thread.external_order_id}` : ""}
          </p>
        </div>

        {canEdit && !isClosed && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={resolving}
            onClick={handleResolve}
            className="gap-1.5"
          >
            <CheckCircle2 className="h-4 w-4" />
            {resolving ? "Resolviendo..." : "Marcar resuelto"}
          </Button>
        )}
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4 max-h-[420px]">
        {loading ? (
          <p className="text-sm text-muted-foreground">Cargando mensajes...</p>
        ) : messages.length === 0 ? (
          <p className="text-sm text-muted-foreground">Sin mensajes registrados en este hilo.</p>
        ) : (
          messages.map((msg) => {
            const isShop = msg.sender_type === "SHOP";
            const isSystem = msg.sender_type === "SYSTEM";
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
                    <span className="font-medium">
                      {msg.sender_name || msg.sender_type}
                    </span>
                    <span>{new Date(msg.sent_at).toLocaleString("es-ES")}</span>
                  </div>
                  <p className="whitespace-pre-wrap break-words">{msg.body}</p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {canEdit && (
        <form onSubmit={handleSubmit} className="border-t border-border/70 p-3 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>Responder a:</span>
            <select
              value={recipientType}
              onChange={(e) => setRecipientType(e.target.value as "CUSTOMER" | "OPERATOR")}
              className="rounded-md border border-border bg-background px-2 py-1 text-xs text-foreground"
            >
              <option value="CUSTOMER">Cliente</option>
              <option value="OPERATOR">Operador marketplace</option>
            </select>
          </div>
          <div className="flex gap-2">
            <textarea
              rows={2}
              value={replyBody}
              onChange={(e) => setReplyBody(e.target.value)}
              placeholder="Escribe tu respuesta (se enviará por Mirakl M12 si el canal está conectado)..."
              className="flex-1 resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
            <Button type="submit" disabled={sending || !replyBody.trim()} className="self-end gap-1.5">
              <Send className="h-4 w-4" />
              {sending ? "Enviando..." : "Enviar"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
