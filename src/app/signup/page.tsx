import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { PublicSignupForm } from "@/components/PublicSignupForm";
import { isPublicSignupEnabled } from "@/lib/auth/invitations";

export const dynamic = "force-dynamic";

export default function SignupPage() {
  const allowed = isPublicSignupEnabled(process.env.ALLOW_PUBLIC_SIGNUP);

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <section className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-2xl space-y-5">
        <header>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Endtropia Hub
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-white">
            {allowed ? "Crear tu tienda" : "Acceso solo por invitación"}
          </h1>
        </header>

        {allowed ? (
          <PublicSignupForm />
        ) : (
          <p className="text-xs text-slate-400">
            El auto-registro público está desactivado en esta instancia. Solicita un enlace
            de invitación al administrador.
          </p>
        )}

        <p className="text-center text-xs text-slate-400">
          <Link href="/login" className="text-indigo-400 hover:underline">
            Volver a iniciar sesión
          </Link>
        </p>
      </section>
    </main>
  );
}
