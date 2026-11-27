"use client";

// Endtropia Hub — Interactive Condition & State Mapper Card
// Maps WooCommerce product condition attributes (e.g. pa_estado) to Mirakl state codes

import { useState } from "react";
import { Sliders, Plus, Trash2, HelpCircle, ChevronDown, ChevronUp } from "lucide-react";
import { findMiraklConditionMapping } from "@/lib/marketplaces/mirakl/offerHelpers";
import type { ConditionMapperCardProps } from "./types";

export function ConditionMapperCard({
  channelLabel = "PcComponentes",
  conditionAttribute,
  conditionMappings,
  detectedConditions,
  officialStates,
  onAttributeChange,
  onMappingChange,
  onRemoveMapping,
  onAddCustomMapping,
  changedFields,
  disabled,
  isOpen = true,
  onToggle,
}: ConditionMapperCardProps) {
  const [customKey, setCustomKey] = useState("");
  const [customCode, setCustomCode] = useState<number>(officialStates[0]?.code ?? 11);

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customKey.trim()) return;
    onAddCustomMapping(customKey.trim(), customCode);
    setCustomKey("");
  };

  const mappedKeys = Object.keys(conditionMappings);
  const mappedLower = new Set(mappedKeys.map((k) => k.trim().toLowerCase()));
  const unmappedDetected = detectedConditions.filter(
    (term) => !mappedLower.has(term.trim().toLowerCase())
  );
  const allConditionKeys = [...mappedKeys, ...unmappedDetected];

  return (
    <div className="rounded-xl border border-border/70 bg-card p-6 space-y-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/60 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Sliders className="h-4 w-4 text-primary" />
            <h3 className="font-semibold text-foreground text-base">Mapeo de Estados y Reacondicionados</h3>
            {!isOpen && (
              <span className="text-xs text-muted-foreground ml-2 hidden sm:inline">
                • Atributo: <code className="bg-muted px-1 py-0.5 rounded text-[11px] font-mono">{conditionAttribute}</code> • {allConditionKeys.length} equivalencias
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Asocia los valores del atributo de tu tienda a los códigos oficiales de estado de {channelLabel}.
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
        <div className="space-y-5 pt-1">
          {/* Attribute Name Input */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              Atributo WooCommerce que define el estado
            </label>
            <div className="flex gap-3 items-center">
              <input
                type="text"
                disabled={disabled}
                value={conditionAttribute}
                onChange={(e) => onAttributeChange(e.target.value.trim())}
                placeholder="pa_estado"
                className={`max-w-xs min-h-[40px] rounded-xl border px-3 py-2 text-xs font-mono text-foreground focus:border-primary focus:outline-none ${
                  changedFields?.has("condition_attribute")
                    ? "border-primary bg-primary/[0.04] ring-1 ring-primary/30"
                    : "border-border/70 bg-background"
                }`}
              />
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <HelpCircle className="h-3.5 w-3.5 opacity-70" />
                Por defecto suele ser <code className="bg-muted px-1 py-0.5 rounded text-[11px]">pa_estado</code>
              </span>
            </div>
          </div>

          {/* Mapping Rows Table */}
          <div className="space-y-3">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
              Tabla de Equivalencias de Estado
            </label>

            <div className="overflow-hidden rounded-lg border border-border/70 divide-y divide-border/60">
              <div className="grid grid-cols-12 bg-muted/30 px-4 py-2.5 text-xs font-semibold text-muted-foreground">
                <div className="col-span-5">Valor en WooCommerce</div>
                <div className="col-span-6">Código Oficial {channelLabel}</div>
                <div className="col-span-1 text-right">Acción</div>
              </div>

              {allConditionKeys.map((condKey) => {
                const matched = findMiraklConditionMapping(conditionMappings, condKey);
                const isMapped = matched !== null;
                const mappedKey = matched?.key ?? condKey;

                return (
                  <div key={condKey} className="grid grid-cols-12 items-center px-4 py-2.5 text-xs gap-3">
                    <div className="col-span-5 font-medium text-foreground flex items-center gap-2">
                      <span className="truncate">{condKey}</span>
                      {!isMapped && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400">
                          Sin mapear
                        </span>
                      )}
                    </div>

                    <div className="col-span-6">
                      <select
                        disabled={disabled}
                        value={isMapped ? String(matched.code) : ""}
                        onChange={(e) => {
                          const raw = e.target.value;
                          if (!raw) {
                            if (isMapped) onRemoveMapping(mappedKey);
                            return;
                          }
                          onMappingChange(mappedKey, Number(raw));
                        }}
                        className={`w-full rounded-md border px-2.5 py-1.5 text-xs text-foreground focus:border-primary focus:outline-none ${
                          isMapped
                            ? "border-border/70 bg-background"
                            : "border-amber-500/50 bg-amber-500/[0.04]"
                        }`}
                      >
                        <option value="">— Sin mapear (se omite del CSV) —</option>
                        {officialStates.map((st) => (
                          <option key={st.code} value={String(st.code)}>
                            {st.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-span-1 text-right">
                      {isMapped && (
                        <button
                          type="button"
                          disabled={disabled}
                          onClick={() => onRemoveMapping(mappedKey)}
                          title="Eliminar mapeo"
                          className="p-1 text-muted-foreground hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Add Custom Term Form */}
          <form onSubmit={handleAddCustom} className="flex flex-wrap items-center gap-3 pt-2">
            <input
              type="text"
              disabled={disabled}
              placeholder="Añadir valor personalizado (ej: Grado A)..."
              value={customKey}
              onChange={(e) => setCustomKey(e.target.value)}
              className="rounded-lg border border-border/70 bg-background px-3 py-1.5 text-xs text-foreground focus:border-primary focus:outline-none min-w-[200px]"
            />
            <select
              disabled={disabled}
              value={customCode}
              onChange={(e) => setCustomCode(Number(e.target.value))}
              className="rounded-lg border border-border/70 bg-background px-3 py-1.5 text-xs text-foreground focus:border-primary focus:outline-none"
            >
              {officialStates.map((st) => (
                <option key={st.code} value={st.code}>
                  {st.label}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={disabled || !customKey.trim()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary text-secondary-foreground text-xs font-medium hover:bg-secondary/80 disabled:opacity-50 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              Añadir mapeo
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
