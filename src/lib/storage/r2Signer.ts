// Endtropia Hub — Pure AWS Signature V4 Signer for Cloudflare R2 (Zero AWS SDK deps)
// Uses node:crypto exclusively; supports signed requests, Presigned PUT (with SHA-256) & GET

import { createHash, createHmac } from "node:crypto";
import { buildR2EndpointOrigin, type R2Credentials } from "./types.ts";

const R2_REGION = "auto";
const S3_SERVICE = "s3";

function sha256Hex(data: string | Uint8Array): string {
  return createHash("sha256").update(data).digest("hex");
}

function md5Base64(data: string | Uint8Array): string {
  return createHash("md5").update(data).digest("base64");
}

function hmacSha256(key: string | Buffer, data: string): Buffer {
  return createHmac("sha256", key).update(data).digest();
}

function getSigningKey(secretAccessKey: string, dateStamp: string): Buffer {
  const kDate = hmacSha256(`AWS4${secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, R2_REGION);
  const kService = hmacSha256(kRegion, S3_SERVICE);
  return hmacSha256(kService, "aws4_request");
}

function formatAmzDates(date: Date): { amzDate: string; dateStamp: string } {
  const iso = date.toISOString().replace(/[:-]|\.\d{3}/g, "");
  return { amzDate: iso, dateStamp: iso.slice(0, 8) };
}

function encodeRfc3986(value: string): string {
  return encodeURIComponent(value).replace(
    /[!'()*]/g,
    (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`
  );
}

function encodeObjectPath(bucketName: string, key?: string): string {
  const cleanKey = (key ?? "").replace(/^\/+/, "");
  if (!cleanKey) return `/${encodeRfc3986(bucketName)}`;
  const encodedKey = cleanKey
    .split("/")
    .map((seg) => encodeRfc3986(seg))
    .join("/");
  return `/${encodeRfc3986(bucketName)}/${encodedKey}`;
}

function buildCanonicalQuery(params: Record<string, string>): string {
  return Object.keys(params)
    .sort()
    .map((k) => `${encodeRfc3986(k)}=${encodeRfc3986(params[k] ?? "")}`)
    .join("&");
}

