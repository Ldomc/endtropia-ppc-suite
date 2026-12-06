// Endtropia Hub — Cloudflare R2 BYOS Config & Verification Service (Server-Only, M08)

import { randomUUID } from "node:crypto";
import { createInsForgeAdminClient } from "@/lib/insforge/server";
import { signR2Request } from "./r2Signer";
import {
  buildR2CorsPolicyXml,
  buildR2LifecycleXml,
  type R2Credentials,
  type StoreR2ConfigSummary,
} from "./types";

interface StorageConfigRow {
  store_id: string;
  account_id: string;
  bucket_name: string;
  access_key_id: string;
  secret_access_key: string;
  cors_configured: boolean;
  lifecycle_configured: boolean;
  last_verified_at: string | null;
  last_error: string | null;
}

function maskKey(value?: string | null): string | null {
  if (!value || value.length < 8) return value ? "••••••" : null;
  return `••••••${value.slice(-4)}`;
}

async function fetchStorageRow(storeId: string): Promise<StorageConfigRow | null> {
  const admin = createInsForgeAdminClient();
  const { data, error } = await admin.database
    .from("store_storage_configs")
    .select(
      "store_id, account_id, bucket_name, access_key_id, secret_access_key, cors_configured, lifecycle_configured, last_verified_at, last_error"
    )
    .eq("store_id", storeId)
    .maybeSingle();

  if (error) throw new Error(error.message || "Error leyendo configuración R2.");
  return (data as StorageConfigRow | null) ?? null;
}

export async function getStoreR2Credentials(storeId: string): Promise<R2Credentials | null> {
  const row = await fetchStorageRow(storeId);
  if (!row) return null;
  return {
    accountId: row.account_id,
    bucketName: row.bucket_name,
    accessKeyId: row.access_key_id,
    secretAccessKey: row.secret_access_key,
  };
}

export async function getStoreR2ConfigSummary(storeId: string): Promise<StoreR2ConfigSummary> {
  const row = await fetchStorageRow(storeId);
  if (!row) {
    return {
      configured: false,
      account_id: "",
      bucket_name: "",
      access_key_preview: null,
      has_secret_key: false,
      cors_configured: false,
      lifecycle_configured: false,
      last_verified_at: null,
      last_error: null,
    };
  }
  return {
    configured: true,
    account_id: row.account_id,
    bucket_name: row.bucket_name,
    access_key_preview: maskKey(row.access_key_id),
    has_secret_key: Boolean(row.secret_access_key),
    cors_configured: Boolean(row.cors_configured),
    lifecycle_configured: Boolean(row.lifecycle_configured),
    last_verified_at: row.last_verified_at,
    last_error: row.last_error,
  };
}

export async function saveStoreR2Config(
  storeId: string,
  input: {
    account_id: string;
    bucket_name: string;
    access_key_id?: string;
    secret_access_key?: string;
  }
): Promise<StoreR2ConfigSummary> {
  const existing = await fetchStorageRow(storeId);
  const accessKeyId = input.access_key_id?.trim() || existing?.access_key_id;
  const secretAccessKey = input.secret_access_key?.trim() || existing?.secret_access_key;

  if (!accessKeyId || !secretAccessKey) {
    throw new Error("Debes indicar Access Key ID y Secret Access Key la primera vez.");
  }

  const credentialsChanged =
    !existing ||
    existing.account_id !== input.account_id ||
    existing.bucket_name !== input.bucket_name ||
    existing.access_key_id !== accessKeyId ||
    existing.secret_access_key !== secretAccessKey;

  const admin = createInsForgeAdminClient();
  const { error } = await admin.database.from("store_storage_configs").upsert(
    {
      store_id: storeId,
      provider: "cloudflare_r2",
      account_id: input.account_id,
      bucket_name: input.bucket_name,
      access_key_id: accessKeyId,
      secret_access_key: secretAccessKey,
      cors_configured: credentialsChanged ? false : existing.cors_configured,
      lifecycle_configured: credentialsChanged ? false : existing.lifecycle_configured,
      last_verified_at: credentialsChanged ? null : existing.last_verified_at,
      last_error: null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "store_id" }
  );

  if (error) throw new Error(error.message || "No se pudo guardar la configuración R2.");
  return getStoreR2ConfigSummary(storeId);
}

