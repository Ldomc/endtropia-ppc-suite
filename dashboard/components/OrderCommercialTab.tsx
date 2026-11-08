'use client';

import React from 'react';
import { OrderAttribution } from '@/types';
import { CheckCircle2, MessageCircle, Phone, Clock, Check, Ban } from 'lucide-react';

interface OrderCommercialTabProps {
  order: OrderAttribution;
  succeededOrder?: OrderAttribution;
  leadStatus: string;
  updateLeadStatus: (status: string) => void;
  whatsappUrl: string;
  rev: number;
}

export function OrderCommercialTab({
  order,
  succeededOrder,
  leadStatus,
  updateLeadStatus,
  whatsappUrl,
  rev,
}: OrderCommercialTabProps) {
  const pm = (order.payment_method || '').toLowerCase();
  const isFinance = pm.includes('sequra') || pm.includes('cetelem') || pm.includes('aplazame') || pm.includes('klarna');
  const isBizum = pm.includes('bizum');
  const isCard = pm.includes('redsys') || pm.includes('stripe') || pm.includes('card') || pm.includes('tarjeta');

  const adviceText = succeededOrder
    ? `Este comprador ya completó con éxito el pedido posterior #${succeededOrder.order_id} (${Number(succeededOrder.revenue).toFixed(0)} €). No es necesario contactarle para rescate.`
    : isFinance
    ? 'El cliente intentó financiar el terminal pero la financiera no aprobó la solicitud de crédito. Puedes ofrecerle tramitarlo con otra financiera alternativa o dividir el pago en plazos por Bizum o tarjeta.'
    : isBizum
      ? 'El cliente intentó pagar por Bizum pero la operación no se completó (posible límite de 500€/1.000€ en su banca). Ofrécele dividirlo en dos Bizums o pagar con tarjeta.'
      : isCard
        ? 'El cliente intentó pagar un terminal de alta gama pero la pasarela denegó la tarjeta (límite diario o SMS 3D-Secure). Si le asistes por WhatsApp o teléfono, puedes cerrar el cobro por Bizum o transferencia.'
        : 'El cliente no completó el pago en la pasarela. Puedes asistirle por WhatsApp o teléfono para recuperar la venta ofreciéndole Bizum o tarjeta.';

  return (
    <div className="space-y-4">
      {/* Banner de Oportunidad Comercial / Venta Recuperada */}
      <div
        className={`p-3.5 rounded-xl border space-y-2 ${
          succeededOrder
            ? 'bg-emerald-950/40 border-emerald-500/50'
            : 'bg-emerald-950/30 border-emerald-800/40'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-emerald-300 font-bold text-xs flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            {succeededOrder
              ? `Venta Ya Recuperada en #${succeededOrder.order_id} (${Number(succeededOrder.revenue).toFixed(0)} €)`
              : `Oportunidad de Rescate Comercial (${rev.toFixed(0)} €)`}
          </span>
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
              succeededOrder || leadStatus === 'recovered'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : leadStatus === 'following'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : leadStatus === 'discarded'
                    ? 'bg-zinc-800 text-zinc-400'
                    : 'bg-zinc-800 text-zinc-300'
            }`}
          >
            {succeededOrder || leadStatus === 'recovered'
              ? '✓ Cobrado / Rescatado'
              : leadStatus === 'following'
                ? '⏳ En Seguimiento'
                : leadStatus === 'discarded'
                  ? '✕ Descartado'
                  : 'Pendiente'}
          </span>
        </div>
        <p className="text-[11px] text-zinc-300 leading-relaxed">
          {adviceText}
        </p>
      </div>

      {/* Ficha de Contacto Directo */}
      <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-2.5">
        <div className="grid grid-cols-2 gap-2 text-[11px]">
          <div>
            <span className="text-zinc-500 text-[10px] block">Comprador:</span>
            <span className="text-white font-semibold">{order.customer_name || 'No disponible en histórico'}</span>
          </div>
          <div>
            <span className="text-zinc-500 text-[10px] block">Teléfono:</span>
            <span className="text-emerald-300 font-mono font-bold">{order.customer_phone || '—'}</span>
          </div>
          <div>
            <span className="text-zinc-500 text-[10px] block">Método de Pago:</span>
            <span className="text-indigo-300 font-semibold">{order.payment_method_title || order.payment_method || 'No registrado'}</span>
          </div>
          <div>
            <span className="text-zinc-500 text-[10px] block">DNI / NIF:</span>
            <span className="text-zinc-300 font-mono">{order.customer_dni || '—'}</span>
          </div>
          <div className="col-span-2">
            <span className="text-zinc-500 text-[10px] block">Domicilio:</span>
            <span className="text-zinc-300 truncate block">
              {order.customer_address ? `${order.customer_address} (${order.customer_postcode || ''})` : '—'}
            </span>
          </div>
        </div>

        {/* Botones de Contacto Directo */}
        <div className="pt-2 border-t border-zinc-800/80 flex flex-wrap items-center gap-2">
          {order.customer_phone ? (
            <>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors shadow-lg"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Contactar por WhatsApp</span>
              </a>
              <a
                href={`tel:${order.customer_phone}`}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-semibold text-xs transition-colors"
              >
                <Phone className="w-4 h-4 text-emerald-400" />
                <span>Llamar</span>
              </a>
            </>
          ) : (
            <span className="text-zinc-500 text-[11px] italic">
              Datos de contacto no capturados en este pedido histórico. En los nuevos pedidos aparecerán aquí.
            </span>
          )}
        </div>
      </div>

      {/* Botones de Estado de Seguimiento Comercial */}
      <div className="space-y-1.5">
        <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
          Acción de Atención al Cliente (CRM):
        </span>
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => updateLeadStatus('following')}
            className={`py-1.5 px-2 rounded-xl border text-[11px] font-semibold transition-all flex items-center justify-center gap-1 ${leadStatus === 'following'
                ? 'bg-amber-950/60 border-amber-500 text-amber-300'
                : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
              }`}
          >
            <Clock className="w-3 h-3 text-amber-400" />
            <span>En Seguimiento</span>
          </button>
          <button
            onClick={() => updateLeadStatus('recovered')}
            className={`py-1.5 px-2 rounded-xl border text-[11px] font-semibold transition-all flex items-center justify-center gap-1 ${leadStatus === 'recovered'
                ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300'
                : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
              }`}
          >
            <Check className="w-3 h-3 text-emerald-400" />
            <span>Cobrado / Pagado</span>
          </button>
          <button
            onClick={() => updateLeadStatus('discarded')}
            className={`py-1.5 px-2 rounded-xl border text-[11px] font-semibold transition-all flex items-center justify-center gap-1 ${leadStatus === 'discarded'
                ? 'bg-rose-950/60 border-rose-500 text-rose-300'
                : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
              }`}
          >
            <Ban className="w-3 h-3 text-rose-400" />
            <span>Descartar</span>
          </button>
        </div>
      </div>
    </div>
  );
}

