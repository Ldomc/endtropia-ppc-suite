# Endtropia PPC Suite — Biblioteca de Documentación Técnica

Bienvenido a la documentación técnica oficial y exhaustiva de **Endtropia PPC Suite**.
Esta biblioteca ha sido estructurada para permitir que cualquier ingeniero, equipo de operaciones o modelo de inteligencia artificial pueda **comprender, auditar, mantener y reconstruir el 100% de la plataforma desde cero** sin conocimiento previo.

---

## 🗺️ Mapa de la Biblioteca Técnica

| Documento | Módulo | Contenido Principal |
| :--- | :--- | :--- |
| [**01. WordPress & WooCommerce**](./01_WORDPRESS_WOOCOMMERCE_INTEGRATION.md) | Captura First-Party & Feed | Snippets PHP 1, 2 y 3. Cero overhead, transient cache, captura de UTMs/GCLID sin sesiones, feeds JSON de alto rendimiento. |
| [**02. Base de Datos Supabase**](./02_SUPABASE_DATABASE_ARCHITECTURE.md) | Persistencia & Seguridad | 13 tablas relacionales, políticas RLS multi-tenant, índices de idempotencia, tipos ENUM y funciones RPC. |
| [**03. Automatización n8n & GAQL**](./03_N8N_AUTOMATION_AND_GAQL.md) | Orquestación & Google Ads | Workflow n8n, nodos agentes, consultas GAQL a Google Ads API v26, mutador universal y subida de conversiones offline. |
| [**04. Dashboard Next.js App Router**](./04_NEXTJS_DASHBOARD_ARCHITECTURE.md) | Frontend & APIs Internas | 6 pestañas operativas, modularidad estricta (<300 líneas), rutas API REST, componentes forenses y visualizaciones. |
| [**05. Motor Forense & Antifraude**](./05_IDENTITY_AND_FRAUD_ENGINE.md) | Inteligencia de Identidad | Matching determinista de clientes, matriz de 7 vectores, scoring de confianza (0-100%), análisis de cadencia temporal y detección de bots. |
| [**06. Rescate Comercial & P&L**](./06_COMMERCIAL_RESCUE_AND_PNL.md) | CRM & Rentabilidad | Pipeline de rescate de carritos fallidos, deep links a WhatsApp, CPA First/Last Touch, atribución multicanal y P&L financiero. |
| [**07. Guía de Despliegue desde Cero**](./07_ZERO_KNOWLEDGE_STARTUP_GUIDE.md) | Reconstrucción Zero-Knowledge | Guía paso a paso para configurar Supabase, WordPress, n8n y Vercel en una nueva tienda en menos de 30 minutos. |

---

## 🏛️ Topología General del Sistema

```mermaid
flowchart TB
    subgraph WP["1. WordPress & WooCommerce (Tienda)"]
        Tracker["Snippet 1: Traffic Tracker\n(Captura UTMs/GCLID en Cookies)"]
        Pixel["Snippet 2: Pixel & Consent\n(Eventos Checkout & Conversiones)"]
        Feed["Snippet 3: Fast Feed Endpoint\n(Catálogo & Pedidos sin Session Lock)"]
    end

    subgraph SB["2. Supabase PostgreSQL (Persistencia Central)"]
        Tables["13 Tablas con RLS Activo\n(attribution_orders, clients, search_terms, etc.)"]
        RLS["Multi-Tenancy por client_id (UUID)"]
    end

    subgraph N8N["3. n8n Engine & Google Ads API v26"]
        Cron["Triggers Programados (Cron)"]
        Agent["Director Agent (Gemini 2.5)"]
        GAQL["Consultas GAQL a Ads API"]
        Mutator["Mutador Universal (campaignCriteria / adGroupCriteria)"]
    end

    subgraph FE["4. Next.js 14 Dashboard (Intervención Humana)"]
        Tabs["6 Pestañas Operativas\n(Auditoría, Palabras, Objetivos, Campañas, Atribución, P&L)"]
        Forensic["Expediente Forense & Matriz de Identidad"]
        RescueUI["Tabla Colapsable de Rescate Comercial"]
    end

    Tracker -->|Al crear pedido (Checkout)| Tables
    Feed <-->|Sync catálogo & pedidos| N8N
    N8N <-->|Lectura de métricas & Escritura de auditorías| Tables
    N8N <-->|GAQL & Mutaciones| GAds["Google Ads API v26"]
    Tables <-->|Lectura en tiempo real & Acciones| FE
    FE -->|Mutaciones Human-in-the-Loop| N8N
```

---

## ⚡ Reglas Inquebrantables del Proyecto

1. **Ley de la Máxima Simplicidad (Ponytail):** Estándar nativo antes que librerías pesadas. YAGNI estricto.
2. **Modularidad Estricta (< 300 Líneas por archivo):** Todo componente o módulo que supere las 280 líneas debe descomponerse en subcomponentes o hooks.
3. **Cero Datos Mock:** El 100% de las métricas en pantalla provienen de Supabase o Google Ads API v26.
4. **Protección de WordPress:** Cero rotura de caché, cero queries en bucle sobre catálogos y descarte inmediato de bots.

