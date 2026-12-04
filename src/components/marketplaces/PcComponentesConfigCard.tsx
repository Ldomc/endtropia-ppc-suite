"use client";

// Endtropia Hub — Mirakl Credentials, Per-Environment URL & CSV Profile Card

import { useId, useState } from "react";
import { KeyRound, ShieldCheck, Store, Globe, FileSpreadsheet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getMiraklChannel, type MiraklCsvProfile } from "@/lib/marketplaces/registry";
import { resolveMiraklCsvProfile } from "@/lib/marketplaces/mirakl/types";
import type { ChannelCardProps } from "./types";

function formatMiraklHost(url: string): string {
  return url.replace(/^https?:\/\//, "").replace(/\.mirakl\.net\/?$/, "");
}

const CSV_PROFILE_OPTIONS: Array<{ value: MiraklCsvProfile; label: string }> = [
  { value: "standard", label: "Estándar Mirakl (8 cols: price, state-code)" },
  { value: "es_fiscal", label: "Fiscal España (10 cols: + canon, tipo-iva)" },
  { value: "mediamarkt", label: "Extendido + Precio tachado (11-12 cols: + canon, tipo-iva, strike-price-type)" },
];

export function PcComponentesConfigCard({
  channel,
  config,
  onChange,
  pendingApiKey,
  onPendingApiKeyChange,
  changedFields,
  disabled,
}: ChannelCardProps) {
  const uid = useId();
  const [localApiKey, setLocalApiKey] = useState("");
  const [isEditingKey, setIsEditingKey] = useState(false);

  const channelDef = getMiraklChannel(channel?.key ?? config.channel_key);
  const shortCode = channel?.shortCode ?? "Mk";
  const accentClass =
    channel?.accentClass ?? "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20";

  const extra = config.extra_settings || {};
  const isProd = config.environment === "prod";
  const envUrlKey = isProd ? "prod_api_url" : "test_api_url";
  const presetUrl = isProd ? channelDef?.urls.prod ?? "" : channelDef?.urls.test ?? "";
  const legacyCustom = typeof extra.custom_api_url === "string" ? extra.custom_api_url : "";
  const envUrlValue = typeof extra[envUrlKey] === "string" ? String(extra[envUrlKey]) : legacyCustom;

  const defaultProfile = channelDef?.csvProfile ?? "standard";
  const effectiveProfile = resolveMiraklCsvProfile(defaultProfile, extra);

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

  const ringFor = (field: string) =>
    changedFields?.has(field)
      ? "border-primary bg-primary/[0.04] ring-1 ring-primary/30"
      : "border-border/70 bg-background";

  const patchExtra = (patch: Record<string, unknown>) =>
    onChange({ extra_settings: { ...extra, ...patch } });

  const envUrlId = `${uid}-env-url`;
  const envUrlHelpId = `${uid}-env-url-help`;
  const shopInputId = `${uid}-shop-id`;
  const csvProfileId = `${uid}-csv-profile`;
  const apiKeyInputId = `${uid}-api-key`;

  return (
    <div className="rounded-2xl border border-border/80 bg-card p-6 space-y-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-4">
        <div className="flex items-center gap-3">
          <div className={`flex h-10 w-10 items-center justify-center rounded-xl border font-bold text-base ${accentClass}`}>
            {shortCode}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-foreground text-sm sm:text-base">Conexión y formato Mirakl</h3>
              <Badge variant="outline" className="text-[11px] bg-muted/30">Mirakl MMP</Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Entorno, URL API editable, formato CSV, Shop ID y clave API Seller encriptada.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
        {/* Environment */}
        <div className="space-y-2">
          <span id={`${uid}-env-label`} className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
            <Globe className="h-3.5 w-3.5" /> Entorno activo
          </span>
          <div role="group" aria-labelledby={`${uid}-env-label`} className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={disabled}
              aria-pressed={!isProd}
              onClick={() => onChange({ environment: "test" })}
              className={`px-3 py-2 text-xs font-medium rounded-lg border transition-all text-left cursor-pointer ${
                !isProd
                  ? "border-primary bg-primary/10 text-primary font-semibold"
                  : "border-border/70 hover:bg-muted text-muted-foreground"
              }`}
            >
              <div className="font-semibold">Sandbox / Test</div>
              <div className="text-[10px] opacity-75 truncate">
                {channelDef?.urls.test ? formatMiraklHost(channelDef.urls.test) : "URL personalizada"}
              </div>
            </button>
            <button
              type="button"
              disabled={disabled}
              aria-pressed={isProd}
              onClick={() => onChange({ environment: "prod" })}
              className={`px-3 py-2 text-xs font-medium rounded-lg border transition-all text-left cursor-pointer ${
                isProd
                  ? "border-orange-500 bg-orange-500/10 text-orange-600 dark:text-orange-400 font-semibold"
                  : "border-border/70 hover:bg-muted text-muted-foreground"
              }`}
            >
              <div className="font-semibold">Producción</div>
              <div className="text-[10px] opacity-75 truncate">
                {channelDef?.urls.prod ? formatMiraklHost(channelDef.urls.prod) : "URL personalizada"}
              </div>
            </button>
          </div>
        </div>

        {/* Shop ID */}
        <div className="space-y-2">
          <label htmlFor={shopInputId} className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
            <Store className="h-3.5 w-3.5" /> Shop ID (Opcional)
          </label>
          <input
            id={shopInputId}
            type="text"
            disabled={disabled}
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="Opcional (si gestionas varias tiendas)"
            value={config.shop_id ?? ""}
            onChange={(e) => onChange({ shop_id: e.target.value.trim() || null })}
            className={`w-full min-h-[40px] rounded-xl border px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none ${ringFor("shop_id")}`}
          />
          <p className="text-[11px] text-muted-foreground">
            Déjalo vacío para usar la tienda predeterminada de tu clave API.
          </p>
        </div>

        {/* Editable API URL for active environment */}
        <div className="space-y-2">
          <label htmlFor={envUrlId} className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
            <Globe className="h-3.5 w-3.5" /> URL API ({isProd ? "Producción" : "Sandbox / Test"})
          </label>
          <input
            id={envUrlId}
            type="url"
            disabled={disabled}
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-describedby={envUrlHelpId}
            value={envUrlValue}
            onChange={(e) => patchExtra({ [envUrlKey]: e.target.value })}
            placeholder={presetUrl || "https://tu-instancia.mirakl.net"}
            className={`w-full min-h-[40px] rounded-xl border px-3 py-2 text-xs font-mono text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none ${ringFor(envUrlKey)}`}
          />
          <p id={envUrlHelpId} className="text-[11px] text-muted-foreground">
            {presetUrl
              ? `URL activa por defecto: ${presetUrl} (déjalo vacío para usarla, o edítala si cambia el país/dominio).`
              : "Este canal no tiene URL Sandbox predefinida; introduce tu URL HTTPS de pruebas."}
          </p>
        </div>

        {/* CSV Profile selector */}
        <div className="space-y-2">
          <label htmlFor={csvProfileId} className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
            <FileSpreadsheet className="h-3.5 w-3.5" /> Formato CSV de ofertas (OF01)
          </label>
          <select
            id={csvProfileId}
            disabled={disabled}
            value={effectiveProfile}
            onChange={(e) => patchExtra({ csv_profile: e.target.value })}
            className={`w-full min-h-[40px] rounded-xl border px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none ${ringFor("csv_profile")}`}
          >
            {CSV_PROFILE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.value === defaultProfile ? `${opt.label} (Recomendado)` : opt.label}
              </option>
            ))}
          </select>
          <p className="text-[11px] text-muted-foreground">
            Recomendado para {channel?.name ?? "este canal"}:{" "}
            <span className="font-medium text-foreground">
              {CSV_PROFILE_OPTIONS.find((opt) => opt.value === defaultProfile)?.label ?? defaultProfile}
            </span>
            .
          </p>
        </div>

        {/* API Key */}
        <div className="space-y-2 md:col-span-2">
          <div className="flex items-center justify-between">
            <label htmlFor={apiKeyInputId} className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <KeyRound className="h-3.5 w-3.5" /> Clave API de Mirakl (API Key)
            </label>
            {config.has_api_key && !isEditingKey && (
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5" /> Guardada y encriptada (••••{config.api_key_last4})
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
                className="text-xs font-medium text-primary hover:underline cursor-pointer"
              >
                Cambiar clave
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex gap-2">
                <input
                  id={apiKeyInputId}
                  type="password"
                  disabled={disabled}
                  autoComplete="off"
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
                    className="px-3 py-2 text-xs font-medium rounded-xl border border-border/70 hover:bg-muted cursor-pointer"
                  >
                    Cancelar
                  </button>
                )}
              </div>
              <p className="text-[11px] text-muted-foreground">
                Obtén tu clave en Mirakl Seller: <em>Ajustes de usuario &gt; Clave API</em>.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
