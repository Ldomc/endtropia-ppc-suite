"use client";

// Endtropia Hub — Mirakl Platform Auto-Discovery Panel (OF61 States & AF01 Offer Fields)

import { useState } from "react";
import { CheckCircle2, Globe, Loader2, Sparkles } from "lucide-react";
import type { DiscoveredMiraklField } from "@/lib/marketplaces/mirakl/platformDiscovery";
import type { MiraklCsvProfile } from "@/lib/marketplaces/registry";
import type { ConditionOption } from "./types";

interface MiraklDiscoveryPanelProps {
  storeId: string;
  channelKey: string;
  channelLabel: string;
  environment: "test" | "prod";
  shopId: string | null;
  hasApiKey: boolean;
  effectiveCustomUrl: string;
  currentCsvProfile: MiraklCsvProfile;
  discoveredStates: ConditionOption[];
  discoveredFields: DiscoveredMiraklField[];
  recommendedProfile?: MiraklCsvProfile;
  discoveredAt?: string;
  disabled?: boolean;
  onApplyProfile: (profile: MiraklCsvProfile) => void;
  onDiscoveryComplete: (payload: {
    states: ConditionOption[];
    fields: DiscoveredMiraklField[];
    recommendedProfile: MiraklCsvProfile;
    discoveredAt: string;
    persistedUrlKey?: "prod_api_url" | "test_api_url";
    persistedUrl?: string | null;
  }) => void;
}

export function MiraklDiscoveryPanel({
  storeId,
  channelKey,
  channelLabel,
  environment,
  shopId,
  hasApiKey,
  effectiveCustomUrl,
  currentCsvProfile,
  discoveredStates,
  discoveredFields,
  recommendedProfile,
  discoveredAt,
  disabled,
  onApplyProfile,
  onDiscoveryComplete,
}: MiraklDiscoveryPanelProps) {
  const [isDiscovering, setIsDiscovering] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const handleDiscover = async () => {
    setIsDiscovering(true);
    setStatusMsg(null);
    setErrMsg(null);
    const trimmedUrl = effectiveCustomUrl.trim() || null;
    try {
      const res = await fetch(`/api/stores/${storeId}/marketplaces/${channelKey}/discover`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          environment,
          shop_id: shopId,
          custom_api_url: trimmedUrl,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.error || `Error detectando OF61/AF01 en ${channelLabel}.`);
      }
      const states = (json.states ?? []) as ConditionOption[];
      const fields = (json.additionalFields ?? []) as DiscoveredMiraklField[];
      onDiscoveryComplete({
        states,
        fields,
        recommendedProfile: json.recommendedCsvProfile as MiraklCsvProfile,
        discoveredAt: String(json.discoveredAt ?? new Date().toISOString()),
        persistedUrlKey: environment === "prod" ? "prod_api_url" : "test_api_url",
        persistedUrl: trimmedUrl,
      });
      setStatusMsg(
        `Conexión OK · ${states.length} estados (OF61) y ${fields.length} campos extra de oferta (AF01).`
      );
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : "Error de red al consultar Mirakl.");
    } finally {
      setIsDiscovering(false);
    }
  };

  const canApplyRecommended =
    Boolean(recommendedProfile) && recommendedProfile !== currentCsvProfile;

  return (
    <div className="rounded-2xl border border-border/80 bg-card p-6 space-y-4 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Globe className="h-4 w-4 text-primary" />
            <span>Comprobar conexión y autodetección (OF61 / AF01)</span>
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Verifica la API Key y actualiza los estados oficiales (<code>OF61</code>) y campos extra (<code>AF01</code>) desde {channelLabel}.
          </p>
        </div>
        <button
          type="button"
          disabled={disabled || isDiscovering || !hasApiKey}
          onClick={handleDiscover}
          className="min-h-[38px] px-4 rounded-xl border border-primary/35 bg-primary/10 text-primary hover:bg-primary/15 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
        >
          {isDiscovering ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
          <span>Probar y detectar desde Mirakl</span>
        </button>
      </div>

      {!hasApiKey && (
        <p className="text-[11px] text-muted-foreground">
          Guarda primero tu API Key para probar la conexión y detectar estados/campos de {channelLabel}.
        </p>
      )}

      {errMsg && (
        <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
          {errMsg}
        </div>
      )}

      {(statusMsg || discoveredAt) && (
        <div role="status" aria-live="polite" className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 px-3.5 py-2.5 text-xs space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span>
                {statusMsg ?? `Metadatos OF61/AF01 cargados (${discoveredStates.length} estados · ${discoveredFields.length} campos OFFER)`}
                {recommendedProfile ? ` · Formato detectado: ${recommendedProfile}` : ""}
              </span>
            </div>
            {canApplyRecommended && recommendedProfile && (
              <button
                type="button"
                disabled={disabled}
                onClick={() => onApplyProfile(recommendedProfile)}
                className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold hover:bg-emerald-700 cursor-pointer"
              >
                Aplicar formato {recommendedProfile}
              </button>
            )}
          </div>
          {discoveredFields.length > 0 && (
            <div className="text-[11px] text-muted-foreground font-mono">
              AF01 OFFER: {discoveredFields.map((f) => `${f.code}${f.required ? "*" : ""}`).join(", ")}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
