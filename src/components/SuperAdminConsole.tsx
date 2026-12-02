"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, KeyRound } from "lucide-react";
import {
  AdminDirectorySection,
  type AdminStoreRow,
  type AdminUserRow,
} from "@/components/AdminDirectorySection";
import { QuickProvisionCard } from "@/components/admin/QuickProvisionCard";
import { Button } from "@/components/ui/button";
import { copyTextSafe } from "@/lib/clipboard";

export function SuperAdminConsole({ adminEmail }: { adminEmail: string }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [stores, setStores] = useState<AdminStoreRow[]>([]);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const [resetBanner, setResetBanner] = useState<{ email: string; url: string } | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; error?: boolean } | null>(null);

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

  async function handleProvisioned() {
    await loadOverview(query);
    router.refresh();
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
      setFeedback({ text: "Te has asignado como owner de esa tienda." });
      await loadOverview(query);
      router.refresh();
    }
  }

  async function revokeMembership(memberId: string) {
    setFeedback(null);
    const res = await fetch(`/api/admin/provision?member_id=${encodeURIComponent(memberId)}`, {
      method: "DELETE",
    });
    const json = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setFeedback({ text: json.error ?? "No se pudo revocar el acceso.", error: true });
      return;
    }
    await loadOverview(query);
    router.refresh();
  }

  async function generateResetLink(user: AdminUserRow) {
    setBusyUserId(user.id);
    setFeedback(null);
    setResetBanner(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: user.id }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        resetUrl?: string;
        error?: string;
      };
      if (!res.ok || !json.resetUrl) {
        setFeedback({
          text: json.error ?? "No se pudo generar el enlace de restablecimiento.",
          error: true,
        });
        return;
      }
      setResetBanner({ email: user.email, url: json.resetUrl });
      setFeedback({
        text: `Enlace de restablecimiento generado para ${user.email} (válido 24h, un solo uso).`,
      });
    } catch {
      setFeedback({ text: "Error de red generando el enlace.", error: true });
    } finally {
      setBusyUserId(null);
    }
  }

  async function resetUserTotp(user: AdminUserRow) {
    setBusyUserId(user.id);
    setFeedback(null);
    setResetBanner(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: user.id }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setFeedback({ text: json.error ?? "No se pudo resetear el 2FA.", error: true });
        return;
      }
      setFeedback({ text: `2FA desactivado y sesiones revocadas para ${user.email}.` });
      await loadOverview(query);
      router.refresh();
    } catch {
      setFeedback({ text: "Error de red al resetear el 2FA.", error: true });
    } finally {
      setBusyUserId(null);
    }
  }

  async function deleteGlobalUser(user: AdminUserRow) {
    setBusyUserId(user.id);
    setFeedback(null);
    setResetBanner(null);
    try {
      const res = await fetch(`/api/admin/users?user_id=${encodeURIComponent(user.id)}`, {
        method: "DELETE",
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setFeedback({
          text: json.error ?? "No se pudo eliminar la cuenta de usuario.",
          error: true,
        });
        return;
      }
      setFeedback({ text: `Cuenta global ${user.email} eliminada permanentemente.` });
      await loadOverview(query);
      router.refresh();
    } catch {
      setFeedback({ text: "Error de red al eliminar la cuenta.", error: true });
    } finally {
      setBusyUserId(null);
    }
  }

  return (
    <div className="space-y-6">
      <QuickProvisionCard stores={stores} onProvisioned={handleProvisioned} />

      {resetBanner ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-3 text-xs text-indigo-800 dark:text-indigo-200">
          <div className="flex items-center gap-2 truncate max-w-full">
            <KeyRound className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
            <span className="font-semibold shrink-0">{resetBanner.email}:</span>
            <code className="truncate font-mono text-[11px]">{resetBanner.url}</code>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={async () => {
              const copied = await copyTextSafe(resetBanner.url);
              setFeedback({
                text: copied
                  ? "Enlace de restablecimiento copiado al portapapeles."
                  : "Copia manualmente el enlace (portapapeles bloqueado sin HTTPS).",
                error: !copied,
              });
            }}
            className="h-7 gap-1 text-[11px]"
          >
            <Copy className="h-3 w-3" />
            <span>Copiar enlace</span>
          </Button>
        </div>
      ) : null}

      {feedback ? (
        <p
          role={feedback.error ? "alert" : "status"}
          className={`text-xs font-medium ${
            feedback.error
              ? "text-rose-600 dark:text-rose-400"
              : "text-emerald-600 dark:text-emerald-400"
          }`}
        >
          {feedback.text}
        </p>
      ) : null}

      <AdminDirectorySection
        query={query}
        onQueryChange={setQuery}
        stores={stores}
        users={users}
        busyUserId={busyUserId}
        onAssignSelfOwner={assignSelfOwner}
        onRevokeMembership={revokeMembership}
        onGenerateResetLink={generateResetLink}
        onResetUserTotp={resetUserTotp}
        onDeleteGlobalUser={deleteGlobalUser}
      />
    </div>
  );
}
