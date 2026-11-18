"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function PublicSignupForm() {
  const router = useRouter();
  const [storeName, setStoreName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ store_name: storeName, email, password }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error ?? "No se pudo crear la cuenta.");
        return;
      }
      router.push("/login");
    } catch {
      setError("Error de red al crear la cuenta.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="su-store" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
          Nombre de tu tienda
        </label>
        <Input
          id="su-store"
          type="text"
          required
          value={storeName}
          onChange={(e) => setStoreName(e.target.value)}
          placeholder="Ej. MiTienda Online"
          className="text-sm"
        />
      </div>

      <div>
        <label htmlFor="su-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
          Correo electrónico
        </label>
        <Input
          id="su-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="tu@tienda.com"
          className="text-sm"
        />
      </div>

      <div>
        <label htmlFor="su-pass" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
          Contraseña (mínimo 8 caracteres)
        </label>
        <Input
          id="su-pass"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="text-sm font-mono"
        />
      </div>

      {error ? (
        <p role="alert" className="text-xs text-rose-300 font-medium">
          {error}
        </p>
      ) : null}

      <Button
        type="submit"
        disabled={saving}
        className="w-full h-10 text-sm font-medium shadow-md shadow-indigo-600/25"
      >
        {saving ? "Creando espacio..." : "Crear cuenta y tienda"}
      </Button>
    </form>
  );
}
