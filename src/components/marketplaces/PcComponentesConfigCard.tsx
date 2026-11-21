"use client";

// Endtropia Hub — PcComponentes Credentials & Channel Card

import { useState } from "react";
import { KeyRound, ShieldCheck, Store, Globe, ChevronDown, ChevronUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ChannelCardProps } from "./types";

export function PcComponentesConfigCard({
  config,
  onChange,
  disabled,
  isOpen = true,
  onToggle,
}: ChannelCardProps) {
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [isEditingKey, setIsEditingKey] = useState(false);

  const handleKeyBlur = () => {
    if (apiKeyInput.trim()) {
      onChange({ api_key: apiKeyInput.trim() });
    }
  };

  const envLabel = config.environment === "prod" ? "Producción" : "Staging (Eval)";
  const credSummary = config.has_api_key
    ? `API Key lista (••••${config.api_key_last4})`
    : "Sin API Key";

  return (
    <div className="rounded-xl border border-border/70 bg-card p-6 space-y-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500/10 text-orange-600 dark:text-orange-400 font-bold text-lg">
            Pc
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-foreground text-base">PcComponentes (Mirakl MMP)</h3>
              <Badge variant="outline" className="text-xs bg-muted/30">
                Piloto Fase 5A
              </Badge>
              {!isOpen && (
                <span className="text-xs text-muted-foreground ml-2 hidden sm:inline">
                  • {config.enabled ? "Activo" : "Inactivo"} • {envLabel} • {credSummary}
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Conexión directa vía API REST Mirakl Seller para sincronización periódica de ofertas y stock.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">Canal:</span>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onChange({ enabled: !config.enabled })}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${
                config.enabled ? "bg-primary" : "bg-muted-foreground/30"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                  config.enabled ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
            <span className="text-xs font-semibold">{config.enabled ? "Activo" : "Inactivo"}</span>
          </div>

          {onToggle && (
            <button
              type="button"
              onClick={onToggle}
              className="inline-flex items-center gap-1 rounded-lg border border-border/70 px-2.5 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground transition-colors ml-2"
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
      </div>

      {isOpen && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
          {/* Environment */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5" />
              Entorno Mirakl
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={disabled}
                onClick={() => onChange({ environment: "test" })}
                className={`px-3 py-2 text-xs font-medium rounded-lg border transition-all text-left ${
                  config.environment === "test"
                    ? "border-primary bg-primary/10 text-primary font-semibold"
                    : "border-border/70 hover:bg-muted text-muted-foreground"
                }`}
              >
                <div className="font-semibold">Staging / Eval</div>
                <div className="text-[10px] opacity-75">pccomponentes-eval</div>
              </button>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onChange({ environment: "prod" })}
                className={`px-3 py-2 text-xs font-medium rounded-lg border transition-all text-left ${
                  config.environment === "prod"
                    ? "border-orange-500 bg-orange-500/10 text-orange-600 dark:text-orange-400 font-semibold"
                    : "border-border/70 hover:bg-muted text-muted-foreground"
                }`}
              >
                <div className="font-semibold">Producción</div>
                <div className="text-[10px] opacity-75">pccomponentes-marketplace</div>
              </button>
            </div>
          </div>

          {/* Shop ID */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <Store className="h-3.5 w-3.5" />
              Shop ID (Opcional)
            </label>
            <input
              type="text"
              disabled={disabled}
              placeholder="Opcional (si tu usuario gestiona varias tiendas)"
              value={config.shop_id ?? ""}
              onChange={(e) => onChange({ shop_id: e.target.value.trim() || null })}
              className="w-full rounded-lg border border-border/70 bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none"
            />
            <p className="text-[11px] text-muted-foreground">
              Déjalo en blanco para usar la tienda predeterminada de tu clave API.
            </p>
          </div>

          {/* API Key */}
          <div className="space-y-2 md:col-span-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                <KeyRound className="h-3.5 w-3.5" />
                Clave API de Mirakl (API Key)
              </label>
              {config.has_api_key && !isEditingKey && (
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Guardada y encriptada (terminada en ••••{config.api_key_last4})
                </span>
              )}
            </div>

            {config.has_api_key && !isEditingKey ? (
              <div className="flex items-center justify-between p-3 rounded-lg border border-border/70 bg-muted/20">
                <span className="text-xs font-mono text-muted-foreground">
                  ••••••••••••••••••••••••••••••••{config.api_key_last4}
                </span>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => setIsEditingKey(true)}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Cambiar clave
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="password"
                    disabled={disabled}
                    placeholder="Introduce tu clave API de Mirakl Seller..."
                    value={apiKeyInput}
                    onChange={(e) => setApiKeyInput(e.target.value)}
                    onBlur={handleKeyBlur}
                    className="flex-1 rounded-lg border border-border/70 bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none font-mono"
                  />
                  {isEditingKey && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditingKey(false);
                        setApiKeyInput("");
                      }}
                      className="px-3 py-2 text-xs font-medium rounded-lg border border-border/70 hover:bg-muted"
                    >
                      Cancelar
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Obtén tu clave en el panel de Mirakl Seller: <em>Ajustes de usuario &gt; Clave API</em>.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
