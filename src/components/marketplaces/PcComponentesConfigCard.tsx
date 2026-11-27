"use client";

// Endtropia Hub — PcComponentes Credentials & Channel Card

import { useState } from "react";
import { KeyRound, ShieldCheck, Store, Globe, ChevronDown, ChevronUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getMiraklChannel } from "@/lib/marketplaces/registry";
import type { ChannelCardProps } from "./types";

function formatMiraklHost(url: string): string {
  return url.replace(/^https?:\/\//, "").replace(/\.mirakl\.net\/?$/, "");
}

export function PcComponentesConfigCard({
  channel,
  config,
  onChange,
  pendingApiKey,
  onPendingApiKeyChange,
  hideEnableToggle = false,
  changedFields,
  disabled,
  isOpen = true,
  onToggle,
}: ChannelCardProps) {
  const [localApiKey, setLocalApiKey] = useState("");
  const [isEditingKey, setIsEditingKey] = useState(false);

  const channelDef = getMiraklChannel(channel?.key ?? config.channel_key);
  const shortCode = channel?.shortCode ?? "Pc";
  const accentClass =
    channel?.accentClass ?? "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20";
  const hasVerifiedTestUrl = Boolean(channelDef?.urls.test);
  const testHost = channelDef?.urls.test ? formatMiraklHost(channelDef.urls.test) : "Sandbox no verificado";
  const prodHost = formatMiraklHost(
    channelDef?.urls.prod ?? "https://pccomponentes-prod.mirakl.net"
  );

  const apiKeyValue = onPendingApiKeyChange ? (pendingApiKey ?? "") : localApiKey;

  const handleApiKeyChange = (val: string) => {
    if (onPendingApiKeyChange) onPendingApiKeyChange(val);
    else setLocalApiKey(val);
  };

  const handleKeyBlur = () => {
    if (!onPendingApiKeyChange && localApiKey.trim()) {
      onChange({ api_key: localApiKey.trim() });
    }
  };

  const envLabel =
    config.environment === "prod"
      ? "Producción"
      : hasVerifiedTestUrl
      ? "Staging (Eval)"
      : "Staging (No verificado)";
  const credSummary = config.has_api_key
    ? `API Key lista (••••${config.api_key_last4})`
    : "Sin API Key";
  const ringFor = (field: string) =>
    changedFields?.has(field) ? "border-primary bg-primary/[0.04] ring-1 ring-primary/30" : "border-border/70 bg-background";

  return (
    <div className="rounded-2xl border border-border/80 bg-card p-6 space-y-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-4">
        <div className="flex items-center gap-3">
          <div className={`flex h-10 w-10 items-center justify-center rounded-xl border font-bold text-base ${accentClass}`}>
            {shortCode}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-foreground text-sm sm:text-base">Conexión y credenciales Mirakl</h3>
              <Badge variant="outline" className="text-[11px] bg-muted/30">
                Mirakl MMP
              </Badge>
              {!isOpen && (
                <span className="text-xs text-muted-foreground ml-2 hidden sm:inline">
                  • {config.enabled ? "Activo" : "Inactivo"} • {envLabel} • {credSummary}
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Entorno, Shop ID y clave API Seller encriptada para publicación de ofertas.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {!hideEnableToggle && (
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
          )}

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
            <span id="mirakl-env-label" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5" />
              Entorno Mirakl
            </span>
            <div role="group" aria-labelledby="mirakl-env-label" className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={disabled || !hasVerifiedTestUrl}
                aria-pressed={config.environment === "test"}
                aria-describedby={!hasVerifiedTestUrl ? "mirakl-sandbox-unavailable" : undefined}
                onClick={() => onChange({ environment: "test" })}
                className={`px-3 py-2 text-xs font-medium rounded-lg border transition-all text-left ${
                  !hasVerifiedTestUrl
                    ? "border-border/60 bg-muted/40 text-muted-foreground opacity-65 cursor-not-allowed"
                    : config.environment === "test"
                    ? "border-primary bg-primary/10 text-primary font-semibold"
                    : "border-border/70 hover:bg-muted text-muted-foreground"
                }`}
              >
                <div className="font-semibold">
                  {hasVerifiedTestUrl ? "Staging / Eval" : "Staging (No disp.)"}
                </div>
                <div className="text-[10px] opacity-75 truncate">{testHost}</div>
              </button>
              <button
                type="button"
                disabled={disabled}
                aria-pressed={config.environment === "prod"}
                onClick={() => onChange({ environment: "prod" })}
                className={`px-3 py-2 text-xs font-medium rounded-lg border transition-all text-left ${
                  config.environment === "prod"
                    ? "border-orange-500 bg-orange-500/10 text-orange-600 dark:text-orange-400 font-semibold"
                    : "border-border/70 hover:bg-muted text-muted-foreground"
                }`}
              >
                <div className="font-semibold">Producción</div>
                <div className="text-[10px] opacity-75 truncate">{prodHost}</div>
              </button>
            </div>
            {!hasVerifiedTestUrl && (
              <p id="mirakl-sandbox-unavailable" className="text-[11px] text-amber-700 dark:text-amber-300">
                Sin entorno Staging/Test verificado en este canal. Selecciona Producción antes de activar o sincronizar.
              </p>
            )}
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
              className={`w-full min-h-[40px] rounded-xl border px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none ${ringFor("shop_id")}`}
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
                    value={apiKeyValue}
                    onChange={(e) => handleApiKeyChange(e.target.value)}
                    onBlur={handleKeyBlur}
                    className={`flex-1 min-h-[40px] rounded-xl border px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none font-mono ${ringFor("api_key")}`}
                  />
                  {isEditingKey && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditingKey(false);
                        handleApiKeyChange("");
                      }}
                      className="px-3 py-2 text-xs font-medium rounded-xl border border-border/70 hover:bg-muted"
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
