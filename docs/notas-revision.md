# Notas de revisión · Studia-IA

Héctor revisa lo que llega a `main` y deja aquí lo que falta o se puede mejorar.
**Cada persona lee solo su sección** antes de empezar. Si no aparece tu nombre,
no tienes nada pendiente.

Última revisión: tras el PR #4 de Carles (versión 0.3.1).

---

## Carles · Calendario y Horario

**Verificado y correcto (no rehacer):**
- Horario `L–D`: cabecera y columnas quedan alineadas al píxel (7/7).
- Botones de editar/eliminar a 36 px en móvil: correcto.
- Estado vacío de la agenda: el botón "Añadir evento" funciona.

**Pendiente / fallos:**
> ⚠️ **Acción inmediata para tu agente (Carles)**: ejecuta primero
> `git checkout carles && git merge main`. `main` ya trae el arreglo de
> `core/ui.js` (versión 0.3.2). **Sin eso no sigas**: el botón "Eliminar
> evento" solo funciona en tu rama después de traer `main`. Después aplica
> los dos ajustes siguientes y abre PR.
- [ ] Con `main` ya fusionado, **tu botón de eliminar funciona tal cual**
      (verificado en local y en producción). Aun así, limpia el apaño: quita
      el `onOpen` de `openEventForm` y pasa el botón con
      `ui.formModal({ ..., beforeBody: barraConBotonEliminar, ... })`, que es
      la forma estable.
- [ ] `removeEvent(e)` desde la lista de eventos deja el modal de edición
      abierto encima (el `refresh()` pasa antes de que se resuelva el
      confirm). Añade `ui.closeAllModals()` dentro del `.then()`, justo antes
      de `store.remove(...)`, y quita el parámetro `modalApi` (ya no hace
      falta).
- [ ] El botón de "Añadir evento" solo está en el estado vacío de la agenda;
      en móvil el panel del día queda con "Sin eventos este día." sin botón
      (a 390 px el calendario es de puntos y no se ve). Añádelo también ahí.
- [ ] Mensajes de commit **en español** (lo pide `AGENTS.md`).

---

> **Nota de Héctor (IA real Groq, 0.4.x):** he fusionado `main` en mi rama y he
> probado el merge con tu rama `carles`: **sin conflictos** en git. Como el merge
> toca ficheros compartidos (`base.css`, `layout.css`, `views.css`, `main.js`,
> `index.html`, `tests.html`, `package.json`), al abrir tu PR hacia `main` mira
> que el CI (`tools/check.js`) salga en verde; si algo de mi parte te pisa una
> norma que tú cambiaste, dímelo y lo hablamos antes de fusionar.


## Alex · Tareas, Asignaturas, Comunidad y Premium

**Verificado y correcto (no rehacer):**
- Filtro por prioridad: funciona (oculta las demás prioridades).
- Posponer vencida 7 días: funciona y actualiza la fecha.
- Guard `inited`: evita suscriptores duplicados al volver a la vista.
- Selector `.segmented.task-filters`, `aria-label` del select de prioridad y
  `premium.js` en modo creadores: **arreglado y comprobado**. Nada pendiente
  de la revisión anterior.

**Siguiente paso (lo que toca ahora):**
- [ ] Antes de nada: `git checkout alex && git merge main` (así tienes el
      arreglo de `core/ui.js` de la 0.3.2 y sigues las reglas de ramas).
- [ ] Quedan vistas de tu rol sin revisar: `subjects.js` (asignaturas y
      apuntes) y `social.js` (foro, me gusta, respuestas). Revisa estados
      vacíos y que en móvil (360/390 px) no se descuadre nada.
- [ ] En la PR de cada mejora, cuenta en 2 líneas qué hace (para revisarla
      rápido).

---

## Joan · Estudio y Progreso

**Estado:** la rama `joan` todavía no tiene commits propios.

**Para empezar:**
- [ ] `git checkout main && git pull` y luego `git checkout joan`.
- [ ] `git merge main` para traer los últimos cambios (tareas, calendario...).
- [ ] Empieza por lo de `docs/roles-y-tareas.md`: pomodoro (arrancar, pausar,
      recargar, cerrar pestaña) y estados con 0 sesiones en `progress.js`.
- [ ] Prueba el pomodoro en un móvil real o en DevTools a 390 px.

---

## General

- Antes de cada push: `node tools/check.js` en verde.
- Si tocas `core/`: abre además `tests.html` y confirma que pasa.
- Al abrir un PR, avisa a Héctor. No fusiones tú a `main`.
- No toques archivos de otra persona: si hace falta un cambio ahí, avisa.

---

## Propuesta para Joan (J4, tras cerrar #57) — Héctor, 4/12

El confeti de la #54 ya cumple la J2. Si quieres cerrar también **J4 (feedback
visible)** sin tocar nada de mi zona, dos líneas en `assets/js/main.js`, dentro
del `op.then(...)` del formulario de login (busca `mode === 'up'`):

