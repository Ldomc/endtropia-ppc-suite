import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/LoginForm";
import { isPublicSignupEnabled } from "@/lib/auth/invitations";
import { sanitizeNextPath } from "@/lib/auth/redirects";
import { getSessionContext } from "@/lib/stores/getAccessibleStores";

interface LoginPageProps {
  searchParams: Promise<{ next?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const [{ user }, params] = await Promise.all([getSessionContext(), searchParams]);
  const nextPath = sanitizeNextPath(params.next);

  if (user) {
    redirect(nextPath);
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <section className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-2xl">
        <header className="mb-6">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Acceso Multitienda RLS
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-white">
            Endtropia Hub
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Inicia sesión con tu cuenta asignada para consultar tus tiendas.
          </p>
        </header>

        <LoginForm nextPath={nextPath} />

        {isPublicSignupEnabled(process.env.ALLOW_PUBLIC_SIGNUP) ? (
          <p className="mt-4 text-center text-xs text-slate-400">
            ¿Eres nuevo?{" "}
            <Link href="/signup" className="text-indigo-400 hover:underline">
              Crear cuenta y tienda
            </Link>
          </p>
        ) : null}
      </section>
    </main>
  );
}
