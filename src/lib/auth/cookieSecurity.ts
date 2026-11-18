export function isHttpsRequest(headersLike: Pick<Headers, "get">): boolean {
  const forwardedProto = headersLike
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim()
    .toLowerCase();
  if (forwardedProto === "https") return true;
  if (forwardedProto === "http") return false;

  const origin = headersLike.get("origin") ?? headersLike.get("referer") ?? "";
  return origin.startsWith("https://");
}

export function getAuthCookieOptions(headersLike: Pick<Headers, "get">) {
  const secure = isHttpsRequest(headersLike);
  return {
    accessToken: { secure },
    refreshToken: { secure },
  };
}
