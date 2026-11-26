"use client";

// Endtropia Hub — KuantoKusta Rules Panel (MKP/DUO, Net Commission Gross-Up, Category Rules & Live Simulator)
// Reuses CategoryCommissionsCard and mirakl/pricing.ts calculateOfferPrice() for 100% net commission coverage

import { useState } from "react";
import { Calculator } from "lucide-react";
import { calculateOfferPrice } from "@/lib/marketplaces/mirakl/pricing";
import {
  computeEffectiveKuantoKustaPct,
  KK_REFERENCE_RATES,
  type KuantoKustaConfigPublic,
  type KuantoKustaTariffPlan,
} from "@/lib/marketplaces/kuantokusta/types";
import { CategoryCommissionsCard } from "./CategoryCommissionsCard";

interface KuantoKustaRulesPanelProps {
  storeId: string;
  config: KuantoKustaConfigPublic;
  changedFields: Set<string>;
  disabled?: boolean;
  onUpdateConfig: (patch: Partial<KuantoKustaConfigPublic>) => void;
  onUpdateExtra: (patch: Partial<KuantoKustaConfigPublic["extra_settings"]>) => void;
}

export function KuantoKustaRulesPanel({
  storeId,
  config,
  changedFields,
  disabled,
  onUpdateConfig,
  onUpdateExtra,
}: KuantoKustaRulesPanelProps) {
  const [samplePvp, setSamplePvp] = useState<number>(100);
  const [selectedCategory, setSelectedCategory] = useState<string>("__default__");
  const [conditionKind, setConditionKind] = useState<"new" | "refurbished">("new");

  const extra = config.extra_settings;
  const catNames = Object.keys(extra.category_margins);
  const catRule = selectedCategory !== "__default__" ? extra.category_margins[selectedCategory] : undefined;
  const baseSimPct = catRule
    ? conditionKind === "refurbished" ? (catRule.rate_refurbished ?? catRule.rate_new) : catRule.rate_new
    : config.price_markup_pct;
  const effectiveSimPct = computeEffectiveKuantoKustaPct(baseSimPct, extra.include_bnpl, extra.commission_vat_pct);

  const publishedNum = Number(
    calculateOfferPrice({
      regularPrice: samplePvp > 0 ? samplePvp : 0,
      priceStrategy: "regular_only",
      markupPct: effectiveSimPct,
      roundStrategy: config.round_strategy,
    })
  );
  const commissionEur = Math.max(0, publishedNum - samplePvp);
  const fmtEur = (n: number) =>
    new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(n);

  const fieldCls = (key: string) =>
    `w-full min-h-[40px] rounded-xl border px-3 text-xs text-foreground focus:outline-none transition-colors ${
      changedFields.has(key)
        ? "border-primary bg-primary/[0.05] ring-1 ring-primary/30"
        : "border-border/80 bg-background focus:border-primary"
    }`;

  const handlePlanChange = (plan: KuantoKustaTariffPlan) => {
    onUpdateExtra({ tariff_plan: plan });
    if (plan === "mkp" && config.price_markup_pct === 4.5) onUpdateConfig({ price_markup_pct: 7 });
    if (plan === "duo" && config.price_markup_pct === 7) onUpdateConfig({ price_markup_pct: 4.5 });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
      <div className="space-y-6">
        <div className="rounded-2xl border border-border/80 bg-card p-6 space-y-5 shadow-sm">
          <div>
            <h2 className="text-sm font-semibold text-foreground">Reglas de comisión neta, envío y stock</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Cobertura íntegra <code>PVP / (1 - %)</code> (igual que PcComponentes) sobre precio regular y oferta.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <label className="space-y-1.5">
              <span className="text-muted-foreground font-medium">Plan tarifario KuantoKusta</span>
              <select disabled={disabled} value={extra.tariff_plan} onChange={(e) => handlePlanChange(e.target.value as KuantoKustaTariffPlan)} className={fieldCls("tariff_plan")}>
                <option value="mkp">MKP — Marketplace estándar (7%–13%)</option>
                <option value="duo">DUO — CPC activo + cuenta provisionada (4,5%–7,5%)</option>
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="text-muted-foreground font-medium">Comisión general base (%)</span>
              <input type="number" step="0.1" min="0" max="95" disabled={disabled} value={config.price_markup_pct} onChange={(e) => onUpdateConfig({ price_markup_pct: Number(e.target.value) || 0 })} className={`${fieldCls("price_markup_pct")} font-mono`} />
            </label>

            <label className="space-y-1.5">
              <span className="text-muted-foreground font-medium">IVA sobre comisión (%, 0 si ya incluido)</span>
              <input type="number" step="1" min="0" max="30" disabled={disabled} value={extra.commission_vat_pct} onChange={(e) => onUpdateExtra({ commission_vat_pct: Number(e.target.value) || 0 })} className={`${fieldCls("commission_vat_pct")} font-mono`} />
            </label>

            <label className="space-y-1.5">
              <span className="text-muted-foreground font-medium">Estrategia de precio</span>
              <select disabled={disabled} value={config.price_strategy} onChange={(e) => onUpdateConfig({ price_strategy: e.target.value as KuantoKustaConfigPublic["price_strategy"] })} className={fieldCls("price_strategy")}>
                <option value="prefer_sale">Enviar regular + oferta activa (prefer_sale)</option>
                <option value="regular_only">Solo precio regular (ignorar oferta)</option>
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="text-muted-foreground font-medium">Redondeo comercial</span>
              <select disabled={disabled} value={config.round_strategy} onChange={(e) => onUpdateConfig({ round_strategy: e.target.value as KuantoKustaConfigPublic["round_strategy"] })} className={fieldCls("round_strategy")}>
                <option value="exact">Exacto (2 decimales)</option>
                <option value="95">Terminación .95 €</option>
                <option value="99">Terminación .99 €</option>
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="text-muted-foreground font-medium">Envío estándar (€)</span>
              <input type="number" step="0.01" min="0" disabled={disabled} value={extra.shipping_cost_eur} onChange={(e) => onUpdateExtra({ shipping_cost_eur: Number(e.target.value) || 0 })} className={`${fieldCls("shipping_cost_eur")} font-mono`} />
            </label>

            <label className="space-y-1.5">
              <span className="text-muted-foreground font-medium">Envío gratis desde (€)</span>
              <input type="number" step="1" min="0" disabled={disabled} value={extra.free_shipping_threshold_eur} onChange={(e) => onUpdateExtra({ free_shipping_threshold_eur: Number(e.target.value) || 0 })} className={`${fieldCls("free_shipping_threshold_eur")} font-mono`} />
            </label>

            <label className="space-y-1.5">
              <span className="text-muted-foreground font-medium">Plazo entrega (&lt;deliveryTime&gt;)</span>
              <input type="text" disabled={disabled} value={extra.delivery_time} onChange={(e) => onUpdateExtra({ delivery_time: e.target.value })} className={fieldCls("delivery_time")} />
            </label>

            <label className="space-y-1.5">
              <span className="text-muted-foreground font-medium">Stock mínimo para publicar</span>
              <input type="number" min="1" disabled={disabled} value={config.min_stock_threshold} onChange={(e) => onUpdateConfig({ min_stock_threshold: Math.max(1, Number(e.target.value) || 1) })} className={`${fieldCls("min_stock_threshold")} font-mono`} />
            </label>

            <label className="space-y-1.5">
              <span className="text-muted-foreground font-medium">UTM Campaign</span>
              <input type="text" disabled={disabled} value={extra.utm_campaign} onChange={(e) => onUpdateExtra({ utm_campaign: e.target.value })} className={fieldCls("utm_campaign")} />
            </label>
          </div>

          <div className="flex flex-wrap gap-6 pt-3 border-t border-border/50 text-xs">
            <label className="inline-flex items-center gap-2.5 font-medium text-foreground cursor-pointer">
              <input type="checkbox" disabled={disabled} checked={extra.include_bnpl} onChange={(e) => onUpdateExtra({ include_bnpl: e.target.checked })} className="h-4 w-4 rounded border-border text-primary" />
              <span>Incluir recargo BNPL Floa/Klarna (+1%)</span>
            </label>
            <label className="inline-flex items-center gap-2.5 font-medium text-foreground cursor-pointer">
              <input type="checkbox" disabled={disabled} checked={config.require_valid_ean} onChange={(e) => onUpdateConfig({ require_valid_ean: e.target.checked })} className="h-4 w-4 rounded border-border text-primary" />
              <span>Exigir EAN válido (8/12/13/14 dígitos)</span>
            </label>
          </div>
        </div>

        <CategoryCommissionsCard
          categoryMargins={extra.category_margins}
          defaultMarkupPct={config.price_markup_pct}
          storeId={storeId}
          onChange={(nextMargins) => onUpdateExtra({ category_margins: nextMargins })}
          disabled={disabled}
          isOpen={true}
        />
      </div>

      {/* Right Sidebar: Live Net Commission Simulator + 2025 Official KK Reference */}
      <aside className="rounded-2xl border border-primary/25 bg-primary/[0.04] dark:bg-primary/[0.08] p-5 space-y-4 lg:sticky lg:top-6">
        <div className="flex items-center gap-2 text-primary">
          <Calculator className="h-4 w-4" />
          <h3 className="text-sm font-semibold text-foreground">Simulador KuantoKusta</h3>
        </div>

        <div className="space-y-2.5 text-xs">
          <label className="block space-y-1">
            <span className="text-muted-foreground font-medium">PVP en WooCommerce (€)</span>
            <input type="number" min="1" step="1" value={samplePvp} onChange={(e) => setSamplePvp(Math.max(0, Number(e.target.value) || 0))} className="w-full min-h-[38px] rounded-lg border border-border/80 bg-background px-3 text-xs font-mono text-foreground" />
          </label>

          {catNames.length > 0 && (
            <div className="grid grid-cols-2 gap-2">
              <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} className="min-h-[34px] rounded-lg border border-border/80 bg-background px-2 text-xs text-foreground">
                <option value="__default__">General ({config.price_markup_pct}%)</option>
                {catNames.map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
              <select value={conditionKind} onChange={(e) => setConditionKind(e.target.value as "new" | "refurbished")} className="min-h-[34px] rounded-lg border border-border/80 bg-background px-2 text-xs text-foreground">
                <option value="new">Nuevo</option>
                <option value="refurbished">Reacond.</option>
              </select>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-primary/20 bg-card/80 p-4 space-y-1">
          <span className="text-[11px] font-medium text-muted-foreground">Precio publicado en XML</span>
          <div className="text-2xl font-bold font-mono text-primary">{fmtEur(publishedNum)}</div>
          <p className="text-[11px] text-muted-foreground">
            Tasa efectiva: <strong>{effectiveSimPct.toFixed(2).replace(".", ",")}%</strong> (+{fmtEur(commissionEur)})
          </p>
        </div>

        <div className="border-t border-primary/15 pt-3 space-y-1.5">
          <span className="text-[11px] font-semibold text-foreground">Tabla oficial 2025 (MKP / DUO)</span>
          <div className="space-y-1 text-[10px] text-muted-foreground">
            {KK_REFERENCE_RATES.map((row) => (
              <div key={row.label} className="flex justify-between gap-2">
                <span className="truncate">{row.label}</span>
                <span className="font-mono shrink-0 text-foreground">{row.mkpPct}% / {row.duoPct}%</span>
              </div>
            ))}
            <p className="pt-1 text-[10px] italic">Comisión mínima KK: 0,70 € · BNPL +1% · +IVA legal</p>
          </div>
        </div>
      </aside>
    </div>
  );
}
