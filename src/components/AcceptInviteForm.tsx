"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface AcceptInviteFormProps {
  token: string;
  email: string;
  storeName: string;
  role: string;
}

export function AcceptInviteForm({
  token,
  email,
  storeName,
  role,
}: AcceptInviteFormProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/invitations/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error ?? "No se pudo activar la invitación.");
        return;
      }
      router.push("/login");
    } catch {
      setError("Error de red al aceptar la invitación.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3 text-xs text-slate-300 space-y-1">
        <p>
          Tienda: <strong className="text-white">{storeName}</strong>
        </p>
        <p>
          Correo: <code className="text-slate-200">{email}</code> · Rol:{" "}
          <code className="text-indigo-300">{role}</code>
        </p>
      </div>

      <div>
        <label htmlFor="invite-password" className="mb-1 block text-xs text-slate-400">
          Elige tu contraseña (mínimo 8 caracteres)
        </label>
        <input
          id="invite-password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
        />
      </div>

      {error ? (
        <p role="alert" className="text-xs text-rose-300">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={saving}
        className="w-full rounded-lg bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-400 disabled:opacity-60"
      >
        {saving ? "Activando cuenta..." : "Activar acceso y entrar"}
      </button>
    </form>
  );
}
