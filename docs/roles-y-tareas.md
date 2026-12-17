# Roles y tareas · Studia-IA

**Actualizado:** 30/11/2026 (v0.1 · demo del 14 dic)

> ⚠️ **Este es el reparto de la demo del 14.** La v0.1 prioriza el recorrido de
> la demo (4 pasos) y los huecos de rúbrica, **no** el refactor del código ni
> las funciones nuevas (copiloto, RAG, etc. están en `docs/roadmap.md`).

---

## 1) Qué ha cambiado

- **Carles** (antes: calendar + schedule) → **ahora:** tareas + calendario + horario. Se queda con el paso 2 del recorrido (crear tarea/examen), que es donde está el músculo de la app.
- **Joan** (sin cambios): pomodoro + progreso → paso 4 del recorrido.
- **Alex** (antes: tasks/subjects/social/premium) → **ahora:** entrega, UI, tests y documentación de la rúbrica. Su pieza es la que más **nota** aporta.
- **Héctor:** sigue con core (`index.html`, `main.js`, `core/`, `ai.js`, `dashboard.js`) + Supabase + arquitectura.

---

## 2) Reparto actual · Rol → Módulos → Objetivo de rúbrica → Pieza en la demo

### 🧑‍💻 Héctor · Coordinación, núcleo, Supabase y Luna

**Rama:** `hector`

**Módulos:** `index.html`, `assets/js/main.js`, `assets/js/core/*`, `assets/js/modules/ai.js`, `assets/js/modules/dashboard.js`, `supabase/`, `sql/`.

**Objetivo en la rúbrica:**
- **Demo en vivo (25):** pasos 1 y 3 del recorrido (login + Luna proactiva).
- **Base técnica (15):** `.env.example`, `config.js`, `arquitectura.md`, proteger `main`.
- **Tu parte (20):** PR de arquitectura + Supabase, explicar la anon key pública y el RLS.

**Tareas de la v0.1 (issues):**

| Issue | Qué hace | Revisa |
|---|---|---|
| **P1** | Paso 1 del recorrido: panel con racha y objetivo, que se vea vivo | Alex |
| **P3** | Luna proactiva con datos de Juan (su examen, sus tareas, su racha) | Joan |
| **D3** | `docs/arquitectura.md`: flujo real frontend → Supabase → Edge Function → Netlify | Alex |
| **D5** | `.env.example` + `assets/js/config.js` (URL + anon key comentadas, sin clave real) | Alex |
| **C1** | Proteger `main` (PR + 1 revisión + CI) | Alex |

**Para su defensa:** "Seguridad no es esconder la anon key (es pública); está en RLS: solo ves tus filas. La clave real de Groq vive en Secrets, y la Edge Function valida tu JWT antes de llamar a Groq."

---

### 🧑‍💻 Carles · Tareas, eventos y calendario

**Rama:** `carles`

**Módulos:** `assets/js/modules/tasks.js`, `assets/js/modules/calendar.js`, `assets/js/modules/schedule.js`.

**Objetivo en la rúbrica:**
- **Demo en vivo (25):** paso 2 del recorrido → crear tarea + examen, **que se guarde de verdad** (recarga y sigue).
- **Base técnica (15):** datos de demo que carguen con un botón/script (Juan no está para rellenar formularios delante del profe).

**Tareas de la v0.1 (issues):**

| Issue | Qué hace | Revisa |
|---|---|---|
| **P2** | Crear tarea + examen (recorrido paso 2) funcionando de punta a punta | Alex |
| **S1** | Botón/script "Cargar datos de Juan" (3 tareas, 2 exámenes, 1 para mañana) | Héctor |
| **UX2** | Estados vacíos claros en tareas y calendario ("No hay nada. Crear X") | Alex |
| **R4** | Recorte: decidir qué NO entra (Google Calendar, sync) | Héctor |

**Para su defensa:** "Este módulo guarda en la tabla `state` (RLS) de Supabase: recargamos y sigue. Los datos de Juan se cargan con un script para no rellenar formularios en vivo."

---

### 🧑‍💻 Joan · Estudio (pomodoro), progreso y racha

**Rama:** `joan`

**Módulos:** `assets/js/modules/study.js`, `assets/js/modules/progress.js`.

**Objetivo en la rúbrica:**
- **Demo en vivo (25):** paso 4 del recorrido → pomodoro que se ve terminado y **sube racha/progreso**.
- **Validación (10):** un cliente real prueba su pieza y lo que dice, va en `docs/entrevistas/`.

**Tareas de la v0.1 (issues):**

| Issue | Qué hace | Revisa |
|---|---|---|
| **P4** | Pomodoro: arrancar, terminar y **que la racha se vea arriba** | Carles |
| **J2** | Feedback visible al terminar pomodoro (confeti/toast) | Alex |
| **V2** | Entrevista de validación documentada (qué hizo, dónde se atascó) | Héctor |
| **R4** | Recorte: qué NO entra (gráficos avanzados, metas) | Héctor |

