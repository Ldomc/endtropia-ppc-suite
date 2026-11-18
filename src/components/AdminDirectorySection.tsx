"use client";

import { Crown, Search, Store, Trash2 } from "lucide-react";
import type { StoreRole } from "@/types/domain";

export interface AdminStoreRow {
  id: string;
  slug: string;
  name: string;
  domain: string | null;
  currency: string;
  members_count: number;
}

export interface AdminUserRow {
  id: string;
  email: string;
  email_verified: boolean;
  is_super_admin: boolean;
  memberships: Array<{
    member_id: string;
    store_id: string;
    store_slug: string;
    store_name: string;
    role: StoreRole;
  }>;
}

interface AdminDirectorySectionProps {
  query: string;
  onQueryChange: (q: string) => void;
  stores: AdminStoreRow[];
  users: AdminUserRow[];
  onAssignSelfOwner: (storeId: string) => void;
  onRevokeMembership: (memberId: string) => void;
}

export function AdminDirectorySection({
  query,
  onQueryChange,
  stores,
  users,
  onAssignSelfOwner,
  onRevokeMembership,
}: AdminDirectorySectionProps) {
  return (
    <div className="space-y-6">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
        <input
          type="search"
          aria-label="Buscar tiendas o usuarios"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Buscar por tienda, dominio o correo electrónico..."
          className="w-full rounded-xl border border-slate-800 bg-slate-900/70 py-2 pl-9 pr-3 text-xs text-white focus:border-indigo-500 focus:outline-none"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Store className="h-4 w-4 text-indigo-400" />
            Tiendas ({stores.length})
          </div>
          <ul className="divide-y divide-slate-800/80 text-xs">
            {stores.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-2 py-2.5">
                <div>
                  <p className="font-medium text-white">{s.name}</p>
                  <p className="font-mono text-[11px] text-slate-400">
                    {s.slug} · {s.members_count} usuarios
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onAssignSelfOwner(s.id)}
                  className="rounded-lg border border-slate-700 px-2.5 py-1 text-[11px] text-slate-300 hover:bg-slate-800"
                >
                  Entrar como owner
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Crown className="h-4 w-4 text-amber-400" />
            Usuarios ({users.length})
          </div>
          <ul className="divide-y divide-slate-800/80 text-xs">
            {users.map((u) => (
              <li key={u.id} className="space-y-1.5 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-slate-200">{u.email}</span>
                  {u.is_super_admin ? (
                    <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-medium text-amber-300">
                      SUPER ADMIN
                    </span>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(u.memberships ?? []).map((m) => (
                    <span
                      key={m.member_id}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-slate-950 px-2 py-0.5 text-[11px] text-slate-300"
                    >
                      {m.store_name} ({m.role})
                      <button
                        type="button"
                        onClick={() => onRevokeMembership(m.member_id)}
                        aria-label={`Quitar ${m.store_name} a ${u.email}`}
                        className="text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