async function runSignedR2Call(
  credentials: R2Credentials,
  params: Omit<Parameters<typeof signR2Request>[0], "credentials">
): Promise<Response> {
  const signed = signR2Request({ credentials, ...params });
  return fetch(signed.url, {
    method: params.method,
    headers: signed.headers,
    body: params.body === undefined ? undefined : Buffer.from(params.body),
    signal: AbortSignal.timeout(15_000),
    cache: "no-store",
  });
}

export async function verifyAndConfigureR2Bucket(
  storeId: string,
  allowedOrigins: string[]
): Promise<{
  ok: boolean;
  corsConfigured: boolean;
  lifecycleConfigured: boolean;
  warning?: string;
  error?: string;
}> {
  const credentials = await getStoreR2Credentials(storeId);
  if (!credentials) {
    return {
      ok: false,
      corsConfigured: false,
      lifecycleConfigured: false,
      error: "Guarda primero las credenciales de Cloudflare R2.",
    };
  }

  const admin = createInsForgeAdminClient();
  const testKey = `tmp/.endtropia-r2-healthcheck-${randomUUID()}.txt`;
  const testPayload = "endtropia-r2-ok";

  try {
    const putRes = await runSignedR2Call(credentials, {
      method: "PUT",
      key: testKey,
      headers: { "content-type": "text/plain" },
      body: testPayload,
    });
    if (!putRes.ok) {
      throw new Error(`PUT test falló (${putRes.status}): ${(await putRes.text()).slice(0, 180)}`);
    }

    const headRes = await runSignedR2Call(credentials, { method: "HEAD", key: testKey });
    if (!headRes.ok) {
      throw new Error(`HEAD test falló (${headRes.status}).`);
    }

    const getRes = await runSignedR2Call(credentials, { method: "GET", key: testKey });
    if (!getRes.ok || (await getRes.text()) !== testPayload) {
      throw new Error(`GET test falló (${getRes.status}).`);
    }

    await runSignedR2Call(credentials, { method: "DELETE", key: testKey }).catch(() => null);

    let corsConfigured = false;
    let lifecycleConfigured = false;
    const warnings: string[] = [];

    const corsRes = await runSignedR2Call(credentials, {
      method: "PUT",
      query: { cors: "" },
      headers: { "content-type": "application/xml" },
      body: buildR2CorsPolicyXml(allowedOrigins),
      includeContentMd5: true,
    });
    if (corsRes.ok) {
      corsConfigured = true;
    } else {
      warnings.push(`CORS manual requerido (HTTP ${corsRes.status})`);
    }

    const lifeRes = await runSignedR2Call(credentials, {
      method: "PUT",
      query: { lifecycle: "" },
      headers: { "content-type": "application/xml" },
      body: buildR2LifecycleXml("tmp/", 1),
      includeContentMd5: true,
    });
    if (lifeRes.ok) {
      lifecycleConfigured = true;
    } else {
      warnings.push(`Lifecycle tmp/ 24h manual requerido (HTTP ${lifeRes.status})`);
    }

    const nowIso = new Date().toISOString();
    const warningText = warnings.length > 0 ? warnings.join(" · ") : null;

    await admin.database
      .from("store_storage_configs")
      .update({
        cors_configured: corsConfigured,
        lifecycle_configured: lifecycleConfigured,
        last_verified_at: nowIso,
        last_error: warningText,
        updated_at: nowIso,
      })
      .eq("store_id", storeId);

    return {
      ok: true,
      corsConfigured,
      lifecycleConfigured,
      ...(warningText ? { warning: warningText } : {}),
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error verificando bucket R2.";
    await admin.database
      .from("store_storage_configs")
      .update({
        last_error: message.slice(0, 300),
        updated_at: new Date().toISOString(),
      })
      .eq("store_id", storeId);

    return { ok: false, corsConfigured: false, lifecycleConfigured: false, error: message };
  }
}