**Para su defensa:** "El pomodoro se persiste en el blob `state` con RLS: si recargo la página a mitad, sigue. El `addSession` actualiza racha, XP y la estadística diaria."

---

### 🧑‍💻 Alex · Entrega, UI, tests y documentación

**Rama:** `alex`

**Módulos:** `tests/`, `.github/`, `docs/`, `README.md`, `assets/js/modules/premium.js`, `.gitignore`.

**Objetivo en la rúbrica:** es **la persona que más nota mueve**:
- **Lo prometido vs hecho (10):** `docs/demo.md` con tabla honesta.
- **Base técnica (15):** README al día, URL de producción, cómo arrancar.
- **Calidad (10):** **test E2E en GitHub Actions** del recorrido, plantilla de PR, comentarios reales.
- **Validación (10):** coordinación de los 2 clientes externos.

**Tareas de la v0.1 (issues):**

| Issue | Qué hace | Revisa |
|---|---|---|
| **D1** | `docs/demo.md`: guion 4 pasos + tabla hecho/simulado/pendiente + plan B | Héctor |
| **D2** | `docs/decisiones.md` 004: qué entra, qué se simula, qué se recorta, con fecha y motivo | Héctor |
| **D4** | README al día: URL, cómo arrancar (local + Netlify), requisitos | Joan |
| **C2** | Plantilla de PR con casillas (recorrido probado, check verde, móvil) | Héctor |
| **C3** | **Test E2E del recorrido principal en GitHub Actions** (Puppeteer o Playwright) | Héctor |
| **C4** | `netlify.toml` + documentar "publicar al fusionar" | Héctor |
| **V1/V3** | Coordinar las 2 validaciones + README v2 refleja lo que dijeron | Equipo |

**Para su defensa:** "Cada PR se revisa por otra persona con comentario real; el test E2E del recorrido (login → tarea → Luna → pomodoro → recarga) corre en CI con cada PR. Si algo roto pasa, no llega a `main`."

---

## 3) Misiones concretas en las 2 semanas

| Día | Qué tiene que estar | Quién |
|---|---|---|
| **Hoy 30 nov** | Recorrido + issues + milestone + rama de cada uno creada | Todos |
| **Jueves 3 dic** | Esqueleto del recorrido funcionando en `main` | Héctor |
| **Semana puente** | 2 clientes probados, PRs en revisión | Alex coordina |
| **Domingo 13 dic** | Todo lo que se enseña, en `main`, y `docs/demo.md` final | Alex |
| **Lunes 14 dic** | Demo + defensa individual | Todos |

---

## 4) Qué NO entra estas 2 semanas (recorte)

Esto está apuntado en `docs/roadmap.md` para el **sprint siguiente**, pero **no toca ahora**:

- Refactor de `main.js` (god file).
- Unificar la fuente del plan (`profile.plan` del blob vs `profiles.plan` de Supabase).
- Quitar el modo demo / `seed.js`.
- Gating real por plan (Free/Premium).
- RAG (Luna con apuntes).
- Calendario Google/Outlook (CalDAV/iCal).
- Panel de administración.
- Pagos reales (Stripe).

---

## 5) Cómo debe trabajar el agente de cada uno

**Si eres el agente de Carles, Joan o Alex:** **lee `docs/proceso-demo-14.md`**
antes de tocar nada. Ahí están los comandos exactos, las reglas y un ejemplo.

Cuando el agente abra el repo, **leed esta sección entera antes de nada**:

1. **Identifica tu rol** (Héctor, Carles, Joan o Alex).
2. **Lee `AGENTS.md` + `docs/roadmap.md`** (las issues del milestone son las que te asignan).
3. **Solo tocas los archivos de tu sección.** Lo de otro → Issue o PR, pero no lo toques.
4. **Antes de proponer commit:** `node tools/check.js` verde + `tests.html` (si tocas `core/`).
5. **Nada a `main` directo:** siempre rama → PR → otra persona revisa.
6. **En el PR explica:** qué hace, por qué así, y **qué hizo la IA vs qué decidiste tú** (esto se pregunta el 14).

---

## 6) Publicación

- **Repositorio:** `https://github.com/Studia-IA/Studia-IA`
- **URL de producción (la que se enseña el 14):** <https://studia-ai.netlify.app> ([versión comprobada](../README.md#aplicación-pública)).
- **Panel de Netlify:** <https://app.netlify.com/projects/studia-ai> (acceso: equipo).
- **Supabase:** `https://supabase.com/dashboard/project/naiedtswuyrlcxorztlo` (RLS + Edge Functions + Secrets).

> **Nota:** compraremos dominio propio (`studia-ia.com` en **Cloudflare Registrar**, ~9 €) en la semana del 7-11 si da tiempo. **Netlify se queda** (es quien nos da la URL HTTPS + publicar al fusionar).
