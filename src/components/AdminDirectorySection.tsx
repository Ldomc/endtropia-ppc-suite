"use client";

import { Crown, Search, Store, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          type="search"
          aria-label="Buscar tiendas o usuarios"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Buscar por tienda, dominio o correo electrónico..."
          className="w-full h-10 rounded-xl border border-input bg-background py-2 pl-9 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Stores list */}
        <section className="relative overflow-hidden rounded-2xl border border-border bg-card/60 p-5 shadow-sm dark:shadow-lg backdrop-blur-sm space-y-3">
          <header className="flex items-center justify-between border-b border-border/70 pb-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Store className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
              <span>Tiendas Registradas</span>
            </div>
            <Badge variant="secondary" className="font-mono text-[10px]">
              {stores.length}
            </Badge>
          </header>
          <ul className="divide-y divide-border/60 text-xs">
            {stores.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-2 py-3 transition-colors hover:bg-muted/40 px-2 rounded-lg">
                <div>
                  <p className="font-semibold text-foreground">{s.name}</p>
                  <p className="font-mono text-[11px] text-muted-foreground">
                    {s.slug} · <span className="text-foreground">{s.members_count} miembros</span>
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onAssignSelfOwner(s.id)}
                  className="h-7 text-[11px]"
                >
                  Entrar como owner
                </Button>
              </li>
            ))}
          </ul>
        </section>

        {/* Users list */}
        <section className="relative overflow-hidden rounded-2xl border border-border bg-card/60 p-5 shadow-sm dark:shadow-lg backdrop-blur-sm space-y-3">
          <header className="flex items-center justify-between border-b border-border/70 pb-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Crown className="h-4 w-4 text-amber-500 dark:text-amber-400" />
              <span>Directorio de Usuarios</span>
            </div>
            <Badge variant="secondary" className="font-mono text-[10px]">
              {users.length}
            </Badge>
          </header>
          <ul className="divide-y divide-border/60 text-xs">
            {users.map((u) => (
              <li key={u.id} className="space-y-2 py-3 px-2 rounded-lg hover:bg-muted/40 transition-colors">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-foreground font-medium">{u.email}</span>
                  {u.is_super_admin ? (
                    <Badge variant="warning" className="px-1.5 py-0 text-[9px] uppercase font-mono">
                      SUPER ADMIN
                    </Badge>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(u.memberships ?? []).map((m) => (
                    <span
                      key={m.member_id}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1 text-[11px] text-foreground"
                    >
                      <span>{m.store_name}</span>
                      <Badge variant="outline" className="px-1 py-0 text-[9px] uppercase font-mono">
                        {m.role}
                      </Badge>
                      <button
                        type="button"
                        onClick={() => onRevokeMembership(m.member_id)}
                        aria-label={`Quitar ${m.store_name} a ${u.email}`}
                        className="text-muted-foreground hover:text-rose-600 dark:hover:text-rose-400 ml-0.5 transition-colors"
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
