# Arquitectura · Studia-IA

Documento técnico que describe cómo está construido el producto y **por qué**.
Debe coincidir con el código: si algo cambia aquí, se actualiza (y viceversa).

---

## 1. Vista general

```
                     Navegador (cliente)
  ┌─────────────────────────────────────────────────────────────┐
  │  HTML + CSS + JavaScript vanilla (IIFE, window.Studia)      │
  │  · Sin build · sin framework · sin npm                       │
  │  · SDK Supabase por CDN (única dependencia externa)          │
  │                                                              │
  │  core/ (núcleo)   →   modules/ (una por vista)  →  router    │
  │  utils ui db store    dashboard calendar study    hash #/…    │
  │  auth config        tasks schedule subjects progress ai …     │
  └───────────────┬───────────────────────────┬─────────────────┘
                  │ anon key (pública)          │ JWT del usuario
                  ▼                             ▼
        ┌───────────────────┐        ┌────────────────────────┐
        │     SUPABASE      │        │  EDGE FUNCTION          │
        │  Auth · Postgres  │        │  luna-chat (Deno)       │
        │  RLS por usuario  │        │  valida JWT, llama Groq  │
        └───────────────────┘        └───────────┬─────────────┘
                                                  │ GROQ_API_KEY
                                                  ▼  (secreto, nunca en cliente)
                                        ┌───────────────────┐
                                        │  GROQ (IA real)    │
                                        │  gpt-oss-20b        │
                                        └───────────────────┘

   Publicación: Netlify (HTTPS, publicar al fusionar en main)
```

**Idea clave:** el cliente nunca ve la clave de la IA. Habla con Supabase con
la `anon key` (pública) y con la Edge Function con su JWT. La `service_role` y
la `GROQ_API_KEY` solo existen en el servidor (Supabase/Edge).

---

## 2. Frontend: cómo se organiza el código

Todo cuelga de `window.Studia` (IIFE, sin módulos ES). El orden de carga está
en `index.html`.

### Núcleo (`assets/js/core/`) — zona de Héctor

| Fichero | Responsabilidad |
|---|---|
| `utils.js` | Helpers de DOM (`h()`, `esc()`), fechas, formato. Nunca `innerHTML`. |
| `ui.js` | Modales, toasts, formularios, confirmaciones, popovers. |
| `config.js` | **URL + anon key de Supabase** (públicas, comentadas). |
| `auth.js` | Alta, login, sesión, `resetPassword`, `askLuna()`. SDK por CDN. |
| `db.js` | Persistencia. Interfaz `load/save/…` con adaptador **local** (localStorage) o **Supabase** (blob `state`). |
| `store.js` | Estado central, selectores derivados (racha, nivel, XP…), migraciones de esquema, copias de seguridad. |
| `router.js` | Rutas por hash `#/vista`. Pinta en `#appMain`. |

### Módulos (`assets/js/modules/`) — cada vista, una persona

`dashboard` (Héctor) · `ai` (Héctor) · `tasks` `calendar` `schedule` (Carles) ·
`subjects` `social` `premium` (antes Alex) · `study` `progress` (Joan).

Cada módulo se autoregistra:

```js
Studia.router.register('ai', { title, subtitle, render });
```

**Regla dura:** nadie toca un módulo que no es suyo; se pide por Issue/PR.

### Anti-XSS

`tools/check.js` **falla** si aparece `innerHTML`, `outerHTML`,
`insertAdjacentHTML`, `document.write` o `eval`. Todo el DOM se construye con
`U.h(tag, attrs, [hijos])` y texto escapado con `U.esc()`.

---

## 3. Datos: dónde y cómo se guardan

### Modelo actual: **un blob por usuario**

Toda la app (perfil, tareas, eventos, horario, sesiones, notas, foro, ajustes,
Luna, racha, XP) viaja como **un único JSON** en la tabla `state`:

```
state
 ├── user_id    uuid  → PK, FK a auth.users, ON DELETE CASCADE
 ├── data       jsonb → el estado completo (ver store.js · defaults())
 └── updated_at timestamptz
```

**Por qué un blob:** simplicidad, migración trivial y RLS trivial (una fila =
un usuario = "solo leo/scrivo la mía"). Es suficiente para el plan gratuito y
el tamaño real de un estudiante. Se partió en tablas solo si un día hace falta
consultar/hacer agregados SQL por tarea.

La forma del JSON vive en `store.js → defaults()` y tiene número de versión
(`SCHEMA_VERSION`) con función `migrate()` para no romper datos de versiones
anteriores.

### Otras tablas del esquema

```
auth.users      (Supabase Auth: id, email, user_metadata con name)
profiles        (user_id → role 'free|premium|admin', plan 'free|premium')
state           (user_id → data jsonb)   ← el blob de la app
```

`profiles` se crea **sola** con un trigger `on_auth_user_created` (role/plan
`free`). Los cambios de rol se hacen **a mano desde el panel**, no por API.

SQL completo: **`sql/supabase/01_esquema.sql`**.

### Row Level Security (RLS) — la seguridad de verdad

- Cada usuario solo `select` / `insert` / `update` de la fila `state` cuyo
  `user_id = auth.uid()`. Sin DELETE por API (borrar cuenta = cascade).
- `profiles`: cada usuario lee la suya; **nadie** puede actualizar `role`/`plan`
  por API. Solo se toca desde el panel de Supabase.

