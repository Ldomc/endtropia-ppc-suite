"use client";

import { useCallback, useEffect, useState } from "react";
import { Copy, Link2, Trash2, UserPlus, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { copyTextSafe } from "@/lib/clipboard";
import type { StoreRole } from "@/types/domain";

interface MemberItem {
  id: string;
  user_id: string;
  email: string;
  role: StoreRole;
  can_manage?: boolean;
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
  callerRole: StoreRole;
}

const ROLE_LABELS: Record<StoreRole, string> = {
  viewer: "viewer (solo lectura)",
  admin: "admin (gestión y equipo)",
  owner: "owner (control total)",
};

export function StoreMembersSection({ storeId, callerRole }: StoreMembersSectionProps) {
  const [members, setMembers] = useState<MemberItem[]>([]);
  const [invites, setInvites] = useState<PendingInvite[]>([]);
  const [assignableRoles, setAssignableRoles] = useState<StoreRole[]>(
    callerRole === "owner" ? ["viewer", "admin", "owner"] : callerRole === "admin" ? ["viewer", "admin"] : []
  );
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<StoreRole>("viewer");
  const [lastInviteUrl, setLastInviteUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const canManage = callerRole === "owner" || callerRole === "admin";

  const loadMembers = useCallback(async () => {
    const res = await fetch(`/api/stores/${storeId}/members`);
    if (!res.ok) return;
    const json = (await res.json()) as {
      members: MemberItem[];
      pendingInvitations?: PendingInvite[];
      assignableRoles?: StoreRole[];
    };
    setMembers(json.members ?? []);
    setInvites(json.pendingInvitations ?? []);
    if (Array.isArray(json.assignableRoles)) {
      setAssignableRoles(json.assignableRoles);
    }
  }, [storeId]);

  useEffect(() => {
    void loadMembers();
  }, [loadMembers]);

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
    } catch {
      setFeedback("Error de red al generar la invitación.");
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
    const res = await fetch(
      `/api/stores/${storeId}/members?member_id=${encodeURIComponent(memberId)}`,
      { method: "DELETE" }
    );
    if (!res.ok) {
      const json = (await res.json()) as { error?: string };
      setFeedback(json.error ?? "No se pudo eliminar el miembro.");
      return;
    }
    await loadMembers();
  }

  async function handleRevokeInvite(invitationId: string) {
    setFeedback(null);
    const res = await fetch(
      `/api/stores/${storeId}/members?invitation_id=${encodeURIComponent(invitationId)}`,
      { method: "DELETE" }
    );
    if (!res.ok) {
      const json = (await res.json()) as { error?: string };
      setFeedback(json.error ?? "No se pudo revocar la invitación.");
      return;
    }
    await loadMembers();
  }

  return (
    <section className="relative overflow-hidden rounded-2xl border border-border bg-card/60 p-5 shadow-sm dark:shadow-lg backdrop-blur-sm space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
            <Users className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <span>Usuarios y Roles</span>
              <Badge variant="secondary" className="font-mono text-[10px]">
                {members.length}
              </Badge>
            </h2>
            <p className="text-xs text-muted-foreground">
              {canManage
                ? "Gestión de equipo por enlace de invitación seguro (7 días)"
                : "Solo lectura de tu acceso asignado"}
            </p>
          </div>
        </div>
      </header>

      {canManage ? (
        <form onSubmit={handleInvite} className="flex flex-col gap-2 sm:flex-row">
          <Input
            type="email"
            required
            aria-label="Email del usuario a invitar"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="colaborador@tienda.com"
            className="flex-1 text-xs"
          />
          <select
            aria-label="Rol del usuario"
            value={role}
            onChange={(e) => setRole(e.target.value as StoreRole)}
            className="h-9 rounded-lg border border-input bg-background px-3 py-1 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          >
            {assignableRoles.map((r) => (
              <option key={r} value={r}>
                {ROLE_LABELS[r]}
              </option>
            ))}
          </select>
          <Button type="submit" disabled={busy} size="sm" className="gap-1.5 text-xs whitespace-nowrap">
            <UserPlus className="h-3.5 w-3.5" />
            <span>Generar invitación</span>
          </Button>
        </form>
      ) : null}

      {lastInviteUrl ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-200">
          <span className="inline-flex items-center gap-2 truncate max-w-full">
            <Link2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <code className="truncate font-mono text-[11px] text-emerald-700 dark:text-emerald-300">
              {lastInviteUrl}
            </code>
          </span>
          <Button
            type="button"
            variant="emerald"
            size="sm"
            onClick={async () => {
              const copied = await copyTextSafe(lastInviteUrl);
              setFeedback(
                copied
                  ? "Enlace copiado al portapapeles."
                  : "Copia manualmente el enlace (portapapeles bloqueado sin HTTPS)."
              );
            }}
            className="h-7 gap-1 text-[11px]"
          >
            <Copy className="h-3 w-3" />
            <span>Copiar enlace</span>
          </Button>
        </div>
      ) : null}

      {feedback ? (
        <p role="status" className="text-xs text-foreground font-medium">
          {feedback}
        </p>
      ) : null}

      <ul className="divide-y divide-border/60 rounded-xl border border-border bg-card">
        {members.map((m) => (
          <li
            key={m.id}
            className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 text-xs transition-colors hover:bg-muted/40"
          >
            <span className="font-mono text-foreground font-medium">{m.email || m.user_id}</span>
            <div className="flex items-center gap-2">
              {m.can_manage ? (
                <>
                  <select
                    aria-label={`Rol de ${m.email}`}
                    value={m.role}
                    onChange={(e) => handleRoleChange(m.id, e.target.value as StoreRole)}
                    className="h-7 rounded border border-input bg-background px-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    {assignableRoles.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => handleRemove(m.id)}
                    aria-label={`Quitar acceso a ${m.email}`}
                    className="rounded p-1 text-muted-foreground hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </>
              ) : (
                <Badge variant="outline" className="font-mono text-[10px] uppercase">
                  {m.role}
                </Badge>
              )}
            </div>
          </li>
        ))}
      </ul>

      {canManage && invites.length > 0 ? (
        <div className="space-y-1.5 pt-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Invitaciones pendientes ({invites.length})
          </p>
          <ul className="divide-y divide-border/60 rounded-xl border border-border/70 bg-card/60">
            {invites.map((inv) => (
              <li
                key={inv.id}
                className="flex items-center justify-between gap-2 px-3.5 py-2 text-xs text-foreground"
              >
                <span className="font-mono text-muted-foreground">{inv.email}</span>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-[10px]">
                    {inv.role}
                  </Badge>
                  <button
                    type="button"
                    onClick={() => handleRevokeInvite(inv.id)}
                    aria-label={`Revocar invitación de ${inv.email}`}
                    className="rounded p-1 text-muted-foreground hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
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
