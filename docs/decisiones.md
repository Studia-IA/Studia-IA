# Decisiones · Studia-IA

Documento corto y verdadero: por qué esta idea y con qué la construimos.
Las decisiones 001–003 recogen el planteamiento inicial; la decisión 004 fija
el alcance actual de la demo v0.1 y sustituye los supuestos iniciales que hayan
quedado obsoletos.

## 1. Por qué esta idea

- **El problema es real y lo vemos cerca:** nuestros compañeros de clase y de
  ciclos formativos procrastinan, no saben cómo organizar el estudio y usan
  métodos ineficaces (releer y memorizar). El cliente inicial del README ("Juan",
  grado medio de Mecánica) es un retrato de estudiantes reales de nuestro
  entorno (ECF).
- **Tenemos la ventaja del asistente:** casi ninguna app de organización
  gratuita explica *qué estudiar y cómo*; Luna (IA) es lo que nos diferencia
  de un simple planificador.
- **Podemos construirlo nosotros:** es una web con HTML/CSS/JS, sin backend al
  principio, algo asumible en un curso con cuatro personas y agentes de IA.
- **El coste de intentar es casi nulo:** alojamiento estático gratuito y
  ~12–14 €/mes de costes estimados (ver README, modelo de ingresos), por lo
  que podemos validar antes de invertir.

## 2. Con qué la vamos a construir

