"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AdminDirectorySection,
  type AdminStoreRow,
  type AdminUserRow,
} from "@/components/AdminDirectorySection";
import { QuickProvisionCard } from "@/components/admin/QuickProvisionCard";

export function SuperAdminConsole({ adminEmail }: { adminEmail: string }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [stores, setStores] = useState<AdminStoreRow[]>([]);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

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
      body: JSON.stringify({ store_id: targetStoreId, email: adminEmail, role: "owner", mode: "direct" }),
    });
    if (res.ok) {
      setFeedback("Te has asignado como owner de esa tienda.");
      await loadOverview(query);
      router.refresh();
    }
  }

  async function revokeMembership(memberId: string) {
    const res = await fetch(`/api/admin/provision?member_id=${encodeURIComponent(memberId)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await loadOverview(query);
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <QuickProvisionCard stores={stores} onProvisioned={handleProvisioned} />

      {feedback ? (
        <p role="status" className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
          {feedback}
        </p>
      ) : null}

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
