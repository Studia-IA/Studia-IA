# Guion de demo · Studia-IA v0.1

**Demo:** lunes 14 de diciembre de 2026 · **Duración:** 5 minutos  
**Cliente de referencia:** Juan, 19 años, estudiante de Mecánica. Le cuesta
empezar a estudiar y organizarse antes de un examen.  
**URL de producción:** <https://studia-ai.netlify.app>

> **Revisión del 14/12/2026.** Netlify sirve Studia-IA y Chrome cargó el
> formulario de acceso. La [versión pública](../README.md#aplicación-pública)
> indica **0.5.11** y `main` (`09e2952`) **0.5.15**. Confirmar el despliegue y
> ensayar el recorrido autenticado con la cuenta de demo antes de presentar.

## Guion de cinco minutos

| Tiempo | Paso y acción | Qué explicar / comprobar |
|---|---|---|
| 0:00–0:45 | **1. Entrar.** Abrir la URL pública e iniciar sesión con la cuenta de demostración preparada por el equipo. Mostrar el panel de Juan, su objetivo y su racha. | Presentar el problema: Juan necesita saber por dónde empezar. No mostrar ni dictar contraseñas en público. Confirmar previamente que la cuenta de demo puede iniciar sesión. |
| 0:45–1:45 | **2. Organizarse.** En Tareas, crear una tarea. En Calendario → Acciones rápidas → Examen, guardar un examen con fecha. | Recargar y localizar los dos registros por su título. Distinguirlos de los datos de ejemplo. |
| 1:45–3:00 | **3. Pedir ayuda a Luna.** Preguntar: «¿Qué debería estudiar esta semana para preparar mi examen?». | Contrastar la respuesta con las tareas pendientes y el próximo examen. Si aparece el aviso de modo sin conexión, explicar que ha respondido el motor local. |
| 3:00–4:30 | **4. Estudiar.** En Estudio, asociar la tarea creada, comprobar que el reloj marca `01:00` y pulsar **Empezar**. Dejar que termine. | Mostrar el aviso de XP y racha, la tarea completada y los minutos de **Hoy** en Progreso. La racha cuenta días: otra sesión el mismo día suma minutos y XP, sin añadir otro día. |
| 4:30–5:00 | **Cierre.** Resumir el ciclo: organizar → recibir una sugerencia → estudiar. | Explicar que la mejora a Premium solo muestra un aviso, sin cobro. Mencionar que ambas entrevistas señalaron mejoras en Luna y en el diseño. |

### Preparación antes de presentar

- Confirmar qué versión está desplegada y que los cambios que se enseñarán están
  fusionados en `main` y publicados.
- Probar en la URL de producción el acceso, la creación/recarga de tarea y
  examen, la respuesta de Luna y el resultado del pomodoro.
- Usar una cuenta de demostración con una asignatura y datos ficticios. En
  **Estudio → Ajustes del temporizador**, poner **Foco (min)** a **1** y
  desactivar **Descanso automático**. Anotar los minutos y la racha de partida.
- Ensayar una vez con cronómetro y anotar qué cuenta y qué preguntas se usarán.
- Preparar una grabación breve del recorrido funcional como respaldo. La
  grabación es una contingencia por conectividad, no evidencia de funcionamiento
  en vivo.

## Estado de funcionalidades

Los cuatro pasos están integrados en `main`. La tabla distingue el código
disponible de lo observado en cada entorno.

| Funcionalidad | Estado en `main` | Evidencia y límites |
|---|---|---|
| 1 · Acceso con Supabase y panel | **Integrado** | [#23](https://github.com/Studia-IA/Studia-IA/issues/23): racha, objetivo y tareas pendientes. La incidencia de recuperación de contraseña sigue abierta ([#68](https://github.com/Studia-IA/Studia-IA/issues/68)). |
| 2 · Crear tarea y examen con fecha | **Integrado** | [#34](https://github.com/Studia-IA/Studia-IA/issues/34#issuecomment-7382527407): creación desde la interfaz y comprobación tras recargar. |
| Guardado por usuario en Supabase | **Integrado** | [#53](https://github.com/Studia-IA/Studia-IA/issues/53), [PR #58](https://github.com/Studia-IA/Studia-IA/pull/58): se comprobó una tarea en `state`, su lectura desde otro perfil de Chrome con la misma cuenta y el aislamiento entre cuentas (RLS). |
| 3 · Luna proactiva y chat contextual | **Integrado** | [#24](https://github.com/Studia-IA/Studia-IA/issues/24): el panel calcula el aviso localmente. El chat usa `luna-chat` y Groq con sesión; si falla la llamada, puede responder el motor local. |
| 4 · Pomodoro y progreso | **Integrado** | [#35](https://github.com/Studia-IA/Studia-IA/issues/35) y [#57](https://github.com/Studia-IA/Studia-IA/issues/57): foco desde 1 min, sesión, XP, racha y progreso. Al terminar hay aviso y, si el usuario permite animaciones, confeti. |
| Datos ficticios de Juan | **Integrados** | [#36](https://github.com/Studia-IA/Studia-IA/issues/36): «Cargar datos de Juan» en el perfil añade tres tareas y dos exámenes, uno para mañana ([script](../tools/cargar-datos-juan.js)). |
| Mejora a Premium | **Simulada** | Mensaje informativo, sin suscripción ni cobro. |
| RAG sobre apuntes, sincronización con Google/Outlook, administración y Stripe | **Fuera del MVP** | [Recortes de la decisión 004](decisiones.md#recortes-y-justificación). |

Para ensayar solo el paso 4, [`tools/paso4-demo.js`](../tools/paso4-demo.js)
**reemplaza el estado** de la cuenta con una racha y sesiones ficticias. Usarlo
solo en una cuenta de ensayo, antes de crear los datos del recorrido.

### Evidencias para la defensa

- **13/12 · Uso en la URL pública.** Las [dos entrevistas en móvil](entrevistas/README.md)
  registran los cuatro pasos. Solo C04 registra la recarga y no detalla los
  datos comprobados. Las fichas no identifican qué motor respondió en Luna.
- **14/12 · [CI de `09e2952`](https://github.com/Studia-IA/Studia-IA/actions/runs/49266539063).**
  Pasaron `check` y `e2e-mvp` ([#32](https://github.com/Studia-IA/Studia-IA/issues/32)).
  El [E2E](pruebas-e2e.md) usa Chrome con acceso y respuesta de Luna simulados,
  reloj acelerado y persistencia local. No prueba los servicios remotos ni el
  despliegue.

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

Revisar las [propuestas recogidas en las entrevistas](../README.md#validación-con-usuarios-externos):
mejorar el contexto y el tono de Luna, la navegación móvil y el aprendizaje
inicial, y contrastar el precio de Premium con más estudiantes. El equipo aún
debe decidir las prioridades. Los [recortes de alcance](decisiones.md#recortes-y-justificación)
siguen sin fecha comprometida.

---

## Registro de ensayo · 3 de diciembre de 2026

**Commit ensayado:** `4dae076` · **Entorno:** local (XAMPP) · **Automatizado:** Puppeteer, Chrome 1280×900, consola vigilada.

| Paso | Resultado | Detalle |
|---|---|---|
| 1 · Panel de Juan | ✅ | Saludo real ("Buenas tardes, Juan"), racha visible, Luna proactiva con aviso según datos. |
| 2 · Crear tarea y examen | ✅ | Creados desde la interfaz y visibles tras recargar en el mismo navegador. El panel mostró «Examen en 3 días». |
| 3 · Luna proactiva + IA | ✅ | El nudge reacciona al examen próximo («Luna: Examen Mecánica en 3 días»). Con *Preguntar a Luna*, la IA real (Edge → Groq) responde con plan de estudio contextualizado. |
| 4 · Pomodoro → racha | ✅ | Pomodoro real de 1 minuto terminado: sesión registrada (+16 XP, objetivo al día, racha 0→1, Progreso con gráfica). |
| Consola | ✅ | Sin errores durante todo el recorrido (~100 s). |

**Tiempo total simulado:** ~97 s sin contar esperas de red. Es el tiempo del
ensayo automatizado, no el de la presentación en vivo.

**Alcance del ensayo:** `4dae076` es anterior al PR #58. La recarga de este
ensayo acredita persistencia en el navegador; la prueba de guardado remoto
corresponde al PR #58. La incidencia de dominio de Netlify se resolvió con la
URL `studia-ai.netlify.app` ([#51](https://github.com/Studia-IA/Studia-IA/issues/51)
y [#59](https://github.com/Studia-IA/Studia-IA/issues/59), cerradas).
