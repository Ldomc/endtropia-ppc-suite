"use client";

// Endtropia Hub — Category Commissions, Margins & Optional Canon Card
// Configures specific percentage markups (and optional digital levy canon) per WooCommerce category

import { useState, useEffect, useMemo } from "react";
import { Tags, Plus, HelpCircle, ChevronDown, ChevronUp } from "lucide-react";
import { formatCategoryBreadcrumb } from "@/lib/marketplaces/mirakl/categoryTree";
import { CategoryMarginsTable } from "./CategoryMarginsTable";
import type { CategoryCommissionsCardProps, CategoryMarginEntry, StoreCategoryItem } from "./types";

export function CategoryCommissionsCard({
  categoryMargins = {},
  defaultMarkupPct,
  supportsCanon = false,
  storeId,
  onChange,
  disabled,
  isOpen = true,
  onToggle,
}: CategoryCommissionsCardProps) {
  const [categories, setCategories] = useState<StoreCategoryItem[]>([]);
  const [selectedCatName, setSelectedCatName] = useState("");
  const [newRate, setNewRate] = useState<number>(7);
  const [refurbRate, setRefurbRate] = useState<number>(9);
  const [canonRate, setCanonRate] = useState<string>("");
  const [showSubcategories, setShowSubcategories] = useState(false);

  useEffect(() => {
    if (!isOpen || categories.length > 0) return;
    let cancelled = false;
    async function loadCategories() {
      try {
        const res = await fetch(`/api/stores/${storeId}/categories`);
        if (res.ok) {
          const json = await res.json();
          if (!cancelled && Array.isArray(json.categories)) setCategories(json.categories);
        }
      } catch {
        // Silent error
      }
    }
    loadCategories();
    return () => { cancelled = true; };
  }, [isOpen, storeId, categories.length]);

  const configuredCategoryNames = Object.keys(categoryMargins);
  const categoryById = useMemo(() => new Map(categories.map((c) => [String(c.id), c])), [categories]);
  const availableCategories = useMemo(() => {
    const unconfigured = categories.filter((c) => !configuredCategoryNames.includes(c.name));
    if (showSubcategories) return unconfigured;
    return unconfigured.filter((c) => !c.parent_id || c.parent_id === 0 || !categoryById.has(String(c.parent_id)));
  }, [categories, configuredCategoryNames, showSubcategories, categoryById]);

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCatName) return;
    const entry: CategoryMarginEntry = {
      rate_new: Number(newRate) || 0,
      rate_refurbished: Number(refurbRate) || 0,
    };
    const parsedCanon = Number(canonRate.replace(",", "."));
    if (supportsCanon && canonRate.trim() !== "" && Number.isFinite(parsedCanon) && parsedCanon >= 0) {
      entry.canon_eur = parsedCanon;
    }
    onChange({ ...categoryMargins, [selectedCatName]: entry });
    setSelectedCatName("");
    setCanonRate("");
  };

  const handleUpdateRule = (
    catName: string,
    field: "rate_new" | "rate_refurbished" | "canon_eur",
    val: number | undefined
  ) => {
    const existing = categoryMargins[catName] || { rate_new: defaultMarkupPct };
    if (field === "canon_eur") {
      const nextEntry = { ...existing };
      if (val === undefined) delete nextEntry.canon_eur;
      else nextEntry.canon_eur = val;
      onChange({ ...categoryMargins, [catName]: nextEntry });
      return;
    }
    onChange({ ...categoryMargins, [catName]: { ...existing, [field]: Number(val) || 0 } });
  };

  const handleRemoveRule = (catName: string) => {
    const next = { ...categoryMargins };
    delete next[catName];
    onChange(next);
  };

  return (
    <div className="rounded-xl border border-border/70 bg-card p-6 space-y-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Tags className="h-4 w-4 text-primary" />
            <h3 className="font-semibold text-foreground text-base">
              {supportsCanon ? "Comisiones y Canon por Categoría" : "Comisiones y Márgenes por Categoría"}
            </h3>
            {!isOpen && (
              <span className="text-xs text-muted-foreground ml-2 hidden sm:inline">
                • {configuredCategoryNames.length} categorías configuradas • Fallback: +{defaultMarkupPct}%
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            {supportsCanon
              ? "Ajusta comisiones (Nuevo vs Reacondicionado) y opcionalmente el canon digital (€) por categoría."
              : "Ajusta márgenes diferenciados (Nuevo vs Reacondicionado) para cada categoría de tu tienda."}
          </p>
        </div>

        {onToggle && (
          <button
            type="button"
            onClick={onToggle}
            className="inline-flex items-center gap-1 self-start sm:self-center rounded-lg border border-border/70 px-2.5 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            {isOpen ? <><ChevronUp className="h-3.5 w-3.5" /><span>Ocultar</span></> : <><ChevronDown className="h-3.5 w-3.5" /><span>Ver</span></>}
          </button>
        )}
      </div>

      {isOpen && (
        <div className="space-y-5 pt-1">
          <div className="flex items-start gap-2.5 rounded-lg bg-primary/5 border border-primary/20 p-3 text-xs text-muted-foreground">
            <HelpCircle className="h-4 w-4 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-foreground">Herencia Padre → Subcategorías + Comisión neta</p>
              <p className="mt-0.5 text-[11px]">
                Las reglas de una categoría padre se heredan automáticamente a sus subcategorías (<code>PVP / (1 - %)</code>).
                Una regla en subcategoría tiene prioridad. Sin regla, aplica <strong>{defaultMarkupPct}%</strong>
                {supportsCanon ? " (y el canon por defecto del canal)" : ""}.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleAddRule}
            className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3.5 rounded-lg border border-border/60 bg-muted/20 items-end"
          >
            <div className={`${supportsCanon ? "sm:col-span-5" : "sm:col-span-5"} space-y-1`}>
              <div className="flex items-center justify-between gap-2">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase">Categoría</label>
                <label className="inline-flex items-center gap-1 text-[10px] text-muted-foreground cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={showSubcategories}
                    onChange={(e) => setShowSubcategories(e.target.checked)}
                    className="h-3 w-3 rounded border-border text-primary"
                  />
                  Ver subcategorías
                </label>
              </div>
              <select
                disabled={disabled || availableCategories.length === 0}
                value={selectedCatName}
                onChange={(e) => setSelectedCatName(e.target.value)}
                className="w-full rounded-md border border-border/70 bg-background px-2.5 py-1.5 text-xs text-foreground focus:border-primary focus:outline-none"
              >
                <option value="">
                  {availableCategories.length === 0 ? "Todas configuradas" : "— Seleccionar categoría —"}
                </option>
                {availableCategories.map((c) => {
                  const label = showSubcategories ? formatCategoryBreadcrumb(c, categoryById) : c.name;
                  return (
                    <option key={c.id} value={c.name}>
                      {label} {c.product_count != null ? `(${c.product_count} refs)` : ""}
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="sm:col-span-2 space-y-1">
              <label className="text-[11px] font-semibold text-muted-foreground uppercase">% Nuevo</label>
              <div className="relative">
                <input
                  type="number" step="0.1" min="0" max="95" disabled={disabled}
                  value={newRate} onChange={(e) => setNewRate(Number(e.target.value))}
                  className="w-full rounded-md border border-border/70 bg-background px-2.5 py-1.5 text-xs text-foreground pr-6 font-mono focus:border-primary focus:outline-none"
                />
                <span className="absolute right-2 top-1.5 text-[11px] text-muted-foreground">%</span>
              </div>
            </div>

            <div className={`${supportsCanon ? "sm:col-span-2" : "sm:col-span-4"} space-y-1`}>
              <label className="text-[11px] font-semibold text-muted-foreground uppercase">% Reacond.</label>
              <div className="relative">
                <input
                  type="number" step="0.1" min="0" max="95" disabled={disabled}
                  value={refurbRate} onChange={(e) => setRefurbRate(Number(e.target.value))}
                  className="w-full rounded-md border border-border/70 bg-background px-2.5 py-1.5 text-xs text-foreground pr-6 font-mono focus:border-primary focus:outline-none"
                />
                <span className="absolute right-2 top-1.5 text-[11px] text-muted-foreground">%</span>
              </div>
            </div>

            {supportsCanon && (
              <div className="sm:col-span-2 space-y-1">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase">Canon (€)</label>
                <div className="relative">
                  <input
                    type="number" step="0.01" min="0" max="500" disabled={disabled}
                    placeholder="Auto"
                    value={canonRate} onChange={(e) => setCanonRate(e.target.value)}
                    className="w-full rounded-md border border-border/70 bg-background px-2.5 py-1.5 text-xs text-foreground pr-5 font-mono focus:border-primary focus:outline-none"
                  />
                  <span className="absolute right-2 top-1.5 text-[11px] text-muted-foreground">€</span>
                </div>
              </div>
            )}

            <div className="sm:col-span-1">
              <button
                type="submit"
                disabled={disabled || !selectedCatName}
                title="Añadir regla de categoría"
                aria-label="Añadir regla de categoría"
                className="w-full h-8 inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-medium disabled:opacity-50 transition-colors cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </form>

          <CategoryMarginsTable
            categoryMargins={categoryMargins}
            defaultMarkupPct={defaultMarkupPct}
            supportsCanon={supportsCanon}
            disabled={disabled}
            onUpdateRule={handleUpdateRule}
            onRemoveRule={handleRemoveRule}
          />
        </div>
      )}
    </div>
  );
}
