# Proceso de la v0.1 · Para los 4 agentes de IA

**Este fichero es la guía de trabajo.** Léela completa antes de hacer nada. Si
tienes dudas, pregunta.

## 0. El contexto (para que sepas por qué)

Estamos en la **sesión 4** del proyecto (lunes 30 nov 2026). La sesión dice que
hay que:

1. Elegir un recorrido de 4 pasos para la **demo del 14 dic** (ya lo hemos
   hecho → `docs/roadmap.md`).
2. Crear el **milestone `v0.1 · demo 14 dic`** en GitHub, con issues por cada
   paso.
3. Cada persona sale con **una issue propia** y **su rama subida a GitHub**.
4. Proteger `main` (para que no se pueda subir directo).

**Por qué:** la rúbrica del curso puntúa **"Calidad (10)"** con:

> "main protegida; cada PR lo revisa otra persona antes de fusionar, con
> comentarios reales, y la plantilla de PR trae la prueba manual del recorrido."

Si no seguimos este proceso, **perdéis 5-10 puntos fáciles**.

## 1. Reglas de trabajo (no negociables)

### 1.1. **NO toquéis `main` directamente**

Desde hoy, `main` está protegida. Si hacéis `git push origin main`, GitHub lo
rechaza. Solo se puede entrar por **Pull Request**.

**Flujo:**

```bash
git checkout -q -b tu-issue    # rama nueva
# ... trabajar ...
node tools/check.js            # verde, o no se sube
git add -A
git commit -m "feat(...) ..."  # mensaje descriptivo
git push -u origin tu-issue    # sube la rama
# Abrir PR → https://github.com/Studia-IA/Studia-IA/compare/main...tu-issue
```

### 1.2. Cada PR **lo revisa otra persona**

El revisor **no eres tú**. En `docs/roles-y-tareas.md` pone quién revisa. Si
abres un PR, avisa a tu revisor.

**Qué hace el revisor:**

- Lee el diff (no solo el título).
- Comenta **cosas reales** (no "LGTM"): "¿por qué esto no usa `store.add`?",
  "¿has probado en móvil?", "¿el estado vacío se ve bien a 390 px?".
- Aprueba o pide cambios.

### 1.3. Un máximo de **una tarea "en marcha" por persona**

No abraques 4 issues. Termina una, fusiónala, y pasa a la siguiente.

### 1.4. **El check pasa antes de proponer commit**

```bash
node tools/check.js   # siempre verde
```

Si tocas `core/` (auth.js, db.js, store.js, ui.js, utils.js, router.js),
además abre `tests.html` y verifica que los 20 pasan.

### 1.5. Mensajes de commit descriptivos

**Mal:** "cambios", "update", "WIP".

**Bien:**

```
feat(demo.md): guion 4 pasos + tabla hecho/simulado/pendiente
fix(tasks): estado vacío cuando no hay nada
chore(ci): test E2E del recorrido en GitHub Actions
```

## 2. Tu issue (cada uno mira su sección)

Está en `docs/roadmap.md`. **Resumen rápido:**

| Persona | Issue principal | Qué hace | Revisa |
|---|---|---|---|
| **Héctor** | D3 · arquitectura | `docs/arquitectura.md`: frontend vanilla → Supabase (Auth+RLS) → Edge Function (Groq) → Netlify. Sin claves privadas en el repo. | Alex |
| **Héctor** | D5 · config | `.env.example` + `assets/js/config.js` con URL y anon key comentadas | Alex |
| **Héctor** | C1 · main | Proteger `main` en GitHub Settings → Branch protection | — |
| **Carles** | P2 · Paso 2 recorrido | Recorrido: crear tarea + examen (que se guarde de verdad; recarga = persiste). | Alex |
| **Carles** | S1 · datos demo | Botón/script "Cargar datos de Juan" (3 tareas, 2 exámenes, 1 para mañana). | Héctor |
| **Joan** | P4 · Paso 4 recorrido | Pomodoro que termine y suba racha/progreso visible. | Carles |
| **Joan** | V2 · entrevista | Validación documentada (`docs/entrevistas/`) de un cliente real. | Héctor |
| **Alex** | D1 · demo.md | Guion 4 pasos + tabla hecho/simulado/pendiente + plan B + siguientes pasos. | Héctor |
| **Alex** | D2 · decisiones 004 | Alcance 0.1 con fecha y motivo (qué entra, qué se simula, qué se recorta). | Héctor |
| **Alex** | D4 · README | URL, cómo arrancar (XAMPP + Supabase), requisitos. | Joan |
| **Alex** | C2 · plantilla PR | `.github/PULL_REQUEST_TEMPLATE.md` con casillas. | Héctor |
| **Alex** | C3 · test E2E CI | GitHub Actions ejecuta un test del recorrido (Puppeteer o Playwright). | Héctor |

