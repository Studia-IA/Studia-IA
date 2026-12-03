# Guion de demo · Studia-IA v0.1

**Demo:** lunes 14 de diciembre de 2026 · **Duración:** 5 minutos  
**Cliente de referencia:** Juan, 19 años, estudiante de Mecánica. Le cuesta
empezar a estudiar y organizarse antes de un examen.  
**URL de producción:** <https://studia-ai.netlify.app> (comprobada el 4/12: sirve la app, versión 0.5.11).
Ojo: <https://studia-ia.netlify.app> (con «ia») es **otra aplicación** ajena al proyecto; no la uséis nunca.

> Estado del alcance revisado el 1 de diciembre de 2026. «Implementado» describe
> lo que está integrado en `main`; no significa que se haya validado ya en un
> ensayo completo de la demo. Las piezas pendientes deben comprobarse en `main`
> antes de presentarlas como terminadas.

## Guion de cinco minutos

| Tiempo | Paso y acción | Qué explicar / comprobar |
|---|---|---|
| 0:00–0:45 | **1. Entrar.** Abrir la URL pública e iniciar sesión con la cuenta de demostración preparada por el equipo. Mostrar el panel de Juan, su objetivo y su racha. | Presentar el problema: Juan necesita saber por dónde empezar. No mostrar ni dictar contraseñas en público. Confirmar previamente que la cuenta de demo puede iniciar sesión. |
| 0:45–1:45 | **2. Organizarse.** Crear una tarea vinculada a una asignatura y registrar un examen próximo. Recargar y comprobar que siguen ahí. | La persistencia debe verificarse en el entorno de demo antes de la presentación. Si se usa el botón/script de datos de Juan, explicar qué datos carga y no editar datos reales del cliente. |
| 1:45–3:00 | **3. Pedir ayuda a Luna.** Preguntar: «¿Qué debería estudiar esta semana para preparar mi examen?» Mostrar la respuesta contextual. | Luna puede recibir contexto de tareas, examen y estudio. Explicar con precisión qué contexto utiliza y no presentar una respuesta generada como consejo infalible. |
| 3:00–4:30 | **4. Empezar a estudiar.** Iniciar un pomodoro asociado a la tarea y mostrar el estado del temporizador. En el ensayo, completar una sesión y comprobar el cambio de progreso/racha. | No esperar 25 minutos durante la demo: ensayar antes el cierre de sesión y mostrar el resultado ya comprobado. No fingir que una sesión se completó si no se ha completado. |
| 4:30–5:00 | **Cierre.** Resumir el ciclo: organizar → recibir una sugerencia → estudiar. Indicar brevemente qué queda fuera y el siguiente paso de desarrollo. | Aclarar cualquier simulación y las limitaciones sin prometer fechas no acordadas. |

### Preparación antes de presentar

- Confirmar qué versión está desplegada y que los cambios que se enseñarán están
  fusionados en `main` y publicados.
- Probar en la URL de producción el acceso, la creación/recarga de tarea y
  examen, la respuesta de Luna y el resultado del pomodoro.
- Preparar una cuenta de demostración y datos ficticios de Juan; evitar cuentas,
  nombres o información personal de clientes externos.
- Ensayar una vez con cronómetro y anotar qué cuenta y qué preguntas se usarán.
- Preparar una grabación breve del recorrido funcional como respaldo. La
  grabación es una contingencia por conectividad, no evidencia de funcionamiento
  en vivo.

## Estado de funcionalidades

