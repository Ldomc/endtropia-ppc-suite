"use client";

import Link from "next/link";
import { ArrowLeft, Lock, Sparkles } from "lucide-react";
import type { ChannelCatalogEntry } from "@/lib/marketplaces/channelCatalog";
import { getChannelUiFamilyLabel } from "@/lib/marketplaces/hubCatalog";

interface UncontractedChannelCardProps {
  channel: ChannelCatalogEntry;
  isSuperAdmin: boolean;
  hasRequest: boolean;
  onBackToHub: () => void;
  onRequestChannel: (channel: ChannelCatalogEntry) => void;
}

export function UncontractedChannelCard({
  channel,
  isSuperAdmin,
  hasRequest,
  onBackToHub,
  onRequestChannel,
}: UncontractedChannelCardProps) {
  return (
    <div className="max-w-2xl mx-auto py-8 space-y-4">
      <button
        type="button"
        onClick={onBackToHub}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Volver a Marketplaces</span>
      </button>

      <article className="rounded-2xl border border-border/80 bg-card p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className={`h-10 w-10 shrink-0 rounded-xl border flex items-center justify-center text-xs font-bold ${channel.accentClass}`}
            >
              {channel.shortCode}
            </span>
            <div>
              <h1 className="text-lg font-bold text-foreground">{channel.name}</h1>
              <p className="text-xs text-muted-foreground">
                {getChannelUiFamilyLabel(channel.family)} · {channel.familyLabel}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-muted px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
            <Lock className="h-3 w-3" />
            {channel.implementedInHub ? "Módulo no contratado" : "Próximamente"}
          </span>
        </div>

        <p className="text-xs leading-relaxed text-muted-foreground">
          Este canal no está habilitado para esta tienda. Solicita su activación para que nuestro equipo lo configure sobre tu catálogo actual.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            disabled={hasRequest}
            onClick={() => onRequestChannel(channel)}
            className="min-h-[42px] px-5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{hasRequest ? "Solicitud enviada" : "Solicitar activación"}</span>
          </button>

          <button
            type="button"
            onClick={onBackToHub}
            className="min-h-[42px] px-4 rounded-xl border border-border/80 bg-background hover:bg-muted text-xs font-semibold text-foreground cursor-pointer"
          >
            Volver al Hub
          </button>

          {isSuperAdmin && (
            <Link
              href="/admin"
              className="ml-auto text-xs font-semibold text-primary hover:underline"
            >
              Gestionar en /admin →
            </Link>
          )}
        </div>
      </article>
    </div>
  );
}
