# Endtropia AI Suite — Google Ads Autonomous Media Buyer, Closed-Loop Attribution & Multichannel P&L

Plataforma inteligente multi-inquilino de gestión automatizada de Google Ads, reconciliación de rentabilidad real (ROAS Real) con WooCommerce, centinela antifraude, rescate comercial y matriz de P&L multicanal con analítica de pasarelas.

---

## 🚀 Arquitectura General

Endtropia reemplaza la gestión reactiva de un Media Buyer tradicional con un **Director General de PPC** asistido por un escuadrón de **5 Subagentes Especializados**:

```
                       ┌──────────────────────────────────────────────┐
                       │          DIRECTOR GENERAL DE PPC             │
                       │    (Estrategia global, presupuestos 24/7)    │
                       └──────────────────────┬───────────────────────┘
                                              │
         ┌──────────────────┬─────────────────┼──────────────────┬──────────────────┐
         ▼                  ▼                 ▼                  ▼                  ▼
┌─────────────────┐ ┌───────────────┐ ┌───────────────┐ ┌─────────────────┐ ┌───────────────┐
│  SUBAGENTE 1    │ │  SUBAGENTE 2  │ │  SUBAGENTE 3  │ │  SUBAGENTE 4    │ │  SUBAGENTE 5  │
│ Cazador de Oro  │ │ Cazador Fugas │ │ Guardián      │ │ Auditor Activos │ │ Guardián      │
│ (Escala Exacta) │ │ (Negativas)   │ │ Creativo      │ │ & Negativas     │ │ Objetivos     │
└─────────────────┘ └───────────────┘ └───────────────┘ └─────────────────┘ └───────────────┘
```

1. **Subagente 1 (Cazador de Oro / Keyword Scaler):** Detecta términos de búsqueda que ya producen ventas rentables con CPA inferior al objetivo pero no están añadidos como palabras clave, inyectándolos en concordancia `[EXACT]`.
2. **Subagente 2 (Cazador de Fugas / Negative Hunter):** Detecta consultas sin compras que consumen presupuesto o intenciones sin transacción (`renting`, `foto`, `reparar`) y extrae la raíz en `PHRASE`.
3. **Subagente 3 (Guardián Creativo & Recursos RSA):** Audita títulos y descripciones desde `campaign_asset` marcados como `LOW` por Google y genera copys persuasivos basados en ventajas reales del e-commerce.
4. **Subagente 4 (Auditor de Inventario de Keywords & Negativas):** Mantiene la visibilidad de todas las palabras clave en subasta, alertas de Quality Score bajo y la biblioteca de exclusiones aplicadas.
5. **Subagente 5 (Guardián de Objetivos & Smart Bidding):** Vigila que la acción de `Compra (Purchase)` sea la única primaria para optimizar algoritmos de puja sin contaminación de micro-conversiones, y gestiona el Escudo Nocturno (-50% de 01:00 a 07:00).

---

## 📊 Módulos y Pestañas del Dashboard (Next.js 14)

1. **Pestaña 1: Términos & Ganadoras (`TermsAuditTab`):**  
   Auditoría de términos con ordenación multimodal, auto-auditoría semántica con IA, blindaje de términos Core Business (`PROTECTED` con escudo verde) y bloqueo directo en 1 clic.
2. **Pestaña 2: Palabras Clave (`KeywordsInventoryTab`):**  
   Control de 10 keywords activas en puja con Quality Score y 33 negativas, con botones interactivos `Pausar` / `Reanudar`.
3. **Pestaña 3: Recursos & Objetivos (`AssetsAndGoalsTab`):**  
   Diagnóstico de títulos RSA (`LOW`, `GOOD`, `BEST`), copys de IA y listing groups de Google Merchant Center para PMax (`PMaxAuditTable`).
4. **Pestaña 4: Campañas (`CampaignsTab`):**  
   Comparativa de campañas (Search vs PMax), ajuste de presupuesto diario interactivo con descubrimiento GAQL, Escudo Nocturno (-50%) y modificadores de puja por dispositivo.
5. **Pestaña 5: Atribución & Ventas (`AttributionTab`):**  
   Analítica de pasarelas con tasa de rechazo (`GatewayAnalyticsBar`), Centinela Antifraude con 6 reglas en vivo (`FraudAnomalyMonitor`), Calculador de CPA Dual (`IdealoCpaCalculator`), Tabla de Pedidos con badges dinámicos (`OrdersTable`) y Centro Comercial de Rescate por WhatsApp/teléfono (`OrderForensicModal`).
6. **Pestaña 6: P&L Anual & Marketplaces (`ExecutiveAnnualTab`):**  
   4 KPIs Macro (Facturación Real, Inversión Blended, MER Global, CPA Blended), matriz multicanal de rentabilidad cruzando Google Ads con facturas registradas (`MultichannelPnLTable`), modal de facturas (`NewInvoiceModal`) y radiografía anual de pasarelas con estimación de comisiones bancarias (`GatewayAnnualBreakdown`).

---

## 🛠️ Stack Tecnológico

- **Frontend & Dashboard:** Next.js 14 (App Router), Tailwind CSS, Lucide Icons, TypeScript estricto.
- **Base de Datos & Backend:** Supabase (PostgreSQL), `@supabase/ssr`, Row Level Security (RLS).
- **Orquestación & IA:** n8n Workflow Automation, Google Gemini 2.5 Flash Lite (`application/json`), Google Ads API v26 con GAQL Discovery Engine.
- **Tracking & eCommerce:** WordPress / WooCommerce, Snippets First-Party v2.7 (`Endtropia Traffic & Attribution Tracker.php`, `Endtropia Fast Catalog & Sales Feed Endpoint.php`).

---

## 📚 Documentación Técnica de Referencia

- [MASTER_PROMPT_FROM_SCRATCH.md](file:///c:/Users/LeoDo/Documents/antigravity/google%20ads%20n8n/MASTER_PROMPT_FROM_SCRATCH.md) — Especificación maestra exhaustiva (v5.6) para construir o replicar la suite de extremo a extremo.
- [ARCHITECTURE.md](file:///c:/Users/LeoDo/Documents/antigravity/google%20ads%20n8n/ARCHITECTURE.md) — Mapa integral de flujos de datos, seguridad, endpoints y componentes.
- [DEPLOY_AND_ONBOARDING.md](file:///c:/Users/LeoDo/Documents/antigravity/google%20ads%20n8n/DEPLOY_AND_ONBOARDING.md) — Guía de despliegue en Vercel, protocolo de onboarding autónomo de clientes, gestión de facturas y backfill histórico.
- [CHANGELOG.md](file:///c:/Users/LeoDo/Documents/antigravity/google%20ads%20n8n/CHANGELOG.md) — Registro histórico completo de versiones y modificaciones.
- [ROADMAP.md](file:///c:/Users/LeoDo/Documents/antigravity/google%20ads%20n8n/ROADMAP.md) — Estado de hitos y hoja de ruta evolutiva.

---

## 💻 Puesta en Marcha del Dashboard

```bash
# 1. Instalar dependencias
cd dashboard
npm install

# 2. Compilar producción
npm run build

# 3. Arrancar servidor
npm start
# Disponible en http://localhost:3000
```
