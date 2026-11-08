export interface NegativeTermPayload {
  id?: number;
  term: string;
  matchType: 'PHRASE' | 'EXACT';
}

export interface PositiveTermPayload {
  id?: number;
  keyword: string;
  matchType: 'PHRASE' | 'EXACT';
}

export async function applyNegativeTerms(clientId: string, terms: NegativeTermPayload[]) {
  const resp = await fetch('/api/negatives/apply', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: clientId, terms })
  });
  if (!resp.ok) {
    const data = await resp.json().catch(() => ({}));
    throw new Error(data.error || 'Fallo al aplicar palabras negativas en Google Ads');
  }
  return resp.json();
}

export async function addPositiveKeywords(clientId: string, terms: PositiveTermPayload[]) {
  const resp = await fetch('/api/keywords/add-positive', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: clientId, terms })
  });
  if (!resp.ok) {
    const data = await resp.json().catch(() => ({}));
    throw new Error(data.error || 'Fallo al añadir palabras clave a Google Ads');
  }
  return resp.json();
}

export async function toggleKeywordStatus(
  clientId: string,
  customerId: string,
  keywordId: string,
  keywordText: string,
  currentStatus: string,
  campaignId: string = '13880548551',
  adGroupId?: string,
  criterionId?: string,
  resourceName?: string
) {
  const isCurrentlyPaused = currentStatus.toLowerCase().includes('paus');
  const action = isCurrentlyPaused ? 'ENABLE' : 'PAUSE';

  const resp = await fetch('/api/keywords/pause', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: clientId,
      keyword_id: keywordId,
      keyword_text: keywordText,
      keyword: keywordText,
      action: action,
      current_status: currentStatus,
      campaign_id: campaignId,
      customer_id: customerId,
      ad_group_id: adGroupId,
      criterion_id: criterionId,
      resource_name: resourceName
    })
  });
  if (!resp.ok) {
    const data = await resp.json().catch(() => ({}));
    throw new Error(data.error || 'Fallo al pausar/activar palabra en Google Ads');
  }
  return resp.json();
}

export async function updateAdAssetCopy(
  clientId: string,
  customerId: string,
  assetId: string,
  currentText: string,
  newText: string,
  fieldType: string,
  campaignId: string = '13880548551'
) {
  const resp = await fetch('/api/assets/apply', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: clientId,
      asset_id: assetId,
      current_text: currentText,
      new_text: newText,
      suggested_text: newText,
      field_type: fieldType,
      campaign_id: campaignId,
      customer_id: customerId
    })
  });
  if (!resp.ok) {
    const data = await resp.json().catch(() => ({}));
    throw new Error(data.error || 'Fallo al actualizar copy del anuncio en Google Ads');
  }
  return resp.json();
}

export async function syncGoogleAdsInventory(clientId: string) {
  const resp = await fetch('/api/google-ads/sync', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: clientId })
  });
  if (!resp.ok) {
    const data = await resp.json().catch(() => ({}));
    throw new Error(data.error || 'Fallo al sincronizar inventario con Google Ads');
  }
  return resp.json();
}

export async function updateDeviceBidModifier(
  clientId: string,
  deviceType: 'MOBILE' | 'DESKTOP' | 'TABLET',
  bidModifier: number,
  campaignId: string = '13880548551',
  campaignName?: string
) {
  const resp = await fetch('/api/campaigns/device-bid', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: clientId,
      campaign_id: campaignId,
      campaign_name: campaignName,
      device_type: deviceType,
      bid_modifier: bidModifier
    })
  });
  if (!resp.ok) {
    const data = await resp.json().catch(() => ({}));
    throw new Error(data.error || 'Fallo al actualizar modificador de dispositivo en Google Ads');
  }
  return resp.json();
}

export async function updateCampaignBudget(
  clientId: string,
  dailyBudgetEur: number,
  campaignId: string = '13880548551',
  campaignName?: string,
  budgetId?: string
) {
  const resp = await fetch('/api/campaigns/budget', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: clientId,
      campaign_id: campaignId,
      campaign_name: campaignName,
      daily_budget_eur: dailyBudgetEur,
      budget_id: budgetId
    })
  });
  if (!resp.ok) {
    const data = await resp.json().catch(() => ({}));
    throw new Error(data.error || 'Fallo al actualizar presupuesto en Google Ads');
  }
  return resp.json();
}

export async function syncCustomerMatchAudience(clientId: string, listName?: string) {
  const resp = await fetch('/api/audiences/sync', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: clientId,
      list_name: listName || 'Clientes VIP Compradores Reales (WooCommerce)'
    })
  });
  if (!resp.ok) {
    const data = await resp.json().catch(() => ({}));
    throw new Error(data.error || 'Fallo al sincronizar audiencia Customer Match');
  }
  return resp.json();
}

export async function applyNightShield(clientId: string, campaignId: string = '13880548551', bidModifier: number = -0.50) {
  const resp = await fetch('/api/campaigns/night-shield', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: clientId,
      campaign_id: campaignId,
      bid_modifier: bidModifier
    })
  });
  if (!resp.ok) {
    const data = await resp.json().catch(() => ({}));
    throw new Error(data.error || 'Fallo al activar Escudo Nocturno');
  }
  return resp.json();
}

export async function sendTestTelegramReport(chatId?: string) {
  const resp = await fetch('/api/telegram/test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId })
  });
  if (!resp.ok) {
    const data = await resp.json().catch(() => ({}));
    throw new Error(data.error || 'Fallo al enviar reporte a Telegram');
  }
  return resp.json();
}

export async function runTermsAiAudit(clientId: string) {
  const resp = await fetch('/api/terms/ai-audit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: clientId })
  });
  if (!resp.ok) {
    const data = await resp.json().catch(() => ({}));
    throw new Error(data.error || 'Fallo al ejecutar auditoría del Agente IA');
  }
  return resp.json();
}
