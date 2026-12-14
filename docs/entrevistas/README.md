# Validación con estudiantes

## Estado de validación

**14/12/2026 · Dos entrevistas documentadas.** El 13/12 dos estudiantes
universitarios externos al equipo probaron la aplicación pública desde el móvil.
El [README del proyecto](../../README.md#validación-con-usuarios-externos)
recoge sus valoraciones, las limitaciones de la muestra y las mejoras propuestas.

- **V1 · [#33](https://github.com/Studia-IA/Studia-IA/issues/33#issuecomment-7695737642), cerrada:** se alcanzó el mínimo de dos participantes externos.
- **V2 · [#46](https://github.com/Studia-IA/Studia-IA/issues/46#issuecomment-7589649132), abierta:** el equipo acordó reunir cuatro fichas, una por miembro. Las de Joan y Carles siguen sin resultados en `main`.

## Índice de sesiones

| Código del índice | Responsable y ficha | Fecha de la sesión | Perfil | Estado en `main` |
|---|---|---|---|---|
| C01 | [Joan](entrevista-Joan-pendiente-cita.md) | — | — | Pendiente de documentar; solo plantilla. |
| C02 | [Carles](entrevista-Carles-pendiente-cita.md) | — | — | Pendiente de documentar; solo plantilla. |
| C03 (previsto) | [Héctor](entrevista-Hector-pendiente-cita.md) | 13/12/2026 | Primer curso universitario | Realizada y documentada parcialmente. No consta el resultado de la recarga. |
| C04 | [Alex](entrevista-Alex-pendiente-cita.md) | 13/12/2026 | Primer curso universitario | Realizada y documentada. Consta la recarga, sin detalle de los datos comprobados. |

Los nombres de archivo conservan `pendiente-cita`. C01–C03 son las referencias
previstas en el índice; solo C04 figura como código en su ficha. La de Héctor
indica «13/12» y el cierre de la #33 confirma la fecha de ambas sesiones.

## Objetivo y participantes

Comprobar si estudiantes que tienen dificultades para organizar tareas,
preparar exámenes o empezar a estudiar entienden y encuentran útil el recorrido
de Studia-IA. En esta ronda, el perfil prioritario es una persona **externa al
equipo**, mayor de edad y que estudie un ciclo formativo o una formación
equivalente. El caso de referencia del producto es Juan, estudiante de Mecánica;
no se debe pedir al participante que interprete a Juan ni sugerirle respuestas.

- Usa una copia de [`PLANTILLA.md`](PLANTILLA.md) por sesión real. Las
  simulaciones del equipo y las plantillas en blanco no cuentan como entrevistas.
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

Al incorporar una nueva ficha:

1. Actualiza el índice de entrevistas con códigos anónimos y fechas reales.
2. Compara los pasos y registra patrones observados, desacuerdos y casos
   aislados. Para cada patrón indica cuántas personas lo mostraron (p. ej., 1/2),
   sin convertir una muestra pequeña en una afirmación general.
3. Propón una mejora concreta vinculada a la observación, el paso afectado y el
   impacto (bloqueo, fricción o preferencia). Distingue mejoras necesarias de
   ideas opcionales.
4. El equipo prioriza y abre Issues para cambios aprobados. No cambies código
   desde una entrevista ni prometas una fecha al participante.
5. Alex actualiza el README con la muestra, los hallazgos y los límites de la
   validación. Distingue las propuestas de los cambios ya realizados.

## Coordinación con las Issues del equipo

- **V1 (equipo):** reclutar y acordar fechas con al menos dos estudiantes
  externos. Cada entrevista debe estar identificada solo con código anónimo.
- **V2 (cada miembro del equipo):** observar la sesión y completar una copia de
  [`PLANTILLA.md`](PLANTILLA.md) por cliente. El guion técnico de Joan para el
  pomodoro está en [`../joan-paso4.md`](../joan-paso4.md); úsalo para preparar la
  funcionalidad, pero registra en la ficha solo lo que el participante hizo y
  dijo. No crear registros duplicados allí.
- **V3 (Alex):** sintetizar las fichas reales en el README del proyecto.
- **S1 (Carles):** los datos de Juan son para ensayar la demo. Para observar si
  una persona sabe crear su tarea/examen, utiliza una cuenta aislada vacía en
  lugar de cargarle esos datos previamente.

## Índice de sesiones

Rellena cada fila solo después de una sesión real. No guardes nombres completos,
contacto ni otros identificadores.

| Código | Estado | Perfil no identificativo | Fecha | Responsable de registro |
|---|---|---|---|---|
| ATG | Realizada | 16 · 1º grado medio · ordenador | 13/12/2026 | Carles |
| — | Realizada | 18 años · 1º de carrera · móvil | 13/12/2026 | Héctor |
| — | Realizada | 15 · 4º ESO · ordenador | 13/12/2026 | Joan |
| C04 | Realizada | 18–24 · Magisterio Infantil (universitaria) · móvil | 13/12/2026 | Alex |

Fichas: [`entrevista-Carles-pendiente-cita.md`](entrevista-Carles-pendiente-cita.md) (ATG) · [`entrevista-Hector-pendiente-cita.md`](entrevista-Hector-pendiente-cita.md) · [`entrevista-Joan-pendiente-cita.md`](entrevista-Joan-pendiente-cita.md) · [`entrevista-Alex-pendiente-cita.md`](entrevista-Alex-pendiente-cita.md) (C04). Síntesis conjunta en [`SINTESIS-VALIDACION.md`](SINTESIS-VALIDACION.md).

## Estado de validación

- Entrevistas realizadas: **4 de 4** (ATG/Carles, Héctor, Joan y C04/Alex, todas
  el 13/12). Dos participantes son menores (16 y 15): fuera del perfil prioritario
  del protocolo, registrado como limitación.
- Hallazgos/resultados: **síntesis realizada** → `SINTESIS-VALIDACION.md`
  (patrones, errores E1–E10 y mejoras L/M/T priorizadas).
- V3 (README con muestra y límites): pendiente, con la síntesis ya lista.
