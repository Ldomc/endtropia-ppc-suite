# Módulo 03: Automatización n8n, Nodos Agentes & GAQL

Este documento detalla el motor de automatización ejecutado sobre n8n (`google ads agent.json`), las consultas GAQL a Google Ads API v26, los nodos de inteligencia con Gemini 2.5 y el Mutador Universal.

---

## 🏗️ Topología del Workflow n8n

```mermaid
flowchart TD
    Trigger["1. Disparadores Cron & Webhooks API"] --> FetchGAQL["2. Extracción GAQL (Google Ads API v26)"]
    FetchGAQL --> Enrich["3. Enriquecimiento con Ventas Reales (Supabase)"]
    Enrich --> AgentNode["4. Director Agent (Gemini 2.5 Flash/Pro)"]
    
    subgraph Decisiones["Análisis & Decisiones de Optimización"]
        AgentNode -->|CPA > Objetivo & 0 Conv| Negar["Detección de Fricción (Negativizar)"]
        AgentNode -->|ROAS Alto & Conv >= 2| Minar["Minas de Oro (Escalar a Exacta)"]
        AgentNode -->|Presupuesto agotado| Balance["Rebalanceo de Presupuestos"]
    end
    
    Negar --> Mutator["5. Mutador Universal (Ejecución Real en Ads)"]
    Minar --> Mutator
    Balance --> Mutator
    Mutator --> Notify["6. Notificación Telegram & Auditoría en Supabase"]
```

---

## 🔍 Consultas GAQL Principales (Google Ads Query Language)

### 1. Extracción de Términos de Búsqueda Reales (`search_term_view`)
```sql
SELECT
  search_term_view.search_term,
  campaign.id,
  campaign.name,
  ad_group.id,
  ad_group.name,
  metrics.impressions,
  metrics.clicks,
  metrics.cost_micros,
  metrics.conversions,
  metrics.conversions_value
FROM search_term_view
WHERE segments.date DURING LAST_30_DAYS
  AND metrics.impressions > 0
ORDER BY metrics.cost_micros DESC
```

### 2. Extracción de Palabras Clave del Ad Group (`ad_group_criterion`)
```sql
SELECT
  ad_group_criterion.criterion_id,
  ad_group_criterion.keyword.text,
  ad_group_criterion.keyword.match_type,
  ad_group_criterion.status,
  ad_group_criterion.quality_info.quality_score,
  metrics.clicks,
  metrics.cost_micros,
  metrics.conversions
FROM ad_group_criterion
WHERE ad_group_criterion.type = 'KEYWORD'
  AND ad_group_criterion.status != 'REMOVED'
ORDER BY metrics.cost_micros DESC
```

### 3. Modificadores de Puja por Dispositivo (`campaign_criterion`)
```sql
SELECT
  campaign.id,
  campaign_criterion.device.type,
  campaign_criterion.bid_modifier
FROM campaign_criterion
WHERE campaign_criterion.type = 'DEVICE'
```

---

## 🛠️ El Mutador Universal de n8n

El Mutador Universal es el endpoint interno que ejecuta cambios en vivo sobre Google Ads API v26.

### Rutas Soportadas:
1. **Negativizar Palabra (`campaignCriteria:mutate`):**
   - Agrega un criterio negativo a nivel de campaña con concordancia `EXACT` o `PHRASE`.
   - Payload:
     ```json
     {
       "operations": [{
         "create": {
           "campaign": "customers/{customer_id}/campaigns/{campaign_id}",
           "negative": true,
           "keyword": { "text": "palabra_a_bloquear", "match_type": "EXACT" }
         }
       }]
     }
     ```
2. **Pausar Criterio / Palabra Clave (`adGroupCriteria:mutate`):**
   - Actualiza el estado a `PAUSED`.
3. **Escalar Ganadora a Exacta (`adGroupCriteria:mutate`):**
   - Crea una nueva palabra clave con `match_type: "EXACT"` en el Ad Group seleccionado y con puja adaptativa.
4. **Ajuste de Presupuesto (`campaignBudgets:mutate`):**
   - Actualiza `amount_micros` en el presupuesto compartido o individual de la campaña.

---

## 🛡️ Reglas de Red & Evasión de Bloqueos (Cloudflare / WAF)

Todas las llamadas HTTP salientes desde n8n hacia webhooks externos, tiendas WooCommerce o endpoints de sincronización deben incluir obligatoriamente:

```http
User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36
Accept: application/json, text/plain, */*
Accept-Language: es-ES,es;q=0.9
```

Sin estas cabeceras, el WAF de Cloudflare o las reglas ModSecurity de servidores de producción pueden devolver un error `403 Forbidden` o desafiar con un captcha.

