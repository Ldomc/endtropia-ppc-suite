import json

path = 'google ads agent.json'
with open(path, 'r', encoding='utf-8') as f:
    data = json.load(f)

for node in data['nodes']:
    if node['name'] == 'Consolidar Diagnóstico & Supabase':
        code = node['parameters']['jsCode']
        
        # Look for evaluations.forEach
        # Let's add handling for ADD_POSITIVE
        idx = code.find('// 4. Preparar Recomendación para Supabase')
        if idx != -1:
            addition = """
// 4. Procesar Oportunidades Ganadoras (Subagente 1)
const winners = aiResult.winner_keywords_to_add || [];
const positive_recommendations = [];
if (winners.length > 0) {
  positive_recommendations.push({
    client_id: client.id,
    type: 'ADD_POSITIVE_KEYWORD',
    title: `Escalar ${winners.length} palabras clave ganadoras ocultas`,
    description: `Términos que ya generan conversiones rentables y no están añadidos como keywords: ${winners.map(w => w.keyword).join(', ')}`,
    action_payload: {
      customer_id: client.google_customer_id,
      login_customer_id: client.login_customer_id,
      campaign_id: confirmed_wasters[0]?.campaign_id || supabase_campaigns[0]?.campaign_id || '',
      terms: winners.map(w => w.keyword),
      operations: winners.map(w => ({
        text: w.keyword,
        matchType: w.match_type || 'EXACT'
      }))
    },
    status: 'PENDING'
  });
}
"""
            code = code[:idx] + addition + "\n" + code[idx:]
            node['parameters']['jsCode'] = code
            print("Successfully enhanced Consolidar Diagnóstico with Positive Keyword Scaler!")

with open(path, 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2, ensure_ascii=False)

print("Saved google ads agent.json.")

