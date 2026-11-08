'use client';

import React, { useState, useEffect } from 'react';
import { OrderAttribution } from '@/types';
import { ShieldAlert, X } from 'lucide-react';
import { OrderCommercialTab } from './OrderCommercialTab';
import { OrderSecurityTab } from './OrderSecurityTab';
import { findRelatedCustomerOrders } from '@/lib/customerMatching';

interface OrderForensicModalProps {
  order: OrderAttribution | null;
  allOrders: OrderAttribution[];
  onClose: () => void;
}

export function OrderForensicModal({ order, allOrders, onClose }: OrderForensicModalProps) {
  const [activeTab, setActiveTab] = useState<'commercial' | 'security'>('commercial');
  const [leadStatus, setLeadStatus] = useState<string>('pending');

  const orderId = order?.order_id;

  // Cargar estado de seguimiento desde localStorage
  useEffect(() => {
    if (!orderId) return;
    try {
      const saved = localStorage.getItem(`endtropia_lead_status_${orderId}`);
      if (saved) setLeadStatus(saved);
      else setLeadStatus('pending');
    } catch {
      // ignore
    }
  }, [orderId]);

  const updateLeadStatus = (status: string) => {
    setLeadStatus(status);
    if (!orderId) return;
    try {
      localStorage.setItem(`endtropia_lead_status_${orderId}`, status);
    } catch {
      // ignore
    }
  };

  if (!order) return null;

  const rev = Number(order.revenue) || 0;
  const isFailed = order.estado === 'failed' || order.estado === 'cancelled';

  // Pedidos del mismo cliente / entidad (IP, email, teléfono, DNI o titular)
  const relatedOrders = findRelatedCustomerOrders(order, allOrders);

  const succeededOrder = relatedOrders.find(
    (o) => o.estado === 'processing' || o.estado === 'completed'
  );

  // Formateo de Teléfono para WhatsApp
  const rawPhone = order.customer_phone ? order.customer_phone.replace(/\D/g, '') : '';
  const cleanPhone = rawPhone.length === 9 ? `34${rawPhone}` : rawPhone;
  const buyerFirstName = order.customer_name ? order.customer_name.split(' ')[0] : 'Estimado cliente';
  const whatsappMsg = encodeURIComponent(
    `Hola ${buyerFirstName}, te escribo del equipo de Movilines. Vemos que hubo una incidencia con la pasarela bancaria al tramitar tu pedido #${order.order_id} (${rev.toFixed(0)}€). ¿Te ayudamos a completarlo por Bizum o transferencia para reservarte el terminal?`
  );
  const whatsappUrl = `https://wa.me/${cleanPhone}?text=${whatsappMsg}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-zinc-800 bg-zinc-900/60 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className={`p-2 rounded-xl border ${
                activeTab === 'commercial'
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                  : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
              }`}
            >
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2 font-mono">
                Expediente Pedido #{order.order_id}
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase font-sans ${
                    order.estado === 'processing' || order.estado === 'completed'
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                  }`}
                >
                  {order.estado}
                </span>
              </h3>
              <p className="text-[11px] text-zinc-400 font-sans">
                {rev.toFixed(2)} {order.moneda} • {order.first_platform || 'Directo'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Tab Switcher: Comercial vs Fraude */}
            <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 p-0.5 rounded-xl text-xs">
              <button
                onClick={() => setActiveTab('commercial')}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-colors ${
                  activeTab === 'commercial'
                    ? 'bg-emerald-600 text-white shadow'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Atención / Ventas
              </button>
              <button
                onClick={() => setActiveTab('security')}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-colors ${
                  activeTab === 'security'
                    ? 'bg-zinc-800 text-rose-300 shadow'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Reglas Fraude
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 overflow-y-auto text-xs font-sans">
          {activeTab === 'commercial' ? (
            <OrderCommercialTab
              order={order}
              succeededOrder={succeededOrder}
              leadStatus={leadStatus}
              updateLeadStatus={updateLeadStatus}
              whatsappUrl={whatsappUrl}
              rev={rev}
            />
          ) : (
            <OrderSecurityTab
              order={order}
              relatedOrders={relatedOrders}
              succeededOrder={succeededOrder}
              rev={rev}
              isFailed={isFailed}
            />
          )}
        </div>

        {/* Footer */}
        <div className="p-3.5 border-t border-zinc-800 bg-zinc-900/40 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-xs font-semibold transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
