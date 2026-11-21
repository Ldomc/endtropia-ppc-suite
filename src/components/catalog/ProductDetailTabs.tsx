"use client";

import { ExternalLink, Layers, Tag } from "lucide-react";
import type { Product, ProductStatus } from "@/types/catalog";

export interface GeneralTabProps {
  title: string;
  setTitle: (val: string) => void;
  regularPrice: string;
  setRegularPrice: (val: string) => void;
  salePrice: string;
  setSalePrice: (val: string) => void;
  stock: string;
  setStock: (val: string) => void;
  status: ProductStatus;
  setStatus: (val: ProductStatus) => void;
  productUrl: string | null;
}

export function GeneralTab({
  title,
  setTitle,
  regularPrice,
  setRegularPrice,
  salePrice,
  setSalePrice,
  stock,
  setStock,
  status,
  setStatus,
  productUrl,
}: GeneralTabProps) {
  return (
    <div className="space-y-3.5 text-xs">
      <div>
        <label className="block text-[11px] font-medium text-muted-foreground mb-1">
          Título del Producto (WooCommerce y PIM Maestro)
        </label>
        <textarea
          rows={2}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded-md border border-border bg-background p-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          placeholder="Título del producto..."
        />
        <div className="text-[10px] text-muted-foreground text-right">{title.length} caracteres</div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div>
          <label className="block text-[11px] font-medium text-muted-foreground mb-1">Precio Base (€)</label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={regularPrice}
            onChange={(e) => setRegularPrice(e.target.value)}
            className="w-full rounded-md border border-border bg-background p-2 font-mono text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-muted-foreground mb-1">Precio Oferta (€)</label>
          <input
            type="number"
            step="0.01"
            min="0"
            placeholder="—"
            value={salePrice}
            onChange={(e) => setSalePrice(e.target.value)}
            className="w-full rounded-md border border-border bg-background p-2 font-mono text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-muted-foreground mb-1">Stock Actual</label>
          <input
            type="number"
            min="0"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            className="w-full rounded-md border border-border bg-background p-2 font-mono text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-muted-foreground mb-1">Estado</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as ProductStatus)}
            className="w-full rounded-md border border-border bg-background p-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="publish">Publicado</option>
            <option value="draft">Borrador</option>
            <option value="pending">Pendiente</option>
            <option value="private">Privado</option>
          </select>
        </div>
      </div>

      {productUrl && (
        <div className="pt-2 flex items-center justify-between text-xs border-t border-border/50 text-muted-foreground">
          <span>Enlace en tienda online:</span>
          <a
            href={productUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-primary hover:underline font-medium"
          >
            Abrir en WordPress <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      )}
    </div>
  );
}

export function AttributesTab({ product: p }: { product: Product }) {
  const rawAttrs = (p.attributes || {}) as Record<string, unknown>;
  const categories = Array.isArray(rawAttrs.categories) ? rawAttrs.categories : [];
  const channelEans = (
    rawAttrs.channel_eans && typeof rawAttrs.channel_eans === "object" ? rawAttrs.channel_eans : {}
  ) as Record<string, string>;

  const displayAttrs = Object.entries(rawAttrs).filter(
    ([k]) => !["categories", "channel_eans"].includes(k) && !k.startsWith("_edit_")
  );

  return (
    <div className="space-y-4 text-xs">
      {categories.length > 0 && (
        <div>
          <h4 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 flex items-center gap-1">
            <Tag className="h-3 w-3" /> Categorías WooCommerce
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {categories.map((c: { id: number; name: string }) => (
              <span key={c.id} className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-foreground">
                {c.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {Object.keys(channelEans).length > 0 && (
        <div>
          <h4 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 flex items-center gap-1">
            <Layers className="h-3 w-3" /> EANs Específicos por Marketplace
          </h4>
          <div className="rounded-md border border-border/70 divide-y divide-border/60 font-mono text-[11px]">
            {Object.entries(channelEans).map(([channel, eanVal]) => (
              <div key={channel} className="flex justify-between px-3 py-1.5">
                <span className="text-muted-foreground">{channel}:</span>
                <span className="text-foreground font-semibold">{eanVal}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h4 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
          Atributos Dinámicos de Tienda ({displayAttrs.length})
        </h4>
        {displayAttrs.length === 0 ? (
          <p className="text-muted-foreground text-xs italic">Sin atributos adicionales registrados.</p>
        ) : (
          <div className="rounded-md border border-border/70 divide-y divide-border/60 text-[11px]">
            {displayAttrs.map(([key, val]) => (
              <div key={key} className="flex items-center justify-between px-3 py-1.5">
                <span className="text-muted-foreground font-mono">{key}</span>
                <span className="text-foreground font-medium">{String(val)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function DescriptionTab({ product: p }: { product: Product }) {
  return (
    <div className="space-y-3 text-xs">
      {p.short_description && (
        <div>
          <label className="block text-[11px] font-medium text-muted-foreground mb-1">Descripción Corta</label>
          <div className="rounded-md border border-border/70 bg-muted/20 p-2.5 text-xs text-foreground whitespace-pre-line">
            {p.short_description.replace(/<[^>]*>?/gm, "").trim()}
          </div>
        </div>
      )}
      <div>
        <label className="block text-[11px] font-medium text-muted-foreground mb-1">Descripción Completa</label>
        <div className="rounded-md border border-border/70 bg-muted/20 p-2.5 text-xs text-foreground max-h-60 overflow-y-auto whitespace-pre-line">
          {p.description ? p.description.replace(/<[^>]*>?/gm, "").trim() : "Sin descripción disponible."}
        </div>
      </div>
    </div>
  );
}
