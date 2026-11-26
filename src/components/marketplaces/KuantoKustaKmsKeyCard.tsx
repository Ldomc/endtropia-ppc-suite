"use client";

// Endtropia Hub — KuantoKusta KMS API Key Card (Phase 6A Orders Auto-Acceptance)
// Isolated from the hash32 XML Feed token; stored in store_marketplace_credentials.secondary_api_key

import { useState } from "react";
import { KeyRound, ShieldCheck, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface KuantoKustaKmsKeyCardProps {
  storeId: string;
  hasKmsKey: boolean;
  kmsKeyLast4: string | null;
  disabled?: boolean;
  onUpdated: () => Promise<void>;
}

export function KuantoKustaKmsKeyCard({
  storeId,
  hasKmsKey,
  kmsKeyLast4,
  disabled,
  onUpdated,
}: KuantoKustaKmsKeyCardProps) {
  const [inputKey, setInputKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const submitKmsKey = async (clear = false) => {
    if (!clear && !inputKey.trim()) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/stores/${storeId}/marketplaces/kuantokusta/config`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(clear ? { clear_kms_api_key: true } : { kms_api_key: inputKey.trim() }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setFeedback(json.error || "No se pudo guardar la clave KMS.");
        return;
      }
      setInputKey("");
      await onUpdated();
      setFeedback(clear ? "Clave KMS eliminada." : "Clave KMS guardada de forma segura.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border/80 bg-card p-6 space-y-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold text-foreground">
            API de Pedidos KuantoKusta (KMS · opcional)
          </h2>
        </div>
        <Badge
          variant="outline"
          className={
            hasKmsKey
              ? "text-[11px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 gap-1"
              : "text-[11px] bg-muted text-muted-foreground border-border/60"
          }
        >
          {hasKmsKey ? (
            <>
              <ShieldCheck className="h-3 w-3" /> Configurada (••••{kmsKeyLast4 ?? "****"})
            </>
          ) : (
            "Solo Feed XML"
          )}
        </Badge>
      </div>

      <p className="text-xs text-muted-foreground leading-relaxed">
        Clave <code className="font-mono text-foreground">x-api-key</code> del panel de vendedor de KuantoKusta
        para leer pedidos y auto-aceptarlos con reserva de stock. Independiente de la URL privada del Feed XML.
      </p>

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="password"
          autoComplete="new-password"
          value={inputKey}
          disabled={disabled || busy}
          onChange={(e) => setInputKey(e.target.value)}
          placeholder={hasKmsKey ? "Pegar nueva KMS API Key para sustituir..." : "Pegar KMS API Key (x-api-key)..."}
          className="flex-1 min-h-[40px] rounded-xl border border-border/80 bg-background px-3 text-xs font-mono text-foreground focus:outline-none focus:border-primary"
        />
        <button
          type="button"
          disabled={disabled || busy || !inputKey.trim()}
          onClick={() => submitKmsKey(false)}
          className="min-h-[40px] px-4 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40 text-xs font-semibold transition-colors cursor-pointer"
        >
          {busy ? "Guardando..." : "Guardar clave KMS"}
        </button>
        {hasKmsKey && (
          <button
            type="button"
            disabled={disabled || busy}
            onClick={() => submitKmsKey(true)}
            className="min-h-[40px] px-3 rounded-xl border border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-500/10 disabled:opacity-40 text-xs font-medium inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Quitar</span>
          </button>
        )}
      </div>

      {feedback && (
        <p role="status" className="text-xs text-muted-foreground">
          {feedback}
        </p>
      )}
    </div>
  );
}
