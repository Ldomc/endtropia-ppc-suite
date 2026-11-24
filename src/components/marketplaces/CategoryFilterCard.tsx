"use client";

// Endtropia Hub — Marketplace Category Filter Card
// Configures catalog category publishing filters (All, Include Only, or Exclude)

import { useEffect, useState, useMemo } from "react";
import { Filter, Search, Check, ChevronDown, ChevronUp, Layers, CheckSquare, Square } from "lucide-react";
import { formatCategoryBreadcrumb } from "@/lib/marketplaces/mirakl/categoryTree";
import type { CategoryFilterCardProps, StoreCategoryItem } from "./types";

export function CategoryFilterCard({
  categoryFilterMode,
  selectedCategories,
  onChange,
  storeId,
  disabled,
  isOpen = false,
  onToggle,
}: CategoryFilterCardProps) {
  const [categories, setCategories] = useState<StoreCategoryItem[]>([]);
  const [isLoadingCats, setIsLoadingCats] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSubcategories, setShowSubcategories] = useState(false);

  useEffect(() => {
    if (!isOpen || categories.length > 0) return;
    let cancelled = false;
    async function loadCategories() {
      setIsLoadingCats(true);
      try {
        const res = await fetch(`/api/stores/${storeId}/categories`);
        if (res.ok) {
          const json = await res.json();
          if (!cancelled && Array.isArray(json.categories)) {
            setCategories(json.categories);
          }
        }
      } catch {
        // Silent error
      } finally {
        if (!cancelled) setIsLoadingCats(false);
      }
    }
    loadCategories();
    return () => {
      cancelled = true;
    };
  }, [isOpen, storeId, categories.length]);

  const categoryById = useMemo(
    () => new Map(categories.map((c) => [String(c.id), c])),
    [categories]
  );

  const filteredCategories = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (q) {
      return categories.filter(
        (c) => c.name.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q) || String(c.id).includes(q)
      );
    }
    if (showSubcategories) return categories;
    return categories.filter(
      (c) =>
        !c.parent_id ||
        c.parent_id === 0 ||
        !categoryById.has(String(c.parent_id)) ||
        selectedCategories.includes(String(c.id))
    );
  }, [categories, searchQuery, showSubcategories, categoryById, selectedCategories]);

  const isSelected = (id: number | string) => selectedCategories.includes(String(id));

  const toggleCategory = (id: number | string) => {
    const idStr = String(id);
    const next = isSelected(idStr)
      ? selectedCategories.filter((c) => c !== idStr)
      : [...selectedCategories, idStr];
    onChange({ selected_categories: next });
  };

  const selectAllFiltered = () => {
    const idsToAdd = filteredCategories.map((c) => String(c.id));
    const combined = Array.from(new Set([...selectedCategories, ...idsToAdd]));
    onChange({ selected_categories: combined });
  };

  const deselectAllFiltered = () => {
    const idsToRemove = new Set(filteredCategories.map((c) => String(c.id)));
    const remaining = selectedCategories.filter((id) => !idsToRemove.has(id));
    onChange({ selected_categories: remaining });
  };

  const summaryText =
    categoryFilterMode === "all"
      ? "Todas las categorías del catálogo"
      : categoryFilterMode === "include"
      ? `Solo ${selectedCategories.length} categorías seleccionadas`
      : `Excepto ${selectedCategories.length} categorías excluidas`;

  return (
    <div className="rounded-xl border border-border/70 bg-card p-6 space-y-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-primary" />
            <h3 className="font-semibold text-foreground text-base">Filtro de Categorías a Publicar</h3>
            {!isOpen && (
              <span className="text-xs text-muted-foreground ml-2 hidden sm:inline">• {summaryText}</span>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Elige qué familias de productos se exportan (marcar o excluir una categoría padre aplica automáticamente a sus subcategorías).
          </p>
        </div>

        {onToggle && (
          <button
            type="button"
            onClick={onToggle}
            className="inline-flex items-center gap-1 self-start sm:self-center rounded-lg border border-border/70 px-2.5 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            {isOpen ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                <span>Ocultar</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                <span>Ver</span>
              </>
            )}
          </button>
        )}
      </div>

      {isOpen && (
        <div className="space-y-5">
          {/* Radio Mode Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                mode: "all" as const,
                title: "Todo el catálogo",
                desc: "Publica todas las categorías sin filtros adicionales.",
              },
              {
                mode: "include" as const,
                title: "Solo seleccionadas",
                desc: "Solo publica ofertas pertenecientes a las categorías marcadas.",
              },
              {
                mode: "exclude" as const,
                title: "Excluir seleccionadas",
                desc: "Publica todo excepto las ofertas de las categorías marcadas.",
              },
            ].map((opt) => (
              <button
                key={opt.mode}
                type="button"
                disabled={disabled}
                onClick={() => onChange({ category_filter_mode: opt.mode })}
                className={`flex flex-col text-left p-3.5 rounded-lg border transition-all cursor-pointer ${
                  categoryFilterMode === opt.mode
                    ? "border-primary/50 bg-primary/10 text-foreground ring-1 ring-primary/30"
                    : "border-border/60 bg-muted/20 hover:bg-muted/40 text-muted-foreground"
                }`}
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <span className="text-xs font-semibold text-foreground">{opt.title}</span>
                  {categoryFilterMode === opt.mode && <Check className="h-3.5 w-3.5 text-primary" />}
                </div>
                <span className="text-[11px] leading-relaxed text-muted-foreground">{opt.desc}</span>
              </button>
            ))}
          </div>

          {/* Category Selector List when mode != 'all' */}
          {categoryFilterMode !== "all" && (
            <div className="rounded-lg border border-border/70 bg-muted/10 p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs font-medium text-foreground">
                    Categorías de la tienda ({selectedCategories.length} de {categories.length} seleccionadas)
                  </span>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <label className="inline-flex items-center gap-1 text-[11px] text-muted-foreground cursor-pointer select-none mr-1">
                    <input
                      type="checkbox"
                      checked={showSubcategories}
                      onChange={(e) => setShowSubcategories(e.target.checked)}
                      className="h-3 w-3 rounded border-border text-primary"
                    />
                    Ver subcategorías
                  </label>
                  <button
                    type="button"
                    onClick={selectAllFiltered}
                    className="text-[11px] text-primary hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <CheckSquare className="h-3 w-3" /> Seleccionar visibles
                  </button>
                  <span className="text-muted-foreground/40">•</span>
                  <button
                    type="button"
                    onClick={deselectAllFiltered}
                    className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-1 cursor-pointer"
                  >
                    <Square className="h-3 w-3" /> Deseleccionar visibles
                  </button>
                </div>
              </div>

              {/* Search Bar */}
              <div className="relative">
                <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Buscar categoría por nombre, slug o ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 rounded-md border border-border/70 bg-background text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              {/* Category Items Scroll Area */}
              <div className="max-h-56 overflow-y-auto space-y-1 pr-1">
                {isLoadingCats ? (
                  <div className="p-4 text-center text-xs text-muted-foreground">Cargando categorías del catálogo...</div>
                ) : filteredCategories.length === 0 ? (
                  <div className="p-4 text-center text-xs text-muted-foreground">
                    {categories.length === 0
                      ? "No se han detectado categorías en el catálogo. Asegúrate de sincronizar la tienda primero."
                      : "No se encontraron categorías coincidentes con la búsqueda."}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                    {filteredCategories.map((cat) => {
                      const checked = isSelected(cat.id);
                      const isSub = cat.parent_id != null && cat.parent_id !== 0 && categoryById.has(String(cat.parent_id));
                      const displayLabel = isSub ? formatCategoryBreadcrumb(cat, categoryById) : cat.name;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => toggleCategory(cat.id)}
                          className={`flex items-center justify-between p-2 rounded border text-left transition-colors cursor-pointer text-xs ${
                            checked
                              ? "bg-primary/10 border-primary/40 text-foreground font-medium"
                              : "bg-background/60 border-border/50 text-muted-foreground hover:bg-muted/40"
                          }`}
                        >
                          <div className="truncate mr-2">
                            <span className="block truncate" title={displayLabel}>{displayLabel}</span>
                            <span className="text-[10px] text-muted-foreground block truncate">ID: {cat.id}</span>
                          </div>
                          <span className="text-[10px] bg-muted px-1.5 py-0.5 rounded text-muted-foreground shrink-0">
                            {cat.product_count ?? 0}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
