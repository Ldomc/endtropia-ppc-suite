// Endtropia Hub — Mirakl Seller Backoffice Deep-Links Builder (Browser & Server Safe)
// Uses each channel's validated HTTPS origin (custom_api_url or verified prod/test host) without node:net

import { getMiraklChannel } from "../registry.ts";
import { pickMiraklCustomUrlForEnv, type MiraklEnvironment } from "./types.ts";

export interface MiraklQuickLink {
  id: string;
  label: string;
  href: string;
  group: "operativa" | "contabilidad";
}

const MIRAKL_BACKOFFICE_PATHS: Array<{
  id: string;
  label: string;
  path: string;
  group: "operativa" | "contabilidad";
}> = [
  { id: "orders", label: "Pedidos", path: "/mmp/shop/order/all", group: "operativa" },
  { id: "returns", label: "Devoluciones", path: "/mmp/shop/return/all", group: "operativa" },
  { id: "incidents", label: "Incidencias", path: "/mmp/shop/incident", group: "operativa" },
  { id: "ratings", label: "Calificaciones", path: "/review/shop/ratings", group: "operativa" },
  { id: "offers", label: "Mis ofertas", path: "/mmp/shop/offer", group: "operativa" },
  { id: "billing", label: "Mis extractos", path: "/sellerpayment/shop/shop-billing-cycles", group: "contabilidad" },
  { id: "accounting", label: "Documentos contables", path: "/sellerpayment/shop/accounting-documents", group: "contabilidad" },
  { id: "transactions", label: "Transacciones", path: "/sellerpayment/shop/transaction", group: "contabilidad" },
];

function isSafeHttpsOrigin(raw: unknown): string | null {
  if (raw == null || String(raw).trim() === "") return null;
  try {
    const parsed = new URL(String(raw).trim());
    if (parsed.protocol !== "https:" || parsed.username || parsed.password) return null;
    const host = parsed.hostname.toLowerCase();
    if (
      !host ||
      host === "localhost" ||
      host.endsWith(".local") ||
      host.endsWith(".internal") ||
      /^(127\.|10\.|192\.168\.|0\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host)
    ) {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}

export function resolveMiraklBackofficeOrigin(params: {
  channelKey: string;
  environment?: MiraklEnvironment;
  customApiUrl?: unknown;
  extraSettings?: Record<string, unknown> | null;
}): string | null {
  const { channelKey, environment = "prod", customApiUrl, extraSettings } = params;
  const def = getMiraklChannel(channelKey);
  if (!def) return null;

  const resolvedCustom = extraSettings
    ? pickMiraklCustomUrlForEnv(extraSettings, environment)
    : customApiUrl;
  const customOrigin = isSafeHttpsOrigin(resolvedCustom);
  if (customOrigin) return customOrigin;

  if (environment === "test" && def.urls.test) {
    return def.urls.test.replace(/\/+$/, "");
  }
  return def.urls.prod.replace(/\/+$/, "");
}

export function buildMiraklBackofficeLinks(params: {
  channelKey: string;
  environment?: MiraklEnvironment;
  customApiUrl?: unknown;
  extraSettings?: Record<string, unknown> | null;
}): { origin: string | null; links: MiraklQuickLink[] } {
  const origin = resolveMiraklBackofficeOrigin(params);
  if (!origin) return { origin: null, links: [] };

  const excluded = new Set(getMiraklChannel(params.channelKey)?.excludedBackofficeLinks ?? []);

  return {
    origin,
    links: MIRAKL_BACKOFFICE_PATHS.filter((item) => !excluded.has(item.id)).map((item) => ({
      id: item.id,
      label: item.label,
      href: `${origin}${item.path}`,
      group: item.group,
    })),
  };
}