| Decisión | Por qué |
|---|---|
| **HTML + CSS + JavaScript clásico (IIFE)** sin framework ni build | Debe funcionar con doble clic (`file://`), en XAMPP y publicado, sin dependencias ni `npm install`. Cualquiera del grupo puede editar cualquier archivo. |
| **Supabase Auth + tabla `state` protegida por RLS**, con modo local donde esté disponible | La versión desplegada ya usa autenticación. La persistencia remota por usuario aún **no** se puede dar por confirmada: está pendiente de verificar en la Issue #53; hasta entonces se trabaja con persistencia local (`localStorage`). El modo local no sustituye el recorrido autenticado de la demo. Ver [`arquitectura.md`](arquitectura.md). |
| **Una vista por módulo** (`assets/js/modules/*.js`) registrado en el router | Cada miembro trabaja en sus archivos sin pisar a los demás → menos conflictos en Git. |
| **Git + GitHub con ramas por persona y PR a `main`** + CI con `node tools/check.js` | El trabajo del agente de IA queda revisable; nada entra en `main` sin pasar los comprobadores (anti-XSS, sintaxis, versiones de caché). |
| **Desarrollo asistido con opencode y ChatGPT**, con `AGENTS.md` como contrato del agente | Cuatro agentes trabajando en el mismo repo necesitan reglas duras: solo tu zona, check en verde, sin dependencias nuevas. |
| **Publicación en Netlify** | La publicación es en Netlify (HTTPS), **no** en GitHub Pages. La app **sí está desplegada**: la URL correcta es `https://studia-ai.netlify.app` (PR #47); el dominio `studia-ia.netlify.app` es el erróneo al que se refería la Issue #51. |
| **Luna con Edge Function y Groq, con alternativa local** | Luna usa IA real mediante la Edge Function `luna-chat` (valida el JWT y llama a Groq); la clave privada se mantiene en secretos del proveedor, nunca en el cliente. Si la Edge Function falla o no hay sesión, Luna degrada a respuestas locales. La disponibilidad de red/servicio se debe comprobar antes de cada demo. |

## 3. Decisión 004 · Alcance de la demo v0.1

**Fecha de acuerdo:** 30/11/2026

**Entrega prevista:** 13/12/2026 · **Demo:** 14/12/2026
**Contexto:** la rúbrica valora que se demuestre un recorrido útil de principio a
fin, la honestidad entre lo prometido y lo realizado, y decisiones de alcance
explicables. La demo se centra en Juan, estudiante de Mecánica que necesita
organizarse y empezar a estudiar.

### Decisión y alcance acordado

La v0.1 de la demo prioriza un único recorrido de cuatro pasos, en la URL de
producción —o en local (XAMPP) mientras el despliegue público esté pendiente
de reconectar, Issue #51— y con datos ficticios de Juan:

1. **Entrar:** iniciar sesión con Supabase y mostrar el panel con objetivo y
   racha.
2. **Organizar:** crear una tarea y un examen y comprobar que la información
   persiste al recargar (persistencia local hasta cerrar la Issue #53).
3. **Consultar:** preguntar a Luna qué conviene estudiar y mostrar su respuesta
   contextual con los datos disponibles de Juan.
4. **Estudiar:** iniciar un pomodoro y mostrar el efecto de una sesión terminada
   en el progreso/racha.

El pago Premium **se presenta de forma simulada**: puede mostrarse el acceso o
mensaje de «próximamente», pero no hay checkout ni cobro. La demo no debe
presentarlo como una transacción real.

### Alcance previsto frente al estado integrado

El alcance anterior describe lo que el equipo acordó enseñar, no afirma que cada
paso ya esté terminado. Estado contrastado con `main` actualizado el 3/12/2026:

| Parte del alcance | Estado en `main` / cómo comunicarlo |
|---|---|
| Login Supabase y publicación en Netlify | Login integrado. Desplegado en `https://studia-ai.netlify.app` (dominio correcto, PR #47; `studia-ia.netlify.app` era el dominio erróneo de la Issue #51). Queda pendiente **comprobar en esa URL el recorrido autenticado completo**: disponibilidad pública ≠ recorrido verificado. |
| Persistencia remota por usuario (RLS) | **Pendiente de verificar en la Issue #53.** No afirmar que la persistencia remota funciona hasta cerrarla; mientras tanto, la persistencia demostrada es local. |
| Panel con objetivo/racha (paso 1) y Luna contextual/proactiva (paso 3) | Integrados en la PR #39; ensayar los datos y la respuesta antes de presentar. |
| Crear tarea y examen y verificar persistencia (paso 2) | Integrado y comprobado en el ensayo local del 3/12 (ver `docs/demo.md`); la recarga persiste en local. La persistencia remota queda sujeta a la Issue #53. |
| Datos preparados de Juan | Integrados (`tools/paso4-demo.js`, PR #40); disponibles para el ensayo local. |
| Pomodoro terminado y actualización visible de racha/progreso (paso 4) | Comprobado en el ensayo local del 3/12 (sesión de 1 min: +XP, racha 0→1). Ensayar de nuevo antes de presentarlo. |
| Premium | Simulación informativa, sin pago real. |

La tabla es una fotografía del estado de integración a la fecha indicada, no una
garantía de despliegue ni de prueba manual. Si una pieza aún no está fusionada o
falla en el ensayo, se declara pendiente y no se representa como funcional.

### Recortes y justificación

| Funcionalidad aplazada | Motivo del recorte para la v0.1 |
|---|---|
| **RAG sobre apuntes** | Requiere procesar documentos, recuperar fragmentos relevantes y evaluar la calidad de las respuestas. No es necesario para demostrar la ayuda contextual con los datos ya disponibles; añadirlo ahora elevaría el riesgo de respuestas poco fiables. |
| **Google Calendar / sincronización externa** | Añade OAuth, permisos, sincronización y gestión de conflictos. El calendario propio basta para el recorrido y la integración externa no es necesaria para probar la propuesta central. |
| **Panel de administración** | La gestión administrativa no forma parte de la necesidad de Juan durante el recorrido y ampliaría permisos y superficie de acceso. Se prioriza validar el uso del estudiante. |
| **Pagos reales (Stripe)** | Antes de cobrar hay que validar utilidad, definir planes y resolver operación y costes. Un pago real distraería de la validación del MVP; por ahora Premium se comunica como simulación, sin procesar dinero. |

También quedan fuera de esta demo la app móvil nativa, el gating efectivo de
Free/Premium y el refactor amplio de `main.js`. Se mantiene una web adaptable y
se conserva el código existente que no bloquee el recorrido.

### Objetivos del sprint siguiente

Después de la demo, el equipo revisará incidencias y feedback real —sin dar por
obtenidas entrevistas que todavía no se hayan realizado— y priorizará:

1. Corregir bloqueos observados en el recorrido de login, persistencia, Luna y
   pomodoro; conservar pruebas reproducibles para los fallos corregidos.
2. Incorporar los hallazgos de las dos validaciones externas cuando estén
   documentadas en `docs/entrevistas/` y convertirlos en prioridades verificables.
3. Decidir, con evidencia de uso, si el siguiente incremento será mejorar la
   experiencia base o iniciar una de las líneas aplazadas (RAG, calendario
   externo, administración o pagos). Ninguna tiene fecha comprometida todavía.
4. Mantener fuera del sprint la implementación simultánea de todas las líneas
   aplazadas; estimar dependencias, seguridad y coste antes de escoger una.
