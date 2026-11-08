# Módulo 04: Arquitectura del Dashboard Next.js (App Router)

Este documento describe la arquitectura frontend y de rutas API internas implementadas en Next.js 14 (`/dashboard`).

---

## 🏛️ Estructura del Proyecto y Principios de Diseño

1. **Server Components por Defecto:**
   - La raíz `/app/page.tsx` y las rutas API se ejecutan en Node.js en servidor.
   - La directiva `'use client'` se reserva estrictamente para componentes hoja interactivos (tablas, modales, formularios).
2. **Modularidad Estricta (< 300 Líneas):**
   - Para garantizar la legibilidad y mantenimiento, **ningún archivo supera las 300 líneas de código**.
   - Los subcomponentes se aíslan (ej. `OrderTableRow.tsx` extraído de `OrdersTable.tsx`, `IdentityAuditMatrix.tsx` extraído de `OrderSecurityTab.tsx`).
3. **Cero Datos Mock:**
   - Todo dato renderizado proviene de consultas reales a Supabase vía `@supabase/ssr` o endpoints internos de Next.js.

---

## 📑 Las 6 Pestañas Operativas del Dashboard

```mermaid
graph LR
    Nav["Dashboard Navigation Bar"] --> T1["1. Auditoría & Ganadoras"]
    Nav --> T2["2. Palabras Clave"]
    Nav --> T3["3. Recursos & Objetivos"]
    Nav --> T4["4. Campañas & Pujas"]
    Nav --> T5["5. Atribución & Ventas"]
    Nav --> T6["6. P&L Anual & Marketplaces"]
```

### 1. Auditoría & Ganadoras (`TermsAuditTab.tsx`)
- **Propósito:** Auditar los términos de búsqueda reales capturados por Google Ads.
- **Componentes:**
  - `TermsTable.tsx`: Tabla interactiva con filtros para "Minas de Oro" (términos de alta conversión listos para escalar a exacta) y "Fricción" (términos con gasto alto y 0 ventas).
  - Acciones Human-in-the-Loop: Negativizar término en 1 clic, escalar a palabra clave exacta o solicitar diagnóstico de IA a Gemini.

### 2. Palabras Clave (`KeywordsInventoryTab.tsx`)
- **Propósito:** Gestión y supervisión del inventario activo de palabras clave.
- **Componentes:**
  - Tabla de criterios con Quality Score, CTR, CPC medio y estado (`ENABLED`, `PAUSED`).
  - Importación masiva de palabras clave desde archivo CSV.
  - Pausa y activación en tiempo real mediante el Mutador Universal.

### 3. Recursos & Objetivos (`AssetsAndGoalsTab.tsx`)
- **Propósito:** Configuración de assets (títulos, descripciones), públicos objetivo y cuota de mercado.
- **Componentes:**
  - `AuctionInsightsTable.tsx`: Cuota de impresiones frente a competidores en la subasta.
  - `PMaxAuditTable.tsx`: Auditoría de asset groups de campañas Performance Max.
  - Gestión de audiencias sincronizadas.

### 4. Campañas & Pujas (`CampaignsTab.tsx`)
- **Propósito:** Gestión de presupuestos diarios y optimización por dispositivos y horarios.
- **Componentes:**
  - `DeviceBiddingTable.tsx`: Ajustes de puja por Móvil, Ordenador y Tablet.
  - `DaypartingShield.tsx`: Escudo nocturno contra clics fraudulentos fuera de horario comercial.
  - `BudgetModal.tsx`: Ajuste seguro de presupuestos diarios con confirmación visual.

### 5. Atribución & Ventas (`AttributionTab.tsx`)
- **Propósito:** Reconciliación First-Touch vs Last-Touch, centinela de fraude e investigación forense de pedidos.
- **Estructura en 3 Sub-Vistas Segmentadas:**
  1. **`[ 📦 Pedidos & Atribución ]`**: Vista limpia enfocada en ventas del día a día, métricas de pasarelas bancarias (`GatewayAnalyticsBar`) y tabla de pedidos con acordeón de clusters (`OrdersTable` y `OrderTableRow`).
  2. **`[ 🛡️ Centinela Antifraude ]`**: Centro de operaciones forense con radar de anomalías (`FraudAnomalyMonitor`), alertas de multi-identidad e incidentes de ráfagas IP (`FraudRecentAlerts`) con tabla filtrada integrada.
  3. **`[ 📊 Inteligencia Idealo & PPC ]`**: Calculadora dedicada de CPA dual (`IdealoCpaCalculator`), asistencia multicanal y ROAS asistido.
- **Componentes Asociados:**
  - `AttributionKpiCards.tsx`: Facturación real cobrada, pedidos totales y ventas vía motores IA (ChatGPT).
  - `OrderForensicModal.tsx`: Modal con pestañas de "Atención / Ventas" (CRM comercial) y "Reglas Fraude" (`OrderSecurityTab`).
  - `IdentityAuditMatrix.tsx`: Matriz forense de coherencia en 7 vectores de identidad.

### 6. P&L Anual & Marketplaces (`ExecutiveAnnualTab.tsx`)
- **Propósito:** Consolidación financiera mensual, balance de pérdidas y ganancias y márgenes netos.
- **Componentes:**
  - `MultichannelPnLTable.tsx`: Facturación WooCommerce, facturación Idealo, gasto Google Ads, comisiones e ingresos netos.
  - `GatewayAnnualBreakdown.tsx`: Desglose anualizado por pasarela de pago.
  - `NewInvoiceModal.tsx`: Registro de facturas y comisiones variables manuales.

---

## 🌐 Rutas de API Internas (`/app/api/...`)

- `POST /api/google-ads/sync`: Dispara la sincronización manual bajo demanda con n8n/Google Ads.
- `POST /api/negatives/apply`: Aplica una palabra negativa a la campaña en Google Ads.
- `POST /api/keywords/pause`: Pausa una palabra clave en vivo.
- `POST /api/keywords/add-positive`: Escala una palabra ganadora a concordancia exacta.
- `POST /api/campaigns/budget`: Actualiza el presupuesto diario en Ads.
- `POST /api/campaigns/device-bid`: Actualiza los modificadores de puja por dispositivo.
- `POST /api/terms/ai-audit`: Ejecuta la auditoría semántica de un término mediante Gemini.
- `POST /api/telegram/test`: Envía una alerta de prueba al canal de Telegram configurado.

