import type { IncomingOrderInput } from "@/lib/ingest/ordersIngest";
import { cleanSpanishPhone } from "@/lib/ingest/ordersIngest";

const DROPPED_STATUSES = new Set(["cancelled", "failed", "pending"]);

export async function sendOptionalTelegramRescueAlert(params: {
  storeName: string;
  telegramChatId: string | null | undefined;
  order: IncomingOrderInput;
}): Promise<void> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  if (!botToken || !params.telegramChatId) return;

  const status = (params.order.estado ?? params.order.status ?? "").toLowerCase();
  const phone = cleanSpanishPhone(params.order.customer_phone);
  if (!DROPPED_STATUSES.has(status) || !phone || params.order.revenue < 50) {
    return;
  }

  const firstName = (params.order.customer_name ?? "").split(" ")[0] ?? "";
  const currency = (params.order.moneda ?? params.order.currency ?? "EUR").toUpperCase();
  const waMsg = encodeURIComponent(
    `Hola ${firstName}, te escribo de ${params.storeName} respecto a tu pedido #${params.order.order_id} de ${params.order.revenue} ${currency}. ¿Tuviste algún problema con el pago?`
  );
  const text = [
    `🚨 *PEDIDO NO COMPLETADO — ${params.storeName}*`,
    `• Pedido: #${params.order.order_id} (${status})`,
    `• Cliente: ${params.order.customer_name || "Desconocido"}`,
    `• Teléfono: ${phone}`,
    `• Importe: ${params.order.revenue} ${currency}`,
    `• Pasarela: ${params.order.payment_method_title || params.order.payment_method || "Sin pasarela"}`,
    `👉 [Contactar por WhatsApp](https://wa.me/34${phone}?text=${waMsg})`,
  ].join("\n");

  await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: params.telegramChatId,
      parse_mode: "Markdown",
      text,
    }),
  }).catch(() => undefined);
}
