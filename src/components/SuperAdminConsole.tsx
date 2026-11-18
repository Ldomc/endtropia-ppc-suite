"use client";

import { useCallback, useEffect, useState } from "react";
import { Copy, Crown, UserPlus } from "lucide-react";
import {
  AdminDirectorySection,
  type AdminStoreRow,
  type AdminUserRow,
} from "@/components/AdminDirectorySection";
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
    const url = search ? `/api/admin/overview?q=${encodeURIComponent(search)}` : "/api/admin/overview";
    const res = await fetch(url);
    if (!res.ok) return;
    const json = (await res.json()) as { stores: AdminStoreRow[]; users: AdminUserRow[] };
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
      const json = (await res.json()) as { mode?: string; inviteUrl?: string; error?: string };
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
      body: JSON.stringify({ store_id: targetStoreId, email: adminEmail, role: "owner", mode: "direct" }),
    });
    if (res.ok) {
      setFeedback("Te has asignado como owner de esa tienda. Recarga para verla en el selector.");
      await loadOverview(query);
    }
  }

  async function revokeMembership(memberId: string) {
    const res = await fetch(`/api/admin/provision?member_id=${encodeURIComponent(memberId)}`, {
      method: "DELETE",
    });
    if (res.ok) await loadOverview(query);
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-amber-500/20 bg-slate-900/60 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <UserPlus className="h-4 w-4 text-amber-400" />
          <h2 className="text-sm font-semibold text-white">
            Alta en 1 clic: Usuario + Tienda (sin tocar SQL ni InsForge)
          </h2>
        </div>

        <form onSubmit={handleProvision} className="grid gap-3 md:grid-cols-3">
          <div>
            <label htmlFor="adm-store" className="mb-1 block text-xs text-slate-400">
              Tienda destino
            </label>
            <select
              id="adm-store"
              value={storeId}
              onChange={(e) => setStoreId(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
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
                <label htmlFor="adm-new-name" className="mb-1 block text-xs text-slate-400">
                  Nombre nueva tienda
                </label>
                <input
                  id="adm-new-name"
                  type="text"
                  required
                  value={newStoreName}
                  onChange={(e) => setNewStoreName(e.target.value)}
                  placeholder="Ej. ElectroShop"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label htmlFor="adm-new-url" className="mb-1 block text-xs text-slate-400">
                  URL WooCommerce (opcional)
                </label>
                <input
                  id="adm-new-url"
                  type="url"
                  value={newStoreUrl}
                  onChange={(e) => setNewStoreUrl(e.target.value)}
                  placeholder="https://electroshop.es"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
              </div>
            </>
          ) : null}

          <div>
            <label htmlFor="adm-email" className="mb-1 block text-xs text-slate-400">
              Email del usuario
            </label>
            <input
              id="adm-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="cliente@tienda.com"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
            />
          </div>

          <div>
            <label htmlFor="adm-mode" className="mb-1 block text-xs text-slate-400">
              Modo de alta / Rol
            </label>
            <div className="flex gap-2">
              <select
                id="adm-mode"
                value={mode}
                onChange={(e) => setMode(e.target.value as "direct" | "invite")}
                className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white"
              >
                <option value="direct">Contraseña directa</option>
                <option value="invite">Enlace invitación</option>
              </select>
              <select
                aria-label="Rol"
                value={role}
                onChange={(e) => setRole(e.target.value as StoreRole)}
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white"
              >
                <option value="owner">owner</option>
                <option value="admin">admin</option>
                <option value="viewer">viewer</option>
              </select>
            </div>
          </div>

          {mode === "direct" ? (
            <div>
              <label htmlFor="adm-pw" className="mb-1 block text-xs text-slate-400">
                Contraseña inicial (solo si es nuevo)
              </label>
              <input
                id="adm-pw"
                type="password"
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 8 caracteres"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
            </div>
          ) : null}

          <div className="flex items-end md:col-span-3">
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-60"
            >
              <Crown className="h-3.5 w-3.5" />
              {busy ? "Procesando..." : "Crear / Asignar ahora"}
            </button>
          </div>
        </form>

        {inviteUrl ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
            <code className="truncate font-mono text-[11px]">{inviteUrl}</code>
            <button
              type="button"
              onClick={() => void navigator.clipboard.writeText(inviteUrl)}
              className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-[11px] text-white"
            >
              <Copy className="h-3 w-3" />
              Copiar enlace
            </button>
          </div>
        ) : null}

        {feedback ? (
          <p role="status" className="text-xs text-slate-300">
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