```js
if (ui.toast) ui.toast('Cuenta creada: bienvenido a Studia-IA', 'success');
```

Justo debajo del bloque `if (needsConfirm) { ... return; }`. Es el único sitio
donde el alta nueva no daba ninguna señal (ahora mismo la app solo "aparece").
Lo probé en la rama `hector-toasts-j4` (check verde); no la fusiono yo para que
no parezca que te meto en tu tarea: dime si la quieres en un PR tuyo o la abro
yo como J4 delegada. Tú decides la autoría.

---

## Checklist de la mañana · demo/entrega 14/12 — revisado por el agente de Héctor

> **Antes de abrir el campus.** Todo en verde el 14/12 a las 15:40 salvo lo
> marcado con ⚠️, que requiere 2 minutos de acción humana.

- [x] **`main` al día**: todo lo enseñable fusionado (fix #19, guard del login,
  horario, fix #68 del modal, 4 fichas de entrevista, síntesis V3 con el tour
  M1b, README con E2E). `origin/hector` = `origin/main`.
- [x] **CI**: `check` + `e2e-mvp` 38/38 en el último commit de `main`
  (`e36bbeb`) y en todos los merges del día.
- [x] **Rúbrica — proceso**: `main` protegida, 10+ PRs revisados con comentario
  real (nunca "LGTM"), plantilla rellena, commits en español con `feat/fix(zona)`.
- [x] **Rúbrica — validación**: 4 entrevistas externas documentadas +
  `SINTESIS-VALIDACION.md` con patrones y mejora M1b.
- [x] **Rúbrica — entrega**: README (URL, cómo arrancar, CI), `demo.md`,
  `decisiones.md` 004, `arquitectura.md`, `.env.example` + `config.js`.
- [ ] ⚠️ **REDEPLOY MANUAL DE NETLIFY (crítico, 2 min)**: el sitio público
  `https://studia-ai.netlify.app` sigue sirviendo la versión **0.5.11** (deploy
  congelado en `04bd9c9`, del 3/12): el webhook de GitHub→Netlify dejó de
  desencadenar builds y el token de API del equipo está expirado
  (`updated_at 14/12 15:52`). **Acción:** ir a
  https://app.netlify.com/projects/studia-ai → *Deploys* → **Trigger deploy**
  → *Clear cache and deploy site*. Esperar ~1 min y confirmar que la home
  muestra `app-version 0.5.16`. **Hacedlo ya aunque no seáis de la demo**:
  la URL que se enseña es esa.
- [ ] ⚠️ **Regrabar el Plan B**: la grabación de contingencia (si existe)
  corresponde a una versión vieja; con el redeploy, grabar el recorrido de
  nuevo en 5 min (login → tarea/examen → Luna → pomodoro de 1 min).
- [ ] **Pendientísimo de 1 línea**: activar en Branch protection de `main`
  los checks obligatorios `check` y `Recorrido E2E del MVP` (C1/C3 los puntúa
  y aún no están marcados como obligatorios).
- [ ] **Ensayo cronometrado** con la cuenta de demo creada HOY (los de pruebas
  se borraron; email-confirmation off, límite 2 signup/hora).

## Estado del proyecto · véspera de la sesión del 4/12 (tardor) — Héctor

> **Esto es lo que debe leer primero cualquier agente que abra una conversación
> nueva el 5/12 o después.** Resume dónde estamos y qué queda. La rúbrica manda
> (pesos en `docs/roadmap.md`).

### Lo que ya está cerrado y en verde (no reabrir)

