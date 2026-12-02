import { createHash, randomBytes } from "node:crypto";

export function hashInvitationToken(token: string): string {
  return createHash("sha256").update(token.trim()).digest("hex");
}

export function generateInvitationToken(): { token: string; tokenHash: string } {
  const token = randomBytes(24).toString("base64url");
  return { token, tokenHash: hashInvitationToken(token) };
}

export function isPublicSignupEnabled(envValue: string | undefined): boolean {
  return envValue?.trim().toLowerCase() === "true";
}

function buildTokenUrl(origin: string, pathPrefix: string, token: string): string {
  const cleanOrigin = origin.replace(/\/+$/, "");
  return `${cleanOrigin}${pathPrefix}/${encodeURIComponent(token)}`;
}

export function buildInviteUrl(origin: string, token: string): string {
  return buildTokenUrl(origin, "/invite", token);
}

export function buildResetUrl(origin: string, token: string): string {
  return buildTokenUrl(origin, "/reset-password", token);
}
