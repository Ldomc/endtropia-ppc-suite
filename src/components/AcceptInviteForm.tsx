"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface AcceptInviteFormProps {
  token: string;
  email: string;
  storeName: string;
  role: string;
  existingAccount: boolean;
  loggedInAsInvited: boolean;
}

export function AcceptInviteForm({
  token,
  email,
  storeName,
  role,
  existingAccount,
  loggedInAsInvited,
}: AcceptInviteFormProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (existingAccount && !loggedInAsInvited) {
    return (
      <div className="space-y-4 text-xs text-slate-300">
        <p>
          El correo <code className="text-white">{email}</code> ya tiene cuenta en Endtropia
          Hub. Inicia sesión con esa cuenta para aceptar el acceso a{" "}
          <strong className="text-white">{storeName}</strong>.
        </p>
        <Link
          href={`/login?next=${encodeURIComponent(`/invite/${token}`)}`}
          className="block w-full rounded-lg bg-indigo-500 px-4 py-2.5 text-center text-sm font-medium text-white hover:bg-indigo-400"
        >
          Iniciar sesión y aceptar
        </Link>
      </div>
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/invitations/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          password: existingAccount ? undefined : password,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error ?? "No se pudo activar la invitación.");
        return;
      }
      router.push(existingAccount ? "/" : "/login");
      router.refresh();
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

      {!existingAccount ? (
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
      ) : null}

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
        {saving ? "Activando acceso..." : existingAccount ? "Aceptar acceso a la tienda" : "Activar cuenta y entrar"}
      </button>
    </form>
  );
}
