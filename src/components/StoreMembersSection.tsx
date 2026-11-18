"use client";

import { useCallback, useEffect, useState } from "react";
import { Copy, Link2, Trash2, UserPlus, Users } from "lucide-react";
import type { StoreRole } from "@/types/domain";

interface MemberItem {
  id: string;
  user_id: string;
  email: string;
  role: StoreRole;
  created_at: string;
}

interface PendingInvite {
  id: string;
  email: string;
  role: StoreRole;
  expires_at: string;
}

interface StoreMembersSectionProps {
  storeId: string;
  isOwner: boolean;
}

export function StoreMembersSection({ storeId, isOwner }: StoreMembersSectionProps) {
  const [members, setMembers] = useState<MemberItem[]>([]);
  const [invites, setInvites] = useState<PendingInvite[]>([]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<StoreRole>("viewer");
  const [lastInviteUrl, setLastInviteUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadMembers = useCallback(async () => {
    const res = await fetch(`/api/stores/${storeId}/members`);
    if (!res.ok) return;
    const json = (await res.json()) as { members: MemberItem[]; pendingInvitations?: PendingInvite[] };
    setMembers(json.members ?? []);
    setInvites(json.pendingInvitations ?? []);
  }, [storeId]);

  useEffect(() => { void loadMembers(); }, [loadMembers]);

  async function handleInvite(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setFeedback(null);
    setLastInviteUrl(null);
    try {
      const res = await fetch(`/api/stores/${storeId}/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, role }),
      });
      const json = (await res.json()) as { inviteUrl?: string; error?: string };
      if (!res.ok) {
        setFeedback(json.error ?? "No se pudo generar la invitación.");
        return;
      }
      setEmail("");
      if (json.inviteUrl) {
        setLastInviteUrl(json.inviteUrl);
        setFeedback("Invitación generada (válida 7 días). Copia y envía el enlace al usuario.");
      }
      await loadMembers();
    } finally {
      setBusy(false);
    }
  }

  async function handleRoleChange(memberId: string, nextRole: StoreRole) {
    setFeedback(null);
    const res = await fetch(`/api/stores/${storeId}/members`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ member_id: memberId, role: nextRole }),
    });
    if (!res.ok) {
      const json = (await res.json()) as { error?: string };
      setFeedback(json.error ?? "No se pudo cambiar el rol.");
      return;
    }
    await loadMembers();
  }

  async function handleRemove(memberId: string) {
    setFeedback(null);
    const res = await fetch(`/api/stores/${storeId}/members?member_id=${encodeURIComponent(memberId)}`, { method: "DELETE" });
    if (!res.ok) {
      const json = (await res.json()) as { error?: string };
      setFeedback(json.error ?? "No se pudo eliminar el miembro.");
      return;
    }
    await loadMembers();
  }

  async function handleRevokeInvite(invitationId: string) {
    await fetch(`/api/stores/${storeId}/members?invitation_id=${encodeURIComponent(invitationId)}`, { method: "DELETE" });
    await loadMembers();
  }

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-sky-400" />
          <h2 className="text-sm font-semibold text-white">
            Usuarios y Roles con Acceso RLS ({members.length})
          </h2>
        </div>
        <span className="text-xs text-slate-400">
          {isOwner ? "Invitaciones por enlace seguro (owner)" : "Solo lectura"}
        </span>
      </header>

      {isOwner ? (
        <form onSubmit={handleInvite} className="flex flex-col gap-2 sm:flex-row">
          <input
            type="email"
            required
            aria-label="Email del usuario a invitar"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="cliente@tienda.com"
            className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
          />
          <select
            aria-label="Rol del usuario"
            value={role}
            onChange={(e) => setRole(e.target.value as StoreRole)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200"
          >
            <option value="viewer">viewer (solo lectura)</option>
            <option value="admin">admin (gestión y CRM)</option>
            <option value="owner">owner (control total)</option>
          </select>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-500 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-400 disabled:opacity-60"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Generar invitación
          </button>
        </form>
      ) : null}

      {lastInviteUrl ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
          <span className="inline-flex items-center gap-1.5 truncate">
            <Link2 className="h-3.5 w-3.5 shrink-0" />
            <code className="truncate font-mono text-[11px]">{lastInviteUrl}</code>
          </span>
          <button
            type="button"
            onClick={() => void navigator.clipboard.writeText(lastInviteUrl)}
            className="inline-flex shrink-0 items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-emerald-500"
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

      <ul className="divide-y divide-slate-800/80 rounded-lg border border-slate-800/80 bg-slate-950/60">
        {members.map((m) => (
          <li
            key={m.id}
            className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
          >
            <span className="font-mono text-slate-200">{m.email || m.user_id}</span>
            <div className="flex items-center gap-2">
              {isOwner ? (
                <>
                  <select
                    aria-label={`Rol de ${m.email}`}
                    value={m.role}
                    onChange={(e) => handleRoleChange(m.id, e.target.value as StoreRole)}
                    className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-200"
                  >
                    <option value="viewer">viewer</option>
                    <option value="admin">admin</option>
                    <option value="owner">owner</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => handleRemove(m.id)}
                    aria-label={`Quitar acceso a ${m.email}`}
                    className="rounded p-1 text-slate-500 hover:bg-rose-500/10 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </>
              ) : (
                <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[11px] text-slate-300">
                  {m.role}
                </span>
              )}
            </div>
          </li>
        ))}
      </ul>

      {isOwner && invites.length > 0 ? (
        <div className="space-y-1.5 pt-1">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
            Invitaciones pendientes ({invites.length})
          </p>
          <ul className="divide-y divide-slate-800/70 rounded-lg border border-slate-800/70 bg-slate-950/40">
            {invites.map((inv) => (
              <li
                key={inv.id}
                className="flex items-center justify-between gap-2 px-3 py-2 text-xs text-slate-300"
              >
                <span className="font-mono">{inv.email}</span>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px]">{inv.role}</span>
                  <button
                    type="button"
                    onClick={() => handleRevokeInvite(inv.id)}
                    aria-label={`Revocar invitación de ${inv.email}`}
                    className="rounded p-1 text-slate-500 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
