export interface WooPluginConfig {
  storeSlug: string;
  webhookUrl: string;
  webhookSecret: string;
  feedSecret: string;
}

export function slugifyStoreName(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

export function escapePhpSingleQuoted(value: string): string {
  return value
    .replace(/[\r\n\0]/g, "")
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "\\'");
}

export function buildConfiguredWooPlugin(
  templatePhp: string,
  config: WooPluginConfig
): string {
  const slug = escapePhpSingleQuoted(config.storeSlug);
  const webhookUrl = escapePhpSingleQuoted(config.webhookUrl);
  const webhookSecret = escapePhpSingleQuoted(config.webhookSecret);
  const feedSecret = escapePhpSingleQuoted(config.feedSecret);

  const configBlock = [
    "// === CONFIGURACIÓN PRECARGADA PARA ESTA TIENDA (ENDTROPIA HUB) ===",
    `if (!defined('ET_STORE_SLUG')) define('ET_STORE_SLUG', '${slug}');`,
    `if (!defined('ET_WEBHOOK_URL')) define('ET_WEBHOOK_URL', '${webhookUrl}');`,
    `if (!defined('ET_WEBHOOK_SECRET')) define('ET_WEBHOOK_SECRET', '${webhookSecret}');`,
    `if (!defined('ET_FEED_SECRET')) define('ET_FEED_SECRET', '${feedSecret}');`,
    "// =================================================================",
  ].join("\n");

  const marker = "if (!defined('ABSPATH')) {\n    exit;\n}";
  const normalized = templatePhp.replace(/\r\n/g, "\n");
  if (normalized.includes(marker)) {
    return normalized.replace(marker, () => `${marker}\n\n${configBlock}`);
  }
  return `<?php\n${configBlock}\n?>\n${normalized}`;
}
