# Módulo 05: Motor Forense de Identidad & Auditoría Antifraude

Este documento describe la base matemática, algorítmica y forense del motor de resolución de identidad y auditoría antifraude implementado en `dashboard/lib/customerMatching.ts` y `dashboard/lib/identityAuditor.ts`.

---

## 🎯 Objetivo y Filosofía Forense

En comercio electrónico de alto valor (electrónica, telefonía, lujo), los pedidos cancelados o fallidos pueden dividirse en tres realidades radicalmente diferentes:
1. **Comprador Legítimo con Fricción Bancaria (Rescate Comercial):** Un cliente real que intenta comprar su producto y sufre un límite bancario en tarjeta, pasarela denegada o falta de fondos temporales.
2. **Card Testing / Bot Bursts (Fraude Automatizado):** Bots o atacantes que prueban tarjetas robadas disparando múltiples pedidos por minuto bajo una misma IP o con datos aleatorios.
3. **Multi-Identidad Sospechosa:** Mismo teléfono o IP utilizando múltiples DNIs, nombres o emails distintos en un corto periodo de tiempo.

El motor de Endtropia audita **7 vectores independientes** para emitir un diagnóstico determinista con un **Nivel de Confianza (0 - 100%)** y una clasificación de riesgo (`LOW`, `MEDIUM`, `HIGH`).

---

## 🧩 1. Motor Determinista de Matching (`customerMatching.ts`)

### Funciones de Normalización:
- `normalizePhone(phone)`: Extrae los dígitos puros y conserva los últimos 9 dígitos para comparar números móviles o fijos nacionales sin que el prefijo internacional (+34, 0034) interfiera.
- `normalizeDni(dni)`: Convierte a mayúsculas y suprime espacios, puntos y guiones (ej. `"Y-4331091-K"` ➔ `"Y4331091K"`).
- `normalizeEmail(email)`: Limpia espacios y pasa a minúsculas.
- `normalizeName(name)`: Aplica normalización Unicode NFD para suprimir tildes y diacríticos (ej. `"Hernández"` ➔ `"hernandez"`).
- `areNamesSubstantiallyDifferent(nameA, nameB, dniA, dniB)`:
  - Compara palabras clave. Si comparten $\ge 2$ palabras o el 50% de las palabras (ej. nombre de pila + primer apellido), no se consideran diferentes.
  - Si los DNIs coinciden legalmente, se certifica que es la misma persona física.

### Función Central: `getCustomerMatch(orderA, orderB)`
Evalúa la coincidencia determinista entre dos pedidos:
1. **Mismo Pedido:** `order_id == order_id` (Coincidencia trivial).
2. **Misma IP Pública:** `ipA === ipB` (Excluyendo localhost `127.0.0.1` o `::1`).
3. **Mismo Email:** Emails idénticos normalizados.
4. **Mismo Teléfono:** 9 dígitos finales idénticos.
5. **Mismo DNI:** DNI/NIE de $\ge 6$ caracteres idéntico.
6. **Mismo Nombre:** Titular completo idéntico de más de 6 caracteres con espacio.

### Función de Agrupación: `clusterAndSortOrders(orders)`
Reordena los pedidos en la tabla para que los intentos vinculados al mismo cliente o IP aparezcan juntos de manera consecutiva, situando la orden más reciente como cabecera del cluster.

---

## 🔍 2. Auditoría Multi-Vector & Puntuación de Confianza (`identityAuditor.ts`)

### Los 7 Vectores Forenses:

| Vector | Función de Evaluación | Criterio de Riesgo | Criterio de Coherencia |
| :--- | :--- | :--- | :--- |
| **1. DNI / NIF** | Coincidencia en cluster | Múltiples DNIs distintos en misma IP/Teléfono (-20 pts) | DNI idéntico en todos los intentos (+20 pts) |
| **2. Titular** | Similitud de nombres | Nombres sustancialmente diferentes (-25 pts) | Mismo titular en todos los intentos (+20 pts) |
| **3. Teléfono** | Comparativa de 9 dígitos | Teléfonos cruzados con nombres distintos (-15 pts) | Mismo número de contacto (+15 pts) |
| **4. Email** | Dominios y aliases | Múltiples emails o temporales (-15 pts) | Mismo email de cuenta (+15 pts) |
| **5. Dirección** | Destino y Código Postal | Múltiples direcciones de envío dispares (-15 pts) | Misma dirección de entrega (+15 pts) |
| **6. Conexión IP** | Dirección IP pública | Ráfaga masiva con identidades dispares (-25 pts) | Conexión estable o misma IP doméstica (+10 pts) |
| **7. Cadencia** | Intervalo $\Delta t$ entre intentos | $\Delta t < 60\text{ s}$ en $\ge 3$ intentos (Card testing: -30 pts) | Intervalos humanos (> 2 min entre intentos: +10 pts) |

---

## ⏱️ Algoritmo de Cadencia Temporal ($\Delta t$)

Dada una serie cronológica de pedidos vinculados $\{O_1, O_2, \dots, O_n\}$ ordenados por fecha ascendente:
$$\Delta t_i = \text{created\_at}(O_{i+1}) - \text{created\_at}(O_i)$$

1. **Tiempo Mínimo ($\min \Delta t$):**
   - Si $\min \Delta t < 60\text{ segundos}$ en múltiples intentos, se activa la bandera de **Ráfaga Automatizada (Card Testing)**.
2. **Tiempo Promedio ($\text{avg } \Delta t$):**
   - Determina el patrón del comprador:
     - $< 2 \text{ min}$: Atacante con script o cliente presa del pánico.
     - $5 - 60 \text{ min}$: Comportamiento humano típico intentando cambiar de pasarela (de Redsys a Bizum o Paga Fraccionado).
     - $> 24 \text{ horas}$: Reintento en días posteriores.

---

## 📊 Matriz de Clasificación de Riesgo

$$\text{Puntuación Final} = \text{Score Base (50)} + \sum \text{Bonificaciones} - \sum \text{Penalizaciones}$$
$$\text{Trust Score} = \max(0, \min(100, \text{Puntuación Final}))$$

- **`LOW` (Riesgo Bajo / Confianza $\ge 70\%$):**
  - Identidad coherente (mismo DNI, nombre y teléfono).
  - Candidato claro para **Rescate Comercial**.
- **`MEDIUM` (Riesgo Medio / Confianza $45\% - 69\%$):**
  - Pequeñas discrepancias (ej. cambio de teléfono o variación en nombre de empresa).
  - Requiere verificación telefónica manual antes de enviar.
- **`HIGH` (Riesgo Alto / Confianza $< 45\%$):**
  - Múltiples identidades en la misma IP, múltiples tarjetas denegadas en ráfaga $< 60$s.
  - Bloqueo preventivo recomendado.

