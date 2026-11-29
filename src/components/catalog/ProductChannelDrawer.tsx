"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AlertCircle, CheckCircle2, Info, Loader2, Package, X } from "lucide-react";
import { CHANNEL_CATALOG, type ChannelCatalogEntry } from "@/lib/marketplaces/channelCatalog";
import {
  sortChannelsForProductTab,
  type ChannelOverrideMeta,
  type ProductOverrideRecord,
} from "@/lib/marketplaces/productOverrides";
import type { Product, ProductChannelStateSummary } from "@/types/catalog";
import {
  getChannelDisplayName,
  getChannelShortCode,
  getChannelStatusVariant,
} from "@/lib/catalog/channelBadges";
import { ChannelOverrideCard } from "./ChannelOverrideCard";

interface ProductChannelDrawerProps {
  storeId: string;
  product: Product | null;
  initialChannelKey?: string | null;
  open: boolean;
  onClose: () => void;
  onOverridesUpdated?: () => void;
}

export function ProductChannelDrawer({
  storeId,
  product,
  initialChannelKey,
  open,
  onClose,
  onOverridesUpdated,
}: ProductChannelDrawerProps) {
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [overrides, setOverrides] = useState<Record<string, ProductOverrideRecord>>({});
  const [channelsMeta, setChannelsMeta] = useState<Record<string, ChannelOverrideMeta>>({});
  const [activeReservations, setActiveReservations] = useState(0);
  const [canEdit, setCanEdit] = useState(false);
  const [selectedChannelKey, setSelectedChannelKey] = useState<string>("");

  useEffect(() => {
    if (!open || !product) return;
    const controller = new AbortController();
    setLoading(true);
    setLoadError(null);

    fetch(`/api/stores/${storeId}/products/${product.id}/overrides`, {
      signal: controller.signal,
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Error al cargar canales del producto.");
        setOverrides(data.overrides || {});
        setChannelsMeta(data.channelsMeta || {});
        setActiveReservations(Number(data.activeReservationsTotal) || 0);
        setCanEdit(Boolean(data.canEdit));
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setLoadError(err instanceof Error ? err.message : "Error de conexión.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [storeId, product, open]);

  const orderedChannels = sortChannelsForProductTab(channelsMeta);

  useEffect(() => {
    if (initialChannelKey && orderedChannels.some((c) => c.key === initialChannelKey)) {
      setSelectedChannelKey(initialChannelKey);
    } else if (orderedChannels.length > 0 && !selectedChannelKey) {
      setSelectedChannelKey(orderedChannels[0]?.key || "");
    }
  }, [initialChannelKey, orderedChannels, selectedChannelKey]);

  if (!open || !product) return null;

  const currentChannel = orderedChannels.find((c) => c.key === selectedChannelKey) || orderedChannels[0];
  const currentState: ProductChannelStateSummary | undefined = product.channel_states?.find(
    (st) => st.channel_key === currentChannel?.key
  );

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 backdrop-blur-xs flex justify-end">
      <div className="flex h-full w-full max-w-xl flex-col bg-card border-l border-border shadow-2xl animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-border/70 p-4">
          <div className="flex items-start gap-3 min-w-0">
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md border border-border bg-muted/40">
              {product.image_url ? (
                <Image src={product.image_url} alt={product.title} fill sizes="48px" className="object-cover" unoptimized />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                  <Package className="h-6 w-6" />
                </div>
              )}
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-sm font-semibold text-foreground">{product.title}</h3>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                <span className="font-mono">SKU: {product.sku || "—"}</span>
                {product.ean && <span className="font-mono">EAN: {product.ean}</span>}
                <span className="font-medium text-foreground">
                  Base: {Number(product.regular_price).toFixed(2)}€
                </span>
                <span className="rounded bg-muted px-1.5 py-0.5 text-[10px]">
                  Stock: {product.stock_quantity}
                </span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Cerrar panel de canales"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Channel Selector Tabs */}
        <div className="border-b border-border/70 bg-muted/20 px-4 py-2">
          <p className="mb-1.5 text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
            Canales del Hub
          </p>
          <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
            {orderedChannels.map((c) => {
              const st = product.channel_states?.find((s) => s.channel_key === c.key);
              const variant = getChannelStatusVariant(st?.sync_status);
              const isSelected = c.key === currentChannel?.key;
              return (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => setSelectedChannelKey(c.key)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                    isSelected
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      variant === "success"
                        ? "bg-emerald-500"
                        : variant === "error"
                        ? "bg-destructive"
                        : "bg-muted-foreground"
                    }`}
                  />
                  <span>{getChannelShortCode(c.key)}</span>
                  <span className="text-[10px] opacity-80">{c.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-16 text-xs text-muted-foreground">
              <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Cargando estado y overrides...
            </div>
          ) : loadError ? (
            <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{loadError}</span>
            </div>
          ) : !currentChannel ? (
            <p className="text-xs text-muted-foreground">No hay canales configurados para esta tienda.</p>
          ) : (
            <div className="space-y-3">
              {/* Live Marketplace State Banner */}
              <div className="rounded-xl border border-border/80 bg-card p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-foreground">
                    Estado en {currentChannel.label}
                  </span>
                  {currentState?.sync_status === "synced" ? (
                    <span className="inline-flex items-center gap-1 rounded bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Sincronizado
                    </span>
                  ) : currentState?.sync_status === "error" ? (
                    <span className="inline-flex items-center gap-1 rounded bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive">
                      <AlertCircle className="h-3.5 w-3.5" /> Error en Marketplace
                    </span>
                  ) : currentState?.sync_status === "omitted" ? (
                    <span className="inline-flex items-center gap-1 rounded bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                      <Info className="h-3.5 w-3.5" /> Omitido por reglas
                    </span>
                  ) : (
                    <span className="rounded bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                      Pendiente de sync
                    </span>
                  )}
                </div>

                {currentState?.sync_status === "synced" && (
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-lg bg-muted/40 p-2">
                      <p className="text-[10px] text-muted-foreground">Precio publicado</p>
                      <p className="font-mono font-semibold text-foreground">
                        {currentState.published_price != null ? `${currentState.published_price.toFixed(2)}€` : "—"}
                      </p>
                    </div>
                    <div className="rounded-lg bg-muted/40 p-2">
                      <p className="text-[10px] text-muted-foreground">Stock publicado</p>
                      <p className="font-mono font-semibold text-foreground">
                        {currentState.published_stock != null ? `${currentState.published_stock} uds` : "—"}
                      </p>
                    </div>
                  </div>
                )}

                {currentState?.sync_status === "error" && currentState.last_sync_error && (
                  <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-2.5 text-xs text-destructive">
                    <p className="font-semibold text-[11px]">Motivo del error devuelto por {currentChannel.label}:</p>
                    <p className="mt-0.5 break-words font-mono text-[11px]">{currentState.last_sync_error}</p>
                  </div>
                )}

                {currentState?.last_synced_at && (
                  <p className="text-[10px] text-muted-foreground">
                    Último reporte del canal: {new Date(currentState.last_synced_at).toLocaleString("es-ES")}
                  </p>
                )}
              </div>

              {/* Override Editor Card */}
              <ChannelOverrideCard
                storeId={storeId}
                product={product}
                channel={currentChannel}
                meta={channelsMeta[currentChannel.key]}
                savedRecord={overrides[currentChannel.key] || null}
                activeReservations={activeReservations}
                canEdit={canEdit}
                onSaved={(updated) => {
                  setOverrides((prev) => {
                    const next = { ...prev };
                    if (updated) next[currentChannel.key] = updated;
                    else delete next[currentChannel.key];
                    return next;
                  });
                  onOverridesUpdated?.();
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
