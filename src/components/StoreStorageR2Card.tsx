"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Copy, HardDrive, Save, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { copyTextSafe } from "@/lib/clipboard";
import type { StoreR2ConfigSummary } from "@/lib/storage/types";

interface StoreStorageR2CardProps {
  storeId: string;
  canEdit: boolean;
}

export function StoreStorageR2Card({ storeId, canEdit }: StoreStorageR2CardProps) {
  const [info, setInfo] = useState<StoreR2ConfigSummary | null>(null);
  const [corsSnippet, setCorsSnippet] = useState<string>("");
  const [accountId, setAccountId] = useState("");
  const [bucketName, setBucketName] = useState("");
  const [accessKeyId, setAccessKeyId] = useState("");
  const [secretAccessKey, setSecretAccessKey] = useState("");
  const [showCorsHelp, setShowCorsHelp] = useState(false);
  const [copiedCors, setCopiedCors] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState<"save" | "test" | null>(null);

  const loadStorage = useCallback(async () => {
    const res = await fetch(`/api/stores/${storeId}/storage`, { cache: "no-store" });
    if (!res.ok) return;
    const json = (await res.json()) as { storage: StoreR2ConfigSummary; corsSnippet?: string };
    setInfo(json.storage);
    setAccountId(json.storage.account_id);
    setBucketName(json.storage.bucket_name);
    if (json.corsSnippet) setCorsSnippet(json.corsSnippet);
  }, [storeId]);

  useEffect(() => {
    if (canEdit) void loadStorage();
  }, [canEdit, loadStorage]);

  if (!canEdit) return null;

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setBusy("save");
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/stores/${storeId}/storage`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          account_id: accountId.trim(),
          bucket_name: bucketName.trim(),
          access_key_id: accessKeyId.trim() || undefined,
          secret_access_key: secretAccessKey.trim() || undefined,
        }),
      });
      const json = (await res.json()) as { storage?: StoreR2ConfigSummary; error?: string };
      if (!res.ok) {
        setStatusMsg(json.error ?? "No se pudo guardar la configuración R2.");
        return;
      }
      if (json.storage) setInfo(json.storage);
      setAccessKeyId("");
      setSecretAccessKey("");
      setStatusMsg("Credenciales R2 guardadas. Pulsa «Probar y configurar R2» para validar el bucket.");
    } finally {
      setBusy(null);
    }
  }

  async function handleVerify() {
    setBusy("test");
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/stores/${storeId}/storage`, { method: "POST" });
      const json = (await res.json()) as {
        ok?: boolean;
        corsConfigured?: boolean;
        lifecycleConfigured?: boolean;
        warning?: string;
        error?: string;
        storage?: StoreR2ConfigSummary;
      };
      if (json.storage) setInfo(json.storage);
      if (!res.ok || !json.ok) {
        setStatusMsg(json.error ?? "Fallo verificando el bucket R2.");
        return;
      }
      if (!json.corsConfigured) setShowCorsHelp(true);
      setStatusMsg(
        json.warning
          ? `Lectura/escritura OK · Aviso: ${json.warning}`
          : "Bucket R2 verificado, CORS y regla tmp/ (24h) configurados."
      );
    } finally {
      setBusy(null);
    }
  }

  async function handleCopyCors() {
    if (!corsSnippet) return;
    if (await copyTextSafe(corsSnippet)) {
      setCopiedCors(true);
      setTimeout(() => setCopiedCors(false), 2000);
    }
  }

  return (
    <section className="rounded-2xl border border-border bg-card/60 p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <HardDrive className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Almacenamiento Cloudflare R2 (BYOS)
            </h2>
            <p className="text-xs text-muted-foreground">
              Bucket privado S3v4 de la tienda para evidencias (fotos/vídeos) y archivo PIM.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant={info?.last_verified_at ? "default" : "secondary"} className="text-[11px]">
            {info?.last_verified_at ? "Verificado" : info?.configured ? "Sin verificar" : "Sin configurar"}
          </Badge>
          {info?.configured && (
            <>
              <Badge variant={info.cors_configured ? "outline" : "destructive"} className="text-[11px]">
                {info.cors_configured ? "CORS OK" : "CORS pendiente"}
              </Badge>
              <Badge variant={info.lifecycle_configured ? "outline" : "secondary"} className="text-[11px]">
                {info.lifecycle_configured ? "tmp/ 24h OK" : "Lifecycle pendiente"}
              </Badge>
            </>
          )}
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <label htmlFor="r2-account" className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Cloudflare Account ID (32 hex)
            </label>
            <Input
              id="r2-account"
              type="text"
              required
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              placeholder="0123456789abcdef0123456789abcdef"
              className="text-xs font-mono"
            />
          </div>
          <div>
            <label htmlFor="r2-bucket" className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Nombre del Bucket R2 (privado)
            </label>
            <Input
              id="r2-bucket"
              type="text"
              required
              value={bucketName}
              onChange={(e) => setBucketName(e.target.value)}
              placeholder="mi-tienda-media"
              className="text-xs font-mono"
            />
          </div>
          <div>
            <label htmlFor="r2-key" className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Access Key ID ({info?.access_key_preview ?? "nuevo"})
            </label>
            <Input
              id="r2-key"
              type="password"
              autoComplete="new-password"
              value={accessKeyId}
              onChange={(e) => setAccessKeyId(e.target.value)}
              placeholder={info?.configured ? "Dejar vacío para mantener actual" : "R2 Access Key ID"}
              className="text-xs font-mono"
            />
          </div>
          <div>
            <label htmlFor="r2-secret" className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Secret Access Key ({info?.has_secret_key ? "••••••guardado" : "nuevo"})
            </label>
            <Input
              id="r2-secret"
              type="password"
              autoComplete="new-password"
              value={secretAccessKey}
              onChange={(e) => setSecretAccessKey(e.target.value)}
              placeholder={info?.configured ? "Dejar vacío para mantener actual" : "R2 Secret Access Key"}
              className="text-xs font-mono"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <Button type="submit" size="sm" disabled={busy !== null} className="gap-1.5 text-xs">
              <Save className="h-3.5 w-3.5" />
              <span>{busy === "save" ? "Guardando..." : "Guardar R2"}</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={busy !== null || !info?.configured}
              onClick={handleVerify}
              className="gap-1.5 text-xs border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{busy === "test" ? "Verificando..." : "Probar y configurar R2"}</span>
            </Button>
          </div>

          <button
            type="button"
            onClick={() => setShowCorsHelp((v) => !v)}
            className="text-xs text-muted-foreground underline hover:text-foreground"
          >
            {showCorsHelp ? "Ocultar JSON CORS" : "Ver JSON CORS manual"}
          </button>
        </div>
      </form>

      {statusMsg && (
        <div className="rounded-lg border border-border/70 bg-muted/50 px-3 py-2 text-xs text-foreground">
          {statusMsg}
        </div>
      )}

      {showCorsHelp && corsSnippet && (
        <div className="space-y-2 rounded-xl border border-border/70 bg-muted/30 p-3 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-medium text-foreground">
              Política CORS R2 (si el token no tiene permisos de edición de bucket)
            </span>
            <Button type="button" size="sm" variant="outline" onClick={handleCopyCors} className="h-7 gap-1 text-[11px]">
              {copiedCors ? <CheckCircle2 className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
              {copiedCors ? "Copiado" : "Copiar JSON"}
            </Button>
          </div>
          <pre className="overflow-x-auto rounded-lg bg-background p-2.5 text-[11px] font-mono text-muted-foreground">
            {corsSnippet}
          </pre>
        </div>
      )}
    </section>
  );
}
