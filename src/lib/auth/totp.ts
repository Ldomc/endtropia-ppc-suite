// Endtropia Hub — Pure RFC 6238 TOTP, AES-256-GCM Secret Encryption & Recovery Codes
// Zero external dependencies; uses Node.js built-in node:crypto

import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const RECOVERY_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function encodeBase32(buffer: Buffer): string {
  let bits = 0;
  let value = 0;
  let output = "";
  for (const byte of buffer) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31]!;
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31]!;
  }
  return output;
}

export function decodeBase32(input: string): Buffer {
  const clean = input.trim().toUpperCase().replace(/[\s=-]+/g, "");
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const ch of clean) {
    const idx = BASE32_ALPHABET.indexOf(ch);
    if (idx === -1) throw new Error("Invalid Base32 character in TOTP secret.");
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

export function generateTotpSecret(byteLength = 20): string {
  return encodeBase32(randomBytes(byteLength));
}

export function buildOtpAuthUri(params: {
  secret: string;
  email: string;
  issuer?: string;
}): string {
  const issuer = params.issuer?.trim() || "Endtropia Hub";
  const label = `${encodeURIComponent(issuer)}:${encodeURIComponent(params.email.trim())}`;
  const query = new URLSearchParams({
    secret: params.secret,
    issuer,
    algorithm: "SHA1",
    digits: "6",
    period: "30",
  });
  return `otpauth://totp/${label}?${query.toString()}`;
}

export function computeTotpCodeForStep(secretBase32: string, step: number): string {
  const key = decodeBase32(secretBase32);
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step), 0);
  const digest = createHmac("sha1", key).update(counter).digest();
  const offset = digest[digest.length - 1]! & 0x0f;
  const binary =
    ((digest[offset]! & 0x7f) << 24) |
    ((digest[offset + 1]! & 0xff) << 16) |
    ((digest[offset + 2]! & 0xff) << 8) |
    (digest[offset + 3]! & 0xff);
  return String(binary % 1_000_000).padStart(6, "0");
}

export function verifyTotpCode(
  secretBase32: string,
  rawCode: string,
  opts?: { nowMs?: number; window?: number; lastUsedStep?: number | null }
): { valid: true; step: number } | { valid: false } {
  const cleanCode = rawCode.trim().replace(/[\s-]+/g, "");
  if (!/^\d{6}$/.test(cleanCode)) return { valid: false };

  const nowMs = opts?.nowMs ?? Date.now();
  const window = opts?.window ?? 1;
  const currentStep = Math.floor(nowMs / 1000 / 30);
  const targetBuf = Buffer.from(cleanCode, "utf8");

  for (let delta = -window; delta <= window; delta += 1) {
    const step = currentStep + delta;
    if (step < 0) continue;
    if (opts?.lastUsedStep !== null && opts?.lastUsedStep !== undefined && step <= opts.lastUsedStep) {
      continue;
    }
    const candidateBuf = Buffer.from(computeTotpCodeForStep(secretBase32, step), "utf8");
    if (candidateBuf.length === targetBuf.length && timingSafeEqual(candidateBuf, targetBuf)) {
      return { valid: true, step };
    }
  }
  return { valid: false };
}

function deriveAesKey(secretMaterial: string): Buffer {
  return createHash("sha256").update(`endtropia-mfa-v1:${secretMaterial}`, "utf8").digest();
}

export function encryptTotpSecret(secretBase32: string, secretMaterial: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", deriveAesKey(secretMaterial), iv);
  const encrypted = Buffer.concat([cipher.update(secretBase32, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `v1:${iv.toString("hex")}:${tag.toString("hex")}:${encrypted.toString("hex")}`;
}

export function decryptTotpSecret(payload: string, secretMaterial: string): string {
  const parts = payload.split(":");
  if (parts.length !== 4 || parts[0] !== "v1") {
    throw new Error("Malformed encrypted TOTP secret.");
  }
  const [, ivHex, tagHex, encHex] = parts;
  const decipher = createDecipheriv(
    "aes-256-gcm",
    deriveAesKey(secretMaterial),
    Buffer.from(ivHex!, "hex")
  );
  decipher.setAuthTag(Buffer.from(tagHex!, "hex"));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encHex!, "hex")),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
}

export function generateRecoveryCodes(count = 8): string[] {
  const codes: string[] = [];
  for (let i = 0; i < count; i += 1) {
    const raw = randomBytes(8);
    let chars = "";
    for (let j = 0; j < 8; j += 1) {
      chars += RECOVERY_ALPHABET[raw[j]! % RECOVERY_ALPHABET.length]!;
    }
    codes.push(`${chars.slice(0, 4)}-${chars.slice(4)}`);
  }
  return codes;
}

export function hashRecoveryCode(rawCode: string): string {
  const normalized = rawCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  return createHash("sha256").update(`recovery:${normalized}`, "utf8").digest("hex");
}
