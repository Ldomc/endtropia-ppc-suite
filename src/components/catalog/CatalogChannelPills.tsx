"use client";

import type { ChannelPill } from "@/lib/catalog/channelPills";

const PILL_STYLE: Record<ChannelPill["status"], string> = {
  synced: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  omitted: "bg-muted text-muted-foreground",
  error: "bg-destructive/10 text-destructive",
};

interface CatalogChannelPillsProps {
  pills: ChannelPill[] | undefined;
  onOpen: () => void;
}

export function CatalogChannelPills({ pills, onOpen }: CatalogChannelPillsProps) {
  if (!pills || pills.length === 0) {
    return <span className="text-[10px] text-muted-foreground">—</span>;
  }
  return (
    <div className="flex flex-wrap items-center gap-1">
      {pills.map((pill) => (
        <button
          key={pill.channelKey}
          type="button"
          onClick={onOpen}
          title={pill.title}
          className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold transition-opacity hover:opacity-80 ${PILL_STYLE[pill.status]}`}
        >
          {pill.code}
        </button>
      ))}
    </div>
  );
}
