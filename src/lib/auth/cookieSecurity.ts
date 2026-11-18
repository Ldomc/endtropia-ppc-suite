export function isHttpsRequest(headersLike: Pick<Headers, "get">): boolean {
  const envForce = process.env.COOKIE_SECURE?.trim().toLowerCase();
  if (envForce === "true") return true;
  if (envForce === "false") return false;

  const forwardedRaw = headersLike.get("x-forwarded-proto");
  if (forwardedRaw) {
    const parts = forwardedRaw.split(",").map((p) => p.trim().toLowerCase()).filter(Boolean);
    const trustedProto = parts[parts.length - 1];
    if (trustedProto === "https") return true;
    if (trustedProto === "http") return false;
  }

  const origin = headersLike.get("origin") ?? headersLike.get("referer") ?? "";
  return origin.startsWith("https://");
}

export function getAuthCookieOptions(headersLike: Pick<Headers, "get">) {
  const secure = isHttpsRequest(headersLike);
  return {
    accessToken: { secure, httpOnly: true },
    refreshToken: { secure, httpOnly: true },
  };
}