export function signR2Request(params: {
  credentials: R2Credentials;
  method: "GET" | "PUT" | "HEAD" | "DELETE";
  key?: string;
  query?: Record<string, string>;
  headers?: Record<string, string>;
  body?: string | Uint8Array;
  includeContentMd5?: boolean;
  now?: Date;
}): { url: string; headers: Record<string, string> } {
  const origin = buildR2EndpointOrigin(params.credentials.accountId);
  const host = new URL(origin).host;
  const canonicalUri = encodeObjectPath(params.credentials.bucketName, params.key);
  const canonicalQuery = buildCanonicalQuery(params.query ?? {});
  const { amzDate, dateStamp } = formatAmzDates(params.now ?? new Date());

  const payloadHash = sha256Hex(params.body ?? "");
  const normalizedHeaders: Record<string, string> = {
    host,
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate,
  };

  if (params.includeContentMd5 && params.body !== undefined) {
    normalizedHeaders["content-md5"] = md5Base64(params.body);
  }
  for (const [k, v] of Object.entries(params.headers ?? {})) {
    normalizedHeaders[k.toLowerCase()] = v.trim();
  }

  const sortedHeaderKeys = Object.keys(normalizedHeaders).sort();
  const canonicalHeaders = sortedHeaderKeys.map((k) => `${k}:${normalizedHeaders[k]}\n`).join("");
  const signedHeaders = sortedHeaderKeys.join(";");

  const canonicalRequest = [
    params.method,
    canonicalUri,
    canonicalQuery,
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");

  const scope = `${dateStamp}/${R2_REGION}/${S3_SERVICE}/aws4_request`;
  const stringToSign = ["AWS4-HMAC-SHA256", amzDate, scope, sha256Hex(canonicalRequest)].join("\n");
  const signature = createHmac("sha256", getSigningKey(params.credentials.secretAccessKey, dateStamp))
    .update(stringToSign)
    .digest("hex");

  const outHeaders: Record<string, string> = {};
  for (const k of sortedHeaderKeys) {
    if (k === "host") continue;
    outHeaders[k] = normalizedHeaders[k] ?? "";
  }
  outHeaders.Authorization =
    `AWS4-HMAC-SHA256 Credential=${params.credentials.accessKeyId}/${scope}, ` +
    `SignedHeaders=${signedHeaders}, Signature=${signature}`;

  return {
    url: `${origin}${canonicalUri}${canonicalQuery ? `?${canonicalQuery}` : ""}`,
    headers: outHeaders,
  };
}

function buildPresignedUrl(params: {
  credentials: R2Credentials;
  method: "GET" | "PUT";
  key: string;
  extraSignedHeaders?: Record<string, string>;
  extraQuery?: Record<string, string>;
  expiresSeconds?: number;
  now?: Date;
}): { url: string; expiresIn: number } {
  const expiresIn = Math.min(900, Math.max(60, Math.floor(params.expiresSeconds ?? 300)));
  const origin = buildR2EndpointOrigin(params.credentials.accountId);
  const host = new URL(origin).host;
  const canonicalUri = encodeObjectPath(params.credentials.bucketName, params.key);
  const { amzDate, dateStamp } = formatAmzDates(params.now ?? new Date());
  const scope = `${dateStamp}/${R2_REGION}/${S3_SERVICE}/aws4_request`;

  const signedHeaderMap: Record<string, string> = { host };
  for (const [k, v] of Object.entries(params.extraSignedHeaders ?? {})) {
    signedHeaderMap[k.toLowerCase()] = v.trim();
  }
  const sortedHeaderKeys = Object.keys(signedHeaderMap).sort();
  const signedHeaders = sortedHeaderKeys.join(";");
  const canonicalHeaders = sortedHeaderKeys.map((k) => `${k}:${signedHeaderMap[k]}\n`).join("");

  const queryParams: Record<string, string> = {
    ...(params.extraQuery ?? {}),
    "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
    "X-Amz-Credential": `${params.credentials.accessKeyId}/${scope}`,
    "X-Amz-Date": amzDate,
    "X-Amz-Expires": String(expiresIn),
    "X-Amz-SignedHeaders": signedHeaders,
  };
  const canonicalQuery = buildCanonicalQuery(queryParams);
  const canonicalRequest = [
    params.method,
    canonicalUri,
    canonicalQuery,
    canonicalHeaders,
    signedHeaders,
    "UNSIGNED-PAYLOAD",
  ].join("\n");

  const stringToSign = ["AWS4-HMAC-SHA256", amzDate, scope, sha256Hex(canonicalRequest)].join("\n");
  const signature = createHmac("sha256", getSigningKey(params.credentials.secretAccessKey, dateStamp))
    .update(stringToSign)
    .digest("hex");

  return {
    url: `${origin}${canonicalUri}?${canonicalQuery}&X-Amz-Signature=${signature}`,
    expiresIn,
  };
}

export function signR2PresignedPutUrl(params: {
  credentials: R2Credentials;
  key: string;
  contentType: string;
  sha256Base64: string;
  expiresSeconds?: number;
  now?: Date;
}): { url: string; requiredHeaders: Record<string, string>; expiresIn: number } {
  const { url, expiresIn } = buildPresignedUrl({
    credentials: params.credentials,
    method: "PUT",
    key: params.key,
    extraSignedHeaders: {
      "content-type": params.contentType,
      "x-amz-checksum-sha256": params.sha256Base64,
    },
    expiresSeconds: params.expiresSeconds,
    now: params.now,
  });

  return {
    url,
    requiredHeaders: {
      "Content-Type": params.contentType,
      "x-amz-checksum-sha256": params.sha256Base64,
    },
    expiresIn,
  };
}

export function signR2PresignedGetUrl(params: {
  credentials: R2Credentials;
  key: string;
  downloadFilename: string;
  expiresSeconds?: number;
  now?: Date;
}): string {
  const safeName = params.downloadFilename.replace(/["\r\n/\\]/g, "_");
  return buildPresignedUrl({
    credentials: params.credentials,
    method: "GET",
    key: params.key,
    extraQuery: {
      "response-content-disposition": `attachment; filename="${safeName}"`,
    },
    expiresSeconds: params.expiresSeconds,
    now: params.now,
  }).url;
}
