'use client';

import React, { useState, useMemo } from 'react';
import { OrderAttribution } from '@/types';
import { ChevronDown, ChevronUp, Layers } from 'lucide-react';
import { OrderForensicModal } from './OrderForensicModal';
import { OrderTableRow } from './OrderTableRow';
import { getCustomerAttemptsSummary, getCustomerMatch, CustomerAttemptsSummary } from '@/lib/customerMatching';

interface OrdersTableProps {
  orders: OrderAttribution[];
  allOrders?: OrderAttribution[];
}

interface SiblingItem {
  order: OrderAttribution;
  matchDetail?: string;
}

interface OrderCluster {
  head: OrderAttribution;
  siblings: SiblingItem[];
  totalAmount: number;
  summary: CustomerAttemptsSummary;
}

export function OrdersTable({ orders, allOrders }: OrdersTableProps) {
  const [selectedOrder, setSelectedOrder] = useState<OrderAttribution | null>(null);
  const [expandedClusters, setExpandedClusters] = useState<Record<number, boolean>>({});
  const [allExpanded, setAllExpanded] = useState<boolean>(false);

  const sourceOrders = allOrders && allOrders.length > 0 ? allOrders : orders;

  // Agrupación determinista en clusters consecutivos
  const clusters = useMemo(() => {
    const list: OrderCluster[] = [];
    let current: OrderCluster | null = null;

    for (let i = 0; i < orders.length; i++) {
      const o = orders[i];
      const prev = i > 0 ? orders[i - 1] : null;
      const match = prev ? getCustomerMatch(prev, o) : { match: false };

      if (match.match && current) {
        current.siblings.push({ order: o, matchDetail: match.detail });
        current.totalAmount += Number(o.revenue) || 0;
      } else {
        current = {
          head: o,
          siblings: [],
          totalAmount: Number(o.revenue) || 0,
          summary: getCustomerAttemptsSummary(o, sourceOrders),
        };
        list.push(current);
      }
    }
    return list;
  }, [orders, sourceOrders]);

  const hasAnyMultiAttemptCluster = useMemo(() => {
    return clusters.some((c) => c.siblings.length > 0);
  }, [clusters]);

  const isClusterExpanded = (headId: number) => {
    if (expandedClusters[headId] !== undefined) {
      return expandedClusters[headId];
    }
    return allExpanded;
  };

  const handleToggleCluster = (headId: number) => {
    setExpandedClusters((prev) => ({
      ...prev,
      [headId]: !isClusterExpanded(headId),
    }));
  };

  const handleToggleAll = () => {
    const nextState = !allExpanded;
    setAllExpanded(nextState);
    setExpandedClusters({});
  };

  if (orders.length === 0) {
    return (
      <div className="p-12 text-center text-zinc-500 text-sm">
        No hay pedidos registrados para este filtro.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      {/* Barra de control para desplegar/contraer clusters */}
      {hasAnyMultiAttemptCluster && (
        <div className="flex items-center justify-between px-4 py-2 bg-zinc-950/60 border-b border-zinc-800 text-xs">
          <div className="flex items-center gap-2 text-zinc-400">
            <Layers className="w-3.5 h-3.5 text-indigo-400" />
            <span className="font-semibold text-zinc-200">
              {clusters.length} clientes únicos
            </span>
            <span className="text-zinc-500">
              ({orders.length} pedidos en total agrupados por identidad/IP)
            </span>
          </div>

          <button
            onClick={handleToggleAll}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 hover:text-white border border-zinc-700/60 transition-colors"
          >
            {allExpanded ? (
              <>
                <ChevronUp className="w-3.5 h-3.5 text-indigo-400" />
                <span>Contraer clusters (Vista Compacta)</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5 text-indigo-400" />
                <span>Desplegar todos los clusters ({orders.length - clusters.length} intentos)</span>
              </>
            )}
          </button>
        </div>
      )}

      <table className="w-full text-left text-xs border-collapse">
        <thead>
          <tr className="border-b border-zinc-800 text-zinc-400 font-semibold uppercase tracking-wider text-[10px] bg-zinc-950/40">
            <th className="py-3 px-4">Pedido / Cliente</th>
            <th className="py-3 px-4">Importe</th>
            <th className="py-3 px-4">Atribución (Entrada ➔ Último Canal)</th>
            <th className="py-3 px-4">Dispositivo</th>
            <th className="py-3 px-4">Click ID</th>
            <th className="py-3 px-4">Estado & Cluster</th>
            <th className="py-3 px-4 text-right">Fecha</th>
            <th className="py-3 px-4 text-center w-16">Acción</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800/60 font-mono text-[11px]">
          {clusters.map((cluster) => {
            const headId = cluster.head.order_id;
            const expanded = isClusterExpanded(headId);

            return (
              <React.Fragment key={`cluster-${headId}`}>
                {/* Fila Principal / Más Reciente */}
                <OrderTableRow
                  order={cluster.head}
                  isLinkedToPrev={false}
                  isClusterHead={true}
                  siblingCount={cluster.siblings.length}
                  clusterTotalAmount={cluster.totalAmount}
                  isExpanded={expanded}
                  onToggleExpand={() => handleToggleCluster(headId)}
                  onSelectOrder={setSelectedOrder}
                  summary={cluster.summary}
                />

                {/* Filas Secundarias Desplegables del Mismo Cliente */}
                {expanded &&
                  cluster.siblings.map((sib) => (
                    <OrderTableRow
                      key={`sib-${sib.order.order_id}`}
                      order={sib.order}
                      isLinkedToPrev={true}
                      matchDetail={sib.matchDetail}
                      isClusterHead={false}
                      siblingCount={0}
                      clusterTotalAmount={0}
                      isExpanded={false}
                      onToggleExpand={() => {}}
                      onSelectOrder={setSelectedOrder}
                      summary={cluster.summary}
                    />
                  ))}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>

      {/* Modal Forense & CRM Comercial */}
      {selectedOrder && (
        <OrderForensicModal
          order={selectedOrder}
          allOrders={sourceOrders}
          onClose={() => setSelectedOrder(null)}
        />
      )}
    </div>
  );
}
