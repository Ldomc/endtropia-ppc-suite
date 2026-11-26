import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { refreshCurrentSession, SESSION_COOKIE_NAME } from "@/lib/auth/session";

export async function POST(request: Request): Promise<Response> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const refreshed = await refreshCurrentSession(rawToken, request.headers);

  if (!refreshed.ok || !refreshed.cookieValue) {
    return NextResponse.json({ ok: false, error: "Sesión no válida o expirada." }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  response.cookies.set(SESSION_COOKIE_NAME, refreshed.cookieValue, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: refreshed.secure,
    maxAge: refreshed.maxAge,
  });
  return response;
}
