"use client";

// Endtropia Hub — Hierarchical Google Product Category Mapper Card

import { useEffect, useState } from "react";
import { FolderTree, Plus, Trash2 } from "lucide-react";
import { buildCategoryHierarchyIndex, formatCategoryBreadcrumb } from "@/lib/marketplaces/shared/categoryTree";
import type { StoreCategoryItem } from "./types";

interface CategoryGoogleCategoryCardProps {
  storeId: string;
  categoryGoogleCategories: Record<string, string>;
  defaultGoogleCategory: string;
  disabled?: boolean;
  onChange: (next: Record<string, string>) => void;
}

export function CategoryGoogleCategoryCard({
  storeId,
  categoryGoogleCategories,
  defaultGoogleCategory,
  disabled,
  onChange,
}: CategoryGoogleCategoryCardProps) {
  const [categories, setCategories] = useState<StoreCategoryItem[]>([]);
  const [selectedCatId, setSelectedCatId] = useState("");
  const [googleValue, setGoogleValue] = useState("");

  useEffect(() => {
    fetch(`/api/stores/${storeId}/categories`)
      .then((r) => (r.ok ? r.json() : { categories: [] }))
      .then((d) => setCategories(d.categories ?? []))
      .catch(() => {});
  }, [storeId]);

  const { byId } = buildCategoryHierarchyIndex(categories);
  const configuredEntries = Object.entries(categoryGoogleCategories);

  const handleAdd = () => {
    const cleanVal = googleValue.trim();
    if (!selectedCatId || !cleanVal) return;
    onChange({ ...categoryGoogleCategories, [selectedCatId]: cleanVal });
    setSelectedCatId("");
    setGoogleValue("");
  };

  return (
    <div className="rounded-2xl border border-border/80 bg-card p-6 space-y-4 shadow-sm text-xs">
      <div>
        <div className="flex items-center gap-2">
          <FolderTree className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Google Product Category por Categoría</h3>
        </div>
        <p className="text-muted-foreground mt-0.5">
          Las subcategorías heredan automáticamente la regla de su padre. Si no hay regla, usa la global (
          <code>{defaultGoogleCategory || "vacía"}</code>).
        </p>
      </div>

      {configuredEntries.length > 0 && (
        <div className="divide-y divide-border/50 rounded-xl border border-border/70">
          {configuredEntries.map(([catKey, val]) => {
            const cat = byId.get(catKey);
            const label = cat ? formatCategoryBreadcrumb(cat, byId) : `Categoría #${catKey}`;
            return (
              <div key={catKey} className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
                <span className="font-medium text-foreground">{label}</span>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    disabled={disabled}
                    value={val}
                    onChange={(e) => onChange({ ...categoryGoogleCategories, [catKey]: e.target.value })}
                    className="w-56 min-h-[34px] rounded-lg border border-border/80 bg-background px-2.5"
                  />
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      const next = { ...categoryGoogleCategories };
                      delete next[catKey];
                      onChange(next);
                    }}
                    className="p-1.5 text-muted-foreground hover:text-red-500 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <select
          disabled={disabled}
          value={selectedCatId}
          onChange={(e) => setSelectedCatId(e.target.value)}
          className="flex-1 min-w-[180px] min-h-[36px] rounded-xl border border-border/80 bg-background px-2.5"
        >
          <option value="">Selecciona categoría WooCommerce...</option>
          {categories.map((c) => (
            <option key={c.id} value={String(c.id)}>
              {formatCategoryBreadcrumb(c, byId)}
            </option>
          ))}
        </select>
        <input
          type="text"
          disabled={disabled}
          value={googleValue}
          onChange={(e) => setGoogleValue(e.target.value)}
          placeholder="Ej. 267 o Mobile Phones"
          className="w-56 min-h-[36px] rounded-xl border border-border/80 bg-background px-3"
        />
        <button
          type="button"
          disabled={disabled || !selectedCatId || !googleValue.trim()}
          onClick={handleAdd}
          className="min-h-[36px] px-3 rounded-xl bg-primary/10 text-primary border border-primary/30 font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Añadir</span>
        </button>
      </div>
    </div>
  );
}
