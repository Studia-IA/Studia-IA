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
| **HTML + CSS + JavaScript clásico (IIFE)** sin framework ni build | La app se sirve por HTTP en local (p. ej., XAMPP) o por HTTPS en producción. El recorrido con Supabase requiere conexión; no se ejecuta con doble clic (`file://`). |
| **Supabase Auth + tabla `state` protegida por RLS** | Con sesión, la app guarda el estado por usuario en Supabase. Se conserva `localStorage` como caché y para las pruebas locales. La [#53](https://github.com/Studia-IA/Studia-IA/issues/53) se cerró con el [PR #58](https://github.com/Studia-IA/Studia-IA/pull/58), que documenta la lectura desde otra sesión y el aislamiento entre cuentas. |
| **Una vista por módulo** (`assets/js/modules/*.js`) registrado en el router | Cada miembro trabaja en sus archivos sin pisar a los demás → menos conflictos en Git. |
| **Git + GitHub con ramas por persona y PR a `main`** + CI con `node tools/check.js` | El trabajo del agente de IA queda revisable; nada entra en `main` sin pasar los comprobadores (anti-XSS, sintaxis, versiones de caché). |
| **Desarrollo asistido con opencode y ChatGPT**, con `AGENTS.md` como contrato del agente | Cuatro agentes trabajando en el mismo repo necesitan reglas duras: solo tu zona, check en verde, sin dependencias nuevas. |
| **Publicación en Netlify** | La URL de la demo es <https://studia-ai.netlify.app>. Las incidencias de dominio #51 y #59 están cerradas. Consultar la [versión pública comprobada](../README.md#aplicación-pública) antes de presentar. |
| **Luna con Edge Function y Groq, con alternativa local** | Luna usa IA real mediante la Edge Function `luna-chat` (valida el JWT y llama a Groq); la clave privada se mantiene en secretos del proveedor, nunca en el cliente. Si la Edge Function falla o no hay sesión, Luna degrada a respuestas locales. La disponibilidad de red/servicio se debe comprobar antes de cada demo. |

## 3. Decisión 004 · Alcance de la demo v0.1

**Fecha de acuerdo:** 30/11/2026

**Entrega prevista:** 13/12/2026 · **Demo:** 14/12/2026
**Contexto:** la rúbrica valora que se demuestre un recorrido útil de principio a
fin, la honestidad entre lo prometido y lo realizado, y decisiones de alcance
explicables. La demo se centra en Juan, estudiante de Mecánica que necesita
organizarse y empezar a estudiar.

### Decisión y alcance acordado

La v0.1 de la demo prioriza un único recorrido de cuatro pasos en la URL de
producción, con una cuenta de demostración y datos ficticios de Juan:

1. **Entrar:** iniciar sesión con Supabase y mostrar el panel con objetivo y
   racha.
2. **Organizar:** crear una tarea y un examen y comprobar que la información
   persiste al recargar.
3. **Consultar:** preguntar a Luna qué conviene estudiar y mostrar su respuesta
   contextual con los datos disponibles de Juan.
4. **Estudiar:** completar un pomodoro de un minuto y mostrar los minutos, los
   XP y la racha. La racha cuenta días de estudio, no sesiones.

El pago Premium **se presenta de forma simulada**: puede mostrarse el acceso o
mensaje de «próximamente», pero no hay checkout ni cobro. La demo no debe
presentarlo como una transacción real.

### Alcance previsto frente al estado integrado

**Revisión del 14/12/2026.** `main` (`09e2952`, versión 0.5.15) integra los
cuatro pasos (#23, #34, #24 y #35), el guardado por usuario (#53), la carga de
datos de Juan (#36) y el aviso visual al terminar el pomodoro (#57). La
[tabla de funcionalidades](demo.md#estado-de-funcionalidades) enlaza las
evidencias de cada uno.

La URL pública servía la versión **0.5.11** en la revisión. El ensayo local
del 3/12, las [entrevistas del 13/12](entrevistas/README.md) y el
[E2E con servicios simulados](pruebas-e2e.md) cubren entornos distintos.
Queda por confirmar el despliegue de 0.5.15 y ensayar el recorrido autenticado
en la versión que se presente.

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

Después de la demo, el equipo revisará las incidencias y las
[propuestas de las dos entrevistas](../README.md#validación-con-usuarios-externos):

1. Corregir bloqueos observados en el recorrido de login, persistencia, Luna y
   pomodoro; conservar pruebas reproducibles para los fallos corregidos.
2. Evaluar las propuestas sobre Luna, diseño móvil, aprendizaje inicial y
   precio de Premium antes de decidir prioridades. El mínimo de dos participantes
   externos se cumplió (#33 cerrada); faltan dos fichas con resultados para
   alcanzar las cuatro acordadas (#46 abierta).
3. Decidir, con evidencia de uso, si el siguiente incremento será mejorar la
   experiencia base o iniciar una de las líneas aplazadas (RAG, calendario
   externo, administración o pagos). Ninguna tiene fecha comprometida todavía.
4. Mantener fuera del sprint la implementación simultánea de todas las líneas
   aplazadas; estimar dependencias, seguridad y coste antes de escoger una.
