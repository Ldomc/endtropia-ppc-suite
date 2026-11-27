"use client";

import { useId } from "react";
import { Search } from "lucide-react";
import {
  CHANNEL_UI_FAMILIES,
  type ChannelUiFamily,
} from "@/lib/marketplaces/hubCatalog";

interface ChannelFilterControlsProps {
  query: string;
  onQueryChange: (next: string) => void;
  uiFamily: "all" | ChannelUiFamily;
  onUiFamilyChange: (next: "all" | ChannelUiFamily) => void;
  placeholder?: string;
}

export function ChannelFilterControls({
  query,
  onQueryChange,
  uiFamily,
  onUiFamilyChange,
  placeholder = "Buscar canal por nombre o tecnología…",
}: ChannelFilterControlsProps) {
  const searchId = useId();

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative flex-1 max-w-sm">
        <label htmlFor={searchId} className="sr-only">
          Buscar canal
        </label>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          id={searchId}
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder={placeholder}
          className="min-h-[40px] w-full rounded-xl border border-border/80 bg-card pl-9 pr-3 text-xs text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrar por familia de canal">
        <button
          type="button"
          aria-pressed={uiFamily === "all"}
          onClick={() => onUiFamilyChange("all")}
          className={`min-h-[36px] rounded-full border px-3 text-xs font-medium transition-colors cursor-pointer ${
            uiFamily === "all"
              ? "border-foreground bg-foreground text-background"
              : "border-border/80 bg-card text-muted-foreground hover:bg-muted/60 hover:text-foreground"
          }`}
        >
          Todos
        </button>
        {CHANNEL_UI_FAMILIES.map((family) => {
          const active = uiFamily === family.id;
          return (
            <button
              key={family.id}
              type="button"
              aria-pressed={active}
              onClick={() => onUiFamilyChange(family.id)}
              className={`min-h-[36px] rounded-full border px-3 text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? "border-foreground bg-foreground text-background"
                  : "border-border/80 bg-card text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              }`}
            >
              {family.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
