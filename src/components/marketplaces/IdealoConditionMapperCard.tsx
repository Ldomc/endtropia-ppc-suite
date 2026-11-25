"use client";

// Endtropia Hub — Idealo Dynamic Condition Mapper Card (pa_estado -> conditionType / condition / title trim)
// Scans real in-stock pa_estado terms from the store and maps each to Idealo XML rules

import { ChevronDown, ChevronUp, Tags } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type {
  IdealoConditionGrade,
  IdealoConditionRule,
  IdealoConditionType,
} from "@/lib/marketplaces/idealo/types";

interface IdealoConditionMapperCardProps {
  conditionAttribute: string;
  detectedConditions: string[];
  mappings: Record<string, IdealoConditionRule>;
  onAttributeChange: (attr: string) => void;
  onRuleChange: (term: string, rule: IdealoConditionRule) => void;
  disabled?: boolean;
  isOpen: boolean;
  onToggle: () => void;
}

const CONDITION_TYPES: Array<{ value: IdealoConditionType; label: string }> = [
  { value: "NEW", label: "NEW (Nuevo)" },
  { value: "AS_NEW", label: "AS_NEW (Como nuevo)" },
  { value: "REFURBISHED", label: "REFURBISHED (Reacond.)" },
  { value: "USED", label: "USED (Usado)" },
];

const CONDITION_GRADES: Array<{ value: IdealoConditionGrade; label: string }> = [
  { value: "", label: "— Sin grado —" },
  { value: "EXCELLENT", label: "EXCELLENT" },
  { value: "VERY_GOOD", label: "VERY_GOOD" },
  { value: "GOOD", label: "GOOD" },
  { value: "ACCEPTABLE", label: "ACCEPTABLE" },
];

const FALLBACK_RULE: IdealoConditionRule = {
  conditionType: "NEW",
  condition: "",
  exclude: false,
  stripTitleAfterDash: false,
};

export function IdealoConditionMapperCard({
  conditionAttribute,
  detectedConditions,
  mappings,
  onAttributeChange,
  onRuleChange,
  disabled,
  isOpen,
  onToggle,
}: IdealoConditionMapperCardProps) {
  const allTerms = Array.from(new Set([...detectedConditions, ...Object.keys(mappings)])).sort((a, b) =>
    a.localeCompare(b, "es")
  );

  return (
    <div className="rounded-xl border border-border/70 bg-card overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-muted/30 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Tags className="h-4 w-4 text-primary" />
          <span className="text-sm font-semibold text-foreground">
            Mapeo de Estados ({conditionAttribute}) &amp; Recorte de Título
          </span>
          <Badge variant="outline" className="text-[11px]">
            {detectedConditions.length} en stock
          </Badge>
        </div>
        {isOpen ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
      </button>

      {isOpen && (
        <div className="px-5 pb-5 pt-2 border-t border-border/50 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <p className="text-muted-foreground">
              Detectado dinámicamente desde los productos con stock activo de esta tienda.
            </p>
            <label className="inline-flex items-center gap-2">
              <span className="text-muted-foreground font-medium">Atributo:</span>
              <input
                type="text"
                value={conditionAttribute}
                disabled={disabled}
                onChange={(e) => onAttributeChange(e.target.value)}
                className="w-32 rounded-md border border-border/70 bg-background px-2 py-1 text-xs font-mono"
              />
            </label>
          </div>

          {allTerms.length === 0 ? (
            <div className="text-xs text-muted-foreground text-center py-4 border border-dashed border-border/70 rounded-lg">
              No se detectaron valores de {conditionAttribute} en productos con stock &gt; 0.
            </div>
          ) : (
            <div className="overflow-x-auto border border-border/60 rounded-lg">
              <table className="w-full text-xs">
                <thead className="bg-muted/50 text-muted-foreground">
                  <tr>
                    <th className="text-left px-3 py-2 font-medium">Estado en tienda</th>
                    <th className="text-left px-3 py-2 font-medium">conditionType</th>
                    <th className="text-left px-3 py-2 font-medium">condition (grado)</th>
                    <th className="text-center px-3 py-2 font-medium">Cortar tras &quot; - &quot;</th>
                    <th className="text-center px-3 py-2 font-medium">Excluir</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {allTerms.map((term) => {
                    const rule = mappings[term] ?? FALLBACK_RULE;
                    const inStock = detectedConditions.includes(term);
                    return (
                      <tr key={term} className={rule.exclude ? "opacity-50 bg-muted/20" : ""}>
                        <td className="px-3 py-2 font-medium text-foreground">
                          <div className="flex items-center gap-1.5">
                            <span>{term}</span>
                            {inStock && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" title="Detectado en stock" />}
                          </div>
                        </td>
                        <td className="px-3 py-2">
                          <select
                            disabled={disabled || rule.exclude}
                            value={rule.conditionType}
                            onChange={(e) =>
                              onRuleChange(term, {
                                ...rule,
                                conditionType: e.target.value as IdealoConditionType,
                                condition: e.target.value === "NEW" ? "" : rule.condition,
                              })
                            }
                            className="rounded-md border border-border/70 bg-background px-2 py-1 text-xs"
                          >
                            {CONDITION_TYPES.map((opt) => (
                              <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                          </select>
                        </td>
                        <td className="px-3 py-2">
                          <select
                            disabled={disabled || rule.exclude || rule.conditionType === "NEW"}
                            value={rule.condition}
                            onChange={(e) => onRuleChange(term, { ...rule, condition: e.target.value as IdealoConditionGrade })}
                            className="rounded-md border border-border/70 bg-background px-2 py-1 text-xs disabled:opacity-40"
                          >
                            {CONDITION_GRADES.map((opt) => (
                              <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                          </select>
                        </td>
                        <td className="px-3 py-2 text-center">
                          <input
                            type="checkbox"
                            disabled={disabled || rule.exclude}
                            checked={rule.stripTitleAfterDash}
                            onChange={(e) => onRuleChange(term, { ...rule, stripTitleAfterDash: e.target.checked })}
                            className="rounded border-border"
                          />
                        </td>
                        <td className="px-3 py-2 text-center">
                          <input
                            type="checkbox"
                            disabled={disabled}
                            checked={rule.exclude}
                            onChange={(e) => onRuleChange(term, { ...rule, exclude: e.target.checked })}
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
