"use client";

// Endtropia Hub — Dedicated Marketplace Orders Workspace (/marketplace-orders)
// 2 accessible tabs: Bandeja de Pedidos & Reservas + Configuración del Motor

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, Clock, Inbox, PackageCheck, RefreshCw, Settings, ShieldAlert } from "lucide-react";
import type { OrderAutoAcceptSettings } from "@/lib/marketplaces/orders/settings";
import type { MarketplaceOrderRecord, StoreOrdersRunResult } from "@/lib/marketplaces/orders/types";
import { KuantoKustaRejectModal } from "./KuantoKustaRejectModal";
import { OrdersConfigTab } from "./OrdersConfigTab";
import { OrdersInboxTab } from "./OrdersInboxTab";
import { MarketplaceOpsBridgeBar } from "../MarketplaceOpsBridgeBar";
import type { OrdersWorkspaceApiPayload } from "./types";

interface MarketplaceOrdersWorkspaceProps {
  storeId: string;
  storeSlug: string;
  storeName: string;
  isSuperAdmin?: boolean;
}

type OrdersTabId = "inbox" | "config";

export function MarketplaceOrdersWorkspace({
  storeId,
  storeSlug,
  storeName,
  isSuperAdmin = false,
}: MarketplaceOrdersWorkspaceProps) {
  const [data, setData] = useState<OrdersWorkspaceApiPayload | null>(null);
  const [activeTab, setActiveTab] = useState<OrdersTabId>("inbox");
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [isSavingConfig, setIsSavingConfig] = useState(false);
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);
  const [busyReservationId, setBusyReservationId] = useState<string | null>(null);
  const [rejectingKkOrder, setRejectingKkOrder] = useState<MarketplaceOrderRecord | null>(null);
  const [runNotice, setRunNotice] = useState<string | null>(null);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      const res = await fetch(`/api/stores/${storeId}/marketplaces/orders`, { cache: "no-store" });
      if (!res.ok) return;
      setData((await res.json()) as OrdersWorkspaceApiPayload);
    } finally {
      setLoading(false);
    }
  }, [storeId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleRunNow = async () => {
    setRunning(true);
    setRunNotice(null);
    try {
      const res = await fetch(`/api/stores/${storeId}/marketplaces/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string; result?: StoreOrdersRunResult };
      if (!res.ok) {
        setRunNotice(json.error || "No se pudo ejecutar la revisión de pedidos.");
        return;
      }
      const chs = json.result?.channels ?? [];
      const accepted = chs.reduce((s, c) => s + c.accepted, 0);
      const synced = chs.reduce((s, c) => s + c.wooSynced, 0);
      const shortages = chs.reduce((s, c) => s + c.insufficientStock, 0);
      setRunNotice(
        chs.length === 0
          ? "No hay canales activos con credenciales de pedidos configuradas. Revisa la pestaña Configuración."
          : `Revisión completada (${chs.length} canal/es): ${accepted} aceptado(s), ${synced} creado(s) en WooCommerce, ${shortages} sin stock.`
      );
      await loadData();
    } finally {
      setRunning(false);
    }
  };

  const handleOrderAction = async (id: string, action: "mark_resolved" | "retry_order") => {
    setBusyOrderId(id);
    setRunNotice(null);
    try {
      const res = await fetch(`/api/stores/${storeId}/marketplaces/orders`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action }),
      });
      if (res.ok) {
        if (action === "retry_order") setRunNotice("Reintento ejecutado sobre el canal del pedido.");
        await loadData();
      }
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleReleaseReservation = async (reservationId: string) => {
    if (!window.confirm("¿Liberar esta reserva temporal de stock? Las unidades volverán a estar disponibles inmediatamente.")) return;
    setBusyReservationId(reservationId);
    try {
      const res = await fetch(`/api/stores/${storeId}/marketplaces/orders`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "release_reservation", reservation_id: reservationId }),
      });
      if (res.ok) await loadData();
    } finally {
      setBusyReservationId(null);
    }
  };

  const handleSaveConfig = async (next: OrderAutoAcceptSettings) => {
    setIsSavingConfig(true);
    setSaveFeedback(null);
    try {
      const res = await fetch(`/api/stores/${storeId}/marketplaces/orders/config`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setSaveFeedback(json.error || "Error al guardar la configuración.");
        return;
      }
      setSaveFeedback("Configuración guardada correctamente.");
      await loadData();
    } finally {
      setIsSavingConfig(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="max-w-6xl mx-auto rounded-2xl border border-border/70 bg-card p-12 text-center text-xs text-muted-foreground animate-pulse">
        Cargando Pedidos Marketplaces...
      </div>
    );
  }

  const kpis = [
    { label: "Sin stock (revisar)", value: data.insufficient_stock_count, icon: AlertTriangle, tone: "text-amber-500" },
    { label: "Aceptados esperando envío", value: data.orders.filter((o) => o.sync_status === "accepted").length, icon: PackageCheck, tone: "text-blue-500" },
    { label: "Creados en WooCommerce", value: data.orders.filter((o) => o.sync_status === "woo_synced").length, icon: CheckCircle2, tone: "text-emerald-500" },
    { label: "Unidades reservadas ahora", value: data.active_reservations_qty, icon: Clock, tone: "text-indigo-500" },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Pedidos Marketplaces</h1>
            <span
              className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                data.module_enabled
                  ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                  : "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30"
              }`}
            >
              {data.module_enabled ? "Auto-aceptación activa" : "Módulo inactivo"}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">{storeName}</p>
        </div>

        <div className="flex items-center gap-2">
          {!data.module_enabled && isSuperAdmin && (
            <Link
              href="/admin"
              className="min-h-[40px] px-3.5 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-semibold inline-flex items-center"
            >
              Activar en /admin →
            </Link>
          )}
          {!data.module_enabled && !isSuperAdmin && (
            <span className="px-3 py-2 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-medium">
              Módulo pendiente de activación por administración
            </span>
          )}
          {data.can_manage && (
            <button
              type="button"
              disabled={running || !data.module_enabled}
              onClick={handleRunNow}
              className="min-h-[40px] px-4 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40 text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${running ? "animate-spin" : ""}`} />
              <span>{running ? "Revisando..." : "Revisar pedidos ahora"}</span>
            </button>
          )}
        </div>
      </header>

      <MarketplaceOpsBridgeBar
        current="orders"
        storeSlug={storeSlug}
        insufficientStockOrdersCount={data.insufficient_stock_count}
      />

      {/* Out-of-stock alert banner */}
      {data.insufficient_stock_count > 0 && (
        <div
          role="alert"
          className="rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2.5"
        >
          <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            <strong>{data.insufficient_stock_count}</strong> pedido(s) sin stock suficiente esperando revisión manual (nunca se rechazan automáticamente).
          </span>
        </div>
      )}

      {runNotice && (
        <div role="status" className="rounded-xl border border-border/80 bg-card px-4 py-2.5 text-xs text-foreground">
          {runNotice}
        </div>
      )}

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="rounded-2xl border border-border/80 bg-card p-4 space-y-1 shadow-sm">
            <span className="text-[11px] text-muted-foreground flex items-center gap-1.5">
              <Icon className={`h-3.5 w-3.5 ${tone}`} /> {label}
            </span>
            <div className="text-2xl font-bold font-mono text-foreground">{value}</div>
          </div>
        ))}
      </div>

      {/* ARIA Tabs */}
      <div role="tablist" aria-label="Secciones de Pedidos Marketplaces" className="flex items-center gap-1 border-b border-border/80">
        {([
          { id: "inbox", label: "Bandeja de Pedidos", Icon: Inbox, badge: data.insufficient_stock_count },
          { id: "config", label: "Configuración", Icon: Settings, badge: 0 },
        ] as const).map(({ id, label, Icon, badge }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={activeTab === id}
            onClick={() => setActiveTab(id)}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 inline-flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === id ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{label}</span>
            {badge > 0 && (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-amber-500/20 text-amber-800 dark:text-amber-300">{badge}</span>
            )}
          </button>
        ))}
      </div>

      {activeTab === "inbox" ? (
        <OrdersInboxTab
          orders={data.orders}
          reservations={data.active_reservations}
          wooBaseUrl={data.woo_base_url}
          canManage={data.can_manage}
          busyOrderId={busyOrderId}
          busyReservationId={busyReservationId}
          onRetryOrder={(id) => handleOrderAction(id, "retry_order")}
          onMarkResolved={(id) => handleOrderAction(id, "mark_resolved")}
          onRejectKuantoKustaOrder={setRejectingKkOrder}
          onReleaseReservation={handleReleaseReservation}
        />
      ) : (
        <OrdersConfigTab
          storeSlug={storeSlug}
          isSuperAdmin={isSuperAdmin}
          settings={data.settings}
          channelReadiness={data.channel_readiness}
          wooConnected={data.woo_connected}
          telegramConfigured={data.telegram_configured}
          canManage={data.can_manage}
          isSaving={isSavingConfig}
          saveFeedback={saveFeedback}
          onSave={handleSaveConfig}
        />
      )}
      <KuantoKustaRejectModal
        storeId={storeId}
        order={rejectingKkOrder}
        onClose={() => setRejectingKkOrder(null)}
        onRejected={async (extId) => {
          setRunNotice(`Pedido ${extId} rechazado manualmente en KuantoKusta.`);
          await loadData();
        }}
      />
    </div>
  );
}
