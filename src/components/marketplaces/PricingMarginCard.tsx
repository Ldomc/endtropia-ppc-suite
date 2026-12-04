"use client";

// Endtropia Hub — Pricing Rules, Margins, Fiscal Defaults & Inventory Safety Card

import { useId } from "react";
import { Percent, ShieldAlert, Barcode, Truck, ChevronDown, ChevronUp } from "lucide-react";
import type { PricingMarginCardProps } from "./types";

const VAT_RATE_OPTIONS = [
  { value: "21", label: "21% — IVA General (España)" },
  { value: "23", label: "23% — IVA Normal (Portugal)" },
  { value: "10", label: "10% — IVA Reducido" },
  { value: "4", label: "4% — IVA Superreducido" },
  { value: "0", label: "0% — Exento / REBU" },
];

export function PricingMarginCard({
  priceMarkupPct,
  priceStrategy,
  roundStrategy,
  minStockThreshold,
  leadtimeToShip,
  defaultLeadtimeToShip = 1,
  requireValidEan,
  supportsStrikePrice = false,
  supportsFiscalFields = false,
  strikePriceType,
  strikePriceTypeOptions,
  defaultCanonEur = 0,
  canonNewOnly = true,
  defaultVatRate = "21",
  onStrikePriceTypeChange,
  onExtraSettingsChange,
  onChange,
  changedFields,
  disabled,
  isOpen = true,
  onToggle,
}: PricingMarginCardProps) {
  const uid = useId();
  const roundLabel = roundStrategy === "95" ? ".95 €" : roundStrategy === "99" ? ".99 €" : "Exacto";
  const fieldCls = (key: string) =>
    `w-full min-h-[40px] rounded-xl border px-3 py-2 text-xs text-foreground focus:outline-none transition-colors ${
      changedFields?.has(key)
        ? "border-primary bg-primary/[0.04] ring-1 ring-primary/30"
        : "border-border/70 bg-background focus:border-primary"
    }`;

  return (
    <div className="rounded-2xl border border-border/80 bg-card p-6 space-y-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Percent className="h-4 w-4 text-primary" />
            <h3 className="font-semibold text-foreground text-base">Comisiones, Precios y Reglas de Inventario</h3>
            {!isOpen && (
              <span className="text-xs text-muted-foreground ml-2 hidden sm:inline">
                • Comisión: {priceMarkupPct}% • Redondeo: {roundLabel} • Stock mín: {minStockThreshold} • Leadtime: {leadtimeToShip}d
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Configura la comisión neta (<code>PVP / (1 - %)</code>), redondeos comerciales, preparación y umbrales de stock.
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1">
          <div className="space-y-2">
            <label htmlFor={`${uid}-markup`} className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
              Comisión Neta por Defecto (%)
            </label>
            <div className="relative">
              <input
                id={`${uid}-markup`} type="number" step="0.1" min="0" max="95" disabled={disabled}
                value={priceMarkupPct}
                onChange={(e) => onChange({ price_markup_pct: Number(e.target.value) })}
                className={`${fieldCls("price_markup_pct")} pr-8 font-mono`}
              />
              <span className="absolute right-3 top-2.5 text-xs text-muted-foreground">%</span>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Cubre la comisión al completo (<code>PVP / (1 - %)</code>) para recibir neto el importe de tu tienda.
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor={`${uid}-strategy`} className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
              Estrategia de Precio Base
            </label>
            <select
              id={`${uid}-strategy`} disabled={disabled} value={priceStrategy}
              onChange={(e) => onChange({ price_strategy: e.target.value as "prefer_sale" | "regular_only" | "dual_strike" })}
              className={fieldCls("price_strategy")}
            >
              <option value="prefer_sale">Si hay rebaja en Woo, usar oferta; si no, regular (Recomendado)</option>
              <option value="regular_only">Siempre sobre Precio Regular (ignorar rebajas Woo)</option>
              {supportsStrikePrice && (
                <option value="dual_strike">Precio tachado: regular en price + rebaja en discount-price</option>
              )}
            </select>
            <p className="text-[11px] text-muted-foreground">
              {supportsStrikePrice
                ? "En Precio tachado, los productos sin rebaja en WooCommerce envían discount-price vacío."
                : "Determina si las ofertas activas de WooCommerce se trasladan al marketplace."}
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor={`${uid}-round`} className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
              Redondeo Comercial
            </label>
            <select
              id={`${uid}-round`} disabled={disabled} value={roundStrategy}
              onChange={(e) => onChange({ round_strategy: e.target.value as "exact" | "95" | "99" })}
              className={fieldCls("round_strategy")}
            >
              <option value="exact">Exacto a 2 decimales (ej: 110,23 €)</option>
              <option value="95">Terminación en .95 € (ej: 110,95 €)</option>
              <option value="99">Terminación en .99 € (ej: 110,99 €)</option>
            </select>
            <p className="text-[11px] text-muted-foreground">
              Aplica un techo comercial para mejorar el atractivo del precio final.
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor={`${uid}-leadtime`} className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5" /> Días de Preparación (Leadtime)
            </label>
            <input
              id={`${uid}-leadtime`} type="number" min="1" max="30" disabled={disabled}
              value={leadtimeToShip}
              onChange={(e) => onChange({ leadtime_to_ship: Math.max(1, Number(e.target.value)) })}
              className={`${fieldCls("leadtime_to_ship")} font-mono`}
            />
            <p className="text-[11px] text-muted-foreground">
              Días naturales de preparación hasta entregar al transportista (por defecto {defaultLeadtimeToShip} {defaultLeadtimeToShip === 1 ? "día" : "días"}).
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor={`${uid}-minstock`} className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <ShieldAlert className="h-3.5 w-3.5" /> Umbral Mínimo de Stock
            </label>
            <input
              id={`${uid}-minstock`} type="number" min="0" max="100" disabled={disabled}
              value={minStockThreshold}
              onChange={(e) => onChange({ min_stock_threshold: Math.max(0, Number(e.target.value)) })}
              className={`${fieldCls("min_stock_threshold")} font-mono`}
            />
            <p className="text-[11px] text-muted-foreground">
              Si el stock disponible es menor a este número, se publica con stock 0 para evitar sobreventa.
            </p>
          </div>

          <div className="space-y-2 flex flex-col justify-end">
            <label className="flex items-center gap-2 cursor-pointer p-3 rounded-lg border border-border/70 bg-muted/20 hover:bg-muted/30 transition-colors">
              <input
                type="checkbox" disabled={disabled} checked={requireValidEan}
                onChange={(e) => onChange({ require_valid_ean: e.target.checked })}
                className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
              />
              <div className="text-xs">
                <span className="font-semibold text-foreground flex items-center gap-1">
                  <Barcode className="h-3.5 w-3.5 text-primary" />
                  Exigir EAN/GTIN válido estricto (8, 12, 13 o 14 dígitos)
                </span>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Omite productos sin código de barras para prevenir rechazos en Mirakl.
                </p>
              </div>
            </label>
          </div>

          {supportsStrikePrice && strikePriceTypeOptions && strikePriceTypeOptions.length > 0 && (
            <div className="space-y-2 md:col-span-2">
              <label htmlFor={`${uid}-strike`} className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
                Tipo de precio tachado (<code>strike-price-type</code>)
              </label>
              <select
                id={`${uid}-strike`} disabled={disabled}
                value={strikePriceType ?? strikePriceTypeOptions[0]?.value ?? "lowest-prior-price-according-to-state-law"}
                onChange={(e) => onStrikePriceTypeChange?.(e.target.value)}
                className={fieldCls("strike_price_type")}
              >
                {strikePriceTypeOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <p className="text-[11px] text-muted-foreground">
                Columna requerida en MediaMarkt cuando aplicas descuento. En España usa <code>lowest-prior-price-according-to-state-law</code> (Ómnibus).
              </p>
            </div>
          )}

          {supportsFiscalFields && onExtraSettingsChange && (
            <>
              <div className="space-y-2">
                <label htmlFor={`${uid}-canon`} className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
                  Canon Digital por Defecto (€)
                </label>
                <div className="relative">
                  <input
                    id={`${uid}-canon`} type="number" step="0.01" min="0" max="500" disabled={disabled}
                    value={defaultCanonEur}
                    onChange={(e) => onExtraSettingsChange({ default_canon_eur: Math.max(0, Number(e.target.value) || 0) })}
                    className={`${fieldCls("default_canon_eur")} pr-7 font-mono`}
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-muted-foreground">€</span>
                </div>
                <label className="inline-flex items-center gap-2 text-[11px] text-muted-foreground cursor-pointer pt-1">
                  <input
                    type="checkbox" disabled={disabled} checked={canonNewOnly}
                    onChange={(e) => onExtraSettingsChange({ canon_new_only: e.target.checked })}
                    className="h-3.5 w-3.5 rounded border-border text-primary"
                  />
                  <span>Eximir reacondicionados (enviar canon 0 € si estado ≠ 11)</span>
                </label>
              </div>

              <div className="space-y-2">
                <label htmlFor={`${uid}-vat`} className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
                  IVA Estándar por Defecto (<code>tipo-iva</code>)
                </label>
                <select
                  id={`${uid}-vat`} disabled={disabled} value={defaultVatRate}
                  onChange={(e) => onExtraSettingsChange({ default_vat_rate: e.target.value })}
                  className={fieldCls("default_vat_rate")}
                >
                  {VAT_RATE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
                <p className="text-[11px] text-muted-foreground">
                  Los productos con régimen <code>REBU</code> o <code>vat_type = 0</code> envían automáticamente <code>0</code>.
                </p>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
