"use client";

// Endtropia Hub — Marketplace Orders Engine Configuration Tab (Phase 6A)
// Per-channel toggles (auto_accept / inject_woo), safety stock buffer, reservation TTL, Woo status & Telegram/Cron links

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, Check, Copy, Save, ShieldCheck, SlidersHorizontal, Terminal } from "lucide-react";
import {
  getChannelOrderRule,
  type OrderAutoAcceptSettings,
  type WooInitialStatus,
} from "@/lib/marketplaces/orders/settings";
import type { ChannelOrderReadiness } from "./types";

interface OrdersConfigTabProps {
  storeSlug: string;
  isSuperAdmin?: boolean;
  settings: OrderAutoAcceptSettings;
  channelReadiness: ChannelOrderReadiness[];
  wooConnected: boolean;
  telegramConfigured: boolean;
  canManage: boolean;
  isSaving: boolean;
  saveFeedback: string | null;
  onSave: (next: OrderAutoAcceptSettings) => Promise<void>;
}

export function OrdersConfigTab({
  storeSlug,
  isSuperAdmin = false,
  settings,
  channelReadiness,
  wooConnected,
  telegramConfigured,
  canManage,
  isSaving,
  saveFeedback,
  onSave,
}: OrdersConfigTabProps) {
  const [draft, setDraft] = useState<OrderAutoAcceptSettings>(() => structuredClone(settings));
  const [copiedCron, setCopiedCron] = useState(false);

  useEffect(() => {
    setDraft(structuredClone(settings));
  }, [settings]);

  const toggleChannelRule = (channelKey: string, field: "auto_accept" | "inject_woo") =>
    setDraft((prev) => ({
      ...prev,
      channels: {
        ...prev.channels,
        [channelKey]: { ...getChannelOrderRule(prev, channelKey), [field]: !getChannelOrderRule(prev, channelKey)[field] },
      },
    }));

  const cronEndpoint = typeof window !== "undefined" ? `${window.location.origin}/api/cron/process-orders` : "/api/cron/process-orders";

  const copyCron = async () => {
    await navigator.clipboard.writeText(cronEndpoint);
    setCopiedCron(true);
    setTimeout(() => setCopiedCron(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Section 1: Per-Channel Auto-Accept & Woo Injection Matrix (strictly active store channels) */}
      <section className="rounded-2xl border border-border/80 bg-card p-6 space-y-4 shadow-sm">
        <div className="space-y-0.5">
          <h2 className="text-sm font-semibold text-foreground">Control por canal activo</h2>
          <p className="text-xs text-muted-foreground">
            Solo se muestran los marketplaces con gestión de pedidos activos en esta tienda. Activa cada canal de forma escalonada cuando quieras empezar a auto-aceptar o crear pedidos en WooCommerce.
          </p>
        </div>

        {channelReadiness.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border/80 bg-muted/20 p-5 text-xs text-muted-foreground space-y-2">
            <p className="font-medium text-foreground">
              Esta tienda todavía no tiene ningún marketplace con API de pedidos activo.
            </p>
            <p>
              Cuando actives un canal compatible (Mirakl o KuantoKusta) para esta tienda, aparecerá aquí automáticamente para activar su auto-aceptación de forma independiente.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href={`/marketplaces?store=${encodeURIComponent(storeSlug)}`} className="font-semibold text-primary hover:underline">
                Ver canales en Marketplaces →
              </Link>
              {isSuperAdmin ? (
                <Link href="/admin" className="font-semibold text-primary hover:underline">
                  Activar módulos en /admin →
                </Link>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="divide-y divide-border/60">
            {channelReadiness.map((ch) => {
              const rule = getChannelOrderRule(draft, ch.key);
              const ready = ch.channelEnabled && ch.hasOrderCredentials;
              const statusText = !ch.channelEnabled
                ? "Canal pausado en /marketplaces"
                : !ch.hasOrderCredentials
                ? ch.key === "kuantokusta"
                  ? "Falta KMS API Key"
                  : "Falta API Key Mirakl"
                : "Listo para pedidos";

              return (
                <div key={ch.key} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-foreground">{ch.label}</span>
                      <span className="text-[10px] text-muted-foreground">{ch.family}</span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                          ready
                            ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                            : "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30"
                        }`}
                      >
                        {statusText}
                      </span>
                    </div>
                    {!ready && (
                      <Link
                        href={`/marketplaces?store=${encodeURIComponent(storeSlug)}&channel=${ch.key}&tab=publicacion`}
                        className="text-[11px] text-primary hover:underline"
                      >
                        Configurar credenciales de {ch.label} →
                      </Link>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    {(["auto_accept", "inject_woo"] as const).map((field) => (
                      <label key={field} className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          disabled={!canManage || isSaving}
                          checked={rule[field]}
                          onChange={() => toggleChannelRule(ch.key, field)}
                          className="h-4 w-4 rounded border-border text-primary"
                        />
                        <span className="text-foreground">
                          {field === "auto_accept" ? "Auto-aceptar" : "Crear en Woo"}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 2: Stock Safety, Reservation TTL & WooCommerce Behavior */}
      <section className="rounded-2xl border border-border/80 bg-card p-6 space-y-4 shadow-sm">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold text-foreground">Reglas de stock, reservas y WooCommerce</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <label className="space-y-1.5">
            <span className="font-medium text-muted-foreground block">Stock de seguridad (uds.)</span>
            <input
              type="number"
              min={0}
              max={100}
              disabled={!canManage || isSaving}
              value={draft.safety_stock_buffer}
              onChange={(e) => setDraft((p) => ({ ...p, safety_stock_buffer: Math.max(0, Number(e.target.value) || 0) }))}
              className="w-full min-h-[40px] rounded-xl border border-border/80 bg-background px-3 font-mono text-foreground"
            />
            <span className="text-[11px] text-muted-foreground block">
              0 = acepta hasta la última unidad. 1 = reserva la última para revisión manual.
            </span>
          </label>

          <label className="space-y-1.5">
            <span className="font-medium text-muted-foreground block">Duración reserva (TTL)</span>
            <select
              disabled={!canManage || isSaving}
              value={draft.reservation_ttl_minutes}
              onChange={(e) => setDraft((p) => ({ ...p, reservation_ttl_minutes: Number(e.target.value) || 120 }))}
              className="w-full min-h-[40px] rounded-xl border border-border/80 bg-background px-3 text-foreground"
            >
              <option value={60}>60 minutos</option>
              <option value={120}>120 minutos (recomendado)</option>
              <option value={240}>4 horas</option>
              <option value={480}>8 horas</option>
            </select>
            <span className="text-[11px] text-muted-foreground block">
              Bloqueo temporal hasta que el pedido entre en WooCommerce.
            </span>
          </label>

          <label className="space-y-1.5">
            <span className="font-medium text-muted-foreground block">Ventana de consulta</span>
            <select
              disabled={!canManage || isSaving}
              value={draft.lookback_hours}
              onChange={(e) => setDraft((p) => ({ ...p, lookback_hours: Number(e.target.value) || 48 }))}
              className="w-full min-h-[40px] rounded-xl border border-border/80 bg-background px-3 text-foreground"
            >
              <option value={24}>Últimas 24 horas</option>
              <option value={48}>Últimas 48 horas</option>
              <option value={72}>Últimas 72 horas</option>
            </select>
            <span className="text-[11px] text-muted-foreground block">
              Rango consultado al marketplace en cada barrido.
            </span>
          </label>

          <label className="space-y-1.5">
            <span className="font-medium text-muted-foreground block">Estado inicial en Woo</span>
            <select
              disabled={!canManage || isSaving}
              value={draft.woo_initial_status}
              onChange={(e) => setDraft((p) => ({ ...p, woo_initial_status: e.target.value as WooInitialStatus }))}
              className="w-full min-h-[40px] rounded-xl border border-border/80 bg-background px-3 text-foreground"
            >
              <option value="processing">Procesando (processing)</option>
              <option value="on-hold">En espera (on-hold)</option>
            </select>
            <span className="text-[11px] text-muted-foreground block">
              {wooConnected ? "Conector WooCommerce conectado (requiere v3.6.1)." : "Falta configurar WooCommerce en /stores."}
            </span>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border/60">
          <div className="text-xs text-muted-foreground">
            {saveFeedback && <span role="status" className="text-foreground font-medium">{saveFeedback}</span>}
          </div>
          {canManage && (
            <button
              type="button"
              disabled={isSaving}
              onClick={() => onSave(draft)}
              className="min-h-[40px] px-4 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{isSaving ? "Guardando..." : "Guardar configuración"}</span>
            </button>
          )}
        </div>
      </section>

      {/* Section 3: Alerts (Telegram) & Cron Automation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="rounded-2xl border border-border/80 bg-card p-5 space-y-3 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-primary" />
              <h3 className="text-xs font-semibold text-foreground">Alertas de falta de stock (Telegram)</h3>
            </div>
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${telegramConfigured ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30" : "bg-muted text-muted-foreground border-border/60"}`}>
              {telegramConfigured ? "Conectado" : "No configurado"}
            </span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Cuando un pedido no tiene stock suficiente nunca se rechaza automáticamente: queda en revisión manual y avisa por Telegram si esta tienda tiene su Bot Token y Chat ID configurados.
          </p>
          <Link href={`/stores?store=${encodeURIComponent(storeSlug)}#connection-settings`} className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Configurar bot de Telegram en Ajustes de Tienda →</span>
          </Link>
        </section>

        <section className="rounded-2xl border border-border/80 bg-card p-5 space-y-3 shadow-sm">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-primary" />
            <h3 className="text-xs font-semibold text-foreground">Automatización periódica (Cron n8n)</h3>
          </div>
          <p className="text-xs text-muted-foreground">
            Ejecuta cada 5–15 minutos con cabecera <code className="font-mono text-foreground">x-cron-secret</code> para procesar todas las tiendas activas.
          </p>
          <div className="flex gap-2">
            <input type="text" readOnly value={cronEndpoint} className="flex-1 min-h-[36px] rounded-xl border border-border/80 bg-muted/40 px-3 text-[11px] font-mono text-foreground" />
            <button type="button" onClick={copyCron} className="min-h-[36px] px-3 rounded-xl border border-border/80 bg-background text-xs font-medium hover:bg-muted inline-flex items-center gap-1.5 cursor-pointer">
              {copiedCron ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedCron ? "Copiado" : "Copiar"}</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
