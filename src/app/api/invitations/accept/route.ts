import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { hashInvitationToken } from "@/lib/auth/invitations";
import { hashPassword } from "@/lib/auth/password";
import {
  buildAuthLimitKeys,
  checkAuthRateLimit,
  extractClientIp,
  formatRetryWaitEs,
  recordAuthFailure,
} from "@/lib/auth/rateLimit";
import { assertSameOriginMutation } from "@/lib/auth/requestGuards";
import { createSessionForUser } from "@/lib/auth/session";
import { getPgPool } from "@/lib/db/pool";
import { createInsForgeServerClient } from "@/lib/insforge/server";
import { invalidateSessionCache } from "@/lib/stores/getAccessibleStores";
import type { StoreRole } from "@/types/domain";

const ROLE_RANK: Record<StoreRole, number> = { viewer: 1, admin: 2, owner: 3 };

const acceptSchema = z.object({
  token: z.string().trim().min(16),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres.").max(128).optional(),
});

interface LockedInviteRow {
  id: string;
  store_id: string;
  email: string;
  role: StoreRole;
  expires_at: string;
  accepted_at: string | null;
}

export async function POST(request: NextRequest) {
  const csrf = assertSameOriginMutation(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error }, { status: csrf.status });
  }

  const ipKeys = buildAuthLimitKeys("invite_accept", { ip: extractClientIp(request.headers) });
  const rateCheck = await checkAuthRateLimit(ipKeys);
  if (!rateCheck.allowed) {
    return NextResponse.json(
      { error: `Demasiados intentos. Espera ${formatRetryWaitEs(rateCheck.retryAfterSeconds)}.` },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = acceptSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos inválidos." },
      { status: 400 }
    );
  }

  const tokenHash = hashInvitationToken(parsed.data.token);
  const pool = getPgPool();
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const invRes = await client.query<LockedInviteRow>(
      `
        SELECT id, store_id, email, role, expires_at, accepted_at
        FROM public.store_invitations
        WHERE token_hash = $1
        FOR UPDATE
      `,
      [tokenHash]
    );

    const invite = invRes.rows[0];
    if (!invite || invite.accepted_at || new Date(invite.expires_at).getTime() <= Date.now()) {
      await client.query("ROLLBACK");
      await recordAuthFailure(ipKeys, { maxAttempts: 10, windowSeconds: 900 });
      return NextResponse.json(
        { error: "Esta invitación no existe, ya fue utilizada o ha caducado." },
        { status: 410 }
      );
    }

    const normalizedEmail = invite.email.trim().toLowerCase();
    const existingRes = await client.query<{ id: string; email_verified: boolean }>(
      "SELECT id, email_verified FROM auth.users WHERE lower(email) = $1 LIMIT 1",
      [normalizedEmail]
    );
    const existingUser = existingRes.rows[0];
    let userId: string;

    if (existingUser) {
      const insforge = await createInsForgeServerClient();
      const { data: sessionData } = await insforge.auth.getCurrentUser();
      const sessionEmail = sessionData?.user?.email?.trim().toLowerCase();
      if (!sessionData?.user || sessionEmail !== normalizedEmail) {
        await client.query("ROLLBACK");
        return NextResponse.json(
          {
            error:
              "Este correo ya tiene cuenta. Inicia sesión primero con ese correo para aceptar la invitación.",
          },
          { status: 401 }
        );
      }
      userId = existingUser.id;
      if (!existingUser.email_verified) {
        await client.query("UPDATE auth.users SET email_verified = true WHERE id = $1", [userId]);
      }
    } else {
      if (!parsed.data.password) {
        await client.query("ROLLBACK");
        return NextResponse.json(
          { error: "Introduce una contraseña de al menos 8 caracteres." },
          { status: 400 }
        );
      }
      const passwordHash = hashPassword(parsed.data.password);
      const inserted = await client.query<{ id: string }>(
        `
          INSERT INTO auth.users (email, password_hash, email_verified)
          VALUES ($1, $2, true)
          RETURNING id
        `,
        [normalizedEmail, passwordHash]
      );
      const newId = inserted.rows[0]?.id;
      if (!newId) {
        await client.query("ROLLBACK");
        return NextResponse.json({ error: "No se pudo registrar la cuenta." }, { status: 500 });
      }
      userId = newId;
    }

    await client.query("UPDATE public.store_invitations SET accepted_at = now() WHERE id = $1", [
      invite.id,
    ]);

    const currentMemberRes = await client.query<{ role: StoreRole }>(
      "SELECT role FROM public.store_members WHERE store_id = $1 AND user_id = $2 LIMIT 1",
      [invite.store_id, userId]
    );
    const existingRole = currentMemberRes.rows[0]?.role;
    const targetRole =
      existingRole && ROLE_RANK[existingRole] > ROLE_RANK[invite.role]
        ? existingRole
        : invite.role;

    await client.query(
      `
        INSERT INTO public.store_members (store_id, user_id, role)
        VALUES ($1, $2, $3)
        ON CONFLICT (store_id, user_id) DO UPDATE SET role = EXCLUDED.role
      `,
      [invite.store_id, userId, targetRole]
    );

    await client.query("COMMIT");

    invalidateSessionCache(userId);
    if (!existingUser) {
      const cookieStore = await cookies();
      await createSessionForUser(userId, cookieStore, request.headers);
    }

    return NextResponse.json({ ok: true, email: normalizedEmail, autoSignedIn: !existingUser });
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    console.error("[invitations/accept] error:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "No se pudo activar la invitación." }, { status: 500 });
  } finally {
    client.release();
  }
}
