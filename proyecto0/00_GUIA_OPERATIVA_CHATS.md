# Guía Operativa: Cómo Trabajar con Antigravity sin Perder Contexto

La IA pierde contexto por dos motivos: **chats demasiado largos** y **pedir varias islas a la vez**. Si sigues esta rutina, cualquier chat nuevo rendirá como si llevara semanas en el proyecto.

---

## 0. Preparar la Carpeta Nueva (Solo el Día 1)

Al abrir una carpeta nueva desde cero en Antigravity IDE, el agente **solo ve lo que hay dentro de esa carpeta**. Antes del primer chat, ejecuta estos comandos (PowerShell) desde la carpeta nueva:

```powershell
$SRC = "C:\Users\LeoDo\Documents\antigravity\1.Proyectos\06-Apps\endtropia-hub"

Copy-Item -Recurse "$SRC\proyecto0" .\proyecto0
Copy-Item -Recurse "$SRC\wordpress" .\wordpress
Copy-Item -Recurse "$SRC\doc_mirakl" .\doc_mirakl
Copy-Item -Recurse "$SRC\doc_shein" .\doc_shein
Copy-Item -Recurse "$SRC\doc_temu" .\doc_temu
Copy-Item -Recurse "$SRC\flujos" .\flujos

# Referencia temporal de lógica pura, tipos, BD e infra para portar fase a fase (excluir en tsconfig.json y borrar al terminar Fase 6)
New-Item -ItemType Directory -Force .\_ref, .\scripts | Out-Null
Copy-Item -Recurse "$SRC\src\lib" .\_ref\lib
Copy-Item -Recurse "$SRC\src\types" .\_ref\types
Copy-Item -Recurse "$SRC\migrations" .\_ref\migrations
Copy-Item "$SRC\.env.example", "$SRC\Dockerfile", "$SRC\docker-compose.yml", "$SRC\next.config.mjs" .\_ref\ -Force
Copy-Item "$SRC\scripts\db-migrate.mjs" .\scripts\db-migrate.mjs -Force
```

> **Regla importante:** `wordpress/endtropia-woo-connector.php` ya está en su versión definitiva (*Zero-Overhead v3.6.1*); **no se reescribe**, se usa directo. Y en Fase 0 asegúrate de excluir `_ref` en `tsconfig.json` y `.graphifyignore`.

---

## 1. Regla de Oro: 1 Chat = 1 Fase o 1 Isla

* **Nunca** mezcles en el mismo chat: *"arregla el dashboard, añade Wallapop y rediseña el menú"*.
* **Ciclo limpio:**
  1. Abres chat nuevo.
  2. Pegas el prompt de **una sola fase o isla** (de [03_PROMPTS_POR_FASES.md](./03_PROMPTS_POR_FASES.md)).
  3. La IA lee `AGENTS.md` + `MEMORY.md` + `README.md` de la isla + `graphify-out/GRAPH_REPORT.md` en el primer turno.
  4. Implementa, pasa `npm run check`, actualiza docs + grafo y se detiene.
  5. Revisas, haces `git push` y **cierras ese chat**. El siguiente bloque va en un chat nuevo.

---

## 2. Qué Comandos y Skills Usar en Cada Momento

| Situación | Qué escribir en el chat | Por qué |
| :--- | :--- | :--- |
| Arrancar una fase nueva o cambio grande | `/plan` + tu objetivo | Obliga a acordar arquitectura y archivos antes de tocar código. |
| Dudas de diseño o reglas de negocio | `/grill-me` | La IA te entrevista rápido para cerrar ambigüedades antes de programar. |
| Fase grande que toca BD + API + UI + Tests | `/teamwork [skip-interview]` (si el prompt ya está cerrado) | Divide trabajo y pasa auditor/revisor independiente al final. |
| El chat ya lleva muchos turnos | `/compact` | Comprime el historial manteniendo decisiones sin saturar la ventana. |
| La IA se ha equivocado o has resuelto un lío | `/learn` | Persiste la corrección para futuros chats. |
| Al terminar cualquier isla | Pedir *"cierra la fase según AGENTS.md"* | Garantiza tests, límite de 300 líneas, `README.md` y `graphify update .`. |

---

## 3. Cómo Empezar un Chat Nuevo (Plantilla Copy-Paste)

Cuando abras un chat nuevo en Antigravity IDE, pega esto al inicio:

```text
Lee AGENTS.md, MEMORY.md, graphify-out/GRAPH_REPORT.md y el README.md de la isla que vamos a tocar.
Hoy trabajamos ÚNICAMENTE en: [NOMBRE DE LA ISLA / FASE].
No modifiques islas ajenas salvo que el contrato lo exija. Al terminar ejecuta npm run check, actualiza docs y graphify, y para antes de hacer push.
```

---

## 4. Checklist Rápido Antes de Aprobar un Trabajo de la IA

Antes de decir *"haz push"*, exige ver estos 4 datos reales (no de memoria):
1. **`npm run check` en verde (código `0`):** `typecheck` + `lint` + `node --test` + `build`.
2. **Límite de líneas:** ningún archivo nuevo/tocado en `src/` supera `300` líneas.
3. **Aislamiento:** los módulos protegidos (`Rendimiento`, `Operaciones`, `Catálogo`, `PcComponentes`, `Idealo`) siguen pasando sus tests sin cambios no autorizados.
4. **Seguridad:** cero claves reales en código/migraciones, RLS activo en tablas nuevas y `enabled = false` por defecto en nuevos módulos.
