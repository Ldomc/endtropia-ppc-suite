import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@insforge/sdk/ssr/middleware";
import { getAuthCookieOptions } from "@/lib/auth/cookieSecurity";

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({ request });

  await updateSession({
    requestCookies: request.cookies,
    responseCookies: response.cookies,
    options: getAuthCookieOptions(request.headers),
  });

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|c/|api/feeds/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
