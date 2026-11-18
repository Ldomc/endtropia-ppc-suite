import { refreshAuth } from "@insforge/sdk/ssr";
import { getAuthCookieOptions } from "@/lib/auth/cookieSecurity";

export async function POST(request: Request): Promise<Response> {
  const result = await refreshAuth({
    request,
    options: getAuthCookieOptions(request.headers),
  });
  return result.response;
}
