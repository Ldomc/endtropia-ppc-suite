import json

with open('google ads agent.json', 'r', encoding='utf-8') as f:
    wf = json.load(f)

nodes = {n['name']: n for n in wf['nodes']}

for name in ['Preparar Contexto PPC (Agente IA)', 'Agente IA Gemini (2.5 Flash Lite)', 'Consolidar Diagnóstico & Supabase']:
    if name in nodes:
        print(f"=== {name} ===")
        params = nodes[name].get('parameters', {})
        print(json.dumps(params, indent=2, ensure_ascii=False)[:1200])
        print('\n' + '='*40 + '\n')

