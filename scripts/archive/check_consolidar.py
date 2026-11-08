import json

path = 'google ads agent.json'
with open(path, 'r', encoding='utf-8') as f:
    data = json.load(f)

for node in data['nodes']:
    if node['name'] == 'Consolidar Diagnóstico & Supabase':
        code = node['parameters']['jsCode']
        
        # Let's inspect how recommendations are built
        print("Length of code:", len(code))
        # Let's see if we should include winner_keywords in the recommendation or telegram
        idx = code.find('recommendationPayload')
        if idx != -1:
            print(code[idx-100:idx+400])