**Cuando abras tu PR**, pon en el cuerpo:

```
Closes #<número de issue>
```

Eso cierra la issue automáticamente al fusionar.

## 3. Dudas frecuentes de los agentes

### "¿Puedo tocar `core/` o `index.html`?"

**No**, salvo que tu rol sea Héctor. Si necesitas un cambio en core, abre una
Issue y avisa a Héctor. Si es algo pequeño, lo hace él; si es grande, se
habla antes.

### "¿Puedo hacer un push a main como hizo Héctor?"

**No**. La rama `main` está protegida. Si intentas `git push origin main` te
saldrá "protected branch hook declined". Es normal. Usa PR.

### "¿Y si necesito el cambio de otro para avanzar?"

Ejemplo: eres Carles, necesitas que el panel de Héctor cargue tus tareas.
**No lo toques**. Escribe en la issue: "Depende de P1". Hablad, y cuando la de
Héctor esté, avanzas.

### "¿Puedo hacer el commit sin el check en verde?"

**No**. `tools/check.js` es un mínimo. Si no pasa, el CI falla y tu PR sale en
rojo. Arregla primero.

### "¿Qué pasa si me equivoco y subo algo a main?"

No puedes: está protegida. Si somehow pasa (no debería), avisad a Héctor
(puede revertir).

## 4. Ejemplo de flujo completo (para el agente)

**Caso: eres Joan y haces la tarea P4 (pomodoro → progreso).**

```bash
# 1. Arrancar de main limpia
git checkout -q main && git pull origin main
git checkout -q -b joan/p4-pomodoro-progreso

# 2. Trabajar solo en study.js y progress.js (tu sección de roles-y-tareas.md)
# ... editar ...

# 3. Comprobar
node tools/check.js          # verde
# Abrir tests.html si tocamos core (no es tu caso)

# 4. Commit y push
git add .
git commit -m "feat(pomodoro): al terminar sube racha y progreso visibles (P4)"
git push -u origin joan/p4-pomodoro-progreso

# 5. Abrir PR
# Ir a https://github.com/Studia-IA/Studia-IA → "Compare & pull request"
# Poner "Closes #<tu-issue>"
# Asignar a Carles como revisor
```

## 5. Qué revisa el agente del revisor

Si tu tarea es **revisar** el PR de otro, abre el diff (pestaña "Files
changed"), y en el comentario **di algo concreto**:

- ✅ "Probado en móvil 390: el botón se ve bien"
- ❌ "¿Has probado con 0 sesiones? El gráfico sale vacío"
- 💡 "Podrías usar `store.add` en vez de push directo; lo hace más testable"

**No vale "LGTM"**. La rúbrica lo castiga ("comentarios reales").

## 6. Dónde mirar más

- **El plan general:** `docs/roadmap.md`
- **Tu rol y tus archivos:** `docs/roles-y-tareas.md`
- **Las reglas duras:** `AGENTS.md` (sección 2)
- **La rúbrica:** `https://aulaenlanube.com/programacion-ia/proyecto-final-grupo/sesion-04/`
