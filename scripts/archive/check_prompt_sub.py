import json

path = 'google ads agent.json'
with open(path, 'r', encoding='utf-8') as f:
    data = json.load(f)

for node in data['nodes']:
    if node['name'] == 'Preparar Contexto PPC (Agente IA)':
        code = node['parameters']['jsCode']
        
        # Replace the task 2 in systemPrompt
        old_task2 = '- Si es un servicio no ofrecido (ej. \\"renting\\"), bsqueda de competidor ajeno (ej. \\"neksus\\"), o no existe en catlogo -> Clasifcalo como \\"ADD_NEGATIVE\\". Extrae la PALABRA RAZ ms eficaz en concordancia \\"PHRASE\\" (ej. \\"renting\\", \\"neksus\\") o \\"EXACT\\" para el trmino completo.'
        
        # We can also do a broader replace
        target = 'Tus Tareas:'
        idx = code.find(target)
        if idx != -1:
            print("Found Tus Tareas in code")
            # Let's see what is there
            sub = code[idx:idx+800]
            print(sub)


