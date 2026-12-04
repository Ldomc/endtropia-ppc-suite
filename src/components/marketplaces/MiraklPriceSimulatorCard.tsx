"use client";

// Endtropia Hub — Client-Side Net Commission Price Simulator Card for Mirakl Rules Tab
// Zero extra API calls: runs the real Mirakl pricing engine on user-entered test PVP

import { useState } from "react";
import { Calculator } from "lucide-react";
import { resolveMiraklOfferPricing } from "@/lib/marketplaces/mirakl/offerHelpers";
import type { PriceStrategy, RoundStrategy } from "@/lib/marketplaces/mirakl/types";

interface MiraklPriceSimulatorCardProps {
  channelLabel?: string;
  defaultMarkupPct: number;
  priceStrategy: PriceStrategy;
  roundStrategy: RoundStrategy;
  categoryMargins: Record<string, { rate_new: number; rate_refurbished?: number; canon_eur?: number }>;
  minStockThreshold: number;
  leadtimeToShip: number;
  supportsStrikePrice?: boolean;
  supportsFiscalFields?: boolean;
  defaultCanonEur?: number;
  defaultVatRate?: string;
}

export function MiraklPriceSimulatorCard({
  channelLabel = "Mirakl",
  defaultMarkupPct,
  priceStrategy,
  roundStrategy,
  categoryMargins,
  minStockThreshold,
  leadtimeToShip,
  supportsStrikePrice = false,
  supportsFiscalFields = false,
  defaultCanonEur = 0,
  defaultVatRate = "21",
}: MiraklPriceSimulatorCardProps) {
  const [samplePvp, setSamplePvp] = useState<number>(100);
  const [sampleSalePvp, setSampleSalePvp] = useState<string>("85");
  const [selectedCategory, setSelectedCategory] = useState<string>("__default__");
  const [conditionKind, setConditionKind] = useState<"new" | "refurbished">("new");

  const catNames = Object.keys(categoryMargins);
  const catRule = selectedCategory !== "__default__" ? categoryMargins[selectedCategory] : undefined;
  const activeCommissionPct = catRule
    ? conditionKind === "refurbished"
      ? (catRule.rate_refurbished ?? catRule.rate_new)
      : catRule.rate_new
    : defaultMarkupPct;

  const showSaleInput = priceStrategy !== "regular_only";
  const parsedSale = sampleSalePvp.trim() === "" ? null : Math.max(0, Number(sampleSalePvp) || 0);

  const { price: regularPublishedStr, discountPrice: discountPublishedStr } = resolveMiraklOfferPricing({
    regularPrice: samplePvp > 0 ? samplePvp : 0,
    salePrice: showSaleInput ? parsedSale : null,
    priceStrategy,
    markupPct: activeCommissionPct,
    roundStrategy,
    supportsDualStrike: supportsStrikePrice,
  });

  const regularNum = Number(regularPublishedStr);
  const discountNum = discountPublishedStr ? Number(discountPublishedStr) : null;
  const effectivePublishedNum = discountNum ?? regularNum;
  const effectiveBasePvp =
    showSaleInput && parsedSale != null && parsedSale > 0 && (priceStrategy === "prefer_sale" || discountNum != null)
      ? parsedSale
      : samplePvp;
  const commissionEur = Math.max(0, effectivePublishedNum - effectiveBasePvp);
  const previewCanon = catRule?.canon_eur ?? defaultCanonEur;

  const fmtEur = (n: number) =>
    new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(n);

  return (
    <aside className="rounded-2xl border border-primary/25 bg-primary/[0.04] dark:bg-primary/[0.08] p-5 space-y-4 lg:sticky lg:top-6">
      <div>
        <div className="flex items-center gap-2 text-primary">
          <Calculator className="h-4 w-4" />
          <h3 className="text-sm font-semibold text-foreground">Simulador de precio neto</h3>
        </div>
        <p className="text-xs text-muted-foreground mt-0.5">
          Comprueba cuánto se publicará en {channelLabel} con y sin precio rebajado en WooCommerce.
        </p>
      </div>

      <div className="space-y-3 text-xs">
        <label className="block space-y-1">
          <span className="text-muted-foreground font-medium">PVP regular en WooCommerce (€)</span>
          <input
            type="number"
            min="1"
            step="1"
            value={samplePvp}
            onChange={(e) => setSamplePvp(Math.max(0, Number(e.target.value) || 0))}
            className="w-full min-h-[38px] rounded-lg border border-border/80 bg-background px-3 text-xs font-mono text-foreground focus:border-primary focus:outline-none"
          />
        </label>

        {showSaleInput && (
          <label className="block space-y-1">
            <span className="text-muted-foreground font-medium">PVP rebajado WooCommerce (€, opcional)</span>
            <input
              type="number"
              min="0"
              step="1"
              placeholder="Vacío si no hay rebaja"
              value={sampleSalePvp}
              onChange={(e) => setSampleSalePvp(e.target.value)}
              className="w-full min-h-[38px] rounded-lg border border-border/80 bg-background px-3 text-xs font-mono text-foreground focus:border-primary focus:outline-none"
            />
          </label>
        )}

        {catNames.length > 0 && (
          <div className="grid grid-cols-2 gap-2">
            <label className="block space-y-1">
              <span className="text-muted-foreground font-medium">Categoría</span>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full min-h-[36px] rounded-lg border border-border/80 bg-background px-2 text-xs text-foreground"
              >
                <option value="__default__">General ({defaultMarkupPct}%)</option>
                {catNames.map((name) => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-muted-foreground font-medium">Estado</span>
              <select
                value={conditionKind}
                onChange={(e) => setConditionKind(e.target.value as "new" | "refurbished")}
                className="w-full min-h-[36px] rounded-lg border border-border/80 bg-background px-2 text-xs text-foreground"
              >
                <option value="new">Nuevo</option>
                <option value="refurbished">Reacond.</option>
              </select>
            </label>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-primary/20 bg-card/80 p-4 space-y-1">
        <span className="text-[11px] font-medium text-muted-foreground">
          {discountNum != null ? `Precio tachado + oferta en ${channelLabel}` : `Precio publicado en ${channelLabel}`}
        </span>
        {discountNum != null ? (
          <div className="flex items-baseline gap-2.5 flex-wrap">
            <span className="text-2xl font-bold font-mono text-primary">{fmtEur(discountNum)}</span>
            <span className="text-sm font-mono text-muted-foreground line-through">{fmtEur(regularNum)}</span>
          </div>
        ) : (
          <div className="text-2xl font-bold font-mono text-primary">{fmtEur(regularNum)}</div>
        )}
        <p className="text-[11px] text-muted-foreground">
          Comisión aplicada: <strong>{activeCommissionPct}%</strong> (+{fmtEur(commissionEur)})
        </p>
      </div>

      <div className="border-t border-primary/15 pt-3 space-y-1.5 text-[11px] text-muted-foreground">
        <div className="flex justify-between">
          <span>Redondeo comercial</span>
          <strong className="text-foreground">
            {roundStrategy === "95" ? ".95 €" : roundStrategy === "99" ? ".99 €" : "Exacto"}
          </strong>
        </div>
        <div className="flex justify-between">
          <span>Stock mínimo</span>
          <strong className="text-foreground">{minStockThreshold} uds.</strong>
        </div>
        <div className="flex justify-between">
          <span>Preparación (leadtime)</span>
          <strong className="text-foreground">{leadtimeToShip} d</strong>
        </div>
        {supportsFiscalFields && (
          <div className="flex justify-between">
            <span>IVA estándar · Canon</span>
            <strong className="text-foreground">{defaultVatRate}% (REBU 0%) · {previewCanon.toFixed(2)} €</strong>
          </div>
        )}
      </div>
    </aside>
  );
}
