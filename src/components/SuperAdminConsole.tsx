"use client";

import { useCallback, useEffect, useState } from "react";
import { Copy, Crown, UserPlus } from "lucide-react";
import {
  AdminDirectorySection,
  type AdminStoreRow,
  type AdminUserRow,
} from "@/components/AdminDirectorySection";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { StoreRole } from "@/types/domain";

export function SuperAdminConsole({ adminEmail }: { adminEmail: string }) {
  const [query, setQuery] = useState("");
  const [stores, setStores] = useState<AdminStoreRow[]>([]);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [storeId, setStoreId] = useState<string>("__new__");
  const [newStoreName, setNewStoreName] = useState("");
  const [newStoreUrl, setNewStoreUrl] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<StoreRole>("owner");
  const [mode, setMode] = useState<"direct" | "invite">("direct");
  const [password, setPassword] = useState("");
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const loadOverview = useCallback(async (search: string) => {
    const url = search
      ? `/api/admin/overview?q=${encodeURIComponent(search)}`
      : "/api/admin/overview";
    const res = await fetch(url);
    if (!res.ok) return;
    const json = (await res.json()) as {
      stores: AdminStoreRow[];
      users: AdminUserRow[];
    };
    setStores(json.stores ?? []);
    setUsers(json.users ?? []);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => void loadOverview(query), 200);
    return () => clearTimeout(t);
  }, [query, loadOverview]);

  async function handleProvision(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setFeedback(null);
    setInviteUrl(null);
    try {
      const res = await fetch("/api/admin/provision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          store_id: storeId === "__new__" ? null : storeId,
          new_store_name: storeId === "__new__" ? newStoreName : null,
          new_store_url: storeId === "__new__" ? newStoreUrl || null : null,
          email,
          role,
          mode,
          password: mode === "direct" ? password : undefined,
        }),
      });
      const json = (await res.json()) as {
        mode?: string;
        inviteUrl?: string;
        error?: string;
      };
      if (!res.ok) {
        setFeedback(json.error ?? "Error ejecutando alta.");
        return;
      }
      setEmail("");
      setPassword("");
      setNewStoreName("");
      setNewStoreUrl("");
      if (json.inviteUrl) {
        setInviteUrl(json.inviteUrl);
        setFeedback("Invitación generada. Copia el enlace y envíaselo al usuario.");
      } else {
        setFeedback(
          json.mode === "created"
            ? "Usuario creado, verificado y vinculado a la tienda."
            : "Acceso asignado correctamente."
        );
      }
      await loadOverview(query);
    } finally {
      setBusy(false);
    }
  }

  async function assignSelfOwner(targetStoreId: string) {
    setFeedback(null);
    const res = await fetch("/api/admin/provision", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        store_id: targetStoreId,
        email: adminEmail,
        role: "owner",
        mode: "direct",
      }),
    });
    if (res.ok) {
      setFeedback(
        "Te has asignado como owner de esa tienda. Recarga para verla en el selector."
      );
      await loadOverview(query);
    }
  }

  async function revokeMembership(memberId: string) {
    const res = await fetch(
      `/api/admin/provision?member_id=${encodeURIComponent(memberId)}`,
      {
        method: "DELETE",
      }
    );
    if (res.ok) await loadOverview(query);
  }

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-2xl border border-amber-500/30 bg-slate-900/40 p-5 shadow-xl backdrop-blur-sm space-y-4">
        <header className="flex items-center gap-2.5 border-b border-amber-500/20 pb-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500 dark:text-amber-400 border border-amber-500/20">
            <UserPlus className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <span>Alta en 1 Clic: Usuario + Tienda</span>
              <Badge variant="warning" className="text-[10px] uppercase font-mono">
                Super Admin
              </Badge>
            </h2>
            <p className="text-xs text-muted-foreground">
              Aprovisionamiento instantáneo sin ejecutar scripts SQL ni tocar consola externa
            </p>
          </div>
        </header>

        <form onSubmit={handleProvision} className="grid gap-3.5 md:grid-cols-3">
          <div>
            <label htmlFor="adm-store" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Tienda destino
            </label>
            <select
              id="adm-store"
              value={storeId}
              onChange={(e) => setStoreId(e.target.value)}
              className="h-9 w-full rounded-lg border border-input bg-background px-3 py-1 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50"
            >
              <option value="__new__">+ Crear nueva tienda...</option>
              {stores.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.slug})
                </option>
              ))}
            </select>
          </div>

          {storeId === "__new__" ? (
            <>
              <div>
                <label htmlFor="adm-new-name" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Nombre nueva tienda
                </label>
                <Input
                  id="adm-new-name"
                  type="text"
                  required
                  value={newStoreName}
                  onChange={(e) => setNewStoreName(e.target.value)}
                  placeholder="Ej. ElectroShop"
                  className="text-xs"
                />
              </div>
              <div>
                <label htmlFor="adm-new-url" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  URL WooCommerce (opcional)
                </label>
                <Input
                  id="adm-new-url"
                  type="url"
                  value={newStoreUrl}
                  onChange={(e) => setNewStoreUrl(e.target.value)}
                  placeholder="https://electroshop.es"
                  className="text-xs font-mono"
                />
              </div>
            </>
          ) : null}

          <div>
            <label htmlFor="adm-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Email del usuario
            </label>
            <Input
              id="adm-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="cliente@tienda.com"
              className="text-xs"
            />
          </div>

          <div>
            <label htmlFor="adm-mode" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Modo de alta / Rol
            </label>
            <div className="flex gap-2">
              <select
                id="adm-mode"
                value={mode}
                onChange={(e) => setMode(e.target.value as "direct" | "invite")}
                className="h-9 flex-1 rounded-lg border border-input bg-background px-2.5 py-1 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50"
              >
                <option value="direct">Contraseña directa</option>
                <option value="invite">Enlace invitación</option>
              </select>
              <select
                aria-label="Rol"
                value={role}
                onChange={(e) => setRole(e.target.value as StoreRole)}
                className="h-9 rounded-lg border border-input bg-background px-2.5 py-1 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50"
              >
                <option value="owner">owner</option>
                <option value="admin">admin</option>
                <option value="viewer">viewer</option>
              </select>
            </div>
          </div>

          {mode === "direct" ? (
            <div>
              <label htmlFor="adm-pw" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Contraseña inicial (solo si es nuevo)
              </label>
              <Input
                id="adm-pw"
                type="password"
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 8 caracteres"
                className="text-xs font-mono"
              />
            </div>
          ) : null}

          <div className="flex items-end md:col-span-3 pt-2">
            <Button
              type="submit"
              disabled={busy}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold gap-1.5 shadow-md shadow-amber-500/20"
            >
              <Crown className="h-4 w-4" />
              <span>{busy ? "Procesando..." : "Crear / Asignar ahora"}</span>
            </Button>
          </div>
        </form>

        {inviteUrl ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
            <code className="truncate font-mono text-[11px] text-emerald-300">
              {inviteUrl}
            </code>
            <Button
              type="button"
              variant="emerald"
              size="sm"
              onClick={() => void navigator.clipboard.writeText(inviteUrl)}
              className="h-7 gap-1 text-[11px]"
            >
              <Copy className="h-3 w-3" />
              <span>Copiar enlace</span>
            </Button>
          </div>
        ) : null}

        {feedback ? (
          <p role="status" className="text-xs text-slate-300 font-medium">
            {feedback}
          </p>
        ) : null}
      </section>

      <AdminDirectorySection
        query={query}
        onQueryChange={setQuery}
        stores={stores}
        users={users}
        onAssignSelfOwner={assignSelfOwner}
        onRevokeMembership={revokeMembership}
      />
    </div>
  );
}
