"use client";

import { useRouter } from "next/navigation";
import { Store as StoreIcon } from "lucide-react";
import type { StoreAccess } from "@/types/domain";

interface StoreSwitcherProps {
  stores: StoreAccess[];
  activeSlug: string | null;
}

export function StoreSwitcher({ stores, activeSlug }: StoreSwitcherProps) {
  const router = useRouter();

  if (stores.length === 0) {
    return (
      <span className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-400">
        Sin tiendas asignadas
      </span>
    );
  }

  return (
    <label className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-200">
      <StoreIcon className="h-3.5 w-3.5 text-indigo-400" />
      <span className="sr-only">Seleccionar tienda</span>
      <select
        aria-label="Seleccionar tienda"
        value={activeSlug ?? stores[0]?.slug ?? ""}
        onChange={(event) => {
          const slug = event.target.value;
          router.push(`/?store=${encodeURIComponent(slug)}`);
        }}
        className="bg-transparent font-medium text-slate-100 focus:outline-none"
      >
        {stores.map((store) => (
          <option key={store.id} value={store.slug} className="bg-slate-900 text-slate-100">
            {store.name} ({store.role})
          </option>
        ))}
      </select>
    </label>
  );
}
