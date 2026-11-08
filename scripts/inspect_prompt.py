import json

with open('google ads agent.json', 'r', encoding='utf-8') as f:
    wf = json.load(f)

nodes = {n['name']: n for n in wf['nodes']}
js = nodes['Preparar Contexto PPC (Agente IA)']['parameters']['jsCode']
print(js)

