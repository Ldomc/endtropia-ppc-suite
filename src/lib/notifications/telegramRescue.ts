import type { IncomingOrderInput } from "@/lib/ingest/ordersIngest";
import { cleanSpanishPhone } from "@/lib/ingest/ordersIngest";

const DROPPED_STATUSES = new Set(["cancelled", "failed", "pending"]);

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function sendOptionalTelegramRescueAlert(params: {
  storeName: string;
  telegramChatId: string | null | undefined;
  order: IncomingOrderInput;
}): Promise<void> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  if (!botToken || !params.telegramChatId) return;

  const status = (params.order.estado ?? params.order.status ?? "").toLowerCase();
  const phone = cleanSpanishPhone(params.order.customer_phone);
  const revenue = params.order.revenue ?? 0;
  if (!DROPPED_STATUSES.has(status) || !phone || revenue < 50) {
    return;
  }

  const rawName = (params.order.customer_name ?? "").slice(0, 120);
  const firstName = rawName.split(/\s+/)[0] ?? "";
  const currency = (params.order.moneda ?? params.order.currency ?? "EUR").toUpperCase();
  const waMsg = encodeURIComponent(
    `Hola ${firstName}, te escribo de ${params.storeName} respecto a tu pedido #${params.order.order_id} de ${revenue} ${currency}. ¿Tuviste algún problema con el pago?`
  );
  const gateway =
    params.order.payment_method_title || params.order.payment_method || "Sin pasarela";

  const text = [
    `🚨 <b>PEDIDO NO COMPLETADO — ${escapeHtml(params.storeName)}</b>`,
    `• Pedido: #${params.order.order_id} (${escapeHtml(status)})`,
    `• Cliente: ${escapeHtml(rawName || "Desconocido")}`,
    `• Teléfono: ${escapeHtml(phone)}`,
    `• Importe: ${revenue.toFixed(2)} ${escapeHtml(currency)}`,
    `• Pasarela: ${escapeHtml(gateway.slice(0, 80))}`,
  ].join("\n");

  try {
    const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: params.telegramChatId,
        parse_mode: "HTML",
        text,
        reply_markup: {
          inline_keyboard: [
            [{ text: "👉 Contactar por WhatsApp", url: `https://wa.me/34${phone}?text=${waMsg}` }],
          ],
        },
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      console.error("[telegramRescue] Telegram API rejected message:", res.status);
    }
  } catch (err) {
    console.error("[telegramRescue] Network error:", err instanceof Error ? err.message : "unknown");
  }
}
