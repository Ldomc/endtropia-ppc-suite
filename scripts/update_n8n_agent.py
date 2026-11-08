import json

with open("google ads agent.json", "r", encoding="utf-8") as f:
    data = json.load(f)

# Find "Preparar Mutate Google Ads" node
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
  const adGroupId = payload.ad_group_id || '126084391023';
  
  const resourceName = kwId.includes('~') 
    ? `customers/${customerId}/adGroupCriteria/${kwId}`
    : kwId.startsWith('customers/')
    ? kwId
    : `customers/${customerId}/adGroupCriteria/${adGroupId}~${kwId}`;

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
  const adGroupId = payload.ad_group_id || '126084391023';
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
        print("Updated Preparar Mutate Google Ads node.")

    if node["name"] == "Aplicar Negativas en Google Ads":
        node["name"] = "Ejecutar Mutación en Google Ads"
        node["parameters"]["url"] = "={{ $json.mutate_url || ('https://googleads.googleapis.com/v26/customers/' + $json.customer_id + '/campaignCriteria:mutate') }}"
        print("Updated Ejecutar Mutación en Google Ads node.")

# Also update connections where "Aplicar Negativas en Google Ads" was referenced
connections = data.get("connections", {})
for source_node, conn in list(connections.items()):
    if source_node == "Preparar Mutate Google Ads":
        for target_list in conn.get("main", []):
            for t in target_list:
                if t.get("node") == "Aplicar Negativas en Google Ads":
                    t["node"] = "Ejecutar Mutación en Google Ads"
    if source_node == "Aplicar Negativas en Google Ads":
        connections["Ejecutar Mutación en Google Ads"] = connections.pop("Aplicar Negativas en Google Ads")

with open("google ads agent.json", "w", encoding="utf-8") as f:
    json.dump(data, f, indent=2, ensure_ascii=False)

print("google ads agent.json saved successfully.")

