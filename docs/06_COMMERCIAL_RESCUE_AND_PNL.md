# Módulo 06: Rescate Comercial, CRM & P&L Multicanal

Este documento detalla la operativa del módulo de **Rescate Comercial** (recuperación de ventas de alto valor caídas en pasarela) y el motor financiero de **P&L Multicanal** (Profit & Loss).

---

## 🎯 1. Pipeline de Rescate Comercial

### Definición y Calificación Automática
Un cliente es clasificado automáticamente como **Candidato a Rescate Comercial** cuando cumple dos condiciones deterministas:
1. Ha acumulado **$\ge 2$ pedidos fallidos o cancelados** en el historial completo de la tienda.
2. **No cuenta con ninguna compra completada o cobrada** (`processing` o `completed`) en ningún pedido vinculado a su identidad (IP, teléfono, DNI o email).

### Interfaz Colapsable de Clusters (`OrdersTable.tsx` & `OrderTableRow.tsx`)
Para evitar que clientes con 5, 10 o 17 intentos fallidos (como Ismail Benhammou con 17 intentos o Steve Carrieri con 5) saturen la visualización del gestor comercial:
1. **Fila Maestra de Cliente (Cabecera):**
   - Agrupa el conjunto de intentos bajo una única fila compacta.
   - Muestra el importe acumulado en juego, el número de fallos y el botón interactivo:
     - `[ ▾ Desplegar X intentos anteriores ]`
     - `[ ▴ Contraer ]`
2. **Control Maestro Global:**
   - En la cabecera de la tabla existe el conmutador `[ ▾ Desplegar todos los clusters ]` / `[ ▴ Contraer todos los clusters ]` para alternar al instante entre vista de clientes únicos y vista de trazabilidad total.
3. **Expediente de Atención Comercial (`OrderCommercialTab.tsx`):**
   - Botón directo de **Llamada Telefónica** (`tel:+34...`).
   - Botón de **WhatsApp Directo** con mensaje predefinido y personalizado con el número de pedido y el importe.
   - Selector de estado de lead:
     - `pending`: Pendiente de contactar.
     - `contacted`: Contactado por el equipo comercial.
     - `recovered`: Venta salvada (pagó por enlace o transferencia).
     - `discarded`: Descartado (error del cliente o sin interés real).
   - Bitácora de notas internas persistida en Supabase (`crm_notes`).

---

## 💰 2. Motor Financiero de P&L Multicanal

### Modelo de Doble CPA: First Touch vs Last Touch
Para medir con precisión científica la rentabilidad de las campañas sin caer en la ceguera del último clic:
- **CPA First Touch (Descubrimiento):**
  $$\text{CPA}_{\text{First}} = \frac{\text{Gasto en Canal}}{\text{Pedidos cuya primera interacción provino de este canal}}$$
- **CPA Last Touch (Cierre):**
  $$\text{CPA}_{\text{Last}} = \frac{\text{Gasto en Canal}}{\text{Pedidos cuya compra final se produjo a través de este canal}}$$

### Cálculo de Asistencia y ROAS en Marketplaces (Idealo)
En `IdealoCpaCalculator.tsx`, se cuantifican los pedidos asistidos donde el cliente descubrió la tienda en Google Ads o motores IA y finalizó la compra en Idealo (o viceversa):
$$\text{ROAS Asistido} = \frac{\text{Facturación de Pedidos Multicanal con Asistencia}}{\text{Gasto Total en Publicidad}}$$

### Conciliación Anual & Desglose por Pasarela
El panel `ExecutiveAnnualTab.tsx` cruza:
1. **Facturación Bruta:** Obtenida directamente de los pedidos `completed`/`processing` de Supabase.
2. **Comisiones de Pasarela:** Redsys (0.5% - 0.9%), Bizum (0.8%), SeQura / Aplazame / Cetelem (2% - 4%).
3. **Comisiones de Marketplaces:** Facturas mensuales cargadas en `manual_expense_invoices`.
4. **Costes Fijos:** Nóminas, software, servidores configurados en `fixed_costs`.
5. **EBITDA y Margen Neto:** Rendimiento neto después de todos los gastos publicitarios y operativos.

