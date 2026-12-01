"use client";

// Endtropia Hub — KuantoKusta KMS API Key & Environment Card (Phase 6A Orders Auto-Acceptance)
// Isolated from the hash32 XML Feed token; stored in store_marketplace_credentials.secondary_api_key

import { useEffect, useState } from "react";
import { Activity, KeyRound, ShieldCheck, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { KuantoKustaEnvironment } from "@/lib/marketplaces/kuantokusta/types";

interface KuantoKustaKmsKeyCardProps {
  storeId: string;
  hasKmsKey: boolean;
  kmsKeyLast4: string | null;
  kmsEnvironment: KuantoKustaEnvironment;
  disabled?: boolean;
  onUpdated: () => Promise<void>;
}

export function KuantoKustaKmsKeyCard({
  storeId,
  hasKmsKey,
  kmsKeyLast4,
  kmsEnvironment,
  disabled,
  onUpdated,
}: KuantoKustaKmsKeyCardProps) {
  const [inputKey, setInputKey] = useState("");
  const [env, setEnv] = useState<KuantoKustaEnvironment>(kmsEnvironment);
  const [busy, setBusy] = useState(false);
  const [testing, setTesting] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "ok" | "err" | "info"; text: string } | null>(null);

  useEffect(() => {
    setEnv(kmsEnvironment);
  }, [kmsEnvironment]);

  const submitKmsConfig = async (payload: Record<string, unknown>, okMsg: string) => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/stores/${storeId}/marketplaces/kuantokusta/config`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setFeedback({ tone: "err", text: json.error || "No se pudo guardar la configuración KMS." });
        return;
      }
      setInputKey("");
      await onUpdated();
      setFeedback({ tone: "ok", text: okMsg });
    } finally {
      setBusy(false);
    }
  };

  const handleEnvironmentChange = (nextEnv: KuantoKustaEnvironment) => {
    setEnv(nextEnv);
    void submitKmsConfig(
      { kms_environment: nextEnv },
      `Entorno KMS actualizado a ${nextEnv === "test" ? "Sandbox" : "Producción"}.`
    );
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/stores/${storeId}/marketplaces/kuantokusta/kms-test`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kms_api_key: inputKey.trim() || undefined,
          environment: env,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        count?: number;
        environment?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setFeedback({ tone: "err", text: json.error || "No se pudo conectar con KuantoKusta KMS." });
        return;
      }
      const envLabel = json.environment === "test" ? "Sandbox" : "Producción";
      setFeedback({
        tone: "ok",
        text: `Conexión OK (${envLabel}) · ${json.count ?? 0} pedido(s) registrados en KMS.`,
      });
    } finally {
      setTesting(false);
    }
  };

  const actionDisabled = Boolean(disabled || busy || testing);

  return (
    <div className="rounded-2xl border border-border/80 bg-card p-6 space-y-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold text-foreground">
            API de Pedidos KuantoKusta (KMS · opcional)
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <select
            aria-label="Entorno KMS"
            disabled={actionDisabled}
            value={env}
            onChange={(e) => handleEnvironmentChange(e.target.value as KuantoKustaEnvironment)}
            className="min-h-[30px] rounded-lg border border-border/80 bg-background px-2.5 text-[11px] font-medium text-foreground"
          >
            <option value="prod">Producción (seller.kuantokusta.pt)</option>
            <option value="test">Sandbox (seller-sandbox)</option>
          </select>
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
      </div>

      <p className="text-xs text-muted-foreground leading-relaxed">
        Clave <code className="font-mono text-foreground">x-api-key</code> del panel de vendedor de KuantoKusta
        para leer pedidos, auto-aceptarlos con reserva de stock o rechazarlos desde el Hub.
      </p>

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="password"
          autoComplete="new-password"
          value={inputKey}
          disabled={actionDisabled}
          onChange={(e) => setInputKey(e.target.value)}
          placeholder={hasKmsKey ? "Pegar nueva KMS API Key para sustituir..." : "Pegar KMS API Key (x-api-key)..."}
          className="flex-1 min-h-[40px] rounded-xl border border-border/80 bg-background px-3 text-xs font-mono text-foreground focus:outline-none focus:border-primary"
        />
        <button
          type="button"
          disabled={actionDisabled || !inputKey.trim()}
          onClick={() =>
            submitKmsConfig(
              { kms_api_key: inputKey.trim(), kms_environment: env },
              "Clave KMS guardada de forma segura."
            )
          }
          className="min-h-[40px] px-4 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40 text-xs font-semibold transition-colors cursor-pointer"
        >
          {busy ? "Guardando..." : "Guardar clave KMS"}
        </button>
        {(hasKmsKey || inputKey.trim().length > 0) && (
          <button
            type="button"
            disabled={actionDisabled}
            onClick={handleTestConnection}
            className="min-h-[40px] px-3.5 rounded-xl border border-border/80 bg-background hover:bg-muted disabled:opacity-40 text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Activity className={`h-3.5 w-3.5 ${testing ? "animate-pulse text-primary" : ""}`} />
            <span>{testing ? "Probando..." : "Probar conexión"}</span>
          </button>
        )}
        {hasKmsKey && (
          <button
            type="button"
            disabled={actionDisabled}
            onClick={() => submitKmsConfig({ clear_kms_api_key: true }, "Clave KMS eliminada.")}
            className="min-h-[40px] px-3 rounded-xl border border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-500/10 disabled:opacity-40 text-xs font-medium inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Quitar</span>
          </button>
        )}
      </div>

      {feedback && (
        <p
          role="status"
          className={`text-xs ${
            feedback.tone === "err"
              ? "text-red-600 dark:text-red-400"
              : feedback.tone === "ok"
              ? "text-emerald-600 dark:text-emerald-400"
              : "text-muted-foreground"
          }`}
        >
          {feedback.text}
        </p>
      )}
    </div>
  );
}
