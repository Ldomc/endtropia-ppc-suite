# Isla M03 — Métricas KPI, Atribución, Pasarelas y P&L (`src/lib/metrics/`)

Motor puro de KPIs de pedidos, atribución First/Last-Touch, análisis de pasarelas, temporización horaria y rentabilidad multicanal (CPA/ROAS/MER).

## Archivos clave
- `periods.ts`, `periodStorage.ts`, `dateRangeUtils.ts`: resolución de periodos (`this_month` por defecto) y persistencia en `localStorage`.
- `orderMetrics.ts`, `sqlBundleMappers.ts`: mapeo de agregados SQL (`get_store_kpi_bundle`) a KPIs, pasarelas y P&L.
- `commissions.ts`: diccionario de comisiones de pasarelas y canales (Idealo CPC `0,31 €`, KuantoKusta MKP/DUO).
- `gatewayExecutive.ts`, `gatewayFlags.ts`: diagnóstico automático de aprobación y capital atrapado.
- `attributionExecutive.ts`, `timingInsights.ts`, `timingExecutive.ts`, `advancedAnalytics.ts`: informes ejecutivos y analítica 7x24.

## Tablas BD / RPCs conectados
- Tablas/RPCs: `public.orders`, `public.channel_expenses`, `public.stores` (`custom_commissions`), `get_store_kpi_bundle()`, `get_store_advanced_insights()`.

## Invariantes (NO romper)
- Solo `processing` y `completed` cuentan como facturación cobrada.
- Canales `commission_in_price` (Mirakl/KuantoKusta) no suman gasto CPA; solo canales `cpc` (Idealo) entran en CPA/ROAS.

## Tests nativos
```bash
node --test src/lib/metrics/orderMetrics.test.ts src/lib/metrics/sqlBundleMappers.test.ts src/lib/metrics/advancedAnalytics.test.ts src/lib/metrics/dateRangeUtils.test.ts src/lib/metrics/timingInsights.test.ts src/lib/metrics/gatewayExecutive.test.ts src/lib/metrics/attributionExecutive.test.ts
```
