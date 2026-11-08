import json

path = 'google ads agent.json'
with open(path, 'r', encoding='utf-8') as f:
    data = json.load(f)

for node in data['nodes']:
    if node['name'] == 'Preparar Contexto PPC (Agente IA)':
        code = node['parameters']['jsCode']
        
        old_part = '   - Si es un servicio no ofrecido (ej. "renting"), b\u00fasqueda de competidor ajeno (ej. "neksus"), o no existe en cat\u00e1logo -> Clasif\u00edcalo como "ADD_NEGATIVE". Extrae la PALABRA RA\u00cdZ m\u00e1s eficaz en concordancia "PHRASE" (ej. "renting", "neksus") o "EXACT" para el t\u00e9rmino completo.'
        
        # Let's check if old_part or a substring is present
        target_marker = 'Clasif\u00edcalo como "ADD_NEGATIVE"'
        if target_marker in code or 'ADD_NEGATIVE' in code:
            # Let's inspect the exact lines around ADD_NEGATIVE
            idx = code.find('ADD_NEGATIVE')
            print("Found ADD_NEGATIVE at:", idx)
            print(repr(code[idx-100:idx+250]))

