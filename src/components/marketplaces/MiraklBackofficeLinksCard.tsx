"use client";

// Endtropia Hub — Direct Mirakl Seller Portal Deep-Links Card

import { ExternalLink } from "lucide-react";
import { buildMiraklBackofficeLinks } from "@/lib/marketplaces/mirakl/backofficeLinks";
import type { MiraklEnvironment } from "@/lib/marketplaces/mirakl/types";

interface MiraklBackofficeLinksCardProps {
  channelKey: string;
  channelLabel: string;
  environment: MiraklEnvironment;
  customApiUrl?: unknown;
  extraSettings?: Record<string, unknown> | null;
}

export function MiraklBackofficeLinksCard({
  channelKey,
  channelLabel,
  environment,
  customApiUrl,
  extraSettings,
}: MiraklBackofficeLinksCardProps) {
  const { origin, links } = buildMiraklBackofficeLinks({
    channelKey,
    environment,
    customApiUrl,
    extraSettings,
  });
  if (!origin || links.length === 0) return null;

  const operativa = links.filter((l) => l.group === "operativa");
  const contabilidad = links.filter((l) => l.group === "contabilidad");

  return (
    <div className="rounded-xl border border-border/70 bg-card p-5 space-y-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-3">
        <h3 className="text-sm font-semibold text-foreground">Accesos directos · {channelLabel}</h3>
        <span className="text-[11px] font-mono text-muted-foreground">{origin}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Operativa y Catálogo
          </p>
          <div className="flex flex-wrap gap-2">
            {operativa.map((item) => (
              <a
                key={item.id}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[36px] px-3 py-1.5 rounded-lg border border-border/70 bg-background hover:bg-muted/60 hover:border-primary/40 text-xs font-medium text-foreground inline-flex items-center gap-1.5 transition-colors"
              >
                <span>{item.label}</span>
                <ExternalLink className="h-3 w-3 text-muted-foreground" />
              </a>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Contabilidad y Extractos
          </p>
          <div className="flex flex-wrap gap-2">
            {contabilidad.map((item) => (
              <a
                key={item.id}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[36px] px-3 py-1.5 rounded-lg border border-border/70 bg-background hover:bg-muted/60 hover:border-primary/40 text-xs font-medium text-foreground inline-flex items-center gap-1.5 transition-colors"
              >
                <span>{item.label}</span>
                <ExternalLink className="h-3 w-3 text-muted-foreground" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
