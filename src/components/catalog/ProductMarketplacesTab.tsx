"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Info, Loader2 } from "lucide-react";
import {
  sortChannelsForProductTab,
  type ChannelOverrideMeta,
  type ProductOverrideRecord,
} from "@/lib/marketplaces/productOverrides";
import type { Product } from "@/types/catalog";
import { ChannelOverrideCard } from "./ChannelOverrideCard";

interface ProductMarketplacesTabProps {
  storeId: string;
  product: Product;
}

export function ProductMarketplacesTab({ storeId, product }: ProductMarketplacesTabProps) {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [overrides, setOverrides] = useState<Record<string, ProductOverrideRecord>>({});
  const [channelsMeta, setChannelsMeta] = useState<Record<string, ChannelOverrideMeta>>({});
  const [activeReservations, setActiveReservations] = useState(0);
  const [canEdit, setCanEdit] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setLoadError(null);

    fetch(`/api/stores/${storeId}/products/${product.id}/overrides`, {
      signal: controller.signal,
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Error al cargar los overrides de canales.");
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
  }, [storeId, product.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12 text-xs text-muted-foreground">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Cargando overrides de marketplaces...
      </div>
    );
  }

  if (loadError) {
    return (
      <div
        role="alert"
        className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
      >
        <AlertCircle className="h-4 w-4 shrink-0" />
        <span>{loadError}</span>
      </div>
    );
  }

  const orderedChannels = sortChannelsForProductTab(channelsMeta);

  return (
    <div className="space-y-3 text-xs">
      {product.product_type === "variable" && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 text-amber-800 dark:text-amber-300">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            Este producto es un <strong>padre variable</strong>. Los feeds y CSVs de marketplaces
            omiten padres variables y publican sus <strong>variaciones</strong> individuales.
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
        <span>
          Los cambios se guardan en Endtropia Hub sin modificar WooCommerce y se aplican en el
          próximo feed o sincronización.
        </span>
        {activeReservations > 0 && (
          <span className="rounded bg-muted px-2 py-0.5 font-mono text-[10px] text-foreground">
            Reservas activas: {activeReservations} uds
          </span>
        )}
      </div>

      <div className="space-y-3">
        {orderedChannels.map((channel) => (
          <ChannelOverrideCard
            key={channel.key}
            storeId={storeId}
            product={product}
            channel={channel}
            meta={channelsMeta[channel.key]}
            savedRecord={overrides[channel.key] ?? null}
            activeReservations={activeReservations}
            canEdit={canEdit}
            onSaved={(next) => {
              setOverrides((prev) => {
                const copy = { ...prev };
                if (next) copy[channel.key] = next;
                else delete copy[channel.key];
                return copy;
              });
            }}
          />
        ))}
      </div>
    </div>
  );
}
