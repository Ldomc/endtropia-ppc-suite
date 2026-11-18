import type { NextRequest } from "next/server";

export const SAFE_FEED_SECRET_REGEX = /^[A-Za-z0-9._-]{16,128}$/;

export function getTrustedAppOrigin(request: NextRequest): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/+$/, "");
  if (configured) {
    try {
      const parsed = new URL(configured);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return parsed.origin;
      }
    } catch {
      // fall through
    }
  }
  return request.nextUrl.origin;
}

export function assertSameOriginMutation(
  request: NextRequest,
  requireJson = true
): { ok: true } | { ok: false; status: number; error: string } {
  const fetchSite = request.headers.get("sec-fetch-site")?.trim().toLowerCase();
  if (fetchSite === "cross-site") {
    return { ok: false, status: 403, error: "Cross-site request rejected." };
  }

  const originHeader = request.headers.get("origin")?.trim();
  if (originHeader) {
    const allowedOrigins = new Set<string>([request.nextUrl.origin]);
    const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
    if (configured) {
      try {
        allowedOrigins.add(new URL(configured).origin);
      } catch {
        // ignore invalid env URL
      }
    }
    if (!allowedOrigins.has(originHeader)) {
      return { ok: false, status: 403, error: "Invalid request origin." };
    }
  }

  if (requireJson && request.method !== "DELETE") {
    const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
    if (!contentType.includes("application/json")) {
      return { ok: false, status: 415, error: "Content-Type application/json required." };
    }
  }

  return { ok: true };
}