- **Persistencia Supabase real**: fix #53 (PR #58) → login escribe en la tabla
  `state` y otro dispositivo lo lee. Comprobado con dos Chrome. Netlify
  (#51/#59) funciona: `https://studia-ai.netlify.app` sirve la app al fusionar
  a `main` (¡con «ai»! la de «ia» es otra web; no la toquéis).
- **CI**: `check` + **E2E del recorrido 38/38** en cada push (job `e2e-mvp` de
  la #55; requiere servir la copia con `ARNES_WWW`, no `ARNES_ROOT` →
  corregido). `tests.html` 21/21.
- **Paso 4 de la demo**: confeti (respeta `prefers-reduced-motion`) + tarjeta
  "Hoy" con objetivo diario (#54 de Joan, fusionada).
- **Horario del Carles**: madrugada (`endNextDay`), selector de hora nativo y
  flechas circulares: en la rama `hector` (merge `05cfaae`) y en el PR #66,
  pendientes solo de fusión. Fix del revisor: la casilla se comparaba con
  `f.value` en vez de `f.name` (arreglado).
- **#19 core**: `removeSession` ya descuenta XP/racha (el diálogo lo prometía)
  y `daysWithoutStudy` usa `minutesOn`. Con test nuevo.
- **Bug del login invisible**: `updateChrome()` reventaba sin estado y no se
  pintaba la pantalla de acceso. Arreglado (guard en `hector`/PR #65, 0.5.15).
- **Documentación de entrega**: README (#47), plantilla de PR (#48), decisiones
  004 (#44), protocolo de entrevistas (#56), ensayo del 3/12 registrado en
  `docs/demo.md`. Cuentas de prueba Supabase borradas.
- **Branques**: neteja feta (20 → 6). Activar *Settings → Automatically delete
  head branches* en GitHub.
- **Entrevista ATG (13/12)**: primera sesión externa REAL documentada (PR #77 de
  Carles, corregido y fusionado por Héctor el 14: URL de producción, formato y
  índice de sesiones). 1 de 4 fichas del finde. Pendientes: Joan, Héctor y Alex.
- **Fix #68 corregido de verdad (v0.5.16, PR #71)**: el modal de recuperación
  quedaba tapado por el login (`z-index` del modal 100 vs login 480).
  `.modal-backdrop` pasa a 600. Probado con el arnés: 10/10 la recuperación
  (test nuevo), E2E 38/38 sin regresión. Pendiente solo de la aprobación final
  de Alex tras la preview (email real de recuperación).
- **Horario de Carles (PR #69) y README E2E de Alex (PR #70)**: fusionados el 10
  con CI en verde. Branch protection de `main`: pendientes de marcar `check` y
  `e2e-mvp` como obligatorios (tarea de Héctor en Settings).

### Pendientes (por orden de nota)

1. **#Validación 10 pts (V1/V2, issues #33/#46)** — **lo único que separa del
   Excelente**: dos clientes externos usando la app desde la URL buena, fichas
   en `docs/entrevistas/` con `PLANTILLA.md`. Protocolo listo (#56). Hacer
   antes del 12/12. **Todo el equipo.**
2. ~~**#65 (hector, versió 0.5.15)**~~ ✅ **FUSIONADO** (6bba339): incluye fix #19
   (removeSession descuenta XP/racha) + guard del login (#65) + merge de #66
   (horario de Carles). Versión 0.5.15 en main.
3. ~~**#66 (carles)**~~ ✅ **FUSIONADO** (contenido dentro de #65).
4. **#67 (joan)** ⚠️ **Revisado el 10/12: NO FUSIONAR** — base vieja (merge-base
   `c4a8d7f`). Los 3 commits son buenos (fichas de entrevistas + checklist del
   ensayo paso 4), pero la rama está muy detrás. Joan debe
   `git merge origin/main` y subir versión. Si no lo hace antes del 12: cerrar
   y hacer cherry-pick de `f5e2858 8237991 ecbb044` a main.
5. **#68 (hector)** ✅ **Resuelto el 10/12**: el código era correcto (análisis en
   `docs/analisis-issue-68.md`). El fallo era configuración de Supabase (URLs de
   redirección), ya arreglada. **PR #71** abierto y en verde, pendiente de la
   aprobación de Alex.
6. ~~**#69 (carles)**~~ ✅ **FUSIONADO** (2b38584).
7. ~~**#70 (alex)**~~ ✅ **FUSIONADO** (67ebb4a). **Acción para Héctor:** marcar
   `check` y `e2e-mvp` como obligatorias en Branch protection de `main`.
8. **Assaig del recorregut a la URL de producció** (12-13/12): obrir
   `https://studia-ai.netlify.app`, fer els 4 passos i registrar-ho a
   `docs/demo.md` com a "assaig del 13". Pendient només açò: mai s'ha fet el
   recorregut sencer en la URL pública.
9. **Presentació (10 pts)**: guionista i xifres reals (12-14 €/mes, plans).
   Alex + Héctor. Plan B per si la xarxa falla el dia 14 (mode local +
   `tools/cargar-datos-juan.js`).

### Dites tècniques que un agent nou ha de saber

- Versió actual en `hector`: **0.5.15** (tots 4 llocs). La propera pujada:
  0.5.16. `check.js` la vigila.
- El servidor del arnés: `node tools/arnes/serve.js <port>` serveix l'arrel del
  repo; per servir la copia del arnés cal `ARNES_ROOT=<copia>` (o ARNES_WWW
  segons qui ho munti). El CI usa la copia de `/tmp/opencode/arnes/www`.
- Comptes de demo per a entrevistes/assaig: **crear nous** (els de proves
  estan esborrats). La confirmació d'email està desactivada (free tier, límit
  de 2/signup/hora).
- Puppeteer: perfil d'usuari **nou per pestanya** (sessions Supabase es
  pegan si comparteixen `userDataDir`); el botó del modal de `formModal`
  només respon a `dispatchEvent(new MouseEvent('click',{bubbles:true}))` en
  el mode `evaluate` (quirk conegut del headless).
- La taula `state` usa upsert amb `?on_conflict=user_id` (SDK). Un curl amb
  `Prefer: merge-duplicates` sense la query dona un 401 confús: no és un
  problema de RLS, és la query.

**Demo: dilluns 14/12. Objectiu: tots els "Excelente".**
