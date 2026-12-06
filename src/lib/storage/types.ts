// Endtropia Hub — Cloudflare R2 BYOS Types, Security Limits & Zod Schemas (M08)
// Pure module (.ts, zero @/ imports for native node --test)

import { z } from "zod";

export const R2_ACCOUNT_ID_REGEX = /^[a-f0-9]{32}$/;
export const R2_BUCKET_NAME_REGEX = /^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/;
export const SHA256_BASE64_REGEX = /^[A-Za-z0-9+/]{43}=$/;

export const MAX_IMAGE_OR_DOC_BYTES = 10 * 1024 * 1024; // 10 MiB
export const MAX_VIDEO_BYTES = 80 * 1024 * 1024; // 80 MiB
export const MAX_ATTACHMENTS_PER_MESSAGE = 4;

export const ALLOWED_ATTACHMENT_MIMES: Record<string, { maxBytes: number; kind: "image" | "doc" | "video" }> = {
  "image/jpeg": { maxBytes: MAX_IMAGE_OR_DOC_BYTES, kind: "image" },
  "image/png": { maxBytes: MAX_IMAGE_OR_DOC_BYTES, kind: "image" },
  "image/webp": { maxBytes: MAX_IMAGE_OR_DOC_BYTES, kind: "image" },
  "application/pdf": { maxBytes: MAX_IMAGE_OR_DOC_BYTES, kind: "doc" },
  "video/mp4": { maxBytes: MAX_VIDEO_BYTES, kind: "video" },
  "video/quicktime": { maxBytes: MAX_VIDEO_BYTES, kind: "video" },
  "video/webm": { maxBytes: MAX_VIDEO_BYTES, kind: "video" },
};

export interface R2Credentials {
  accountId: string;
  bucketName: string;
  accessKeyId: string;
  secretAccessKey: string;
}

export interface StoreR2ConfigSummary {
  configured: boolean;
  account_id: string;
  bucket_name: string;
  access_key_preview: string | null;
  has_secret_key: boolean;
  cors_configured: boolean;
  lifecycle_configured: boolean;
  last_verified_at: string | null;
  last_error: string | null;
}

export const saveStoreR2ConfigSchema = z.object({
  account_id: z
    .string()
    .trim()
    .toLowerCase()
    .regex(R2_ACCOUNT_ID_REGEX, "El Account ID de Cloudflare debe tener 32 caracteres hexadecimales."),
  bucket_name: z
    .string()
    .trim()
    .toLowerCase()
    .regex(R2_BUCKET_NAME_REGEX, "Nombre de bucket inválido (3-63 chars minúsculas, dígitos o guiones)."),
  access_key_id: z
    .string()
    .trim()
    .min(10, "Access Key ID demasiado corto.")
    .max(128)
    .optional(),
  secret_access_key: z
    .string()
    .trim()
    .min(16, "Secret Access Key demasiado corto.")
    .max(256)
    .optional(),
});

export function buildR2EndpointOrigin(accountId: string): string {
  const clean = accountId.trim().toLowerCase();
  if (!R2_ACCOUNT_ID_REGEX.test(clean)) {
    throw new Error("Account ID de Cloudflare R2 inválido (política anti-SSRF).");
  }
  return `https://${clean}.r2.cloudflarestorage.com`;
}

export function validateR2UploadSpec(params: {
  contentType: string;
  contentLength: number;
  sha256Base64: string;
}): { ok: true; mime: string; kind: "image" | "doc" | "video" } | { ok: false; error: string } {
  const mime = params.contentType.split(";")[0]?.trim().toLowerCase() ?? "";
  const rule = Object.hasOwn(ALLOWED_ATTACHMENT_MIMES, mime)
    ? ALLOWED_ATTACHMENT_MIMES[mime]
    : undefined;
  if (!rule) {
    return {
      ok: false,
      error: "Tipo de archivo no permitido (solo JPG, PNG, WEBP, PDF, MP4, MOV o WEBM).",
    };
  }
  if (!Number.isInteger(params.contentLength) || params.contentLength <= 0 || params.contentLength > rule.maxBytes) {
    const limitMb = Math.round(rule.maxBytes / (1024 * 1024));
    return {
      ok: false,
      error: `El archivo supera el límite permitido para su tipo (${limitMb} MB).`,
    };
  }
  if (!SHA256_BASE64_REGEX.test(params.sha256Base64.trim())) {
    return { ok: false, error: "Checksum SHA-256 (base64) inválido." };
  }
  return { ok: true, mime, kind: rule.kind };
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function buildR2CorsPolicyJson(allowedOrigins: string[]): string {
  return JSON.stringify(
    [
      {
        AllowedOrigins: allowedOrigins,
        AllowedMethods: ["PUT", "HEAD"],
        AllowedHeaders: [
          "content-type",
          "content-length",
          "x-amz-checksum-sha256",
          "x-amz-sdk-checksum-algorithm",
        ],
        ExposeHeaders: ["ETag"],
        MaxAgeSeconds: 3600,
      },
    ],
    null,
    2
  );
}

export function buildR2CorsPolicyXml(allowedOrigins: string[]): string {
  const originsXml = allowedOrigins
    .map((origin) => `    <AllowedOrigin>${escapeXml(origin)}</AllowedOrigin>`)
    .join("\n");
  return [
    "<CORSConfiguration>",
    "  <CORSRule>",
    originsXml,
    "    <AllowedMethod>PUT</AllowedMethod>",
    "    <AllowedMethod>HEAD</AllowedMethod>",
    "    <AllowedHeader>content-type</AllowedHeader>",
    "    <AllowedHeader>content-length</AllowedHeader>",
    "    <AllowedHeader>x-amz-checksum-sha256</AllowedHeader>",
    "    <AllowedHeader>x-amz-sdk-checksum-algorithm</AllowedHeader>",
    "    <ExposeHeader>ETag</ExposeHeader>",
    "    <MaxAgeSeconds>3600</MaxAgeSeconds>",
    "  </CORSRule>",
    "</CORSConfiguration>",
  ].join("\n");
}

export function buildR2LifecycleXml(prefix = "tmp/", expireDays = 1): string {
  return [
    "<LifecycleConfiguration>",
    "  <Rule>",
    "    <ID>expire-tmp-uploads</ID>",
    "    <Filter>",
    `      <Prefix>${escapeXml(prefix)}</Prefix>`,
    "    </Filter>",
    "    <Status>Enabled</Status>",
    "    <Expiration>",
    `      <Days>${Math.max(1, Math.floor(expireDays))}</Days>`,
    "    </Expiration>",
    "  </Rule>",
    "</LifecycleConfiguration>",
  ].join("\n");
}
