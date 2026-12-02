const DEFAULT_MAX_ATTEMPTS = 5;
const MAX_LOCKOUT_SECONDS = 60 * 60;

export function computeLockoutSeconds(
  attempts: number,
  maxAttempts = DEFAULT_MAX_ATTEMPTS
): number {
  if (attempts < maxAttempts) return 0;
  const step = Math.floor((attempts - maxAttempts) / 3);
  return Math.min(MAX_LOCKOUT_SECONDS, 300 * Math.pow(3, step));
}

export function formatRetryWaitEs(seconds: number): string {
  const safe = Math.max(1, Math.ceil(seconds));
  if (safe < 60) return `${safe} segundos`;
  const mins = Math.ceil(safe / 60);
  return mins === 1 ? "1 minuto" : `${mins} minutos`;
}

export function extractClientIp(headersLike: Pick<Headers, "get">): string | null {
  const candidates = [
    headersLike.get("cf-connecting-ip"),
    headersLike.get("x-real-ip"),
    headersLike.get("x-forwarded-for")?.split(",")[0],
  ];
  for (const raw of candidates) {
    const clean = raw?.trim();
    if (clean && clean.length <= 64) return clean;
  }
  return null;
}

export function buildAuthLimitKeys(
  scope: string,
  opts: { email?: string; ip?: string | null }
): string[] {
  const keys: string[] = [];
  if (opts.email) {
    keys.push(`${scope}:email:${opts.email.trim().toLowerCase()}`);
  }
  if (opts.ip) {
    keys.push(`${scope}:ip:${opts.ip}`);
  }
  return keys;
}
