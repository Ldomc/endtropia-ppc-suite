'use client';

import React from 'react';
import { OrderAttribution } from '@/types';
import { CheckCircle2, Clock, XCircle, Phone, Eye, ChevronDown, ChevronUp } from 'lucide-react';
import { CustomerAttemptsSummary } from '@/lib/customerMatching';

function getPaymentBadgeClass(method?: string | null): string {
  if (!method) return 'bg-zinc-800 text-zinc-400 border border-zinc-700/40';
  const m = method.toLowerCase();
  if (m.includes('bizum')) return 'bg-teal-950/70 text-teal-300 border border-teal-800/50';
  if (m.includes('sequra') || m.includes('cetelem') || m.includes('aplazame') || m.includes('klarna')) {
    return 'bg-purple-950/70 text-purple-300 border border-purple-800/50';
  }
  if (m.includes('redsys') || m.includes('stripe') || m.includes('card') || m.includes('tarjeta')) {
    return 'bg-blue-950/70 text-blue-300 border border-blue-800/50';
  }
  if (m.includes('paypal')) return 'bg-sky-950/70 text-sky-300 border border-sky-800/50';
  if (m.includes('bacs') || m.includes('transfer')) return 'bg-amber-950/70 text-amber-300 border border-amber-800/50';
  return 'bg-zinc-800 text-zinc-300 border border-zinc-700/50';
}

interface OrderTableRowProps {
  order: OrderAttribution;
  isLinkedToPrev: boolean;
  matchDetail?: string;
  isClusterHead: boolean;
  siblingCount: number;
  clusterTotalAmount: number;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onSelectOrder: (order: OrderAttribution) => void;
  summary: CustomerAttemptsSummary;
}

