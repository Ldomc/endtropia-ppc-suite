import { Client, DailyReconciliation, CampaignMetric, SearchTermAudit, BiddingKeyword } from '@/types';

interface ExportData {
  client: Client | null;
  reconciliation: DailyReconciliation | null;
  campaigns: CampaignMetric[];
  terms: SearchTermAudit[];
  biddingKeywords: BiddingKeyword[];
}

export function exportExecutiveReportCSV({
  client,
  reconciliation,
  campaigns,
  terms,
  biddingKeywords
}: ExportData) {
  const clientName = client?.name || 'Movilines';
  const clientSlug = client?.slug || 'movilines';
  const dateStr = new Date().toISOString().split('T')[0];

  const lines: string[] = [];

  // 1. Encabezado del Informe
  lines.push(`"INFORME EJECUTIVO DE RENDIMIENTO & RECONCILIACIÓN PPC"`);
  lines.push(`"Agencia:","Endtropia PPC Suite"`);
  lines.push(`"Cliente:","${clientName} (${clientSlug})"`);
  lines.push(`"Fecha de Emisión:","${dateStr}"`);
  lines.push(`"CPA Objetivo:","${client?.cpa_target || 10} €"`);
  lines.push(`"ROAS Objetivo:","${client?.roas_target || 4}x"`);
  lines.push('');

  // 2. Reconciliación Financiera (Cero Ceguera)
  lines.push(`"--- 1. RECONCILIACIÓN FINANCIERA FIRST-PARTY (VENTAS COBRADAS WOOCOMMERCE) ---"`);
  lines.push(`"Métrica","Valor"`);
  lines.push(`"Gasto Acumulado en Google Ads","${(reconciliation?.ads_spend || 0).toFixed(2)} €"`);
  lines.push(`"Facturación Real Verificada en Banco","${(reconciliation?.real_google_revenue || 0).toFixed(2)} €"`);
  lines.push(`"Pedidos Cobrados con GCLID / Ads","${reconciliation?.real_google_orders || 0}"`);
  lines.push(`"ROAS Real Verificado","${(reconciliation?.real_google_roas || 0).toFixed(2)}x"`);
  lines.push(`"CPA Real Verificado","${reconciliation?.real_google_cpa ? `${reconciliation.real_google_cpa.toFixed(2)} €` : 'N/A'}"`);
  lines.push('');

  // 3. Campañas Activas
  lines.push(`"--- 2. DESGLOSE INDIVIDUAL DE CAMPAÑAS ---"`);
  lines.push(`"ID Campaña","Nombre de Campaña","Gasto (€)","Clics","Impresiones","CTR (%)","Conversiones","CPA (€)"`);
  campaigns.forEach(c => {
    const conv = Number(c.conversions_reported || 0);
    const cost = Number(c.cost || 0);
    const cpa = conv > 0 ? (cost / conv).toFixed(2) : 'Sin compras';
    const ctr = (Number(c.ctr || 0) * 100).toFixed(2);
    lines.push(`"${c.campaign_id}","${c.campaign_name}","${cost.toFixed(2)}","${c.clicks}","${c.impressions}","${ctr}%","${conv.toFixed(1)}","${cpa}"`);
  });
  lines.push('');

  // 4. Palabras Ganadoras en Subasta
  lines.push(`"--- 3. PALABRAS CLAVE EN PUJA & QUALITY SCORE ---"`);
  lines.push(`"Palabra Clave","Concordancia","Grupo de Anuncios","Estado","Quality Score","Clics","Coste (€)","Conversiones","CPA (€)"`);
  biddingKeywords.forEach(k => {
    lines.push(`"${k.keyword}","${k.matchType}","${k.adGroup}","${k.status}","${k.qualityScore || 'N/A'}","${k.clicks}","${k.cost.toFixed(2)}","${k.conversions.toFixed(1)}","${k.cpa ? `${k.cpa.toFixed(2)} €` : 'N/A'}"`);
  });
  lines.push('');

  // 5. Términos Bloqueados y Oportunidades
  lines.push(`"--- 4. MUESTRA DE AUDITORÍA DE TÉRMINOS DE BÚSQUEDA ---"`);
  lines.push(`"Término de Búsqueda","Campaña","Coste (€)","Clics","Conversiones","Estado","Razón de la IA"`);
  terms.slice(0, 50).forEach(t => {
    lines.push(`"${t.search_term}","${t.campaign_name}","${t.cost.toFixed(2)}","${t.clicks}","${t.conversions}","${t.status}","${t.ai_reason || ''}"`);
  });

  // Generar y descargar Blob CSV con BOM UTF-8
  const csvContent = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `Endtropia_Reporte_${clientSlug}_${dateStr}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

