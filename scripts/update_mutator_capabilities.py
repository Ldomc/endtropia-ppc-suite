import json

with open("google ads agent.json", "r", encoding="utf-8") as f:
    data = json.load(f)

# Find "Preparar Mutate Google Ads" node and update jsCode
for node in data["nodes"]:
    if node["name"] == "Preparar Mutate Google Ads":
        node["parameters"]["jsCode"] = """const rec = Array.isArray($json) ? $json[0] : ($json[0] || $json);
if (!rec || !rec.id) throw new Error('Recomendación no encontrada');
if (rec.status === 'APPLIED') {
  return { json: { already_applied: true, rec } };
}

const payload = rec.action_payload || {};
const customerId = payload.customer_id || '4884058808';
const loginCustomerId = payload.login_customer_id || '1460335029';
const campaignId = payload.campaign_id || '13880548551';
const recType = rec.type || 'ADD_NEGATIVE_KEYWORD';

let mutateUrl = `https://googleads.googleapis.com/v26/customers/${customerId}/campaignCriteria:mutate`;
let operations = [];
let telegramSummary = '';

if (recType === 'ADD_NEGATIVE_KEYWORD') {
  mutateUrl = `https://googleads.googleapis.com/v26/customers/${customerId}/campaignCriteria:mutate`;
  const opsList = payload.operations || (payload.terms || []).map(t => ({ text: t, matchType: 'PHRASE' }));
  operations = opsList.map(op => {
    const kwText = typeof op === 'string' ? op : (op.text || op.term);
    const mType = (typeof op === 'object' && op.matchType) ? op.matchType : 'PHRASE';
    return {
      create: {
        campaign: `customers/${customerId}/campaigns/${campaignId}`,
        negative: true,
        keyword: {
          text: kwText,
          matchType: mType
        }
      }
    };
  });
  telegramSummary = `🚫 Negativizados ${operations.length} términos en Google Ads.`;
} else if (recType === 'PAUSE_KEYWORD' || recType === 'ENABLE_KEYWORD') {
  mutateUrl = `https://googleads.googleapis.com/v26/customers/${customerId}/adGroupCriteria:mutate`;
  const newStatus = (payload.new_status || (recType === 'PAUSE_KEYWORD' ? 'PAUSED' : 'ENABLED')).toUpperCase();
  const kwId = String(payload.criterion_id || payload.keyword_id || 'kw');
  const adGroupId = payload.ad_group_id;
  
  let resourceName = payload.resource_name;
  if (!resourceName) {
    if (kwId.includes('~')) {
      resourceName = kwId.startsWith('customers/') ? kwId : `customers/${customerId}/adGroupCriteria/${kwId}`;
    } else if (kwId.startsWith('customers/')) {
      resourceName = kwId;
    } else if (adGroupId && adGroupId !== '126084391023') {
      resourceName = `customers/${customerId}/adGroupCriteria/${adGroupId}~${kwId}`;
    } else {
      throw new Error(`No se pudo resolver el resourceName para el criterio "${kwId}": falta ad_group_id real de Google Ads.`);
    }
  }

  operations = [
    {
      updateMask: "status",
      update: {
        resourceName: resourceName,
        status: newStatus
      }
    }
  ];
  telegramSummary = `⏸️ Palabra clave ${newStatus === 'PAUSED' ? 'Pausada' : 'Reanudada'}: "${payload.keyword_text || kwId}" en Google Ads.`;
} else if (recType === 'ADD_POSITIVE_KEYWORD') {
  mutateUrl = `https://googleads.googleapis.com/v26/customers/${customerId}/adGroupCriteria:mutate`;
  const adGroupId = (payload.ad_group_id && payload.ad_group_id !== '126084391023') ? payload.ad_group_id : '125583597095';
  const termsList = payload.terms || payload.operations || [{ text: payload.keyword || 'keyword', matchType: 'EXACT' }];
  
  operations = termsList.map(t => {
    const text = typeof t === 'string' ? t : (t.text || t.keyword);
    const mType = (typeof t === 'object' && t.matchType) ? t.matchType : 'EXACT';
    return {
      create: {
        adGroup: `customers/${customerId}/adGroups/${adGroupId}`,
        status: 'ENABLED',
        keyword: {
          text: text,
          matchType: mType
        }
      }
    };
  });
  telegramSummary = `🚀 Añadidas ${operations.length} palabras clave ganadoras en [EXACT] a Google Ads.`;
} else if (recType === 'SET_DEVICE_BID_MODIFIER') {
  mutateUrl = `https://googleads.googleapis.com/v26/customers/${customerId}/campaignCriteria:mutate`;
  const deviceType = (payload.device_type || 'MOBILE').toUpperCase();
  
  // Google Ads Criterion IDs for Devices
  let criterionId = '30001';
  if (deviceType === 'DESKTOP') criterionId = '30000';
  else if (deviceType === 'TABLET') criterionId = '30002';

  const resourceName = payload.resource_name || `customers/${customerId}/campaignCriteria/${campaignId}~${criterionId}`;
  
  // bid_modifier_ratio: e.g. 0.5 (-50%), 0.8 (-20%), 1.0 (0%), 1.2 (+20%), 0.0 (-100%)
  const bidModifierRatio = typeof payload.bid_modifier_ratio !== 'undefined' 
    ? Number(payload.bid_modifier_ratio) 
    : (1.0 + Number(payload.bid_modifier || 0));

  operations = [
    {
      updateMask: "bidModifier",
      update: {
        resourceName: resourceName,
        bidModifier: bidModifierRatio
      }
    }
  ];
  telegramSummary = `📱 Ajuste de puja por dispositivo (${deviceType}) actualizado a ${(payload.bid_modifier_percent || ((bidModifierRatio - 1) * 100).toFixed(0))}% en campaña ${campaignId}.`;
} else if (recType === 'UPDATE_CAMPAIGN_BUDGET') {
  mutateUrl = `https://googleads.googleapis.com/v26/customers/${customerId}/campaignBudgets:mutate`;
  const dailyBudgetEur = Number(payload.daily_budget_eur || 15);
  const amountMicros = String(Math.round(dailyBudgetEur * 1000000));
  const budgetResourceName = payload.budget_resource_name || (payload.budget_id ? `customers/${customerId}/campaignBudgets/${payload.budget_id}` : `customers/${customerId}/campaignBudgets/8847192938`);

  operations = [
    {
      updateMask: "amountMicros",
      update: {
        resourceName: budgetResourceName,
        amountMicros: amountMicros
      }
    }
  ];
  telegramSummary = `💰 Presupuesto Diario Actualizado: ${dailyBudgetEur} €/día para la campaña "${payload.campaign_name || campaignId}".`;
}

return {
  json: {
    rec_id: rec.id,
    rec_type: recType,
    customer_id: customerId,
    login_customer_id: loginCustomerId,
    mutate_url: mutateUrl,
    terms_count: operations.length,
    telegram_summary: telegramSummary,
    operations
  }
};"""
        print("Updated Preparar Mutate Google Ads with SET_DEVICE_BID_MODIFIER and UPDATE_CAMPAIGN_BUDGET.")

with open("google ads agent.json", "w", encoding="utf-8") as f:
    json.dump(data, f, indent=2, ensure_ascii=False)

print("google ads agent.json successfully written.")