export function OrderTableRow({
  order: o,
  isLinkedToPrev,
  matchDetail,
  isClusterHead,
  siblingCount,
  clusterTotalAmount,
  isExpanded,
  onToggleExpand,
  onSelectOrder,
  summary,
}: OrderTableRowProps) {
  const hasJourney = o.last_platform && o.last_platform !== o.first_platform;
  const daysLatency = o.days_to_purchase !== null && o.days_to_purchase !== undefined ? Number(o.days_to_purchase) : 0;
  const isPaid = o.estado === 'processing' || o.estado === 'completed';
  const rev = Number(o.revenue) || 0;

  return (
    <tr
      onClick={() => onSelectOrder(o)}
      className={`hover:bg-zinc-900/50 transition-colors cursor-pointer group ${
        isLinkedToPrev
          ? 'bg-indigo-950/15 border-l-2 border-indigo-500/70 text-zinc-300'
          : isClusterHead && siblingCount > 0
          ? 'border-l-2 border-indigo-400 bg-zinc-950/30'
          : ''
      }`}
    >
      <td className="py-3 px-4 font-sans">
        <div className="font-bold text-white font-mono flex items-center gap-1.5 group-hover:text-indigo-300 transition-colors flex-wrap">
          {isLinkedToPrev && (
            <span className="text-indigo-400 font-bold select-none text-xs">↳</span>
          )}
          <span>#{o.order_id}</span>

          {isClusterHead && siblingCount > 0 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleExpand();
              }}
              title={isExpanded ? 'Contraer intentos anteriores' : `Desplegar ${siblingCount} intentos anteriores`}
              className={`inline-flex items-center gap-1 text-[9px] px-2 py-0.5 rounded-full font-sans font-semibold border transition-all ${
                isExpanded
                  ? 'bg-indigo-900 text-indigo-200 border-indigo-700 hover:bg-indigo-800'
                  : 'bg-indigo-950/90 text-indigo-300 border-indigo-800/80 hover:bg-indigo-900'
              }`}
            >
              <span>🔄 {siblingCount + 1}</span>
              {isExpanded ? (
                <ChevronUp className="w-3 h-3 text-indigo-300" />
              ) : (
                <ChevronDown className="w-3 h-3 text-indigo-300" />
              )}
            </button>
          )}
        </div>

        {isLinkedToPrev && matchDetail && (
          <div className="text-[9px] text-indigo-300 font-mono mt-0.5 truncate max-w-[150px]">
            {matchDetail}
          </div>
        )}

        {o.customer_name ? (
          <div className="text-[10px] text-zinc-300 truncate max-w-[150px] mt-0.5 font-medium">
            {o.customer_name}
          </div>
        ) : o.customer_email ? (
          <div className="text-[9px] text-zinc-400 font-mono truncate max-w-[150px] mt-0.5">
            {o.customer_email}
          </div>
        ) : o.customer_ip ? (
          <div className="text-[9px] text-zinc-500 font-mono truncate max-w-[150px] mt-0.5">
            IP: {o.customer_ip}
          </div>
        ) : null}

        {isClusterHead && siblingCount > 0 && !isExpanded && (
          <div className="text-[9px] text-zinc-500 font-mono mt-0.5">
            +{siblingCount} intento{siblingCount > 1 ? 's' : ''} ({clusterTotalAmount.toFixed(0)} € total)
          </div>
        )}
      </td>

      <td className="py-3 px-4 font-sans">
        <div className="font-bold text-white font-mono">
          {rev.toFixed(2)} {o.moneda}
        </div>
        {o.payment_method_title || o.payment_method ? (
          <div className="mt-1">
            <span className={`inline-flex items-center text-[9px] font-semibold px-1.5 py-0.5 rounded ${getPaymentBadgeClass(o.payment_method)}`}>
              {o.payment_method_title || o.payment_method}
            </span>
          </div>
        ) : null}
      </td>

      <td className="py-3 px-4 font-sans">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] uppercase font-bold text-zinc-500 bg-zinc-800 px-1.5 py-0.5 rounded">Entrada</span>
            <span className="font-semibold text-zinc-200">{o.first_platform}</span>
          </div>
          {hasJourney && (
            <div className="flex items-center gap-1.5">
              <span
                className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded border ${
                  isPaid
                    ? 'text-emerald-400 bg-emerald-950 border-emerald-800/50'
                    : 'text-zinc-400 bg-zinc-800 border-zinc-700/50'
                }`}
              >
                {isPaid ? 'Compra' : 'Último Toque'}
              </span>
              <span className={`font-medium ${isPaid ? 'text-emerald-300' : 'text-zinc-300'}`}>
                {o.last_platform}
              </span>
            </div>
          )}
          {daysLatency > 0 && (
            <div className="text-[10px] text-amber-400 flex items-center gap-1 mt-0.5">
              <Clock className="w-3 h-3" />
              <span>{daysLatency} días hasta compra</span>
            </div>
          )}
        </div>
      </td>

      <td className="py-3 px-4 text-zinc-400 font-sans capitalize">
        {o.device_type || '—'}
      </td>

      <td className="py-3 px-4">
        {o.click_id ? (
          <div className="flex flex-col gap-0.5">
            <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/40 font-semibold" title={o.click_id}>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              Enviado a Ads ({o.click_id_type || 'GCLID'})
            </span>
            <span className="text-[9px] text-zinc-500 font-mono truncate max-w-[120px]">{o.click_id}</span>
          </div>
        ) : (
          <span className="text-zinc-600">—</span>
        )}
      </td>

      <td className="py-3 px-4 font-sans">
        <div className="flex flex-col gap-1 items-start">
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
            isPaid
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
              : o.estado === 'pending' || o.estado === 'on-hold'
              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
          }`}>
            {isPaid ? <CheckCircle2 className="w-3 h-3" /> : o.estado === 'pending' ? <Clock className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
            <span>{o.estado}</span>
          </span>

          {summary.hasCompleted && !isPaid && (
            <span
              className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-300 bg-emerald-950/70 border border-emerald-800/50 px-1.5 py-0.5 rounded"
              title={`Este intento no se cobró, pero el cliente completó la compra en #${summary.succeededOrder?.order_id}`}
            >
              ✓ Pagó en #{summary.succeededOrder?.order_id}
            </span>
          )}

          {summary.isRescueCandidate && (
            <span className="inline-flex items-center gap-1 text-[9px] font-bold text-amber-300 bg-amber-950/80 border border-amber-800/60 px-1.5 py-0.5 rounded shadow-sm" title={`Cliente con ${summary.failedAttempts} fallos sin compra completada`}>
              <Phone className="w-2.5 h-2.5 text-amber-400" />
              Rescate ({summary.failedAttempts} fallos)
            </span>
          )}

          {summary.isBotBurst && (
            <span className="inline-flex items-center gap-1 text-[9px] font-bold text-rose-400 bg-rose-950/80 border border-rose-800/60 px-1.5 py-0.5 rounded shadow-sm" title={`Ráfaga de ${summary.failedAttempts} fallos en la misma IP`}>
              🤖 Ráfaga IP ({summary.failedAttempts})
            </span>
          )}
        </div>
      </td>

      <td className="py-3 px-4 text-right text-zinc-500 text-[10px]">
        {new Date(o.created_at).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })}
      </td>

      <td className="py-3 px-4 text-center">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onSelectOrder(o);
          }}
          title="Auditar Alerta & Trazabilidad"
          className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors"
        >
          <Eye className="w-3.5 h-3.5" />
        </button>
      </td>
    </tr>
  );
}