Eso significa que la `anon key` **puede ser pública sin riesgo**: aunque alguien
la robe, RLS solo le devuelve (o le deja escribir) su propia fila, si está
autenticado.

### Sincronía multi-dispositivo

Sin `realtime`. Cuando cambia la sesión (login/logout/otro dispositivo), la
app recarga el estado. Suficiente para este producto.

---

## 4. Autenticación y sesión

- **Email + contraseña** con **Supabase Auth**.
- Login **obligatorio** (la app ya no funciona con `file://`; solo por servidor:
  XAMPP en local, Netlify en producción).
- `auth.js` expone: `init()`, `user()`, `email()`, `name()`, `token()`,
  `signIn()`, `signUp(email, pass, name)`, `signOut()`, `resetPassword()`,
  `onChange()`, `askLuna()`.
- `signUp` guarda el nombre en `user_metadata` → aparece en la app y en el
  onboarding (autorellenado).
- **Recuperación de contraseña:** `resetPasswordForEmail` (login y Ajustes).
- **Sesión corrupta** en `localStorage`: `init()` tiene timeout + limpieza de
  las claves `sb-*` para no quedarse en "Cargando…".

---

## 5. Luna: la IA (el diferencial)

### Contrato (intercambiable sin tocar la vista)

`ai.js` define el motor con una interfaz simple:

```js
Studia.ai.setEngine({ name, ask(text, ctx, { signal }) })  // → Promise<{text}>
```

Con session → **motor `luna-chat`** (Edge Function). Sin session o si falla →
**motor local** (respuestas basadas en datos, sin conexión).

### Edge Function `luna-chat` (`supabase/functions/luna-chat/`)

Flujo:

1. **CORS**: solo `http://localhost` y `https://studia-ia.netlify.app`.
2. **Preflight OPTIONS** → 200 (con 204 + body Deno petaba: no mezclar).
3. **Valida el JWT** del cliente (`auth.getUser()`); sin usuario válido → 401.
4. Construye el `system prompt` con **el contexto** que manda el navegador
   (perfil, asignaturas, tareas abiertas, próximo examen, minutos de hoy,
   últimos mensajes).
5. Llama a **Groq** (`openai/gpt-oss-20b`) con `GROQ_API_KEY` de los Secrets,
   timeout, `AbortSignal` y reintentos de modelo.
6. Devuelve `{ text }` o `502 { error: 'luna_no_disponible' }`.

### Dónde vive cada clave

| Clave | Dónde | ¿En el repo? |
|---|---|---|
| Supabase URL + `anon key` | `assets/js/config.js` (pública, por diseño) | **Sí** |
| `GROQ_API_KEY` | Secrets de Supabase (Edge Function) | **No** |
| `service_role` | Solo panel/admin, jamás en cliente | **No** |

**Luna solo usa el contexto del usuario logado.** No ve ni puede ver datos de
otros (el frontend manda su contexto; RLS protege la base de datos).

---

## 6. Persistencia y flujo de guardado

`store.update()` → marca "sucio" → `db.save(state)` → adaptador activo:

- **Supabase** (producción, con sesión): `upsert` del blob `state` filtrando por
  `auth.uid()`. Encadenado para no solapar guardados.
- **Local** (sin sesión, pruebas): `localStorage` clave `studia.db.v1`.

El adaptador local se mantiene para `tests.html` y como modo de desarrollo.
Decisión de producto: **al logar por primera vez**, si había datos locales del
prototipo se suben **una sola vez** al blob de la nube (`migrateLegacy`).

---

## 7. Build, herramientas y verificación

| Herramienta | Para qué |
|---|---|
| `tools/check.js` | Sintaxis, rutas, versiones, iconos, anti-XSS. **Verde antes de cada commit.** |
| `tests.html` + `assets/js/tests.js` | 20 tests de núcleo (migraciones, backup, racha, nivel, pomodoro, IA) en el navegador. |
| `tools/arnes/*` (Joan) | Arnés de pruebas del pomodoro con Chrome headless. |
| `node tools/check.js` en GitHub Actions | CI en cada PR. |

No hay build: abrir `index.html` servido. `tools/check.js` corre con Node 20.

---

## 8. Publicación (Netlify)

- La app es **estática**: Netlify sirve el repo tal cual (sin build).
- Al fusionar en `main` → despliegue automático → **`https://studia-ia.netlify.app`** (HTTPS).
- El login de Supabase + la Edge Function funcionan igual en local y publicado
  (los `ALLOWED_ORIGINS` de la Edge aceptan ambos).
- Dominio propio (opcional, semana del 7-11): **Cloudflare Registrar** (~9 €)
  apuntando a Netlify, sin cambiar de hosting.

---

## 9. Decisiones de arquitectura (resumen)

1. **Vanilla JS, sin build ni framework** → cero dependencias de runtime, carga
   instantánea, funciona offline y en cualquier servidor.
2. **Un blob JSON por usuario** → más simple y suficiente; se parte si un día
   hace falta consultar SQL por tarea.
3. **RLS por usuario** → la `anon key` es pública, la seguridad no depende de
   esconderla.
4. **IA por Edge Function con Groq** → el navegador nunca ve la clave; la
   función valida el JWT y añade el contexto de estudio al system prompt.
5. **Netlify + Supabase en plan gratuito** → coste 0 €/mes hasta bastante uso
   (ver `docs/backend.md` para la comparación).
6. **Cada PR lo revisa otra persona** → la rúbrica lo pide y hace que la base
   `main` no se rompa.