| Funcionalidad | Estado al revisar `main` | Cómo presentarla |
|---|---|---|
| Inicio de sesión con Supabase y RLS | **Hecha e integrada** | Ensayar con cuenta de demo; no mostrar credenciales. |
| Panel con racha y objetivo, paso 1 | **Hecha e integrada** (PR #39) | Validar los datos de Juan y la cuenta de demo antes del ensayo. |
| Luna contextual/proactiva, paso 3 | **Hecha e integrada** (PR #39) | Probar respuesta y disponibilidad de la IA real antes de presentar. |
| Crear tarea y examen y confirmar persistencia, paso 2 | **En revisión** (PR #38, cambios pedidos) | Probar en `main` tras fusionarse; hasta entonces, crear la tarea/examen a mano en el ensayo. |
| Datos ficticios precargados de Juan | **Hecho** (`tools/paso4-demo.js`, PR #40) | Pegar el script en la consola (F12) con la app abierta; carga asignaturas, tareas, examen y racha de Juan. Explicar qué datos carga. |
| Pomodoro terminado que actualiza la racha/progreso, paso 4 | **Pendiente de integrar/verificar** en `main` | Completarlo y probarlo antes de usar este paso como resultado real. |
| Pago/Premium | **Simulado** | El acceso/pago no se cobra; decir que la monetización no está implementada. |
| Luna trabajando con apuntes (RAG) | **Pendiente / fuera del MVP** | No atribuirle lectura de documentos que no se haya implementado. |
| Sincronización con Google/Outlook, panel de administración y pagos Stripe | **Fuera del MVP** | Mencionarlos solo como ideas futuras, no como funciones disponibles. |

## Plan B

La aplicación de producción necesita conectividad para autenticarse y usar
Supabase; el modo local no sustituye de forma equivalente el recorrido con
cuenta y persistencia remota. Si falla la red o el servicio durante la
presentación:

1. Reintentar una vez y comprobar rápidamente si es un corte temporal.
2. Si no se recupera, reproducir la **grabación del recorrido completo** hecha
   durante el ensayo, narrando que es una grabación de respaldo y no una prueba
   en vivo. No afirmar que las acciones se están ejecutando en ese momento.
3. Si tampoco se puede reproducir, explicar el flujo con capturas preparadas y
   describir la incidencia; no simular interacciones ni resultados.

La grabación/capturas se deben preparar y revisar con antelación; este documento
no afirma que ya existan.

## Próximo sprint (después de la demo)

Priorizar, a partir de las pruebas y del feedback real recogido, la fiabilidad
del recorrido y las mejoras que más bloqueen a estudiantes. La hoja de ruta
actual deja fuera del alcance inmediato el refactor de `main.js`, el gating real
Free/Premium, RAG sobre apuntes, sincronización con Google/Outlook, el panel de
administración y los pagos reales con Stripe. La prioridad concreta del sprint
se decidirá con el equipo tras revisar resultados; no se presupone que estas
funciones tengan fecha comprometida.


---

## Registro de ensayo · 3 de diciembre de 2026

**Commit ensayado:** `4dae076` · **Entorno:** local (XAMPP) · **Automatizado:** Puppeteer, Chrome 1280×900, consola vigilada.

| Paso | Resultado | Detalle |
|---|---|---|
| 1 · Panel de Juan | ✅ | Saludo real ("Buenas tardes, Juan"), racha visible, Luna proactiva con aviso según datos. |
| 2 · Crear tarea y examen | ✅ | Creados desde la UI (modal de tareas y Acciones rápidas del calendario). Recargada la página, persisten (Supabase). Panel muestra «Examen en 3 días». |
| 3 · Luna proactiva + IA | ✅ | El nudge reacciona al examen próximo («Luna: Examen Mecánica en 3 días»). Con *Preguntar a Luna*, la IA real (Edge → Groq) responde con plan de estudio contextualizado. |
| 4 · Pomodoro → racha | ✅ | Pomodoro real de 1 minuto terminado: sesión registrada (+16 XP, objetivo al día, racha 0→1, Progreso con gráfica). |
| Consola | ✅ | Sin errores durante todo el recorrido (~100 s). |

**Tiempo total simulado:** ~97 s (sin contar esperas de red) — el recorrido en vivo cabe de sobra en los 2:30 del guion.

**Avisos:**
1. La URL pública Netlify **no está servida de este repo** (ver issue #51). Hasta reconectar el deploy, la demo se ensaya en local.
2. El pomodoro de 1 min (PR #40) queda perfecto para el ensayo; en el guion el paso 4 ya no necesita "comprobar antes el cierre".
