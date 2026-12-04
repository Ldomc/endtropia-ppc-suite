// Endtropia Hub — Mirakl Platform Auto-Discovery (OF61 /api/offers/states & AF01 /api/additional_fields)
// Includes SSRF-safe validation for optional per-store custom Mirakl API URLs

import { isIP } from "node:net";
import {
  getMiraklChannel,
  type MiraklChannelKey,
  type MiraklCsvProfile,
  type MiraklStateOption,
} from "../registry.ts";
import { pickMiraklCustomUrlForEnv, type MiraklEnvironment } from "./types.ts";

export interface DiscoveredMiraklField {
  code: string;
  label: string;
  type: string;
  required: boolean;
  entity: string;
}

export interface MiraklDiscoveryResult {
  states: MiraklStateOption[];
  additionalFields: DiscoveredMiraklField[];
  recommendedCsvProfile: MiraklCsvProfile;
  discoveredAt: string;
}

function isBlockedPrivateIp(host: string): boolean {
  const clean = host.replace(/^\[|\]$/g, "").toLowerCase();
  const ipVer = isIP(clean);
  if (ipVer === 4) {
    const parts = clean.split(".").map(Number);
    const a = parts[0] ?? 0;
    const b = parts[1] ?? 0;
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127)
    );
  }
  if (ipVer === 6) {
    return (
      clean === "::1" ||
      clean === "::" ||
      clean.startsWith("fc") ||
      clean.startsWith("fd") ||
      clean.startsWith("fe80") ||
      clean.includes("::ffff:127.") ||
      clean.includes("::ffff:10.") ||
      clean.includes("::ffff:192.168.")
    );
  }
  return false;
}

export function validateCustomMiraklUrl(
  raw: unknown
): { ok: true; url: string | null } | { ok: false; error: string } {
  if (raw == null || String(raw).trim() === "") {
    return { ok: true, url: null };
  }
  let parsed: URL;
  try {
    parsed = new URL(String(raw).trim());
  } catch {
    return { ok: false, error: "URL API personalizada inválida." };
  }
  if (parsed.protocol !== "https:") {
    return { ok: false, error: "La URL API de Mirakl debe usar HTTPS." };
  }
  if (parsed.username || parsed.password) {
    return { ok: false, error: "La URL API no debe contener credenciales incrustadas." };
  }
  const host = parsed.hostname.toLowerCase();
  if (
    !host ||
    host === "localhost" ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    isBlockedPrivateIp(host)
  ) {
    return { ok: false, error: "Host de URL API bloqueado por política SSRF." };
  }
  return { ok: true, url: parsed.origin };
}

export function resolveMiraklEffectiveBaseUrl(
  channelKey: MiraklChannelKey,
  environment: MiraklEnvironment,
  customUrlOrExtra?: unknown
): string {
  const rawCustom =
    customUrlOrExtra != null && typeof customUrlOrExtra === "object"
      ? pickMiraklCustomUrlForEnv(customUrlOrExtra as Record<string, unknown>, environment)
      : customUrlOrExtra;
  const custom = validateCustomMiraklUrl(rawCustom);
  if (!custom.ok) throw new Error(custom.error);
  if (custom.url) return custom.url;

  const channel = getMiraklChannel(channelKey);
  if (!channel) throw new Error(`Canal Mirakl no soportado: ${channelKey}`);
  if (environment === "test") {
    if (!channel.urls.test) {
      throw new Error(
        `El canal ${channel.label} no tiene URL Staging/Test verificada. Introduce una URL Sandbox o selecciona Producción.`
      );
    }
    return channel.urls.test.replace(/\/+$/, "");
  }
  return channel.urls.prod.replace(/\/+$/, "");
}

export function parseOf61StatesResponse(payload: unknown): MiraklStateOption[] {
  const raw = (payload as { offer_states?: unknown })?.offer_states;
  if (!Array.isArray(raw)) return [];
  const options: MiraklStateOption[] = [];
  for (const item of raw) {
    const obj = item as { code?: unknown; label?: unknown };
    const codeNum = Number(String(obj?.code ?? "").trim());
    if (!Number.isInteger(codeNum) || codeNum < 0) continue;
    const rawLabel = String(obj?.label ?? "").trim();
    options.push({
      code: codeNum,
      label: rawLabel ? `${codeNum} — ${rawLabel}` : String(codeNum),
    });
  }
  return options;
}

export function parseAf01OfferFieldsResponse(payload: unknown): DiscoveredMiraklField[] {
  const raw = (payload as { additional_fields?: unknown })?.additional_fields;
  if (!Array.isArray(raw)) return [];
  const fields: DiscoveredMiraklField[] = [];
  for (const item of raw) {
    const obj = item as Record<string, unknown>;
    const entity = String(obj?.entity ?? "").trim().toUpperCase();
    if (entity && entity !== "OFFER") continue;
    const code = String(obj?.code ?? "").trim();
    if (!code) continue;
    fields.push({
      code,
      label: String(obj?.label ?? code).trim(),
      type: String(obj?.type ?? "STRING").trim(),
      required: Boolean(obj?.required),
      entity: entity || "OFFER",
    });
  }
  return fields;
}

export function recommendCsvProfileFromAf01(fields: DiscoveredMiraklField[]): MiraklCsvProfile {
  const codes = new Set(fields.map((f) => f.code.toLowerCase()));
  if (codes.has("strike-price-type")) return "mediamarkt";
  if (codes.has("canon") || codes.has("tipo-iva")) return "es_fiscal";
  return "standard";
}

export async function discoverMiraklPlatformMetadata(params: {
  baseUrl: string;
  apiKey: string;
  shopId?: string | null;
  timeoutMs?: number;
}): Promise<MiraklDiscoveryResult> {
  const { baseUrl, apiKey, shopId, timeoutMs = 15000 } = params;
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const build = (path: string) => {
    const u = new URL(path, cleanBase);
    if (shopId) u.searchParams.set("shop_id", shopId);
    return u.toString();
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const headers = { Authorization: apiKey.trim(), Accept: "application/json" };

  try {
    const [of61Res, af01Res] = await Promise.all([
      fetch(build("/api/offers/states"), { headers, signal: controller.signal }),
      fetch(build("/api/additional_fields?entities=OFFER"), { headers, signal: controller.signal }),
    ]);

    if (!of61Res.ok) {
      const txt = await of61Res.text().catch(() => "");
      throw new Error(`Mirakl OF61 falló [HTTP ${of61Res.status}]: ${txt.slice(0, 200)}`);
    }

    const states = parseOf61StatesResponse(await of61Res.json());
    const additionalFields = af01Res.ok
      ? parseAf01OfferFieldsResponse(await af01Res.json().catch(() => ({})))
      : [];

    return {
      states,
      additionalFields,
      recommendedCsvProfile: recommendCsvProfileFromAf01(additionalFields),
      discoveredAt: new Date().toISOString(),
    };
  } finally {
    clearTimeout(timer);
  }
}
