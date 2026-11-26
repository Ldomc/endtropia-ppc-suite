"use client";

// Endtropia Hub — KuantoKusta Dynamic Condition Mapper Card (pa_estado -> XML <condition> & Nuevo/Reacond.)
// Strictly displays real in-stock pa_estado terms (zero hardcoded ghost states, case-insensitive matching)

import { AlertTriangle, Tags, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  findKkConditionRuleCaseInsensitive,
  KK_CONDITION_PRESETS,
  type KuantoKustaConditionRule,
} from "@/lib/marketplaces/kuantokusta/types";

interface KuantoKustaConditionMapperCardProps {
  conditionAttribute: string;
  detectedConditions: string[];
  mappings: Record<string, KuantoKustaConditionRule>;
  onAttributeChange: (attr: string) => void;
  onMappingsChange: (nextMappings: Record<string, KuantoKustaConditionRule>) => void;
  disabled?: boolean;
  isOpen?: boolean;
}

export function KuantoKustaConditionMapperCard({
  conditionAttribute,
  detectedConditions,
  mappings,
  onAttributeChange,
  onMappingsChange,
  disabled,
  isOpen = true,
}: KuantoKustaConditionMapperCardProps) {
  const detectedLowerSet = new Set(detectedConditions.map((t) => t.trim().toLowerCase()));
  const orphanKeys = Object.keys(mappings).filter((k) => !detectedLowerSet.has(k.trim().toLowerCase()));
  const unmappedCount = detectedConditions.filter(
    (t) => !findKkConditionRuleCaseInsensitive(mappings, t)
  ).length;

  const updateTermRule = (term: string, nextRule: KuantoKustaConditionRule | null) => {
    const next: Record<string, KuantoKustaConditionRule> = {};
    const targetLower = term.trim().toLowerCase();
    for (const [k, v] of Object.entries(mappings)) {
      if (k.trim().toLowerCase() !== targetLower) next[k] = v;
    }
    if (nextRule) next[term] = nextRule;
    onMappingsChange(next);
  };

  const handleCleanOrphans = () => {
    const cleaned: Record<string, KuantoKustaConditionRule> = {};
    for (const term of detectedConditions) {
      const found = findKkConditionRuleCaseInsensitive(mappings, term);
      if (found) cleaned[term] = found.rule;
    }
    onMappingsChange(cleaned);
  };

  return (
    <div className="rounded-2xl border border-border/80 bg-card overflow-hidden shadow-sm">
      <div className="px-6 py-4 flex flex-wrap items-center gap-2">
        <Tags className="h-4 w-4 text-primary" />
        <h2 className="text-sm font-semibold text-foreground">
          Mapeo de Estados ({conditionAttribute}) &amp; Tarifa Nuevo/Reacond.
        </h2>
        <Badge variant="outline" className="text-[11px]">
          {detectedConditions.length} reales en stock
        </Badge>
        {unmappedCount > 0 && (
          <Badge variant="outline" className="text-[11px] bg-amber-500/10 text-amber-600 border-amber-500/30">
            {unmappedCount} sin mapear
          </Badge>
        )}
      </div>

      {isOpen && (
        <div className="px-5 pb-5 pt-2 border-t border-border/50 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <p className="text-muted-foreground">
              Mostrando únicamente estados en productos con stock &gt; 0. Los estados sin mapear se omiten del XML.
            </p>
            <div className="flex items-center gap-3">
              {orphanKeys.length > 0 && (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={handleCleanOrphans}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-medium hover:bg-amber-500/20 cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" />
                  Limpiar {orphanKeys.length} obsoletos
                </button>
              )}
              <label className="inline-flex items-center gap-2">
                <span className="text-muted-foreground font-medium">Atributo:</span>
                <input
                  type="text"
                  value={conditionAttribute}
                  disabled={disabled}
                  onChange={(e) => onAttributeChange(e.target.value)}
                  className="w-28 rounded-md border border-border/70 bg-background px-2 py-1 text-xs font-mono"
                />
              </label>
            </div>
          </div>

          {detectedConditions.length === 0 ? (
            <div className="text-xs text-muted-foreground text-center py-4 border border-dashed border-border/70 rounded-lg">
              No se detectaron valores de {conditionAttribute} en productos con stock &gt; 0.
            </div>
          ) : (
            <div className="overflow-x-auto border border-border/60 rounded-lg">
              <table className="w-full text-xs">
                <thead className="bg-muted/50 text-muted-foreground">
                  <tr>
                    <th className="text-left px-3 py-2 font-medium">Estado en tienda</th>
                    <th className="text-left px-3 py-2 font-medium">Valor XML &lt;condition&gt;</th>
                    <th className="text-left px-3 py-2 font-medium">Tarifa categoría</th>
                    <th className="text-center px-3 py-2 font-medium">Cortar tras &quot; - &quot;</th>
                    <th className="text-center px-3 py-2 font-medium">Excluir</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {detectedConditions.map((term) => {
                    const found = findKkConditionRuleCaseInsensitive(mappings, term);
                    const rule = found?.rule ?? null;
                    return (
                      <tr
                        key={term}
                        className={rule?.exclude ? "opacity-50 bg-muted/20" : !rule ? "bg-amber-500/5" : ""}
                      >
                        <td className="px-3 py-2 font-medium text-foreground">
                          <div className="flex items-center gap-1.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            <span>{term}</span>
                            {!rule && (
                              <span className="inline-flex items-center gap-0.5 text-[10px] text-amber-600 dark:text-amber-400 font-normal">
                                <AlertTriangle className="h-3 w-3" /> Sin mapear
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-3 py-2">
                          <select
                            disabled={disabled || Boolean(rule?.exclude)}
                            value={rule?.condition ?? ""}
                            onChange={(e) => {
                              const val = e.target.value;
                              if (!val) {
                                updateTermRule(term, null);
                                return;
                              }
                              const preset = KK_CONDITION_PRESETS.find((p) => p.value === val);
                              updateTermRule(term, {
                                condition: val,
                                is_new: preset ? preset.defaultIsNew : (rule?.is_new ?? false),
                                exclude: rule?.exclude ?? false,
                                stripTitleAfterDash: rule?.stripTitleAfterDash ?? Boolean(preset?.defaultIsNew),
                              });
                            }}
                            className="rounded-md border border-border/70 bg-background px-2 py-1 text-xs"
                          >
                            <option value="">— Seleccionar —</option>
                            {KK_CONDITION_PRESETS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-3 py-2">
                          <select
                            disabled={disabled || !rule || rule.exclude}
                            value={rule ? (rule.is_new ? "new" : "refurbished") : ""}
                            onChange={(e) => {
                              if (!rule) return;
                              updateTermRule(term, { ...rule, is_new: e.target.value === "new" });
                            }}
                            className="rounded-md border border-border/70 bg-background px-2 py-1 text-xs disabled:opacity-40"
                          >
                            <option value="">—</option>
                            <option value="new">% Nuevo</option>
                            <option value="refurbished">% Reacond.</option>
                          </select>
                        </td>
                        <td className="px-3 py-2 text-center">
                          <input
                            type="checkbox"
                            disabled={disabled || !rule || rule.exclude}
                            checked={Boolean(rule?.stripTitleAfterDash)}
                            onChange={(e) => {
                              if (!rule) return;
                              updateTermRule(term, { ...rule, stripTitleAfterDash: e.target.checked });
                            }}
                            className="rounded border-border"
                          />
                        </td>
                        <td className="px-3 py-2 text-center">
                          <input
                            type="checkbox"
                            disabled={disabled}
                            checked={Boolean(rule?.exclude)}
                            onChange={(e) => {
                              updateTermRule(term, {
                                condition: rule?.condition ?? "Used",
                                is_new: rule?.is_new ?? false,
                                stripTitleAfterDash: rule?.stripTitleAfterDash ?? false,
                                exclude: e.target.checked,
                              });
                            }}
                            className="rounded border-border"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
