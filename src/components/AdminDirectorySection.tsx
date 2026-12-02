"use client";

import { useState } from "react";
import { Crown, KeyRound, Search, ShieldCheck, ShieldOff, Store, Trash2, UserX } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  totp_enabled?: boolean;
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
  busyUserId: string | null;
  onAssignSelfOwner: (storeId: string) => void;
  onRevokeMembership: (memberId: string) => void;
  onGenerateResetLink: (user: AdminUserRow) => void;
  onResetUserTotp: (user: AdminUserRow) => Promise<void>;
  onDeleteGlobalUser: (user: AdminUserRow) => Promise<void>;
}

export function AdminDirectorySection({
  query,
  onQueryChange,
  stores,
  users,
  busyUserId,
  onAssignSelfOwner,
  onRevokeMembership,
  onGenerateResetLink,
  onResetUserTotp,
  onDeleteGlobalUser,
}: AdminDirectorySectionProps) {
  const [confirmAction, setConfirmAction] = useState<{
    type: "delete" | "reset_2fa";
    user: AdminUserRow;
  } | null>(null);
  const [confirming, setConfirming] = useState(false);

  async function handleConfirmAction() {
    if (!confirmAction) return;
    setConfirming(true);
    try {
      if (confirmAction.type === "delete") {
        await onDeleteGlobalUser(confirmAction.user);
      } else {
        await onResetUserTotp(confirmAction.user);
      }
      setConfirmAction(null);
    } finally {
      setConfirming(false);
    }
  }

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
              <li
                key={s.id}
                className="flex items-center justify-between gap-2 py-3 transition-colors hover:bg-muted/40 px-2 rounded-lg"
              >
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
            {users.map((u) => {
              const isBusy = busyUserId === u.id;
              return (
                <li
                  key={u.id}
                  className="space-y-2 py-3 px-2 rounded-lg hover:bg-muted/40 transition-colors"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-foreground font-medium">{u.email}</span>
                      {u.is_super_admin ? (
                        <Badge variant="warning" className="px-1.5 py-0 text-[9px] uppercase font-mono">
                          SUPER ADMIN
                        </Badge>
                      ) : null}
                      {u.totp_enabled ? (
                        <Badge variant="outline" className="px-1.5 py-0 text-[9px] uppercase font-mono text-emerald-600 dark:text-emerald-400 border-emerald-500/30">
                          <ShieldCheck className="h-2.5 w-2.5 mr-0.5" />
                          2FA
                        </Badge>
                      ) : null}
                      {!u.email_verified ? (
                        <Badge variant="secondary" className="px-1.5 py-0 text-[9px] uppercase font-mono">
                          SIN VERIFICAR
                        </Badge>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isBusy}
                        onClick={() => onGenerateResetLink(u)}
                        className="h-7 gap-1 px-2 text-[11px]"
                        title={`Generar enlace de restablecimiento para ${u.email}`}
                      >
                        <KeyRound className="h-3 w-3" />
                        <span>Reset clave</span>
                      </Button>
                      {u.totp_enabled ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={isBusy}
                          onClick={() => setConfirmAction({ type: "reset_2fa", user: u })}
                          className="h-7 gap-1 px-2 text-[11px]"
                          title={`Resetear 2FA de ${u.email}`}
                        >
                          <ShieldOff className="h-3 w-3" />
                          <span>Reset 2FA</span>
                        </Button>
                      ) : null}
                      {!u.is_super_admin ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={isBusy}
                          onClick={() => setConfirmAction({ type: "delete", user: u })}
                          aria-label={`Eliminar cuenta global de ${u.email}`}
                          className="h-7 px-2 text-[11px] text-muted-foreground hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400"
                        >
                          <UserX className="h-3.5 w-3.5" />
                        </Button>
                      ) : null}
                    </div>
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
              );
            })}
          </ul>
        </section>
      </div>

      <Dialog open={Boolean(confirmAction)} onOpenChange={(open) => !open && setConfirmAction(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {confirmAction?.type === "reset_2fa"
                ? "Resetear autenticación 2FA"
                : "Eliminar cuenta de usuario"}
            </DialogTitle>
            <DialogDescription>
              {confirmAction?.type === "reset_2fa" ? (
                <>
                  Vas a desactivar el 2FA y revocar las sesiones activas de{" "}
                  <code className="font-mono font-semibold text-foreground">
                    {confirmAction.user.email}
                  </code>
                  . El usuario podrá iniciar sesión solo con su contraseña y volver a configurar 2FA.
                </>
              ) : (
                <>
                  Vas a eliminar permanentemente la cuenta global{" "}
                  <code className="font-mono font-semibold text-foreground">
                    {confirmAction?.user.email}
                  </code>{" "}
                  de <code className="font-mono">auth.users</code>, sus sesiones activas y todos sus
                  accesos a tiendas. Esta acción no se puede deshacer.
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={confirming}
              onClick={() => setConfirmAction(null)}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={confirming}
              onClick={handleConfirmAction}
            >
              {confirming
                ? "Procesando..."
                : confirmAction?.type === "reset_2fa"
                ? "Resetear 2FA"
                : "Eliminar cuenta permanentemente"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
