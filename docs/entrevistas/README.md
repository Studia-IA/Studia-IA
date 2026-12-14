# Protocolo de validación con estudiantes

Guía para las pruebas de la Issue V1/V2 y plantilla de registro. **Aún no hay
entrevistas ni resultados documentados**: se rellenará una ficha por sesión
realizada usando [`PLANTILLA.md`](PLANTILLA.md). No completes una ficha a partir
de una simulación del equipo.

## Objetivo y participantes

Comprobar si estudiantes que tienen dificultades para organizar tareas,
preparar exámenes o empezar a estudiar entienden y encuentran útil el recorrido
de Studia-IA. En esta ronda, el perfil prioritario es una persona **externa al
equipo**, mayor de edad y que estudie un ciclo formativo o una formación
equivalente. El caso de referencia del producto es Juan, estudiante de Mecánica;
no se debe pedir al participante que interprete a Juan ni sugerirle respuestas.

- **Mínimo de esta Issue:** dos clientes externos completan una sesión real
  (V1/V2 del roadmap).
- **Objetivo ampliado del README anterior:** cinco estudiantes en total. Las dos
  sesiones de esta ronda cuentan para ese objetivo si cumplen el perfil; no son
  una muestra representativa ni permiten generalizar resultados.
- No reclutar a miembros del equipo como clientes. Registrar solo un código
  (`C01`, `C02`), franja de edad y tipo de estudios; no incluir apellidos,
  teléfono, correo, centro concreto ni otros datos identificativos.

## Preparación antes de cada sesión

La persona entrevistadora:

1. Confirma la disponibilidad del participante y reserva **10–15 minutos**.
   Explica que se evalúa el producto, no a la persona, y que puede parar cuando
   quiera. Pide permiso antes de tomar notas; no grabes audio/vídeo sin permiso
   explícito y autorización del equipo.
2. Comprueba en un navegador limpio la URL prevista:
   <https://studia-ai.netlify.app>. Verifica antes de citarla que abre Studia-IA,
   que el acceso funciona y que las vistas necesarias están disponibles. Si el
   sitio, el login o un servicio falla, registra la incidencia y no sustituyas
   el recorrido por una simulación presentada como uso real.
3. Usa una **cuenta de prueba aislada** del equipo, nunca una cuenta del
   participante ni una cuenta personal/de producción. Prepara una cuenta y un
   estado inicial limpios para cada sesión; comprueba el procedimiento de
   limpieza antes de reutilizar una cuenta.
4. Comprueba que se puede completar un pomodoro de un minuto (incluido el
   cambio de duración en la interfaz) dentro del tiempo de la entrevista. No
   añadas tareas, exámenes ni sesiones antes de observar su creación por el
   participante.
5. Ten a mano esta guía y una ficha en blanco. La ficha y las notas no deben
   contener contraseñas, tokens, claves, correos ni datos personales.

## Guion de 10–15 minutos

| Minuto | Actividad | Indicaciones para quien entrevista |
|---|---|---|
| 0–1 | **Bienvenida y consentimiento.** Explicar propósito, duración y toma de notas. | Pide autorización para anotar observaciones. No vendas la aplicación ni prometas que una sugerencia de Luna sea correcta. |
| 1–4 | **Antes de usar.** Preguntas abiertas sobre organización, exámenes y comienzo del estudio. | Pregunta primero por una situación reciente concreta. No menciones funciones de Studia-IA antes de conocer sus hábitos. |
| 4–10 | **Recorrido de uso.** El participante abre la URL y resuelve el escenario propuesto: organizar una entrega/examen, consultar a Luna y empezar una sesión de estudio. | Observa en silencio; pide que piense en voz alta. No señales botones ni completes acciones por la persona. Si se atasca, espera unos segundos y pregunta qué esperaba que ocurriera. |
| 10–14 | **Después de usar.** Preguntas de comprensión, utilidad, facilidad y confianza. | Pregunta primero de forma abierta; después solicita las valoraciones de 1 a 5 y anota el motivo. |
| 14–15 | **Precio y cierre.** Pregunta hipotética sobre Premium y agradece su tiempo. | Aclara que el pago no está activo y que la pregunta no implica una oferta. No pidas datos de pago ni una decisión vinculante. |

