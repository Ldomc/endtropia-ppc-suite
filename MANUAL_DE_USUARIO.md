# Manual de Usuario y Guía de Decisiones — Endtropia Hub

Bienvenido a la guía oficial de **Endtropia Hub**, la plataforma de inteligencia de ventas, atribución multicanal, prevención de fraude y rescate comercial para tiendas WooCommerce y marketplaces.

Este manual está diseñado para **propietarios de tiendas, directores de e-commerce, responsables de marketing y equipos de operaciones**. Su objetivo no es solo explicar qué hace cada botón, sino enseñarte a **interpretar los datos para tomar decisiones comerciales que aumenten tus ventas y tu rentabilidad**.

---

## Índice

1. [Estructura y Navegación de la Plataforma](#1-estructura-y-navegación-de-la-plataforma)
2. [Módulo de Rendimiento (`/`)](#2-módulo-de-rendimiento)
   - [2.1. Selector de Periodos Avanzado](#21-selector-de-periodos-avanzado)
   - [2.2. Tarjetas de KPIs Directivos y Comparativas](#22-tarjetas-de-kpis-directivos-y-comparativas)
   - [2.3. Pasarelas de Pago y Dónde se Queda el Dinero](#23-pasarelas-de-pago-y-dónde-se-queda-el-dinero)
   - [2.4. Cuándo Vendemos (Inteligencia Temporal y Geográfica)](#24-cuándo-vendemos-inteligencia-temporal-y-geográfica)
   - [2.5. Atribución Multicanal Inteligente (First-Touch vs. Last-Touch)](#25-atribución-multicanal-inteligente-first-touch-vs-last-touch)
   - [2.6. P&L Multicanal, CPA, ROAS y Registro de Gastos](#26-pl-multicanal-cpa-roas-y-registro-de-gastos)
3. [Módulo de Operaciones (`/operations`)](#3-módulo-de-operaciones)
   - [3.1. Centinela Antifraude y el Trust Score](#31-centinela-antifraude-y-el-trust-score)
   - [3.2. Bandeja de Rescate Comercial (Recuperación en 1 Clic)](#32-bandeja-de-rescate-comercial-recuperación-en-1-clic)
   - [3.3. Expediente Forense del Pedido](#33-expediente-forense-del-pedido)
4. [Gestión de Tiendas y Conector WooCommerce (`/stores`)](#4-gestión-de-tiendas-y-conector-woocommerce)
   - [4.1. Instalación del Plugin en 1 Minuto (Sin FTP)](#41-instalación-del-plugin-en-1-minuto-sin-ftp)
   - [4.2. Salud del Webhook y Botón "Actualizar pedidos"](#42-salud-del-webhook-y-botón-actualizar-pedidos)
   - [4.3. Configuración de Comisiones Bancarias Negociadas](#43-configuración-de-comisiones-bancarias-negociadas)

---

## 1. Estructura y Navegación de la Plataforma

Endtropia Hub divide el trabajo diario en dos grandes espacios especializados:

| Espacio | Ruta | Para quién es | Objetivo principal |
| :--- | :---: | :--- | :--- |
| **Rendimiento** | `/` | Dirección, Finanzas, Marketing | Medir ingresos reales, rentabilidad de canales (CPA/ROAS), fugas de pago y temporalidad de ventas. |
| **Operaciones** | `/operations` | Soporte, Ventas, Logística | Detectar compras fraudulentas antes de enviar paquetes y rescatar carritos caídos mediante WhatsApp y llamada telefónica. |
| **Tiendas** | `/stores` | Administrador | Gestionar conexiones de WooCommerce, descargar plugins autoconfigurados y comisiones bancarias. |

### Selector de Marca Blanca (Store Switcher)
En la esquina superior izquierda de la cabecera tienes el selector de tienda. Si gestionas varias marcas (ej. *Movilines* y *Zomvy*), puedes conmutar entre ellas con un clic. Toda la pantalla se actualizará de inmediato para mostrar los datos de la tienda seleccionada.

---

## 2. Módulo de Rendimiento (`/`)

### 2.1. Selector de Periodos Avanzado
En la parte superior encontrarás la barra fija de fechas:
* **Botones rápidos:** `[Este mes]`, `[Mes ant.]`, `[30 días]`.
* **Botón calendario `[ 📅 ]`:** Abre el modal avanzado:
  * **Atajos:** `Histórico completo`, `Este año`, `Este trimestre`.
  * **Rangos móviles:** `Últimos 7 días`, `30 días`, `90 días`.
  * **Trimestres cerrados:** `1T`, `2T`, `3T`, `4T`.
  * **Selector de mes:** Navega por años (`‹ 2026 ›`) y pulsa sobre cualquier mes (`Ene`, `Feb`... `Dic`).
  * **Rango personalizado:** Haz clic en dos días del calendario para seleccionar un intervalo a medida.

---

### 2.2. Tarjetas de KPIs Directivos y Comparativas

En la primera fila verás los 4 indicadores vitales del negocio:

1. **Facturación Cobrada:**
   * Representa el dinero **ingresado real** en tu cuenta (pedidos en estado *Procesando* o *Completado*). No incluye pedidos pendientes, cancelados ni fallidos.
   * La insignia porcentual compara esta cifra con el periodo inmediatamente anterior (ej. `+12.4% vs mes anterior`).
2. **Tasa de Cierre Real:**
   * Mide: $\frac{\text{Pedidos Cobrados}}{\text{Intentos Totales de Checkout}}$.
   * *¿Por qué es diferente a Google Analytics?* Google Analytics cuenta "visitas a la página de gracias". Endtropia Hub audita cada intento real de pago en base de datos. Si tu tasa de cierre cae por debajo del 50%, significa que estás perdiendo dinero en el paso final del pago.
3. **Ticket Medio (AOV):**
   * El importe promedio que gasta un comprador real en cada pedido pagado.
4. **Capital Atrapado (No Cobrado):**
   * El total de euros correspondientes a intentos que no llegaron a cobrarse (tarjetas rechazadas, pasarelas abandonadas o financiaciones denegadas).
   * **Decisión comercial:** Este capital no está 100% perdido; gran parte puede recuperarse en la sección de **Operaciones**.

---

### 2.3. Pasarelas de Pago y Dónde se Queda el Dinero

Esta sección audita la salud técnica de tus métodos de cobro (Redsys, Bizum, SeQura, Cetelem, PayPal, etc.).

* **Bento Card "¿Dónde se queda el dinero?":**
  * Muestra una barra horizontal con el desglose de ventas por cada método de cobro y te avisa de fugas de capital por rechazo bancario.
* **Embudo Global:**
  * Te muestra visualmente qué ocurre por cada 100 € intentados en tu tienda (ej. 68 € cobrados, 22 € fallidos por tarjeta, 10 € en trámite).
* **Tarjetas de Pasarela con Alertas Inteligentes:**
  * **`Aprobación crítica` (Alerta Roja):** Si una pasarela tiene una tasa de aprobación inferior al 60%, se marca con fondo de advertencia.
    * *Decisión:* Llama a tu banco o soporte de la pasarela. Puede haber caídas del servidor 3DSecure o límites de crédito mal configurados.
  * **`Muchos pendientes` (Alerta Ámbar):** Muy común en financieras como SeQura o Cetelem. Indica que los clientes están esperando la validación de su nómina o DNI.
  * **Comisión estimada:** Te calcula en tiempo real cuánto te cobrará la pasarela según las tarifas configuradas.

---

### 2.4. Cuándo Vendemos (Inteligencia Temporal y Geográfica)

Te permite responder a la pregunta: *¿A qué hora y qué días compran más mis clientes?*

* **Pestaña Resumen:** Vista ejecutiva con 4 métricas de temporización, la franja horaria estrella y la mejor hora del día.
* **Pestaña Semanas:** Compara la recaudación semana a semana de lunes a domingo para detectar si el fin de semana sube o baja la actividad.
* **Pestaña Franjas Horarias:** Divide el día en 5 momentos clave (Madrugada, Mañana, Almuerzo, Tarde, Noche).
  * *Decisión comercial:* Programa tus campañas de email marketing o publica tus ofertas 30 minutos antes de tu franja más potente.
* **Pestaña Ciudades Compradoras:** Ranking de ciudades con mayor volumen de pedidos y facturación generada.
* **Pestaña Dispositivos (Móvil vs Escritorio):** Cuota real de compras completadas en smartphone vs ordenador.

---

### 2.5. Atribución Multicanal Inteligente (First-Touch vs. Last-Touch)

Esta es una de las herramientas más potentes de Endtropia Hub. Rompe el sesgo del "último clic" para que entiendas el recorrido real de tus compradores.

#### ¿Qué diferencia hay entre "En Entradas" y "En Compras"?

| Concepto | Término técnico | Qué mide |
| :--- | :--- | :--- |
| **`En Entradas`** | **First-Touch** *(Captación)* | Por dónde **conoció tu tienda el cliente por primera vez** (hace días o semanas). Identifica qué canales traen clientes nuevos. |
| **`En Compras`** | **Last-Touch** *(Cierre)* | Por dónde **entró el cliente en el momento exacto en que pagó**. Identifica qué canales recogen el pedido final. |

#### Roles Comerciales Automáticos
Cada canal recibe una etiqueta inteligente:
* **`Origina` (Azul / Indigo):** El canal atrae al cliente a la tienda, pero el cliente se lo piensa y termina comprando más tarde por otra vía (Directo, Google, etc.).
  * *Regla de oro:* **NUNCA reduzcas presupuesto en un canal con rol "Origina"** solo porque en Last-Touch parezca tener pocas ventas directas. Si apagas este canal, se secará tu captación.
* **`Cierra` (Verde):** El canal recoge clientes que ya te conocían de antes (ej. tráfico Directo o búsquedas en Google).
* **`Neutral` (Gris):** Captación y cierre están equilibrados.
* **`Pocos datos` (Atenuado):** Canales con menos de 10 pedidos en el periodo (evita tomar decisiones erróneas por falta de significancia estadística).

#### Desglose Jerárquico de Sub-fuentes y Pastillas de Pedidos
Al pulsar la pequeña flecha `ChevronDown` a la izquierda de cualquier canal (ej. *Idealo* o *Referral*):
1. **Se despliega el sub-panel interno:** Puedes alternar con un clic entre ver el desglose en compras o en entradas.
2. **Sub-fuentes reales agrupadas:** Verás qué campañas o páginas exactas trajeron las ventas (ej. `Campaña: idealo`, `Búsqueda orgánica`, `cetelem.es`, `sequra.es`, etc.).
3. **Pastillas interactivas `[#84210] [#84208]...`:** Al lado de cada sub-fuente verás sus números de pedido reales de WooCommerce.
4. **Botón `+N más`:** Si hay más pedidos, pulsa en `+N más` para desplegar la lista completa.
5. **Auditoría con 1 clic:** Haz clic sobre cualquier pastilla `#woo_order_id` para abrir su **expediente forense** en pantalla sin salir de la página.

#### Matriz de Recorrido (Customer Journey)
Pulsando el icono de matriz `[ ⇄ ]` en la cabecera de la sección de atribución, se despliega el mapa de calor bidireccional:
* **Eje Vertical:** Por dónde entraron por primera vez.
* **Eje Horizontal:** Por dónde compraron finalmente.
* Te permite descubrir con precisión matemática qué porcentaje de tráfico originado en marketplaces termina comprando por la web directa.

---

### 2.6. P&L Multicanal, CPA, ROAS y Registro de Gastos

Calcula la rentabilidad financiera real de tus campañas y canales de venta.

#### Cómo Registrar un Gasto Mensual:
1. Haz clic en el botón superior **"+ Registrar gasto"**.
2. Selecciona el canal en el desplegable (incluye marketplaces predefinidos como Idealo o PcComponentes, y canales detectados en tu tienda).
3. Introduce el **mes**, **año**, el **importe neto en €** de tu factura y opcionalmente el número de factura o notas.
4. Pulsa **"Guardar gasto"**.

#### Métricas Calculadas:
* **CPA First-Touch:** Coste por cliente nuevo captado.
* **CPA Last-Touch:** Coste por compra directa cerrada.
* **ROAS First-Touch:** Retorno de la inversión publicitaria ($\frac{\text{Ingresos First-Touch}}{\text{Gasto}}$).
* **MER (Marketing Efficiency Ratio):** Retorno global de marketing ($\frac{\text{Facturación Total Tienda}}{\text{Inversión Total en Publicidad}}$).
* **Editar o Borrar Facturas:** En la lista inferior *"Facturas del periodo"*, dispones de un **icono de lápiz** para editar importes o notas, y un **icono de papelera** para eliminar un registro erróneo.

---

## 3. Módulo de Operaciones (`/operations`)

El espacio de trabajo diario para el equipo de atención al cliente, prevención de pérdidas y rescate de ventas.

---

### 3.1. Centinela Antifraude y el Trust Score

Cada pedido que entra en tu tienda es analizado instantáneamente por un motor de reglas heurísticas que calcula un **Trust Score (Puntuación de Confianza de 0 a 100)**:

| Trust Score | Nivel de Riesgo | Color | Significado y Acción Recomendada |
| :---: | :---: | :---: | :--- |
| **85 – 100** | **Bajo** | Verde | **Pedido seguro.** El pago está cobrado, el DNI es válido y los datos de contacto son coherentes. Procesar y enviar con normalidad. |
| **60 – 80** | **Medio** | Ámbar | **Candidato a Rescate Comercial.** Pedido no completado o abandonado en pasarela, pero con identidad legítima (teléfono o DNI reales). Contactar de inmediato para ayudarle a pagar. |
| **0 – 40** | **Crítico / Alto** | Rojo | **Alerta de Fraude / Ataque de Bots.** Múltiples tarjetas probadas en ráfaga (<60 segundos), discordancia grave de nombre vs DNI o un mismo teléfono asociado a 3 personas distintas. **Retener el envío y verificar antes de despachar.** |

---

### 3.2. Bandeja de Rescate Comercial (Recuperación en 1 Clic)

En la parte superior de `/operations` verás los pedidos abandonados o fallidos más recientes que tienen datos de contacto válidos:

* **Botón de WhatsApp:** Abre una conversación en WhatsApp Web / App con el cliente con un solo clic para preguntarle si ha tenido algún problema con su pago o su tarjeta.
* **Botón de Teléfono:** Inicia una llamada directa con el número del comprador.
* **Selector de Estado CRM:** Puedes marcar cada intento como `Pendiente`, `Contactado`, `Recuperado` o `Descartado` con notas internas que tu equipo podrá consultar.

---

### 3.3. Expediente Forense del Pedido

Al hacer clic en cualquier pedido de la tabla de operaciones o en las pastillas de atribución, se abre el modal forense:
* **Vector de Identidad:** Muestra la IP pública, el proveedor de conexión y el dispositivo utilizado.
* **Cluster de Intentos:** Te enseña si ese mismo comprador ha intentado pagar 4 veces seguidas con diferentes tarjetas o métodos de pago.
* **Auditoría de DNI y Nombre:** Alerta si el titular de la factura no coincide con el destinatario del paquete o si se han introducido múltiples direcciones de entrega en menos de 24 horas.

---

## 4. Gestión de Tiendas y Conector WooCommerce (`/stores`)

### 4.1. Instalación del Plugin en 1 Minuto (Sin FTP)

No necesitas conocimientos técnicos ni tocar archivos por FTP:
1. Accede a **Ajustes de Tienda** (`/stores`).
2. Pulsa en **"Descargar plugin para esta tienda"**.
3. El sistema descargará un archivo `.zip` que ya lleva integradas tus credenciales secretas de forma invisible.
4. En tu WordPress, ve a **Plugins > Añadir nuevo > Subir plugin**, selecciona el archivo descargado y actívalo.
5. ¡Listo! Tu tienda comenzará a enviar pedidos y datos de atribución en tiempo real sin configurar nada más.

---

### 4.2. Salud del Webhook y Botón "Actualizar pedidos"

* **Insignia de Salud del Webhook:** En la tarjeta de la tienda verás un indicador en verde que confirma cuándo se recibió el último evento en directo desde WooCommerce.
* **Botón "Actualizar pedidos (WooCommerce)":**
  * Sincroniza hasta 1.250 pedidos recientes a través de la API REST de WooCommerce.
  * Úsalo si acabas de instalar el plugin para traerte el histórico o si sospechas que un cliente acaba de pagar una financiación que aún no ha impactado por webhook.
  * **Invariante de datos:** Este botón **NUNCA borra pedidos de Endtropia Hub**, aunque los hayas enviado a la papelera en WooCommerce. Toda tu tasa de cierre e histórico de fraude se mantiene protegida.

---

### 4.3. Configuración de Comisiones Bancarias Negociadas

En la pestaña de comisiones de cada tienda puedes personalizar las tarifas que tienes pactadas con tus entidades:
* Introduce el **% variable** y el **coste fijo en €** por transacción para Redsys, Bizum, SeQura, Cetelem, etc.
* Al pulsar **"Guardar comisiones"**, todo el cuadro de mandos recalculará automáticamente los costes financieros de tus pasarelas con tus condiciones exactas.

---

*Manual oficial mantenido y sincronizado con la versión de producción de Endtropia Hub.*
