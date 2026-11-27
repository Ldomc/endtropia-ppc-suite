"use client";

import { Check, Loader2, Lock } from "lucide-react";
import type { ModuleStateItem } from "@/lib/modules/moduleRegistry";

export interface UiModule extends ModuleStateItem {
  requiresIntegration?: boolean;
}

interface ModuleCardProps {
  mod: UiModule;
  isUpdating: boolean;
  isJustSaved: boolean;
  onToggle: (key: string, currentEnabled: boolean) => void;
}

export function ModuleCard({ mod, isUpdating, isJustSaved, onToggle }: ModuleCardProps) {
  if (!mod.implemented) {
    return (
      <article className="flex flex-col justify-between rounded-xl border border-border/50 bg-muted/40 p-3.5 opacity-60 grayscale">
        <div>
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-muted-foreground">{mod.name}</span>
            <button
              type="button"
              disabled
              aria-disabled="true"
              aria-label={`${mod.name} — Próximamente`}
              className="inline-flex h-6 w-11 shrink-0 cursor-not-allowed items-center justify-center rounded-full border border-border/70 bg-muted text-muted-foreground"
            >
              <Lock className="h-3 w-3" />
            </button>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
            {mod.description}
          </p>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2 pt-1 text-[10px]">
          <span className="inline-flex items-center rounded-full border border-border/70 bg-background/60 px-2 py-0.5 font-semibold text-muted-foreground">
            Próximamente
          </span>
          <span className="font-mono text-muted-foreground/70">{mod.key}</span>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`flex flex-col justify-between rounded-xl border p-3.5 transition-colors ${
        mod.enabled
          ? "border-primary/35 bg-primary/5"
          : "border-border/70 bg-background/70"
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="block text-xs font-semibold text-foreground">{mod.name}</span>
            {mod.badgeHint && (
              <span className="mt-1 inline-flex items-center rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                {mod.badgeHint}
              </span>
            )}
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={mod.enabled}
            aria-label={`${mod.enabled ? "Desactivar" : "Activar"} ${mod.name}`}
            onClick={() => onToggle(mod.key, mod.enabled)}
            disabled={isUpdating}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50 ${
              mod.enabled ? "bg-primary" : "bg-muted-foreground/30"
            }`}
          >
            {isUpdating ? (
              <Loader2 className="mx-auto h-3.5 w-3.5 animate-spin text-white" />
            ) : isJustSaved ? (
              <Check className="mx-auto h-3.5 w-3.5 text-white" />
            ) : (
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                  mod.enabled ? "translate-x-5" : "translate-x-0"
                }`}
              />
            )}
          </button>
        </div>
        <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
          {mod.description}
        </p>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2 pt-1 text-[10px]">
        <span
          className={`inline-flex items-center rounded-full border px-2 py-0.5 font-semibold ${
            mod.enabled
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
              : "border-border/70 bg-muted text-muted-foreground"
          }`}
        >
          {mod.enabled ? "Activo" : "Inactivo"}
        </span>
        {mod.requiresIntegration && (
          <span className="text-muted-foreground/80">Requiere API</span>
        )}
      </div>
    </article>
  );
}
