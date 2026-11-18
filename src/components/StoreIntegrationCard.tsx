"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Download, KeyRound, Plug, RefreshCw, Save } from "lucide-react";

interface IntegrationSummary {
  woo_base_url: string;
  has_feed_secret: boolean;
  feed_secret_preview: string | null;
  webhook_secret_preview: string | null;
  webhook_url: string;
  telegram_chat_id: string;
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
    if (canEdit) {
      void loadIntegration();
    }
  }, [canEdit, loadIntegration]);

  if (!canEdit) {
    return (
      <section className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 text-xs text-slate-400">
        Solo los roles <strong className="text-slate-200">owner</strong> o{" "}
        <strong className="text-slate-200">admin</strong> pueden configurar la conexión
        WooCommerce y descargar el plugin.
      </section>
    );
  }

  async function saveIntegration(rotateWebhook = false) {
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
          rotate_webhook_secret: rotateWebhook || undefined,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setStatusMsg(json.error ?? "No se pudo actualizar la integración.");
        return;
      }
      setFeedSecret("");
      await loadIntegration();
      setStatusMsg(
        rotateWebhook
          ? "Webhook secret rotado. Descarga de nuevo el plugin actualizado."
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
      const res = await fetch(`/api/stores/${storeId}/test-connection`, {
        method: "POST",
      });
      const json = (await res.json()) as {
        ok?: boolean;
        totalOrders?: number;
        latencyMs?: number;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setStatusMsg(json.error ?? "Error probando la conexión.");
        return;
      }
      setStatusMsg(
        `Conexión OK (${json.latencyMs ?? 0}ms) · ${json.totalOrders ?? 0} pedidos detectados en WooCommerce.`
      );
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
      const json = (await res.json()) as {
        processed?: number;
        pagesSynced?: number;
        totalPages?: number;
        error?: string;
      };
      if (!res.ok) {
        setStatusMsg(json.error ?? "Error ejecutando el backfill.");
        return;
      }
      setStatusMsg(
        `Backfill completado: ${json.processed ?? 0} pedidos sincronizados (${json.pagesSynced ?? 0}/${json.totalPages ?? 1} páginas).`
      );
    } finally {
      setBusy(null);
    }
  }

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div className="flex items-center gap-2">
          <Plug className="h-4 w-4 text-indigo-400" />
          <div>
            <h2 className="text-sm font-semibold text-white">
              Conexión WooCommerce & Plugin Preconfigurado
            </h2>
            <p className="text-xs text-slate-400">
              Slug: <code className="text-slate-200">{storeSlug}</code> · Endpoint:{" "}
              <code className="text-slate-300">{info?.webhook_url ?? "/api/ingest/orders"}</code>
            </p>
          </div>
        </div>

        <a
          href={`/api/stores/${storeId}/plugin-download`}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-emerald-500"
        >
          <Download className="h-3.5 w-3.5" />
          Descargar Plugin PHP ({storeSlug})
        </a>
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label htmlFor="woo-url" className="mb-1 block text-xs text-slate-400">
            URL base WooCommerce
          </label>
          <input
            id="woo-url"
            type="url"
            value={wooUrl}
            onChange={(e) => setWooUrl(e.target.value)}
            placeholder="https://movilines.com"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="feed-secret" className="mb-1 block text-xs text-slate-400">
            Nuevo Feed Secret ({info?.feed_secret_preview ?? "auto-generado"})
          </label>
          <input
            id="feed-secret"
            type="password"
            value={feedSecret}
            onChange={(e) => setFeedSecret(e.target.value)}
            placeholder="Dejar vacío para mantener actual"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="tg-chat" className="mb-1 block text-xs text-slate-400">
            Telegram Chat ID (opcional)
          </label>
          <input
            id="tg-chat"
            type="text"
            value={telegramChatId}
            onChange={(e) => setTelegramChatId(e.target.value)}
            placeholder="Alertas de pedidos caídos"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => saveIntegration(false)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-400 disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            {busy === "save" ? "Guardando..." : "Guardar"}
          </button>

          <button
            type="button"
            disabled={busy !== null}
            onClick={() => saveIntegration(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800 disabled:opacity-60"
          >
            <KeyRound className="h-3.5 w-3.5" />
            Rotar webhook secret ({info?.webhook_secret_preview ?? "—"})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={busy !== null}
            onClick={testConnection}
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-1.5 text-xs font-medium text-sky-200 hover:bg-sky-500/20 disabled:opacity-60"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {busy === "test" ? "Probando..." : "Probar conexión"}
          </button>

          <input
            type="date"
            aria-label="Sincronizar pedidos desde fecha"
            value={createdAfter}
            onChange={(e) => setCreatedAfter(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200"
          />

          <button
            type="button"
            disabled={busy !== null}
            onClick={runBackfill}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-200 hover:bg-emerald-500/20 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${busy === "sync" ? "animate-spin" : ""}`} />
            {busy === "sync" ? "Importando..." : "Backfill histórico"}
          </button>
        </div>
      </div>

      {statusMsg ? (
        <p role="status" className="rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs text-slate-200">
          {statusMsg}
        </p>
      ) : null}
    </section>
  );
}
