"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Download, KeyRound, Plug, RefreshCw, Save } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface IntegrationSummary {
  woo_base_url: string;
  has_feed_secret: boolean;
  feed_secret_preview: string | null;
  webhook_secret_preview: string | null;
  webhook_url: string;
  telegram_chat_id: string;
  has_telegram_bot_token: boolean;
  telegram_bot_token_preview: string | null;
}

interface StoreIntegrationCardProps {
  storeId: string;
  storeSlug: string;
  canEdit: boolean;
}

export function StoreIntegrationCard({
  storeId,
  storeSlug,
  canEdit,
}: StoreIntegrationCardProps) {
  const [info, setInfo] = useState<IntegrationSummary | null>(null);
  const [wooUrl, setWooUrl] = useState("");
  const [feedSecret, setFeedSecret] = useState("");
  const [telegramChatId, setTelegramChatId] = useState("");
  const [telegramBotToken, setTelegramBotToken] = useState("");
  const [createdAfter, setCreatedAfter] = useState(() => {
    const d = new Date(Date.now() - 90 * 86_400_000);
    return d.toISOString().slice(0, 10);
  });
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const loadIntegration = useCallback(async () => {
    const res = await fetch(`/api/stores/${storeId}/integration`);
    if (!res.ok) return;
    const json = (await res.json()) as { integration: IntegrationSummary };
    setInfo(json.integration);
    setWooUrl(json.integration.woo_base_url);
    setTelegramChatId(json.integration.telegram_chat_id);
  }, [storeId]);

  useEffect(() => {
    if (canEdit) void loadIntegration();
  }, [canEdit, loadIntegration]);

  if (!canEdit) {
    return (
      <section className="rounded-2xl border border-border bg-card/40 p-5 text-xs text-muted-foreground">
        Solo el rol <strong className="text-foreground">owner</strong> puede configurar la conexión WooCommerce y descargar el plugin con secretos.
      </section>
    );
  }

  async function saveIntegration(rotateWebhook = false, clearBotToken = false) {
    setBusy(rotateWebhook ? "rotate" : "save");
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/stores/${storeId}/integration`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          woo_base_url: wooUrl.trim() || null,
          woo_feed_secret: feedSecret.trim() || undefined,
          telegram_chat_id: telegramChatId.trim() || null,
          telegram_bot_token: telegramBotToken.trim() || undefined,
          clear_telegram_bot_token: clearBotToken || undefined,
          rotate_webhook_secret: rotateWebhook || undefined,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setStatusMsg(json.error ?? "No se pudo actualizar la integración.");
        return;
      }
      setFeedSecret("");
      setTelegramBotToken("");
      await loadIntegration();
      setStatusMsg(
        rotateWebhook
          ? "Webhook secret rotado. Descarga de nuevo el plugin actualizado."
          : clearBotToken
          ? "Bot token de Telegram eliminado."
          : "Configuración guardada correctamente."
      );
    } finally {
      setBusy(null);
    }
  }

  async function testConnection() {
    setBusy("test");
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/stores/${storeId}/test-connection`, { method: "POST" });
      const json = (await res.json()) as { ok?: boolean; totalOrders?: number; latencyMs?: number; error?: string };
      if (!res.ok || !json.ok) {
        setStatusMsg(json.error ?? "Error probando la conexión.");
        return;
      }
      setStatusMsg(`Conexión OK (${json.latencyMs ?? 0}ms) · ${json.totalOrders ?? 0} pedidos detectados en WooCommerce.`);
    } finally {
      setBusy(null);
    }
  }

  async function runBackfill() {
    setBusy("sync");
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/stores/${storeId}/sync-orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ createdAfter, maxPages: 10 }),
      });
      const json = (await res.json()) as { processed?: number; pagesSynced?: number; totalPages?: number; error?: string };
      if (!res.ok) {
        setStatusMsg(json.error ?? "Error ejecutando el backfill.");
        return;
      }
      setStatusMsg(`Backfill completado: ${json.processed ?? 0} pedidos sincronizados (${json.pagesSynced ?? 0}/${json.totalPages ?? 1} páginas).`);
    } finally {
      setBusy(null);
    }
  }

  return (
    <section
      id="connection-settings"
      className="relative overflow-hidden rounded-2xl border border-border bg-card/60 p-5 shadow-sm dark:shadow-lg backdrop-blur-sm space-y-5"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
            <Plug className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <span>Conexión WooCommerce & Plugin Preconfigurado</span>
              <Badge variant="outline" className="font-mono text-[10px] text-muted-foreground">
                {storeSlug}
              </Badge>
            </h2>
            <p className="text-xs text-muted-foreground">
              Webhook: <code className="text-foreground font-mono text-[11px]">{info?.webhook_url ?? "/api/ingest/orders"}</code>
            </p>
          </div>
        </div>

        <a
          href={`/api/stores/${storeId}/plugin-download`}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-medium text-white shadow-sm shadow-emerald-600/20 transition-all hover:bg-emerald-500 hover:shadow-emerald-600/30 active:scale-[0.98]"
        >
          <Download className="h-3.5 w-3.5" />
          Descargar Plugin PHP ({storeSlug})
        </a>
      </header>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="woo-url" className="mb-1.5 block text-xs font-medium text-muted-foreground">
            URL base WooCommerce
          </label>
          <Input
            id="woo-url"
            type="url"
            value={wooUrl}
            onChange={(e) => setWooUrl(e.target.value)}
            placeholder="https://mitienda.com"
            className="text-xs"
          />
        </div>

        <div>
          <label htmlFor="feed-secret" className="mb-1.5 block text-xs font-medium text-muted-foreground">
            Nuevo Feed Secret ({info?.feed_secret_preview ?? "auto-generado"})
          </label>
          <Input
            id="feed-secret"
            type="password"
            autoComplete="new-password"
            value={feedSecret}
            onChange={(e) => setFeedSecret(e.target.value)}
            placeholder="Dejar vacío para mantener actual"
            className="text-xs font-mono"
          />
        </div>

        <div>
          <label htmlFor="tg-chat" className="mb-1.5 block text-xs font-medium text-muted-foreground">
            Telegram Chat ID (opcional)
          </label>
          <Input
            id="tg-chat"
            type="text"
            value={telegramChatId}
            onChange={(e) => setTelegramChatId(e.target.value)}
            placeholder="Ej. -1001234567890"
            className="text-xs font-mono"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label htmlFor="tg-bot" className="block text-xs font-medium text-muted-foreground truncate">
              Telegram Bot Token ({info?.telegram_bot_token_preview ?? "opcional"})
            </label>
            {info?.has_telegram_bot_token && (
              <button
                type="button"
                disabled={busy !== null}
                onClick={() => saveIntegration(false, true)}
                className="text-[11px] font-medium text-red-500 hover:underline cursor-pointer shrink-0"
              >
                Quitar
              </button>
            )}
          </div>
          <Input
            id="tg-bot"
            type="password"
            autoComplete="new-password"
            value={telegramBotToken}
            onChange={(e) => setTelegramBotToken(e.target.value)}
            placeholder="123456789:AAH... (alertas stock/caídos)"
            className="text-xs font-mono"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" size="sm" disabled={busy !== null} onClick={() => saveIntegration(false)} className="gap-1.5 text-xs">
            <Save className="h-3.5 w-3.5" />
            <span>{busy === "save" ? "Guardando..." : "Guardar"}</span>
          </Button>

          <Button type="button" variant="outline" size="sm" disabled={busy !== null} onClick={() => saveIntegration(true)} className="gap-1.5 text-xs">
            <KeyRound className="h-3.5 w-3.5 text-muted-foreground" />
            <span>Rotar webhook secret ({info?.webhook_secret_preview ?? "—"})</span>
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="sm" disabled={busy !== null} onClick={testConnection} className="gap-1.5 text-xs border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-200 hover:bg-sky-500/20 hover:text-sky-800 dark:hover:text-white">
            <CheckCircle2 className="h-3.5 w-3.5 text-sky-500 dark:text-sky-400" />
            <span>{busy === "test" ? "Probando..." : "Probar conexión"}</span>
          </Button>

          <input
            type="date"
            aria-label="Sincronizar pedidos desde fecha"
            value={createdAfter}
            onChange={(e) => setCreatedAfter(e.target.value)}
            className="rounded-lg border border-input bg-background px-2.5 py-1 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          />

          <Button type="button" variant="outline" size="sm" disabled={busy !== null} onClick={runBackfill} className="gap-1.5 text-xs border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200 hover:bg-emerald-500/20 hover:text-emerald-800 dark:hover:text-white">
            <RefreshCw className={`h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400 ${busy === "sync" ? "animate-spin" : ""}`} />
            <span>{busy === "sync" ? "Importando..." : "Importar histórico"}</span>
          </Button>
        </div>
      </div>

      {statusMsg ? (
        <div role="status" className="rounded-xl border border-border bg-card px-4 py-2.5 text-xs text-foreground flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
          <span>{statusMsg}</span>
        </div>
      ) : null}
    </section>
  );
}
