"use client";

import { useState } from "react";
import Image from "next/image";
import { AlertCircle, CheckCircle2, ExternalLink, Loader2, Package } from "lucide-react";
import type { Product } from "@/types/catalog";
import { CatalogMobileCard } from "./CatalogMobileCard";

interface CatalogTableProps {
  products: Product[];
  onUpdateProduct: (
    productId: string,
    patch: { regular_price?: number; sale_price?: number | null; stock_quantity?: number; status?: string }
  ) => Promise<boolean>;
}

export function CatalogTable({ products, onUpdateProduct }: CatalogTableProps) {
  const [savingId, setSavingId] = useState<string | null>(null);

  return (
    <div className="space-y-3">
      {/* Mobile Card View (visible strictly on mobile screens) */}
      <div className="md:hidden space-y-2.5">
        {products.length === 0 ? (
          <div className="rounded-lg border border-border/70 bg-card p-8 text-center text-xs text-muted-foreground">
            No se encontraron productos con los filtros seleccionados.
          </div>
        ) : (
          products.map((p) => (
            <CatalogMobileCard
              key={`mob-${p.id}`}
              product={p}
              isSaving={savingId === p.id}
              onSave={async (patch) => {
                setSavingId(p.id);
                await onUpdateProduct(p.id, patch);
                setSavingId(null);
              }}
            />
          ))
        )}
      </div>

      {/* Desktop Table View (visible on md+ screens) */}
      <div className="hidden md:block overflow-hidden rounded-lg border border-border/70 bg-card shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-muted/30 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="py-2.5 pl-4 pr-2 w-12">Img</th>
                <th className="px-3 py-2.5">Producto & Identificadores</th>
                <th className="px-3 py-2.5 text-center">Estado</th>
                <th className="px-3 py-2.5 text-right w-24">Stock</th>
                <th className="px-3 py-2.5 text-right w-28">Precio Base</th>
                <th className="px-3 py-2.5 text-right w-28">Oferta</th>
                <th className="py-2.5 pl-2 pr-4 text-center w-24">Sync</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-muted-foreground">
                    No se encontraron productos con los filtros seleccionados.
                  </td>
                </tr>
              ) : (
                products.map((p) => {
                  const isSaving = savingId === p.id;
                  return (
                    <CatalogTableRow
                      key={p.id}
                      product={p}
                      isSaving={isSaving}
                      onSave={async (patch) => {
                        setSavingId(p.id);
                        await onUpdateProduct(p.id, patch);
                        setSavingId(null);
                      }}
                    />
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function CatalogTableRow({
  product: p,
  isSaving,
  onSave,
}: {
  product: Product;
  isSaving: boolean;
  onSave: (patch: { regular_price?: number; sale_price?: number | null; stock_quantity?: number; status?: string }) => Promise<void>;
}) {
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
    <tr className="hover:bg-muted/15 transition-colors">
      <td className="py-2.5 pl-4 pr-2">
        {p.image_url ? (
          <div className="relative h-9 w-9 overflow-hidden rounded border border-border bg-muted/40">
            <Image src={p.image_url} alt={p.title} fill sizes="36px" className="object-cover" unoptimized />
          </div>
        ) : (
          <div className="flex h-9 w-9 items-center justify-center rounded border border-border bg-muted/40 text-muted-foreground">
            <Package className="h-4 w-4" />
          </div>
        )}
      </td>

      <td className="px-3 py-2.5">
        <div className="flex items-center gap-1.5 font-medium text-foreground">
          <span className="line-clamp-1 max-w-sm">{p.title}</span>
          {p.product_url && (
            <a href={p.product_url} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground">
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-muted-foreground">
          <span className="font-mono">SKU: {p.sku || "—"}</span>
          {p.ean && <span className="font-mono">EAN: {p.ean}</span>}
          {Boolean(p.attributes?.pa_almacenamiento) && (
            <span className="rounded bg-muted/60 px-1.5 py-0.2 font-mono text-[9px] text-foreground">
              {String(p.attributes.pa_almacenamiento)}
            </span>
          )}
          {Boolean(p.attributes?.pa_color) && (
            <span className="rounded bg-muted/40 px-1.5 py-0.2 text-[9px] text-muted-foreground">
              {String(p.attributes.pa_color)}
            </span>
          )}
        </div>
      </td>

      <td className="px-3 py-2.5 text-center">
        <span
          className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-medium capitalize ${p.status === "publish"
              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
              : "bg-muted text-muted-foreground"
            }`}
        >
          {p.status}
        </span>
        {Boolean(p.attributes?.pa_estado) && (
          <span className="block mt-1 text-[9px] font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 rounded px-1.5 py-0.5 truncate max-w-[90px] mx-auto">
            {String(p.attributes.pa_estado)}
          </span>
        )}
      </td>

      <td className="px-3 py-2.5 text-right">
        <input
          type="number"
          min="0"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          onBlur={handleStockBlur}
          onKeyDown={(e) => e.key === "Enter" && handleStockBlur()}
          disabled={isSaving}
          className="w-16 rounded border border-border bg-background px-1.5 py-1 text-right font-mono text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
        />
      </td>

      <td className="px-3 py-2.5 text-right">
        <div className="relative inline-block w-20">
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
          <span className="pointer-events-none absolute right-1.5 top-1.5 text-[10px] text-muted-foreground">€</span>
        </div>
      </td>

      <td className="px-3 py-2.5 text-right">
        <div className="relative inline-block w-20">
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
          <span className="pointer-events-none absolute right-1.5 top-1.5 text-[10px] text-muted-foreground">€</span>
        </div>
      </td>

      <td className="py-2.5 pl-2 pr-4 text-center">
        {isSaving ? (
          <Loader2 className="mx-auto h-4 w-4 animate-spin text-primary" />
        ) : p.sync_status === "synced" ? (
          <span title="Sincronizado con WooCommerce" className="inline-flex items-center text-emerald-500">
            <CheckCircle2 className="h-4 w-4" />
          </span>
        ) : p.sync_status === "error" ? (
          <span title={p.last_sync_error || "Error de sincronización"} className="inline-flex items-center text-destructive">
            <AlertCircle className="h-4 w-4" />
          </span>
        ) : (
          <span title="Pendiente de sincronización" className="inline-flex items-center text-amber-500">
            <Loader2 className="h-4 w-4 animate-spin" />
          </span>
        )}
      </td>
    </tr>
  );
}
