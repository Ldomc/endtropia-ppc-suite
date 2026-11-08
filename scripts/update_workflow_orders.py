import json

with open('google ads agent.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

for n in data.get('nodes', []):
    if n.get('name') == 'Guardar Pedido en Supabase':
        body = n['parameters']['jsonBody']
        to_find = "days_to_purchase: Number($('Webhook Snippet 2 (Atribución)').first().json.body.days_to_purchase || 0)"
        to_add = ",\n  customer_name: $('Webhook Snippet 2 (Atribución)').first().json.body.customer_name || '',\n  customer_email: $('Webhook Snippet 2 (Atribución)').first().json.body.customer_email || '',\n  customer_phone: $('Webhook Snippet 2 (Atribución)').first().json.body.customer_phone || '',\n  customer_dni: $('Webhook Snippet 2 (Atribución)').first().json.body.customer_dni || '',\n  customer_address: $('Webhook Snippet 2 (Atribución)').first().json.body.customer_address || '',\n  customer_postcode: $('Webhook Snippet 2 (Atribución)').first().json.body.customer_postcode || '',\n  customer_ip: $('Webhook Snippet 2 (Atribución)').first().json.body.customer_ip || ''"
        
        if to_find in body:
            n['parameters']['jsonBody'] = body.replace(to_find, to_find + to_add)
            with open('google ads agent.json', 'w', encoding='utf-8') as f_out:
                json.dump(data, f_out, indent=2, ensure_ascii=False)
            print('Successfully updated google ads agent.json!')
        else:
            print('to_find was not matched!')