Si solo hay 10 minutos, prioriza inicio, creación de tarea/examen, consulta a
Luna y primera acción del pomodoro; anota explícitamente los pasos que no se
llegaron a probar. No marques un paso como completado si no se observó.

### Escenario para leer al participante

> «Imagina que tienes un examen próximo y una entrega que no quieres olvidar.
> Usa Studia-IA como lo harías normalmente para organizarlos, decidir qué hacer
> primero y empezar una sesión de estudio. Cuéntame en voz alta qué esperas en
> cada paso. No hay respuestas correctas o incorrectas».

Recorrido recomendado desde <https://studia-ai.netlify.app>:

1. Acceder con la cuenta de prueba preparada. Observar si entiende el panel y
   encuentra por dónde comenzar.
2. Crear una tarea y un examen en el calendario; guardar y comprobar si reconoce
   dónde aparecen. Si hay tiempo, recargar y comprobar persistencia.
3. Preguntar a Luna algo contextual, por ejemplo: «¿Qué debería priorizar para
   preparar este examen?». No sugerirle la pregunta hasta que haya intentado
   formular la suya.
4. Abrir Estudio, asociar la tarea si corresponde, ajustar el foco a un minuto,
   iniciar y dejar que termine. Ir a Progreso y pedir al participante que
   explique qué cambió.

El foco de un minuto es un atajo para esta sesión breve; registra si hubo que
ayudar a encontrar el ajuste. Si una función no está disponible en producción,
regístrala como no probada/fallida: no la sustituyas con capturas, datos cargados
por el entrevistador ni un servicio simulado sin declararlo.

## Preguntas

Haz preguntas abiertas antes de enseñar las funciones; formula las posteriores
sin presuponer que la aplicación gustó.

### Antes de usar

1. «Cuéntame la última vez que tuviste que organizar una entrega o un examen.
   ¿Qué hiciste desde que te enteraste?»
2. «¿Dónde apuntas tareas y fechas? ¿Cómo decides qué estudiar primero?»
3. «¿Qué parte de ese proceso te cuesta más o suele quedarse sin hacer?»
4. «Cuando te sientas a estudiar, ¿qué suele ayudarte a empezar? ¿Qué te frena?»

### Después de usar

1. «¿Qué pensabas que iba a pasar? ¿Qué pasó realmente?»
2. «¿Qué fue lo más sencillo y qué fue lo más difícil? Muéstrame dónde».
3. «¿Qué te aportó Luna? ¿Qué respuesta te generó dudas o no te sirvió?»
4. «¿Qué cambiarías primero? ¿En qué momento dejarías de usar esta aplicación?»
5. «Si mañana tuvieras que preparar otro examen, ¿qué harías con la aplicación?»
   «¿Por qué?»
6. **Facilidad de uso:** «De 1 (muy difícil) a 5 (muy fácil), ¿qué nota le das
   para completar el recorrido? ¿Qué explica esa nota?»
7. **Utilidad:** «De 1 (nada útil) a 5 (muy útil), ¿cuánto te ayudaría esto en
   una semana normal? ¿Por qué?»
8. **Disposición a pagar:** «Si estas funciones Premium costaran 4,99 €/mes,
   ¿cuál opción describe mejor lo que harías: seguro que pagaría, probablemente
   pagaría, no lo sé, probablemente no pagaría o seguro que no pagaría? ¿Qué
   tendría que ofrecer para que te compensara?»

La última pregunta es hipotética: **Premium y los pagos reales no están
implementados**. Registra la respuesta y su motivo literalmente cuando sea
posible; no la cuentes como compra, conversión ni validación de mercado.

## Registro de dificultades y observaciones

