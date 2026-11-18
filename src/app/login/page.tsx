import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/LoginForm";
import { Badge } from "@/components/ui/badge";
import { isPublicSignupEnabled } from "@/lib/auth/invitations";
import { sanitizeNextPath } from "@/lib/auth/redirects";
import { getSessionContext } from "@/lib/stores/getAccessibleStores";

interface LoginPageProps {
  searchParams: Promise<{ next?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const [{ user }, params] = await Promise.all([
    getSessionContext(),
    searchParams,
  ]);
  const nextPath = sanitizeNextPath(params.next);

  if (user) {
    redirect(nextPath);
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center px-4 py-12 overflow-hidden bg-background">
      {/* Background radiant ambient mesh */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-96 w-[600px] rounded-full bg-gradient-to-b from-indigo-500/15 via-indigo-600/5 to-transparent blur-3xl" />

      {/* Double-Bezel Card Container */}
      <div className="relative w-full max-w-md rounded-3xl border border-border/80 bg-muted/40 dark:bg-slate-900/40 p-2 shadow-2xl backdrop-blur-xl">
        <div className="rounded-2xl border border-border/60 bg-card p-7 shadow-sm dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)]">
          <header className="mb-6">
            <div className="mb-3.5 inline-flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <Badge variant="outline" className="text-[10px] uppercase font-mono tracking-wider">
                Acceso RLS Seguro
              </Badge>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Endtropia Hub
            </h1>
            <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
              Inicia sesión con tu cuenta corporativa para auditar pedidos, pasarelas de pago y antifraude.
            </p>
          </header>

          <LoginForm nextPath={nextPath} />

          {isPublicSignupEnabled(process.env.ALLOW_PUBLIC_SIGNUP) ? (
            <p className="mt-5 text-center text-xs text-muted-foreground border-t border-border pt-4">
              ¿Eres nuevo?{" "}
              <Link
                href="/signup"
                className="font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 hover:underline"
              >
                Crear cuenta y tienda
              </Link>
            </p>
          ) : null}
        </div>
      </div>
    </main>
  );
}
