'use client';

import React from 'react';
import { OrderAttribution } from '@/types';
import { CreditCard, Smartphone, Globe, ArrowRight, Clock, CheckCircle2 } from 'lucide-react';
import { auditIdentityCoherence } from '@/lib/identityAuditor';
import { IdentityAuditMatrix } from './IdentityAuditMatrix';

interface OrderSecurityTabProps {
  order: OrderAttribution;
  relatedOrders: Array<OrderAttribution & { matchSignal?: string }>;
  succeededOrder?: OrderAttribution;
  rev: number;
  isFailed: boolean;
}

export function OrderSecurityTab({
  order,
  relatedOrders,
  succeededOrder,
  rev,
}: OrderSecurityTabProps) {
  const audit = auditIdentityCoherence(order, relatedOrders);

  return (
    <div className="space-y-4">
      {/* Matriz de Coherencia de Identidad & Auditoría Multi-Dato */}
      <IdentityAuditMatrix audit={audit} />

      {/* Parámetros Técnicos */}
      <div className="grid grid-cols-2 gap-2 text-zinc-300 font-mono text-[11px]">
        <div className="p-2.5 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-1">
          <span className="text-[10px] text-zinc-500 uppercase font-semibold flex items-center gap-1 font-sans">
            <CreditCard className="w-3 h-3" /> Importe
          </span>
          <p className="font-bold text-white">
            {rev.toFixed(2)} {order.moneda}
          </p>
        </div>
        <div className="p-2.5 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-1">
          <span className="text-[10px] text-zinc-500 uppercase font-semibold flex items-center gap-1 font-sans">
            <Smartphone className="w-3 h-3" /> Dispositivo
          </span>
          <p className="text-white capitalize">{order.device_type || 'Desconocido'}</p>
        </div>
        <div className="p-2.5 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-1">
          <span className="text-[10px] text-zinc-500 uppercase font-semibold flex items-center gap-1 font-sans">
            <Globe className="w-3 h-3" /> Canal First
          </span>
          <p className="text-amber-300 truncate">{order.first_platform || 'Directo'}</p>
        </div>
        <div className="p-2.5 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-1">
          <span className="text-[10px] text-zinc-500 uppercase font-semibold flex items-center gap-1 font-sans">
            <ArrowRight className="w-3 h-3" /> Canal Last
          </span>
          <p className="text-emerald-300 truncate">{order.last_platform || 'Directo'}</p>
        </div>
      </div>

      {/* Reintentos del Mismo Comprador / IP */}
      {relatedOrders.length > 0 ? (
        <div className="p-3.5 rounded-xl bg-zinc-900/50 border border-zinc-800 space-y-2">
          <div className="flex items-center justify-between text-zinc-300 font-semibold text-xs">
            <span className="flex items-center gap-1.5 font-sans">
              <Clock className="w-3.5 h-3.5 text-indigo-400" />
              Historial de Intentos Vinculados
            </span>
            <span className="text-[10px] font-mono text-zinc-500">
              {relatedOrders.length} {relatedOrders.length === 1 ? 'pedido vinculado' : 'pedidos vinculados'}
            </span>
          </div>

          <div className="space-y-1.5">
            {relatedOrders.map((r) => (
              <div
                key={r.id || r.order_id}
                className="flex items-center justify-between p-2 rounded-lg bg-zinc-950/80 border border-zinc-800/80 text-[11px] font-mono"
              >
                <div className="flex items-center gap-2">
                  <span className="text-white font-bold">#{r.order_id}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded font-sans uppercase font-bold ${
                      r.estado === 'processing' || r.estado === 'completed'
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/40'
                        : 'bg-rose-950 text-rose-300 border border-rose-800/40'
                    }`}
                  >
                    {r.estado}
                  </span>
                  {r.matchSignal && (
                    <span className="text-[9px] text-zinc-400 bg-zinc-900 px-1.5 py-0.5 rounded border border-zinc-800 font-sans truncate max-w-[170px]">
                      {r.matchSignal}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-zinc-400 font-sans text-[11px]">
                  <span className="font-mono text-white">{Number(r.revenue).toFixed(0)} €</span>
                  <span className="text-zinc-500 text-[10px]">
                    {new Date(r.created_at).toLocaleTimeString('es-ES', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {succeededOrder && (
            <div className="flex items-center gap-1.5 text-emerald-400 text-[11px] font-medium bg-emerald-950/40 p-2.5 rounded-lg border border-emerald-800/40 font-sans">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>
                <strong>¡Venta Ya Recuperada!</strong> Este comprador completó el pedido{' '}
                <strong>#{succeededOrder.order_id}</strong> ({Number(succeededOrder.revenue).toFixed(0)} €).
              </span>
            </div>
          )}
        </div>
      ) : (
        <div className="p-3 rounded-xl bg-zinc-900/40 border border-zinc-800/60 text-zinc-400 text-[11px] flex items-center gap-2 font-sans">
          <CheckCircle2 className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
          <span>Único pedido registrado para este comprador (no hay otras compras con la misma IP, email, teléfono o DNI).</span>
        </div>
      )}
    </div>
  );
}

