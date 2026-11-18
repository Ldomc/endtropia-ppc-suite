import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { AcceptInviteForm } from "@/components/AcceptInviteForm";
import { hashInvitationToken } from "@/lib/auth/invitations";
import { createInsForgeAdminClient } from "@/lib/insforge/server";

interface InvitePageProps {
  params: Promise<{ token: string }>;
}

export default async function InvitePage({ params }: InvitePageProps) {
  const { token } = await params;
  const admin = createInsForgeAdminClient();
  const tokenHash = hashInvitationToken(token);

  const { data: invite } = await admin.database
    .from("store_invitations")
    .select("email, role, expires_at, accepted_at, store_id")
    .eq("token_hash", tokenHash)
    .maybeSingle();

  const isValid =
    Boolean(invite) &&
    !invite?.accepted_at &&
    new Date(invite?.expires_at ?? 0).getTime() > Date.now();

  let storeName = "tu tienda";
  if (isValid && invite?.store_id) {
    const { data: store } = await admin.database
      .from("stores")
      .select("name")
      .eq("id", invite.store_id)
      .maybeSingle();
    if (store?.name) storeName = store.name;
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <section className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-2xl space-y-5">
        <header>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Invitación Endtropia Hub
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-white">
            Activar tu acceso
          </h1>
        </header>

        {isValid && invite ? (
          <AcceptInviteForm
            token={token}
            email={invite.email}
            storeName={storeName}
            role={invite.role}
          />
        ) : (
          <div className="space-y-4 text-xs text-slate-400">
            <p>
              Esta invitación no es válida, ya fue aceptada o ha caducado. Pide un nuevo
              enlace al administrador de la tienda.
            </p>
            <Link
              href="/login"
              className="inline-block rounded-lg border border-slate-700 px-3 py-2 text-slate-200 hover:bg-slate-800"
            >
              Ir a iniciar sesión
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
