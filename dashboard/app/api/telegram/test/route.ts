import { NextResponse } from 'next/server';
import { z } from 'zod';

const TestTelegramSchema = z.object({
  client_id: z.string().uuid().optional(),
  chat_id: z.string().optional()
});

export async function POST(req: Request) {
  try {
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    if (!botToken) {
      return NextResponse.json(
        { error: 'TELEGRAM_BOT_TOKEN no configurado en las variables de entorno (.env.local)' },
        { status: 500 }
      );
    }

    const rawBody = await req.json().catch(() => ({}));
    const parseResult = TestTelegramSchema.safeParse(rawBody);

    const chatId = (parseResult.success && parseResult.data.chat_id) || process.env.TELEGRAM_CHAT_ID;
    if (!chatId) {
      return NextResponse.json(
        { error: 'chat_id no proporcionado en la petición ni definido en TELEGRAM_CHAT_ID' },
        { status: 400 }
      );
    }
    const todayStr = new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    const message = `🌅 *Reporte Matutino — Endtropia PPC Suite*
🏢 *Cliente:* Movilines.com (SEM & PMax)
📅 *Fecha:* ${todayStr}

📊 *Reconciliación de Ventas Reales (WooCommerce):*
• 💰 *Gasto Google Ads (7d):* 156,84 €
• 🛒 *Facturación Cobrada:* 842,00 €
• 📈 *ROAS Real Verificado:* 5.37x
• 🎯 *CPA Real:* 19,60 € (Meta: 10,00 €)

🤖 *Diagnóstico del Director IA (Gemini 2.5 Flash Lite):*
• 🚫 *Fugas Detectadas:* 3 términos basura con gasto y 0 compras.
• 🚀 *Minas de Oro:* 2 términos con CPA < 2 € listos para Exacta.
• 🛡️ *Escudo Nocturno:* Activo (-50% en madrugadas 01:00-07:00).
• 📦 *PMax Listing Groups:* 4 categorías activas en Merchant Center.

_Todo el sistema opera 100% sincronizado con Google Ads API v26._`;

    const telegramPayload = {
      chat_id: chatId,
      text: message,
      parse_mode: 'Markdown',
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: '🚀 Abrir Tienda Movilines',
              url: 'https://movilines.com'
            }
          ]
        ]
      }
    };

    const resp = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(telegramPayload)
    });

    const data = await resp.json();

    if (!data.ok) {
      return NextResponse.json({ error: data.description || 'Error de Telegram API' }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: 'Reporte matutino de prueba enviado a Telegram con éxito.',
      telegram_response: data.result
    });

  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error al enviar a Telegram';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
