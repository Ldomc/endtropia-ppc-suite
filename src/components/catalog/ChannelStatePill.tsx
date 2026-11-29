"use client";

import type { ProductChannelStateSummary } from "@/types/catalog";
import {
  formatChannelPillText,
  getChannelDisplayName,
  getChannelPillClasses,
  getChannelStatusVariant,
} from "@/lib/catalog/channelBadges";

interface ChannelStatePillProps {
  channelKey: string;
  state?: ProductChannelStateSummary | null;
  onClick?: () => void;
}

export function ChannelStatePill({ channelKey, state, onClick }: ChannelStatePillProps) {
  const syncStatus = state?.sync_status;
  const variant = getChannelStatusVariant(syncStatus);
  const pillText = formatChannelPillText(channelKey, syncStatus);
  const displayName = getChannelDisplayName(channelKey);
  const classes = getChannelPillClasses(variant);

  const tooltipParts: string[] = [displayName];
  if (syncStatus === "synced") {
    tooltipParts.push("Publicado");
    if (state?.published_price != null) tooltipParts.push(`${state.published_price.toFixed(2)}€`);
    if (state?.published_stock != null) tooltipParts.push(`${state.published_stock} uds`);
  } else if (syncStatus === "error") {
    tooltipParts.push("Error");
    if (state?.last_sync_error) tooltipParts.push(`— ${state.last_sync_error}`);
  } else if (syncStatus === "omitted") {
    tooltipParts.push("Omitido por reglas");
  } else {
    tooltipParts.push("Sin sincronizar");
  }

  const tooltip = tooltipParts.join(" ");

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      title={tooltip}
      className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[9px] font-semibold border transition-all cursor-pointer ${classes}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full shrink-0 ${
          variant === "success"
            ? "bg-emerald-500"
            : variant === "error"
            ? "bg-destructive animate-pulse"
            : variant === "muted"
            ? "bg-muted-foreground/50"
            : "bg-amber-500"
        }`}
      />
      <span>{pillText}</span>
    </button>
  );
}
