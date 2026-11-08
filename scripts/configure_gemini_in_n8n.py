import json

path = 'google ads agent.json'
with open(path, 'r', encoding='utf-8') as f:
    data = json.load(f)

gemini_key = 'AQ.Ab8RN6LF-NaWNbfdp4N7kFQ1UNJJzKXt7QNgVyVaoR00zKjuxg'

for node in data['nodes']:
    # 1. Update AI Node to Google Gemini 2.5 Flash Lite
    if 'Agente IA' in node['name']:
        node['name'] = 'Agente IA Gemini (2.5 Flash Lite)'
        node['parameters'] = {
            "method": "POST",
            "url": f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key={gemini_key}",
            "sendHeaders": True,
            "headerParameters": {
                "parameters": [
                    {
                        "name": "Content-Type",
                        "value": "application/json"
                    }
                ]
            },
            "sendBody": True,
            "specifyBody": "json",
            "jsonBody": "={\n  \"contents\": [\n    {\n      \"parts\": [\n        {\n          \"text\": {{ JSON.stringify($json.gemini_prompt) }}\n        }\n      ]\n    }\n  ],\n  \"generationConfig\": {\n    \"response_mime_type\": \"application/json\",\n    \"temperature\": 0.2\n  }\n}",
            "options": {
                "timeout": 60000
            }
        }
        print("Updated AI Node to Gemini 2.5 Flash Lite REST API!")

    # 2. Update Preparar Contexto PPC to format gemini_prompt
    if node['name'] == 'Preparar Contexto PPC (Agente IA)':
        code = node['parameters']['jsCode']
        # replace the return statement
        ret_idx = code.find('return [{')
        if ret_idx != -1:
            new_return = """const gemini_prompt = systemPrompt + "\\n\\nDATOS REALES A AUDITAR (FORMATO JSON):\\n" + userContent;

return [{
  json: {
    client,
    gemini_prompt,
    raw_campaigns: campData,
    raw_terms: termData,
    catalog_products: catalogProducts
  }
}];
"""
            node['parameters']['jsCode'] = code[:ret_idx] + new_return
            print("Updated Preparar Contexto PPC return to gemini_prompt!")

    # 3. Update Consolidar Diagnóstico to parse Gemini candidates structure
    if node['name'] == 'Consolidar Diagnóstico & Supabase':
        code = node['parameters']['jsCode']
        # Replace extraction part
        old_extract = "let aiResult = {};\ntry {\n  const content = $json.choices[0].message.content;\n  aiResult = typeof content === 'string' ? JSON.parse(content) : content;\n} catch (e) {"
        # Let's find try {
        t_idx = code.find('// 1. Extraer respuesta estructurada')
        p_idx = code.find('// 2. Procesar Campañas')
        if t_idx != -1 and p_idx != -1:
            new_extract = """// 1. Extraer respuesta estructurada de Gemini (o OpenAI fallback)
let aiResult = {};
try {
  let rawContent = '';
  if ($json.candidates && $json.candidates[0]?.content?.parts?.[0]?.text) {
    rawContent = $json.candidates[0].content.parts[0].text;
  } else if ($json.choices && $json.choices[0]?.message?.content) {
    rawContent = $json.choices[0].message.content;
  } else if (typeof $json === 'string') {
    rawContent = $json;
  }
  aiResult = typeof rawContent === 'string' ? JSON.parse(rawContent) : rawContent;
} catch (e) {
  aiResult = {
    executive_summary: "Error al procesar el diagnóstico con IA.",
    budget_reallocation_advice: "",
    search_terms_evaluations: [],
    winner_keywords_to_add: [],
    telegram_message: "⚠️ Alerta: Error al procesar diagnóstico con Gemini."
  };
}
"""
            node['parameters']['jsCode'] = code[:t_idx] + new_extract + "\n" + code[p_idx:]
            print("Updated Consolidar Diagnóstico to parse Gemini candidate parts text!")

# Update connections if node name changed
if 'Agente IA OpenAI (GPT-4o)' in data['connections']:
    data['connections']['Agente IA Gemini (2.5 Flash Lite)'] = data['connections'].pop('Agente IA OpenAI (GPT-4o)')

for src, conn in data['connections'].items():
    if 'main' in conn:
        for branch in conn['main']:
            for link in branch:
                if link['node'] == 'Agente IA OpenAI (GPT-4o)':
                    link['node'] = 'Agente IA Gemini (2.5 Flash Lite)'

with open(path, 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2, ensure_ascii=False)

print("Saved google ads agent.json with Gemini 2.5 Flash Lite successfully!")

