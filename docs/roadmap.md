# Hoja de ruta · v0.1 · demo del 14 de diciembre

**Entrega:** domingo **13 dic** 23:59 · **Demo:** lunes **14 dic**
**Objetivo:** la máxima nota en todos los criterios de la rúbrica.

---

## El recorrido de la demo (4 pasos, reales)

**Cliente:** *Juan*, 19 años, ciclo de Mecánica. Procrastina, no sabe por dónde
empezar a estudiar, y se agobia antes de abrir los apuntes.

1. **Entra** → Juan abre la URL → **Panel** con su racha y objetivo. *(Login real con Supabase.)*
2. **Crea** → una **tarea** y un **examen** que ya tiene → se guardan (recargamos: siguen). *(Recorre Supabase con RLS.)*
3. **Pregunta a Luna** → "¿Qué hago esta semana?" → Luna usa SUS datos reales. *(Diferencial del producto.)*
4. **Estudia** → lanza un **pomodoro** → al terminar sube la **racha/progreso**. *(Cierre del ciclo.)*

**Simulado (se dice en voz alta):** el pago Premium → botón "Mejorar a Premium"
con "próximamente". La sesión 4 lo permite explícitamente.

**Fuera (se dice que falta):** RAG sobre apuntes, calendario Google/Outlook,
panel de administración.

**Plan B:** si falla la red o Supabase, la demo sale igual en local (XAMPP) y
Luna tiene su modo sin conexión.

---

## Criterios de la rúbrica → tareas concretas

| Criterio (peso) | Qué falta para el **Excelente** | Responsable |
|---|---|---|
| **Demo en vivo** (25) | Alguien de fuera completa el recorrido desde URL HTTPS | Alex coordina |
| **Lo prometido vs hecho** (10) | `docs/demo.md` con tabla + `decisiones.md` 004 fechado | Alex |
| **Base técnica** (15) | `.env.example` + `config.js` + `arquitectura.md` + datos demo | Héctor / Carles |
| **Calidad** (10) | PR revisado + plantilla + **test E2E en CI** del recorrido | Alex |
| **Validación** (10) | **2 clientes** de fuera prueban la 0.1 → `docs/entrevistas/` | Todo el equipo |
| **Presentación** (10) | Guion + números (12-14 €/mes, 3 suscriptores) + plan B | Héctor + Alex |
| **Tu parte y defensa** (20) | Un PR propio por persona + explicar qué hizo la IA | Cada uno |

---

## Issues del milestone `v0.1 · demo 14 dic`

Cada una es una historia de usuario + casillas "Hecho cuando". **Reviso:** otra persona del equipo. **Fusiona:** solo por PR revisado.

### Pasos del recorrido

- **P1 · Paso 1: panel con racha y objetivo de Juan** (Héctor / revisa Alex)
- **P2 · Paso 2: crear tarea y examen, y que se guarden** (Carles / revisa Alex)
- **P3 · Paso 3: Luna proactiva con datos de Juan** (Héctor / revisa Joan)
- **P4 · Paso 4: pomodoro → racha y progreso visibles** (Joan / revisa Carles)

### Documentación de entrega (crítico: sin esto no nos corrigen)

- **D1 · `docs/demo.md`: guion + tabla hecho/simulado/pendiente + plan B** (Alex / revisa Héctor)
- **D2 · `docs/decisiones.md` 004: alcance de la 0.1, con fecha y motivo** (Alex / revisa Héctor)
- **D3 · `docs/arquitectura.md`: flujo real (frontend → Supabase → Edge Function)** (Héctor / revisa Alex)
- **D4 · README al día: URL, cómo arrancar, requisitos** (Alex / revisa Joan)
- **D5 · `.env.example` + `assets/js/config.js`: URL y anon key comentadas** (Héctor / revisa Alex)

### Proceso y calidad (la rúbrica puntúa "cómo trabajáis")

- **C1 · Proteger `main`** (PR obligatorio + 1 revisión + CI en verde) (Héctor)
- **C2 · Plantilla de PR** con casillas (recorrido probado, check verde, móvil) (Alex / revisa Héctor)
- **C3 · Test E2E del recorrido en GitHub Actions** (Alex / revisa Héctor)
- **C4 · `netlify.toml`** (opcional; el "publicar al fusionar" ya lo hace Netlify) (Alex)

### Validación (10 puntos fáciles si lo hacemos pronto)

- **V1 · Cerrar 2 clientes de fuera** con fecha esta semana (todo el equipo)
- **V2 · `docs/entrevistas/` completas**: qué hizo, dónde se atascó, qué dijo (Joan + Carles)
- **V3 · README v2**: qué cambia por lo que dijeron los clientes (Alex)

### Datos de demo

- **S1 · Script o botón "Cargar datos de Juan"** (3 tareas + 2 exámenes, uno mañana) (Carles / revisa Héctor)

---

## Orden temporal recomendado

### Hoy (lunes 30 nov)
- Cerrar el recorrido de la demo con el equipo (4 cascos, 20 min).
- **Alex:** crear `docs/demo.md` con guion + tabla.
- **Héctor:** crear `docs/arquitectura.md` + `.env.example` + `config.js` + rama `feature/reparto-v0.1` con el reparto.
- **Héctor:** crear el milestone, las issues y proteger `main`.

### Jueves 3 dic (ensayo general)
- Cada persona, **su PR abierto** y en "En revisión".
- Ensayar el recorrido cronometrado (5 min exactos).
- Recortar lo que no esté funcionando.

### Semana del 7 al 11 dic (puente, una clase)
- Cerrar las issues pendientes.
- Validar con los 2 clientes (antes del domingo 13).
- Ajustes finales + `docs/demo.md` y `entrevistas/` al día.

### Domingo 13 dic · 23:59
- Subir al campus: URL del repo + URL de la demo.
- Que **todo lo que sale en la demo esté en `main`**.

### Lunes 14 dic
- Demo 5 min en vivo.
- Defensa individual de cada PR.

---

## Lo que NO entra en la v0.1 (recorte acordado)

Esto queda para el **sprint siguiente** (post-14 dic):

- Refactor de `main.js` (es deuda técnica, no puntúa ahora).
- Gating real Free/Premium.
- RAG (Luna con apuntes).
- Calendario Google/Outlook.
- Panel de administración.
- Pago real con Stripe.

---

## Reglas de estas 2 semanas (no negociables)

1. **Nada a `main` sin PR revisado.** Cada PR lo comenta otra persona con
   detalle real (no "LGTM").
2. **Un máximo de una issue "En marcha" por persona.** Mejor cerrar una que
   tener cinco a medias.
3. **Cada commit pasa `node tools/check.js` y, si toca el núcleo, `tests.html`.**
4. **La demo manda.** Si una tarea no está en el recorrido y no es de rúbrica,
   no entra estas 2 semanas.
5. **Se puede romper, pero no quedarse sin demo.** El esqueleto del recorrido
   tiene que andar en `main` **el jueves 3**, aunque esté feo.
