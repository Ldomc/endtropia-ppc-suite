"use client";

import { useRef, useState } from "react";
import { Paperclip, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MAX_REPLY_FILES, validateReplyFileMeta } from "@/lib/incidents/replyFiles";

interface IncidentReplyComposerProps {
  isBackMarket: boolean;
  isClosed: boolean;
  onReply: (body: string, recipientType?: "CUSTOMER" | "OPERATOR", files?: File[]) => Promise<void>;
}

export function IncidentReplyComposer({
  isBackMarket,
  isClosed,
  onReply,
}: IncidentReplyComposerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [replyBody, setReplyBody] = useState("");
  const [replyFiles, setReplyFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [recipientType, setRecipientType] = useState<"CUSTOMER" | "OPERATOR">("CUSTOMER");
  const [sending, setSending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!replyBody.trim() || sending) return;
    setSending(true);
    try {
      await onReply(replyBody.trim(), recipientType, replyFiles);
      setReplyBody("");
      setReplyFiles([]);
      setFileError(null);
    } finally {
      setSending(false);
    }
  }

  function handlePickFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const incoming = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (incoming.length === 0) return;
    const next = [...replyFiles, ...incoming].slice(0, MAX_REPLY_FILES);
    const check = validateReplyFileMeta(next.map((f) => ({ name: f.name, type: f.type, size: f.size })));
    if (!check.ok) {
      setFileError(check.error);
      return;
    }
    setFileError(null);
    setReplyFiles(next);
  }

  return (
    <form onSubmit={handleSubmit} className="border-t border-border/70 p-3 space-y-2">
      {isBackMarket ? (
        isClosed && (
          <p className="text-[11px] text-amber-600 dark:text-amber-400">
            Aviso: enviar un mensaje en BackMarket reabrirá automáticamente esta carpeta SAV.
          </p>
        )
      ) : (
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
      )}

      {replyFiles.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {replyFiles.map((file, idx) => (
            <span
              key={`${file.name}-${idx}`}
              className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/60 px-2 py-0.5 text-[11px]"
            >
              <Paperclip className="h-3 w-3" />
              <span className="max-w-[160px] truncate">{file.name}</span>
              <button
                type="button"
                aria-label={`Quitar ${file.name}`}
                onClick={() => setReplyFiles((prev) => prev.filter((_, i) => i !== idx))}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      {fileError && <p className="text-[11px] text-destructive">{fileError}</p>}

      <div className="flex gap-2">
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,application/pdf"
          onChange={handlePickFiles}
          className="hidden"
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          title="Adjuntar JPG, PNG, WEBP o PDF (máx. 3 MB)"
          onClick={() => fileInputRef.current?.click()}
          className="self-end shrink-0"
        >
          <Paperclip className="h-4 w-4" />
        </Button>
        <textarea
          rows={2}
          value={replyBody}
          onChange={(e) => setReplyBody(e.target.value)}
          placeholder={
            isBackMarket
              ? "Escribe tu respuesta (se enviará al Care Folder de BackMarket SAV)..."
              : "Escribe tu respuesta (se enviará por Mirakl M12 si el canal está conectado)..."
          }
          className="flex-1 resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
        />
        <Button type="submit" disabled={sending || !replyBody.trim()} className="self-end gap-1.5">
          <Send className="h-4 w-4" />
          {sending ? "Enviando..." : "Enviar"}
        </Button>
      </div>
    </form>
  );
}
