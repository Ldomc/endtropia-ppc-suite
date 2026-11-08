import json

with open('google ads agent.json', 'r', encoding='utf-8') as f:
    wf = json.load(f)

print('=== TOTAL NODES IN WORKFLOW:', len(wf['nodes']), '===')
for i, n in enumerate(wf['nodes']):
    print(f"{i+1:2d}. [{n['type']}] {n['name']}")

