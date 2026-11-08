import json

with open("google ads agent.json", "r", encoding="utf-8") as f:
    data = json.load(f)

# 1. Define the new nodes for resolving criterion_id dynamically
node_if = {
    "parameters": {
        "conditions": {
            "options": {
                "caseSensitive": True,
                "leftValue": "",
                "typeValidation": "strict",
                "version": 2
            },
            "conditions": [
                {
                    "id": "c1",
                    "leftValue": "={{ ($json.type || '').toUpperCase() }}",
                    "rightValue": "KEYWORD",
                    "operator": {
                        "type": "string",
                        "operation": "contains"
                    }
                },
                {
                    "id": "c2",
                    "leftValue": "={{ String(($json.action_payload || {}).criterion_id || '') }}",
                    "rightValue": "^[0-9]+$",
                    "operator": {
                        "type": "string",
                        "operation": "notRegex"
                    }
                }
            ],
            "combinator": "and"
        }
    },
    "type": "n8n-nodes-base.if",
    "typeVersion": 2.2,
    "position": [-380, 550],
    "id": "c5f6a7b8-1234-4d3e-b652-ba258e51ad91",
    "name": "Es Pause/Enable sin Numeric ID"
}

node_search = {
    "parameters": {
        "method": "POST",
        "url": "=https://googleads.googleapis.com/v26/customers/{{ ($json.action_payload || {}).customer_id || '4884058808' }}/googleAds:search",
        "authentication": "predefinedCredentialType",
        "nodeCredentialType": "googleAdsOAuth2Api",
        "sendHeaders": True,
        "headerParameters": {
            "parameters": [
                {
                    "name": "login-customer-id",
                    "value": "={{ ($json.action_payload || {}).login_customer_id || '1460335029' }}"
                }
            ]
        },
        "sendBody": True,
        "specifyBody": "json",
        "jsonBody": "={{ JSON.stringify({ query: \"SELECT ad_group_criterion.criterion_id, ad_group_criterion.keyword.text, ad_group.id FROM keyword_view WHERE ad_group_criterion.keyword.text = '\" + (($('Obtener Recomendación Supabase').first().json.action_payload || {}).keyword_text || '').replace(/'/g, \"\\\\'\") + \"' LIMIT 1\" }) }}",
        "options": {}
    },
    "type": "n8n-nodes-base.httpRequest",
    "typeVersion": 4.4,
    "position": [-200, 420],
    "id": "d6e7f8a9-1234-4d3e-b652-ba258e51ad92",
    "name": "Buscar Criterion ID en Google Ads",
    "credentials": {
        "googleAdsOAuth2Api": {
            "id": "QoMM9goRN96u9Kk1",
            "name": "Google Ads direktorio"
        }
    }
}

node_assign = {
    "parameters": {
        "jsCode": """const rec = $('Obtener Recomendación Supabase').first().json;
const searchResults = $json.results || [];
let realCriterionId = null;

if (searchResults.length > 0 && searchResults[0].adGroupCriterion) {
  realCriterionId = String(searchResults[0].adGroupCriterion.criterionId);
}

if (!realCriterionId) {
  realCriterionId = String(rec.action_payload.criterion_id || '');
}

const updatedRec = {
  ...rec,
  action_payload: {
    ...rec.action_payload,
    criterion_id: realCriterionId
  }
};

return { json: updatedRec };"""
    },
    "type": "n8n-nodes-base.code",
    "typeVersion": 2,
    "position": [-40, 420],
    "id": "e7f8a9b0-1234-4d3e-b652-ba258e51ad93",
    "name": "Asignar Real Criterion ID"
}

# Remove if already exist to prevent duplicates
data["nodes"] = [n for n in data["nodes"] if n["name"] not in [
    "Es Pause/Enable sin Numeric ID",
    "Buscar Criterion ID en Google Ads",
    "Asignar Real Criterion ID"
]]

# Add new nodes
data["nodes"].extend([node_if, node_search, node_assign])

# Shift existing nodes position for visual clarity
for n in data["nodes"]:
    if n["name"] == "Preparar Mutate Google Ads":
        n["position"] = [120, 550]
    elif n["name"] == "Ejecutar Mutación en Google Ads":
        n["position"] = [340, 550]
    elif n["name"] == "Marcar Aplicada en Supabase":
        n["position"] = [560, 550]
    elif n["name"] == "Avisar en Telegram (Éxito)":
        n["position"] = [780, 450]
    elif n["name"] == "Respuesta HTML Confirmación":
        n["position"] = [780, 650]

# Update connections:
# Obtener Recomendación Supabase -> Es Pause/Enable sin Numeric ID
data["connections"]["Obtener Recomendación Supabase"] = {
    "main": [
        [
            {
                "node": "Es Pause/Enable sin Numeric ID",
                "type": "main",
                "index": 0
            }
        ]
    ]
}

# Es Pause/Enable sin Numeric ID:
# - output 0 (TRUE - needs resolution): Buscar Criterion ID en Google Ads
# - output 1 (FALSE - already numeric or negative): Preparar Mutate Google Ads
data["connections"]["Es Pause/Enable sin Numeric ID"] = {
    "main": [
        [
            {
                "node": "Buscar Criterion ID en Google Ads",
                "type": "main",
                "index": 0
            }
        ],
        [
            {
                "node": "Preparar Mutate Google Ads",
                "type": "main",
                "index": 0
            }
        ]
    ]
}

data["connections"]["Buscar Criterion ID en Google Ads"] = {
    "main": [
        [
            {
                "node": "Asignar Real Criterion ID",
                "type": "main",
                "index": 0
            }
        ]
    ]
}

data["connections"]["Asignar Real Criterion ID"] = {
    "main": [
        [
            {
                "node": "Preparar Mutate Google Ads",
                "type": "main",
                "index": 0
            }
        ]
    ]
}

with open("google ads agent.json", "w", encoding="utf-8") as f:
    json.dump(data, f, indent=2, ensure_ascii=False)

print("SUCCESS: google ads agent.json updated with dynamic Google Ads Criterion ID resolver!")

