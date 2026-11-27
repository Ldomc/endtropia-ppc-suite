"use client";

import { Clock, Sparkles } from "lucide-react";
import type { ChannelCatalogEntry } from "@/lib/marketplaces/channelCatalog";
import { getChannelUiFamilyLabel } from "@/lib/marketplaces/hubCatalog";
import type { ChannelRequestRecord } from "./types";

interface ExpandChannelCardProps {
  channel: ChannelCatalogEntry;
  request?: ChannelRequestRecord;
  onRequestChannel: (channel: ChannelCatalogEntry) => void;
}

function formatShortDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("es-ES", { day: "numeric", month: "short" });
  } catch {
    return iso;
  }
}

export function ExpandChannelCard({
  channel,
  request,
  onRequestChannel,
}: ExpandChannelCardProps) {
  const isReady = channel.implementedInHub;
  const uiFamilyLabel = getChannelUiFamilyLabel(channel.family);

  return (
    <article className="rounded-2xl border border-border/80 bg-card p-5 flex flex-col gap-2.5 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`h-8 w-8 shrink-0 rounded-lg border flex items-center justify-center text-[11px] font-bold ${channel.accentClass}`}
          >
            {channel.shortCode}
          </span>
          <h3 className="text-sm font-semibold text-foreground truncate">{channel.name}</h3>
        </div>
        {request ? (
          <span className="shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
            En revisión
          </span>
        ) : isReady ? (
          <span className="shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25">
            Disponible para activar
          </span>
        ) : (
          <span className="shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground border border-border/70">
            Próximamente
          </span>
        )}
      </div>

      <p className="text-[11px] font-medium text-muted-foreground">
        {uiFamilyLabel} · {channel.familyLabel}
      </p>
      <p className="text-xs text-muted-foreground leading-relaxed">
        {request
          ? `Solicitado el ${formatShortDate(request.requestedAt)} · te avisaremos pronto`
          : channel.benefit}
      </p>

      {request ? (
        <button
          type="button"
          disabled
          className="mt-auto min-h-[40px] w-full rounded-xl border border-border/70 bg-muted/60 text-muted-foreground text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-not-allowed"
        >
          <Clock className="h-3.5 w-3.5" />
          <span>Solicitud enviada</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => onRequestChannel(channel)}
          className="mt-auto min-h-[40px] w-full rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Solicitar activación</span>
        </button>
      )}
    </article>
  );
}
