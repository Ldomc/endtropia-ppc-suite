"use client";

// Endtropia Hub — Configured Category Commissions & Optional Canon Table

import { Trash2 } from "lucide-react";
import type { CategoryMarginEntry } from "./types";

interface CategoryMarginsTableProps {
  categoryMargins: Record<string, CategoryMarginEntry>;
  defaultMarkupPct: number;
  supportsCanon?: boolean;
  disabled?: boolean;
  onUpdateRule: (
    catName: string,
    field: "rate_new" | "rate_refurbished" | "canon_eur",
    val: number | undefined
  ) => void;
  onRemoveRule: (catName: string) => void;
}

export function CategoryMarginsTable({
  categoryMargins,
  defaultMarkupPct,
  supportsCanon = false,
  disabled,
  onUpdateRule,
  onRemoveRule,
}: CategoryMarginsTableProps) {
  const configuredCategoryNames = Object.keys(categoryMargins);

  return (
    <div className="space-y-2">
      <div className="overflow-hidden rounded-lg border border-border/70 divide-y divide-border/60">
        <div className="grid grid-cols-12 bg-muted/30 px-4 py-2.5 text-xs font-semibold text-muted-foreground gap-2">
          <div className={supportsCanon ? "col-span-4" : "col-span-6"}>Categoría</div>
          <div className="col-span-2 text-center">% Nuevo</div>
          <div className={supportsCanon ? "col-span-3 text-center" : "col-span-3 text-center"}>
            % Reacond.
          </div>
          {supportsCanon && <div className="col-span-2 text-center">Canon €</div>}
          <div className="col-span-1 text-right">Acción</div>
        </div>

        {configuredCategoryNames.length === 0 ? (
          <div className="p-6 text-center text-xs text-muted-foreground">
            No hay reglas por categoría. Todas las referencias usarán la comisión general de +{defaultMarkupPct}%.
          </div>
        ) : (
          configuredCategoryNames.map((catName) => {
            const rule = categoryMargins[catName] || { rate_new: defaultMarkupPct };
            return (
              <div
                key={catName}
                className="grid grid-cols-12 items-center px-4 py-2 text-xs gap-2"
              >
                <div
                  className={`${supportsCanon ? "col-span-4" : "col-span-6"} font-medium text-foreground truncate`}
                  title={catName}
                >
                  {catName}
                </div>

                <div className="col-span-2 relative">
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="95"
                    disabled={disabled}
                    aria-label={`Comisión Nuevo para ${catName}`}
                    value={rule.rate_new}
                    onChange={(e) => onUpdateRule(catName, "rate_new", Number(e.target.value))}
                    className="w-full text-center rounded border border-border/70 bg-background py-1 text-xs text-foreground pr-5 font-mono focus:border-primary focus:outline-none"
                  />
                  <span className="absolute right-1.5 top-1 text-[10px] text-muted-foreground">%</span>
                </div>

                <div className="col-span-3 relative">
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="95"
                    disabled={disabled}
                    aria-label={`Comisión Reacondicionado para ${catName}`}
                    value={rule.rate_refurbished ?? rule.rate_new}
                    onChange={(e) => onUpdateRule(catName, "rate_refurbished", Number(e.target.value))}
                    className="w-full text-center rounded border border-border/70 bg-background py-1 text-xs text-foreground pr-5 font-mono focus:border-primary focus:outline-none"
                  />
                  <span className="absolute right-1.5 top-1 text-[10px] text-muted-foreground">%</span>
                </div>

                {supportsCanon && (
                  <div className="col-span-2 relative">
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="500"
                      disabled={disabled}
                      aria-label={`Canon digital en euros para ${catName}`}
                      placeholder="Auto"
                      value={rule.canon_eur ?? ""}
                      onChange={(e) => {
                        const raw = e.target.value.trim();
                        onUpdateRule(catName, "canon_eur", raw === "" ? undefined : Math.max(0, Number(raw) || 0));
                      }}
                      className="w-full text-center rounded border border-border/70 bg-background py-1 text-xs text-foreground pr-4 font-mono focus:border-primary focus:outline-none"
                    />
                    <span className="absolute right-1.5 top-1 text-[10px] text-muted-foreground">€</span>
                  </div>
                )}

                <div className="col-span-1 text-right">
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onRemoveRule(catName)}
                    title="Eliminar regla"
                    aria-label={`Eliminar regla de ${catName}`}
                    className="p-1 text-muted-foreground hover:text-red-500 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
