import json

path = 'google ads agent.json'
with open(path, 'r', encoding='utf-8') as f:
    data = json.load(f)

for node in data['nodes']:
    if node['name'] == 'Preparar Contexto PPC (Agente IA)':
        code = node['parameters']['jsCode']
        
        target = '   - Si es un servicio no ofrecido (ej. "renting"), b'
        idx = code.find('   - Si es un servicio no ofrecido')
        end_idx = code.find('3. Redactar el reporte ejecutivo')
        
        if idx != -1 and end_idx != -1:
            replacement = '   - Si contiene intenciones informativas sin compra (ej. "foto", "fotos", "manual", "fondos", "opiniones", "empleo", "reparar"), servicios no ofrecidos (ej. "renting", "alquiler"), competidores ajenos (ej. "neksus"), o no existe en cat\u00e1logo -> Clasif\u00edcalo como "ADD_NEGATIVE". Extrae la PALABRA RA\u00cdZ m\u00e1s eficaz en concordancia "PHRASE" (ej. "foto", "renting", "neksus") o "EXACT" para el t\u00e9rmino completo para erradicar cualquier fuga similar.\n'
            node['parameters']['jsCode'] = code[:idx] + replacement + code[end_idx:]
            print("Successfully updated Preparar Contexto PPC (Agente IA) prompt!")

with open(path, 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2, ensure_ascii=False)

print("Saved google ads agent.json successfully.")

