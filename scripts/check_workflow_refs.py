import json
import re

with open('google ads agent.json', 'r', encoding='utf-8') as f:
    wf = json.load(f)

nodes = wf['nodes']
connections = wf['connections']

# Build graph: child -> list of parents
parent_map = {}
for parent, conn_types in connections.items():
    for conn_type, outputs in conn_types.items():
        for group in outputs:
            for item in group:
                child = item['node']
                parent_map.setdefault(child, []).append(parent)

def get_ancestors(node_name):
    ancestors = set()
    queue = [node_name]
    while queue:
        curr = queue.pop(0)
        for p in parent_map.get(curr, []):
            if p not in ancestors:
                ancestors.add(p)
                queue.append(p)
    return ancestors

print('--- CHECKING ALL NODE EXPRESSIONS ---')
found_issues = 0
for node in nodes:
    name = node['name']
    node_str = json.dumps(node.get('parameters', {}))
    # Match $('NodeName')
    refs = re.findall(r"\$\(['\"]([^'\"]+)['\"]\)", node_str)
    ancestors = get_ancestors(name)
    for ref in refs:
        if ref not in ancestors:
            print(f'MISMATCH in node "{name}":')
            print(f'   references: "{ref}"')
            print(f'   ancestors: {list(ancestors)}')
            print('-' * 40)
            found_issues += 1

if found_issues == 0:
    print('All node references in google ads agent.json are valid and properly connected!')
else:
    print(f'Found {found_issues} invalid references!')

