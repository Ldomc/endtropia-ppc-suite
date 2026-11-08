import json

path = 'google ads agent.json'
with open(path, 'r', encoding='utf-8') as f:
    data = json.load(f)

for node in data['nodes']:
    # 1. Update GAQL query in Ads Search Terms to cover both leaks and winning converting terms (last 30 days)
    if node['name'] == 'Ads Search Terms (Fugas)':
        node['name'] = 'Ads Search Terms (360 Fugas y Ganadores)'
        node['parameters']['jsonBody'] = '={{ JSON.stringify({ query: "SELECT search_term_view.search_term, search_term_view.status, campaign.id, campaign.name, metrics.cost_micros, metrics.clicks, metrics.conversions, metrics.conversions_value FROM search_term_view WHERE segments.date DURING LAST_30_DAYS AND (metrics.cost_micros > 500000 OR metrics.conversions > 0) ORDER BY metrics.cost_micros DESC LIMIT 100" }) }}'
        print("Updated Ads Search Terms node query to 30 days & winners!")

# Also update connections if node name changed
if 'Ads Search Terms (Fugas)' in data['connections']:
    data['connections']['Ads Search Terms (360 Fugas y Ganadores)'] = data['connections'].pop('Ads Search Terms (Fugas)')

for src, conn in data['connections'].items():
    if 'main' in conn:
        for branch in conn['main']:
            for link in branch:
                if link['node'] == 'Ads Search Terms (Fugas)':
                    link['node'] = 'Ads Search Terms (360 Fugas y Ganadores)'

with open(path, 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2, ensure_ascii=False)

print("Saved connections and node changes.")

