"use client";

import { useState } from "react";
import type { Product, ProductStatus } from "@/types/catalog";
import { CatalogMobileCard } from "./CatalogMobileCard";
import { CatalogTableRow } from "./CatalogTableRow";
import { ProductChannelDrawer } from "./ProductChannelDrawer";
import { ProductDetailDialog } from "./ProductDetailDialog";

interface CatalogTableProps {
  storeId: string;
  products: Product[];
  onUpdateProduct: (
    productId: string,
    patch: {
      title?: string;
      regular_price?: number;
      sale_price?: number | null;
      stock_quantity?: number;
      status?: ProductStatus;
    }
  ) => Promise<boolean>;
  onRefresh?: () => void;
}

export function CatalogTable({ storeId, products, onUpdateProduct, onRefresh }: CatalogTableProps) {
  const [savingId, setSavingId] = useState<string | null>(null);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState<boolean>(false);

  // Channel Drawer State
  const [channelDrawerProduct, setChannelDrawerProduct] = useState<Product | null>(null);
  const [selectedChannelKey, setSelectedChannelKey] = useState<string | null>(null);
  const [isChannelDrawerOpen, setIsChannelDrawerOpen] = useState<boolean>(false);

  function handleOpenDetail(p: Product) {
    setDetailProduct(p);
    setIsDetailOpen(true);
  }

  function handleOpenChannelDrawer(p: Product, channelKey?: string) {
    setChannelDrawerProduct(p);
    setSelectedChannelKey(channelKey || null);
    setIsChannelDrawerOpen(true);
  }

  return (
    <div className="space-y-3">
      {/* Mobile Card View */}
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
              onOpenDetail={() => handleOpenDetail(p)}
              onOpenChannelDrawer={(channelKey) => handleOpenChannelDrawer(p, channelKey)}
              onSave={async (patch) => {
                setSavingId(p.id);
                await onUpdateProduct(p.id, patch);
                setSavingId(null);
              }}
            />
          ))
        )}
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block overflow-hidden rounded-lg border border-border/70 bg-card shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-muted/30 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="py-2.5 pl-4 pr-2 w-12">Img</th>
                <th className="px-3 py-2.5">Producto & Identificadores</th>
                <th className="px-3 py-2.5 text-center">Estado</th>
                <th className="px-3 py-2.5 text-center min-w-[140px]">Canales</th>
                <th className="px-3 py-2.5 text-right w-24">Stock</th>
                <th className="px-3 py-2.5 text-right w-28">Precio Base</th>
                <th className="px-3 py-2.5 text-right w-28">Oferta</th>
                <th className="py-2.5 pl-2 pr-4 text-center w-24">Sync</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {products.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-muted-foreground">
                    No se encontraron productos con los filtros seleccionados.
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <CatalogTableRow
                    key={p.id}
                    product={p}
                    isSaving={savingId === p.id}
                    onOpenDetail={() => handleOpenDetail(p)}
                    onOpenChannelDrawer={(channelKey) => handleOpenChannelDrawer(p, channelKey)}
                    onSave={async (patch) => {
                      setSavingId(p.id);
                      await onUpdateProduct(p.id, patch);
                      setSavingId(null);
                    }}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Full Product Detail Dialog */}
      <ProductDetailDialog
        storeId={storeId}
        product={detailProduct}
        open={isDetailOpen}
        onOpenChange={(open) => {
          setIsDetailOpen(open);
          if (!open) setDetailProduct(null);
        }}
        onSave={async (patch) => {
          if (!detailProduct) return;
          setSavingId(detailProduct.id);
          const ok = await onUpdateProduct(detailProduct.id, patch);
          setSavingId(null);
          if (ok) {
            setDetailProduct((prev) => (prev ? { ...prev, ...patch } : null));
          }
        }}
        isSaving={savingId === detailProduct?.id}
      />

      {/* Dedicated Channel State & Overrides Drawer */}
      <ProductChannelDrawer
        storeId={storeId}
        product={channelDrawerProduct}
        initialChannelKey={selectedChannelKey}
        open={isChannelDrawerOpen}
        onClose={() => {
          setIsChannelDrawerOpen(false);
          setChannelDrawerProduct(null);
          setSelectedChannelKey(null);
        }}
        onOverridesUpdated={onRefresh}
      />
    </div>
  );
}
