"use client";

// Endtropia Hub — Pricing Rules, Margins & Inventory Safety Card
// Configures markup %, price resolution strategy, commercial rounding, and EAN fallbacks

import { Percent, ShieldAlert, Barcode, Truck, ChevronDown, ChevronUp } from "lucide-react";
import type { PricingMarginCardProps } from "./types";

export function PricingMarginCard({
  priceMarkupPct,
  priceStrategy,
  roundStrategy,
  minStockThreshold,
  leadtimeToShip,
  requireValidEan,
  onChange,
  disabled,
  isOpen = true,
  onToggle,
}: PricingMarginCardProps) {
  const roundLabel = roundStrategy === "95" ? ".95 €" : roundStrategy === "99" ? ".99 €" : "Exacto";

  return (
    <div className="rounded-xl border border-border/70 bg-card p-6 space-y-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Percent className="h-4 w-4 text-primary" />
            <h3 className="font-semibold text-foreground text-base">Márgenes, Precios y Reglas de Inventario</h3>
            {!isOpen && (
              <span className="text-xs text-muted-foreground ml-2 hidden sm:inline">
                • Margen: +{priceMarkupPct}% • Redondeo: {roundLabel} • Stock mín: {minStockThreshold} • Leadtime: {leadtimeToShip}d
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Ajusta el incremento porcentual sobre WooCommerce, redondeos comerciales y umbrales de seguridad de stock.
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1">
          {/* Price Commission % */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
              Comisión Neta por Defecto (%)
            </label>
            <div className="relative">
              <input
                type="number"
                step="0.1"
                min="0"
                max="95"
                disabled={disabled}
                value={priceMarkupPct}
                onChange={(e) => onChange({ price_markup_pct: Number(e.target.value) })}
                className="w-full rounded-lg border border-border/70 bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none pr-8 font-mono"
              />
              <span className="absolute right-3 top-2 text-xs text-muted-foreground">%</span>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Cubre la comisión al completo (<code>PVP / (1 - %)</code>) para recibir neto el importe de tu tienda.
            </p>
          </div>

          {/* Pricing Strategy */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
              Estrategia de Precio Base
            </label>
            <select
              disabled={disabled}
              value={priceStrategy}
              onChange={(e) => onChange({ price_strategy: e.target.value as "prefer_sale" | "regular_only" })}
              className="w-full rounded-lg border border-border/70 bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
            >
              <option value="prefer_sale">
                Si existe precio oferta, aplicar sobre oferta; si no, sobre regular (Recomendado)
              </option>
              <option value="regular_only">
                Siempre calcular sobre Precio Regular (ignorar rebajas WC)
              </option>
            </select>
            <p className="text-[11px] text-muted-foreground">
              Determina si las ofertas activas de WooCommerce se trasladan al marketplace.
            </p>
          </div>

          {/* Rounding Strategy */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
              Redondeo Comercial
            </label>
            <select
              disabled={disabled}
              value={roundStrategy}
              onChange={(e) => onChange({ round_strategy: e.target.value as "exact" | "95" | "99" })}
              className="w-full rounded-lg border border-border/70 bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
            >
              <option value="exact">Exacto a 2 decimales (ej: 110,23 €)</option>
              <option value="95">Terminación en .95 € (ej: 110,95 €)</option>
              <option value="99">Terminación en .99 € (ej: 110,99 €)</option>
            </select>
            <p className="text-[11px] text-muted-foreground">
              Aplica un techo comercial para aumentar el atractivo visual del precio de venta.
            </p>
          </div>

          {/* Lead time to ship */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5" />
              Días de Preparación / Envío (Leadtime)
            </label>
            <input
              type="number"
              min="1"
              max="15"
              disabled={disabled}
              value={leadtimeToShip}
              onChange={(e) => onChange({ leadtime_to_ship: Math.max(1, Number(e.target.value)) })}
              className="w-full rounded-lg border border-border/70 bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none font-mono"
            />
            <p className="text-[11px] text-muted-foreground">
              Días laborables hasta la entrega al transportista (por defecto 1 día).
            </p>
          </div>

          {/* Min stock threshold */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <ShieldAlert className="h-3.5 w-3.5" />
              Umbral Mínimo de Stock
            </label>
            <input
              type="number"
              min="0"
              max="100"
              disabled={disabled}
              value={minStockThreshold}
              onChange={(e) => onChange({ min_stock_threshold: Math.max(0, Number(e.target.value)) })}
              className="w-full rounded-lg border border-border/70 bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none font-mono"
            />
            <p className="text-[11px] text-muted-foreground">
              Si el stock disponible es menor a este número, se publica con stock 0 para evitar sobreventa.
            </p>
          </div>

          {/* EAN Waterfall & Strict Validation */}
          <div className="space-y-2 flex flex-col justify-end">
            <label className="flex items-center gap-2 cursor-pointer p-3 rounded-lg border border-border/70 bg-muted/20 hover:bg-muted/30 transition-colors">
              <input
                type="checkbox"
                disabled={disabled}
                checked={requireValidEan}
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
        </div>
      )}
    </div>
  );
}
