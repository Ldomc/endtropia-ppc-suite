"use client";

import { useState } from "react";
import Image from "next/image";
import { AlertCircle, CheckCircle2, ExternalLink, Loader2, Package } from "lucide-react";
import type { Product, ProductStatus } from "@/types/catalog";
import { ChannelStatePill } from "./ChannelStatePill";

interface CatalogMobileCardProps {
  product: Product;
  isSaving: boolean;
  onOpenDetail?: () => void;
  onOpenChannelDrawer?: (channelKey?: string) => void;
  onSave: (patch: {
    title?: string;
    regular_price?: number;
    sale_price?: number | null;
    stock_quantity?: number;
    status?: ProductStatus;
  }) => Promise<void>;
}

export function CatalogMobileCard({
  product: p,
  isSaving,
  onOpenDetail,
  onOpenChannelDrawer,
  onSave,
}: CatalogMobileCardProps) {
  const [stock, setStock] = useState<string>(String(p.stock_quantity));
  const [regularPrice, setRegularPrice] = useState<string>(Number(p.regular_price).toFixed(2));
  const [salePrice, setSalePrice] = useState<string>(p.sale_price != null ? Number(p.sale_price).toFixed(2) : "");

  async function handleStockBlur() {
    const val = Math.max(0, parseInt(stock, 10) || 0);
    if (val !== p.stock_quantity) {
      await onSave({ stock_quantity: val });
    }
  }

  async function handlePriceBlur() {
    const reg = Math.max(0, parseFloat(regularPrice) || 0);
    const sale = salePrice.trim() !== "" ? Math.max(0, parseFloat(salePrice) || 0) : null;
    if (reg !== Number(p.regular_price) || sale !== p.sale_price) {
      await onSave({ regular_price: reg, sale_price: sale });
    }
  }

  return (
    <div className="rounded-lg border border-border/80 bg-card p-3 shadow-sm space-y-3">
      {/* Header: Img + Title + Status */}
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={onOpenDetail}
          className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md border border-border bg-muted/40 cursor-pointer"
          title="Ver ficha completa"
        >
          {p.image_url ? (
            <Image src={p.image_url} alt={p.title} fill sizes="48px" className="object-cover" unoptimized />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
              <Package className="h-5 w-5" />
            </div>
          )}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-1.5">
            <button
              type="button"
              onClick={onOpenDetail}
              className="text-left line-clamp-2 text-xs font-medium text-foreground leading-snug hover:text-primary transition-colors cursor-pointer"
              title="Ver ficha completa"
            >
              {p.title}
            </button>
            {p.product_url && (
              <a
                href={p.product_url}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 text-muted-foreground hover:text-foreground mt-0.5"
                aria-label="Ver en tienda"
              >
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] text-muted-foreground">
            <span className="font-mono">SKU: {p.sku || "—"}</span>
            {p.ean && <span className="font-mono">EAN: {p.ean}</span>}
            <span
              className={`rounded px-1.5 py-0.2 text-[9px] font-medium capitalize ${
                p.status === "publish"
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {p.status}
            </span>
            {Boolean(p.attributes?.pa_estado) && (
              <span className="rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 px-1.5 py-0.2 text-[9px] font-medium">
                {String(p.attributes.pa_estado)}
              </span>
            )}
            {Boolean(p.attributes?.pa_almacenamiento) && (
              <span className="rounded bg-muted/60 px-1.5 py-0.2 font-mono text-[9px] text-foreground">
                {String(p.attributes.pa_almacenamiento)}
              </span>
            )}
          </div>

          {/* Channel Pills Row */}
          <div className="mt-2 flex flex-wrap items-center gap-1">
            {(p.channel_states && p.channel_states.length > 0) ? (
              p.channel_states.map((st) => (
                <ChannelStatePill
                  key={st.channel_key}
                  channelKey={st.channel_key}
                  state={st}
                  onClick={() => onOpenChannelDrawer?.(st.channel_key)}
                />
              ))
            ) : (
              <button
                type="button"
                onClick={() => onOpenChannelDrawer?.()}
                className="text-[10px] text-muted-foreground hover:text-foreground border border-dashed border-border rounded px-1.5 py-0.5"
              >
                + Canales
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Inputs grid: Stock + Regular Price + Sale Price */}
      <div className="grid grid-cols-3 gap-2 pt-1 border-t border-border/50 text-[11px]">
        <div>
          <label className="block text-[10px] text-muted-foreground font-medium mb-1">
            Stock
          </label>
          <input
            type="number"
            min="0"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            onBlur={handleStockBlur}
            onKeyDown={(e) => e.key === "Enter" && handleStockBlur()}
            disabled={isSaving}
            className="w-full rounded border border-border bg-background px-2 py-1 text-right font-mono text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
          />
        </div>

        <div>
          <label className="block text-[10px] text-muted-foreground font-medium mb-1">
            Precio Base
          </label>
          <div className="relative">
            <input
              type="number"
              step="0.01"
              min="0"
              value={regularPrice}
              onChange={(e) => setRegularPrice(e.target.value)}
              onBlur={handlePriceBlur}
              onKeyDown={(e) => e.key === "Enter" && handlePriceBlur()}
              disabled={isSaving}
              className="w-full rounded border border-border bg-background py-1 pl-1.5 pr-4 text-right font-mono text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
            />
            <span className="pointer-events-none absolute right-1.5 top-1 text-[10px] text-muted-foreground">€</span>
          </div>
        </div>

        <div>
          <label className="block text-[10px] text-muted-foreground font-medium mb-1">
            Oferta
          </label>
          <div className="relative">
            <input
              type="number"
              step="0.01"
              min="0"
              placeholder="—"
              value={salePrice}
              onChange={(e) => setSalePrice(e.target.value)}
              onBlur={handlePriceBlur}
              onKeyDown={(e) => e.key === "Enter" && handlePriceBlur()}
              disabled={isSaving}
              className="w-full rounded border border-border bg-background py-1 pl-1.5 pr-4 text-right font-mono text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
            />
            <span className="pointer-events-none absolute right-1.5 top-1 text-[10px] text-muted-foreground">€</span>
          </div>
        </div>
      </div>

      {/* Sync Status footer in card */}
      <div className="flex items-center justify-between pt-1 border-t border-border/40 text-[10px] text-muted-foreground">
        <span>Estado sincronización</span>
        <div>
          {isSaving ? (
            <span className="inline-flex items-center gap-1 text-primary">
              <Loader2 className="h-3 w-3 animate-spin" /> Guardando...
            </span>
          ) : p.sync_status === "synced" ? (
            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-3 w-3" /> Sincronizado
            </span>
          ) : p.sync_status === "error" ? (
            <span className="inline-flex items-center gap-1 text-destructive">
              <AlertCircle className="h-3 w-3" /> Error sync
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-amber-500">
              <Loader2 className="h-3 w-3 animate-spin" /> Pendiente
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
