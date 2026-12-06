import test from "node:test";
import assert from "node:assert/strict";
import { signR2PresignedGetUrl, signR2PresignedPutUrl, signR2Request } from "./r2Signer.ts";
import {
  buildR2CorsPolicyJson,
  buildR2CorsPolicyXml,
  buildR2EndpointOrigin,
  buildR2LifecycleXml,
  saveStoreR2ConfigSchema,
  validateR2UploadSpec,
} from "./types.ts";

const SAMPLE_CREDS = {
  accountId: "0123456789abcdef0123456789abcdef",
  bucketName: "endtropia-media-test",
  accessKeyId: "AKIAIOSFODNN7EXAMPLE",
  secretAccessKey: "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY",
};

const VALID_SHA256_B64 = "47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU=";

test("buildR2EndpointOrigin rechaza account_id malicioso (anti-SSRF)", () => {
  assert.equal(
    buildR2EndpointOrigin(SAMPLE_CREDS.accountId),
    "https://0123456789abcdef0123456789abcdef.r2.cloudflarestorage.com"
  );
  assert.throws(() => buildR2EndpointOrigin("localhost:8080/evil"));
  assert.throws(() => buildR2EndpointOrigin("127.0.0.1"));
});

test("validateR2UploadSpec aplica allowlist estricta y bloquea SVG/HTML y excesos de tamaño", () => {
  assert.equal(
    validateR2UploadSpec({
      contentType: "image/jpeg",
      contentLength: 1_024_000,
      sha256Base64: VALID_SHA256_B64,
    }).ok,
    true
  );
  assert.equal(
    validateR2UploadSpec({
      contentType: "video/mp4",
      contentLength: 50 * 1024 * 1024,
      sha256Base64: VALID_SHA256_B64,
    }).ok,
    true
  );

  // Bloquea SVG y HTML (Stored XSS)
  assert.equal(
    validateR2UploadSpec({
      contentType: "image/svg+xml",
      contentLength: 500,
      sha256Base64: VALID_SHA256_B64,
    }).ok,
    false
  );
  assert.equal(
    validateR2UploadSpec({
      contentType: "text/html",
      contentLength: 500,
      sha256Base64: VALID_SHA256_B64,
    }).ok,
    false
  );

  // Bloquea imagen > 10 MB y vídeo > 80 MB
  assert.equal(
    validateR2UploadSpec({
      contentType: "image/png",
      contentLength: 11 * 1024 * 1024,
      sha256Base64: VALID_SHA256_B64,
    }).ok,
    false
  );
  assert.equal(
    validateR2UploadSpec({
      contentType: "video/mp4",
      contentLength: 81 * 1024 * 1024,
      sha256Base64: VALID_SHA256_B64,
    }).ok,
    false
  );

  // Bloquea SHA-256 inválido
  assert.equal(
    validateR2UploadSpec({
      contentType: "application/pdf",
      contentLength: 1024,
      sha256Base64: "not-base64",
    }).ok,
    false
  );
});

test("signR2PresignedPutUrl firma x-amz-checksum-sha256 y content-type con caducidad acotada", () => {
  const fixedNow = new Date("2026-12-06T09:00:00Z");
  const res = signR2PresignedPutUrl({
    credentials: SAMPLE_CREDS,
    key: "tmp/incidents/store-1/video prueba.mp4",
    contentType: "video/mp4",
    sha256Base64: VALID_SHA256_B64,
    expiresSeconds: 300,
    now: fixedNow,
  });

  const parsed = new URL(res.url);
  assert.equal(parsed.origin, "https://0123456789abcdef0123456789abcdef.r2.cloudflarestorage.com");
  assert.equal(parsed.pathname, "/endtropia-media-test/tmp/incidents/store-1/video%20prueba.mp4");
  assert.equal(parsed.searchParams.get("X-Amz-Algorithm"), "AWS4-HMAC-SHA256");
  assert.equal(parsed.searchParams.get("X-Amz-Expires"), "300");
  assert.equal(
    parsed.searchParams.get("X-Amz-SignedHeaders"),
    "content-type;host;x-amz-checksum-sha256"
  );
  assert.match(parsed.searchParams.get("X-Amz-Signature") ?? "", /^[a-f0-9]{64}$/);
  assert.deepEqual(res.requiredHeaders, {
    "Content-Type": "video/mp4",
    "x-amz-checksum-sha256": VALID_SHA256_B64,
  });
});

test("signR2PresignedGetUrl fuerza response-content-disposition attachment y signR2Request incluye Content-MD5", () => {
  const fixedNow = new Date("2026-12-06T09:00:00Z");
  const getUrl = signR2PresignedGetUrl({
    credentials: SAMPLE_CREDS,
    key: "incidents/123/foto.jpg",
    downloadFilename: 'mi"foto/rota.jpg',
    now: fixedNow,
  });
  const parsed = new URL(getUrl);
  assert.equal(
    parsed.searchParams.get("response-content-disposition"),
    'attachment; filename="mi_foto_rota.jpg"'
  );

  const signedCors = signR2Request({
    credentials: SAMPLE_CREDS,
    method: "PUT",
    query: { cors: "" },
    headers: { "content-type": "application/xml" },
    body: buildR2CorsPolicyXml(["https://hub.endtropia.com"]),
    includeContentMd5: true,
    now: fixedNow,
  });
  assert.ok(signedCors.headers["content-md5"]);
  assert.match(signedCors.headers.Authorization ?? "", /^AWS4-HMAC-SHA256 Credential=/);
});

test("esquema Zod y plantillas CORS/Lifecycle son válidas", () => {
  assert.equal(
    saveStoreR2ConfigSchema.safeParse({
      account_id: SAMPLE_CREDS.accountId.toUpperCase(),
      bucket_name: "Mi-Bucket-R2",
    }).success,
    true
  );
  assert.ok(buildR2CorsPolicyJson(["https://app.endtropia.com"]).includes("x-amz-checksum-sha256"));
  assert.ok(buildR2LifecycleXml("tmp/", 1).includes("<Prefix>tmp/</Prefix>"));
});
