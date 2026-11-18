import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

const BLOCKED_HOST_SUFFIXES = [".local", ".internal", ".localhost", ".lan", ".home", ".arpa"];

function parseIpv4Octets(ip: string): [number, number, number, number] | null {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  const nums = parts.map((p) => Number(p));
  if (nums.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return null;
  return [nums[0]!, nums[1]!, nums[2]!, nums[3]!];
}

function isBlockedIpv4(ip: string): boolean {
  const octets = parseIpv4Octets(ip);
  if (!octets) return true;
  const [a, b, c] = octets;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64.0.0/10
  if (a === 169 && b === 254) return true; // Link-local / Cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 0 && c === 0) return true;
  if (a === 192 && b === 168) return true;
  if (a === 198 && (b === 18 || b === 19)) return true; // Benchmark
  if (a >= 224) return true; // Multicast & reserved
  return false;
}

export function isBlockedIp(rawIp: string): boolean {
  const ip = rawIp.trim().toLowerCase().replace(/^\[|\]$/g, "");
  const version = isIP(ip);
  if (version === 4) return isBlockedIpv4(ip);
  if (version !== 6) return true;

  if (ip === "::" || ip === "::1") return true;
  if (ip.startsWith("fc") || ip.startsWith("fd") || ip.startsWith("ff")) return true;
  if (/^fe[89ab][0-9a-f]:/.test(ip)) return true; // fe80::/10 link-local

  // IPv4-mapped IPv6: ::ffff:a.b.c.d or Node normalized ::ffff:7f00:1
  if (ip.startsWith("::ffff:")) {
    const tail = ip.slice(7);
    if (isIP(tail) === 4) return isBlockedIpv4(tail);
    const hexParts = tail.split(":");
    if (hexParts.length === 2) {
      const hi = parseInt(hexParts[0]!, 16);
      const lo = parseInt(hexParts[1]!, 16);
      if (Number.isFinite(hi) && Number.isFinite(lo)) {
        return isBlockedIpv4(`${(hi >> 8) & 255}.${hi & 255}.${(lo >> 8) & 255}.${lo & 255}`);
      }
    }
    return true;
  }

  return false;
}

export function validateExternalStoreUrl(
  raw: string
): { ok: true; url: URL } | { ok: false; error: string } {
  let parsed: URL;
  try {
    parsed = new URL(raw.trim());
  } catch {
    return { ok: false, error: "URL de tienda WooCommerce inválida." };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return { ok: false, error: "La URL debe empezar por https:// o http://." };
  }

  if (parsed.username || parsed.password) {
    return { ok: false, error: "La URL no puede contener credenciales embebidas." };
  }

  if (parsed.port && parsed.port !== "443" && parsed.port !== "80") {
    return { ok: false, error: "Solo se permiten puertos estándar HTTP/HTTPS (80/443)." };
  }

  const host = parsed.hostname.toLowerCase().replace(/\.+$/, "");
  if (!host || host === "localhost") {
    return { ok: false, error: "Host no permitido (direcciones locales o internas bloqueadas)." };
  }

  const bareHost = host.replace(/^\[|\]$/g, "");
  if (isIP(bareHost) !== 0) {
    if (isBlockedIp(bareHost)) {
      return { ok: false, error: "Host no permitido (IP privada o reservada bloqueada)." };
    }
    return { ok: true, url: parsed };
  }

  // Block single-label internal hostnames (e.g. Docker service names like "portainer", "redis")
  if (!host.includes(".") || BLOCKED_HOST_SUFFIXES.some((suffix) => host.endsWith(suffix))) {
    return { ok: false, error: "Host no permitido (solo dominios públicos FQDN)." };
  }

  return { ok: true, url: parsed };
}

export async function assertSafeExternalUrl(
  raw: string
): Promise<{ ok: true; url: URL } | { ok: false; error: string }> {
  const check = validateExternalStoreUrl(raw);
  if (!check.ok) return check;

  const bareHost = check.url.hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.+$/, "");
  if (isIP(bareHost) !== 0) {
    return check;
  }

  try {
    const records = await lookup(bareHost, { all: true, verbatim: true });
    if (!records.length || records.some((r) => isBlockedIp(r.address))) {
      return {
        ok: false,
        error: "El dominio resuelve a una dirección IP interna o reservada no permitida.",
      };
    }
    return check;
  } catch {
    return { ok: false, error: "No se pudo resolver el DNS del dominio de la tienda." };
  }
}
