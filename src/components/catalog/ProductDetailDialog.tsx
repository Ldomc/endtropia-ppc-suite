"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { AlertCircle, CheckCircle2, Loader2, Package, Save } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Product, ProductStatus } from "@/types/catalog";
import { AttributesTab, DescriptionTab, GeneralTab } from "./ProductDetailTabs";
import { ProductMarketplacesTab } from "./ProductMarketplacesTab";

type DetailTabId = "general" | "attributes" | "description" | "marketplaces";

const DETAIL_TABS: Array<{ id: DetailTabId; label: string }> = [
  { id: "general", label: "General & Precios" },
  { id: "attributes", label: "Atributos & EANs" },
  { id: "description", label: "Descripción" },
  { id: "marketplaces", label: "Marketplaces" },
];

interface ProductDetailDialogProps {
  storeId: string;
  product: Product | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (patch: {
    title?: string;
    regular_price?: number;
    sale_price?: number | null;
    stock_quantity?: number;
    status?: ProductStatus;
  }) => Promise<void>;
  isSaving: boolean;
}

export function ProductDetailDialog({
  storeId,
  product: p,
  open,
  onOpenChange,
  onSave,
  isSaving,
}: ProductDetailDialogProps) {
  const tabIdPrefix = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [activeTab, setActiveTab] = useState<DetailTabId>("general");
  const [title, setTitle] = useState<string>("");
  const [regularPrice, setRegularPrice] = useState<string>("");
  const [salePrice, setSalePrice] = useState<string>("");
  const [stock, setStock] = useState<string>("");
  const [status, setStatus] = useState<ProductStatus>("publish");
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  useEffect(() => {
    if (p) {
      setTitle(p.title || "");
      setRegularPrice(Number(p.regular_price || 0).toFixed(2));
      setSalePrice(p.sale_price != null ? Number(p.sale_price).toFixed(2) : "");
      setStock(String(p.stock_quantity ?? 0));
      setStatus(p.status || "publish");
      setSaveSuccess(false);
    }
  }, [p]);

  useEffect(() => {
    if (!open) setActiveTab("general");
  }, [open]);

  if (!p) return null;

  const rawAttrs = (p.attributes || {}) as Record<string, unknown>;

  function handleTabKeyDown(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") nextIdx = (index + 1) % DETAIL_TABS.length;
    else if (e.key === "ArrowLeft") nextIdx = (index - 1 + DETAIL_TABS.length) % DETAIL_TABS.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = DETAIL_TABS.length - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      const target = tabRefs.current[nextIdx];
      target?.focus();
      target?.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  }

  async function handleSaveChanges() {
    if (!p) return;
    const reg = Math.max(0, parseFloat(regularPrice) || 0);
    const sale = salePrice.trim() !== "" ? Math.max(0, parseFloat(salePrice) || 0) : null;
    const stockQty = Math.max(0, parseInt(stock, 10) || 0);

    await onSave({
      title: title.trim() || p.title,
      regular_price: reg,
      sale_price: sale,
      stock_quantity: stockQty,
      status,
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl w-[95vw] max-h-[90vh] overflow-hidden flex flex-col p-0 gap-0">
        <DialogHeader className="p-4 pb-3 border-b border-border bg-muted/20">
          <div className="flex items-start gap-3">
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md border border-border bg-muted/40">
              {p.image_url ? (
                <Image src={p.image_url} alt={p.title} fill sizes="48px" className="object-cover" unoptimized />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                  <Package className="h-6 w-6" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0 pr-6">
              <div className="flex items-center gap-2">
                <DialogTitle className="text-sm font-semibold truncate text-foreground">
                  Ficha de Producto #{p.woo_product_id}
                </DialogTitle>
                <span
                  className={`rounded px-1.5 py-0.2 text-[10px] font-medium capitalize ${
                    p.status === "publish"
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {p.status}
                </span>
                {Boolean(rawAttrs.pa_estado) && (
                  <span className="rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 px-1.5 py-0.2 text-[10px] font-medium">
                    {String(rawAttrs.pa_estado)}
                  </span>
                )}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground font-mono">
                <span>SKU: {p.sku || "—"}</span>
                {p.ean && <span>EAN: {p.ean}</span>}
                <span className="capitalize text-foreground font-sans">Tipo: {p.product_type}</span>
              </div>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Secciones de la ficha de producto"
            className="flex flex-nowrap overflow-x-auto gap-1.5 mt-3 pt-2 border-t border-border/60"
          >
            {DETAIL_TABS.map((tab, idx) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  id={`${tabIdPrefix}-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative shrink-0 px-3 py-1.5 text-xs rounded-t-md font-medium border-b-2 transition-colors ${
                    selected
                      ? "border-primary bg-primary/10 text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </DialogHeader>

        <div
          role="tabpanel"
          aria-labelledby={`${tabIdPrefix}-tab-${activeTab}`}
          className="flex-1 overflow-y-auto p-4 space-y-4"
        >
          {activeTab === "general" && (
            <GeneralTab
              title={title}
              setTitle={setTitle}
              regularPrice={regularPrice}
              setRegularPrice={setRegularPrice}
              salePrice={salePrice}
              setSalePrice={setSalePrice}
              stock={stock}
              setStock={setStock}
              status={status}
              setStatus={setStatus}
              productUrl={p.product_url}
            />
          )}

          {activeTab === "attributes" && <AttributesTab product={p} />}

          {activeTab === "description" && <DescriptionTab product={p} />}

          {activeTab === "marketplaces" && (
            <ProductMarketplacesTab key={p.id} storeId={storeId} product={p} />
          )}
        </div>

        <div className="p-3 border-t border-border bg-muted/10 flex items-center justify-between">
          <div className="text-[11px] flex items-center gap-1.5">
            {isSaving ? (
              <span className="inline-flex items-center gap-1 text-primary">
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Guardando y sincronizando con WooCommerce...
              </span>
            ) : saveSuccess ? (
              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                <CheckCircle2 className="h-3.5 w-3.5" /> Cambios guardados correctamente
              </span>
            ) : p.sync_status === "error" ? (
              <span className="inline-flex items-center gap-1 text-destructive">
                <AlertCircle className="h-3.5 w-3.5" /> Error: {p.last_sync_error}
              </span>
            ) : (
              <span className="text-muted-foreground font-mono">v{p.version} • Sync: {p.sync_status}</span>
            )}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="px-3 py-1.5 rounded-md border border-border text-xs text-muted-foreground hover:text-foreground"
            >
              Cerrar
            </button>
            {activeTab !== "marketplaces" && (
              <button
                type="button"
                onClick={handleSaveChanges}
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-primary text-primary-foreground text-xs font-medium shadow-sm hover:opacity-90 disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                {isSaving ? "Guardando..." : "Guardar Ficha"}
              </button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