En cada paso registra hora aproximada, acción intentada, resultado, duración,
errores visibles, retrocesos, ayudas solicitadas y expresión/expectativa del
participante. Separa:

- **Hecho observado:** acción o resultado visible (p. ej., «abrió Calendario y
  volvió al panel sin guardar»).
- **Cita textual:** palabras exactas entre comillas, sin identificar a quien las
  dijo.
- **Interpretación:** hipótesis del equipo, señalada como tal; no la presentes
  como cita ni como hecho.

Clasifica el resultado de cada paso: **completado sin ayuda / completado con
ayuda / no completado / no probado**. Si aparece un error de red, login, Supabase
o Luna, conserva el texto exacto sin credenciales y anota dispositivo, hora y
paso; no sigas como si hubiera funcionado.

## Cómo sintetizar y convertir resultados en mejoras

Tras completar las dos sesiones requeridas:

1. Actualiza el índice de entrevistas con códigos anónimos y fechas reales.
2. Compara los pasos y registra patrones observados, desacuerdos y casos
   aislados. Para cada patrón indica cuántas personas lo mostraron (p. ej., 1/2),
   sin convertir una muestra pequeña en una afirmación general.
3. Propón una mejora concreta vinculada a la observación, el paso afectado y el
   impacto (bloqueo, fricción o preferencia). Distingue mejoras necesarias de
   ideas opcionales.
4. El equipo prioriza y abre Issues para cambios aprobados. No cambies código
   desde una entrevista ni prometas una fecha al participante.
5. Cuando existan resultados reales y las decisiones estén acordadas, Alex
   actualiza README v2 con método/muestra, hallazgos observados, cambios
   realizados y límites de la validación. V3 **no se redacta antes** de las
   sesiones ni contiene resultados supuestos.

## Coordinación con las Issues del equipo

- **V1 (equipo):** reclutar y acordar fechas con al menos dos estudiantes
  externos. Cada entrevista debe estar identificada solo con código anónimo.
- **V2 (Joan + Carles):** realizar/observar sesiones y completar una copia de
  [`PLANTILLA.md`](PLANTILLA.md) por cliente. El guion técnico de Joan para el
  pomodoro está en [`../joan-paso4.md`](../joan-paso4.md); úsalo para preparar la
  funcionalidad, pero registra en la ficha solo lo que el participante hizo y
  dijo. No crear registros duplicados allí.
- **V3 (Alex):** sintetizar las fichas reales y actualizar README v2 después de
  las sesiones. Este protocolo y la plantilla no son resultados de entrevistas.
- **S1 (Carles):** los datos de Juan son para ensayar la demo. Para observar si
  una persona sabe crear su tarea/examen, utiliza una cuenta aislada vacía en
  lugar de cargarle esos datos previamente.

## Índice de sesiones

Rellena cada fila solo después de una sesión real. No guardes nombres completos,
contacto ni otros identificadores.

| Código | Estado | Perfil no identificativo | Fecha | Responsable de registro |
|---|---|---|---|---|
| ATG | Realizada | 16 · 1º grado medio · ordenador | 13/12/2026 | Carles |
| C01 | Pendiente de cita | — | — | Joan |
| C03 | Pendiente de cita | — | — | Héctor |
| C04 | Pendiente de cita | — | — | Alex |

Ficha de la sesión realizada: [`entrevista-Carles-pendiente-cita.md`](entrevista-Carles-pendiente-cita.md) (PR #77).

## Estado de validación

- Entrevistas realizadas: **1 de 4** (ATG, Carles, 13/12; ver ficha).
- Hallazgos/resultados: **pendientes de obtener en sesiones reales**.
- Próximo paso: **cada miembro del equipo (Joan, Carles, Héctor, Alex) hace una
  entrevista este finde 12-13 dic** con su ficha
  (`entrevista-<nombre>-pendiente-cita.md`); el lunes 14 deben estar las 4 en
  `main` (Issue #46 / V2).
