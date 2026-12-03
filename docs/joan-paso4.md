# Guion del paso 4 · Joan (pomodoro → racha y progreso)

**Demo:** lunes 14 dic 2026 · bloque 3:00–4:30 (90 s)
**Paso 4 del recorrido:** "Estudia → lanza un pomodoro → al terminar sube la
racha y el progreso." Cierra el ciclo: organizar → preguntar → **estudiar**.

> Documento de apoyo del ensayo. No sustituye a `docs/demo.md` (guion general,
> de Alex) ni a la Issue #35. Cuando el #40 esté fusionado, el desplegable de
> "Foco" admite 1 minuto: es lo que hace posible este paso en vivo.

## Antes de nada: preparar la cuenta de Juan

La cuenta de Juan (3 tareas, 2 exámenes, examen mañana) la monta el botón de
datos de demo (Issue #36, Carles). Para **ensayar solo el paso 4** sin esperar
a Carles, usa el script de consola del repo:

```
tools/paso4-demo.js
```

Se pega entero en la consola (F12) con la app abierta y deja:

- 3 asignaturas (Mecánica, Tecnología, Matemáticas), 3 tareas, 2 eventos.
- Racha de **2 días** (ayer y anteayer), hoy a 0 minutos.
- Objetivo diario 120 min, **Foco a 1 min y descanso automático OFF**
  (si no, al terminar el pomodoro se lanzaría un descanso de 5 min en plena
  demo: tiempo muerto).
- XP inicial 405 (nivel 4). **Tras el pomodoro en vivo: 421 XP y racha 3**
  (la fórmula del store: `round(1 min × 0.6) + 15` de bonus pomodoro).

Después de pegarlo, **recarga (F5)**. Para repetir el ensayo, vuelve a pegarlo:
sobrescribe el estado.

> ⚠️ El script pisa el `localStorage` de la cuenta con la que ensayes. Usa una
> cuenta de demo, nunca la de una persona real ni la de producción.

## Coreografía (90 s)

| Tiempo | Qué hago | Qué digo (aprox.) |
|---|---|---|
| 3:00–3:15 | Llego al bloque desde la vista de Luna. Navego a **Estudio** (menú lateral). | "Ya sabemos qué estudiar. Lo siguiente es empezar, y aquí es donde Juan se atasca: le cuesta arrancar." |
| 3:15–3:30 | Señalo el anillo con **01:00**, la asignatura **Mecánica** y la tarea **"Problemas de cinemática"** asociadas. | "La app le apunta la asignatura y la tarea de la sesión, así el esfuerzo queda ligado a algo concreto. Y si en mitad Juan cambia de idea, no pasa nada: la ronda se marca con la tarea con la que empezó." |
| 3:30–3:40 | Clic en **Empezar**. El chip del temporizador aparece arriba a la derecha. | "Y le damos a Empezar." |
| 3:40–4:20 | **Mientras corren los 60 s:** recargar la página con el pomodoro en marcha para enseñar que **sigue contando** (continúa con el tiempo real restante, no se reinicia). De fondo, en voz alta: | "Un minuto de reloj, y esto no es relleno: es la prueba de que Juan puede cerrar la pestaña, perderla, y al volver su sesión sigue ahí. Con el pomodoro de 25 minutos reales esto es lo mismo, solo que más largo." |
| 4:20–4:40 | El pomodoro termina solo: **beep** + **confeti** + toast *"¡Sesión completada! +16 XP · racha de 3 días"*. Enseño el toast y la tarjeta **"Sesiones de hoy"** (1 sesión · 1 min). | "Suena el aviso, celebra la sesión y le suma la racha de 2 a 3. Esto es lo que faltaba en las otras apps que probó: ver que el esfuerzo de hoy cuenta." |
| 4:40–4:55 | Voy al **Panel** (o a **Progreso**): la tarjeta **"Hoy"** marca **1 min** y debajo "1 / 120 min del objetivo de hoy"; racha 3, XP 421. Clic a **"Progreso"** para ver la barra del mapa de calor de hoy. | "Y aquí lo ve entero: hoy ya suma, objetivo, racha y mapa de calor. El ciclo está cerrado: organizar → preguntar → estudiar → ver el resultado." |
| 4:55–5:00 | Frase de cierre y relevo al cierre de Alex/Héctor. | "Eso es Studia-IA en 5 minutos: de no saber por dónde empezar a ver tu progreso. ¿Preguntas?" |

## Frase de relevo si el pomodoro se adelanta o se atrasa

- **Si sobra tiempo** (termina antes de 4:20): enseñar "Sesiones de hoy" con
  calma, y el modo de **sesión manual** ("¿Has estudiado sin temporizador?
  Apúntalo aquí") como botón de salida de emergencia: registra una sesión
  de X minutos y suma igual.
- **Si falta tiempo**: atajar — toast y Panel; omitir Progreso. El paso 2 ya
  enseñó la persistencia; el recargado del paso 4 se puede contar sin
  mostrarlo ("y si recargas, sigue contando: lo hemos probado mil veces").

## Comprobaciones del ensayo

- [ ] Chip del temporizador visible durante la ronda (topbar).
- [ ] Recarga a mitad: sigue corriendo, **no** duplica sesión al terminar.
- [ ] Toast con `+16 XP · racha de 3 días` visible 4 s, con ráfaga de confeti
      (~0,7 s; no sale con `prefers-reduced-motion: reduce`).
- [ ] "Sesiones de hoy": 1 sesión · Pomodoro · 1 min.
- [ ] Panel: racha 3, objetivo 1/120 min, XP 421 (nivel 4).
- [ ] Progreso: la tarjeta **"Hoy"** abre la rejilla con "1 min · 1 / 120 min del
      objetivo de hoy"; mapa de calor con el día de hoy activo.
- [ ] Con **Foco a 25 min** (configuración real): el botón "Continuar" aparece
      tras recargar (no "Empezar").
- [ ] Móvil: a 360/390 px el anillo y las pestañas de modo caben sin scroll
      horizontal (lo cubre `tools/arnes/mobile.test.js`, 34/34).

## Límites del pomodoro en la v0.1 (alcance, no fallos)

Decidido el 1 dic tras el primer ensayo:

- **El foco se ajusta en minutos enteros** (1–90): no hay 2:30. Para la demo
  basta con 1 min. Un formato `mm:ss` requeriría cambiar el units del `store`
  (cosas de Héctor) sin beneficio para el recorrido; queda para después.
- **La sesión solo se registra al completar el pomodoro**: si reseteas o
  cambias de modo a mitad, el tiempo transcurrido **no cuenta** (0 min). Es
  un comportamiento deliberado: el pomodoro promete ciclos cerrados, no un
  cronómetro. Queda anotado como mejora futura (registrar el tiempo real
  abandonado ≥ 1 min) para el sprint siguiente.

## Registro de ensayos

| Fecha | Tiempo real del bloque | Qué ha fallado / ajustado |
|---|---|---|
| 1 dic 2026 | ~90 s | Ensayo completado: todo funciona. Detectados dos límites de alcance (minutos enteros, tiempo abandonado no cuenta) → ver sección "Límites". Anotar el tiempo exacto en el próximo ensayo. |

## Plan B (propio del paso 4)

1. **El pomodoro no termina en el momento** → se cuenta lo que ya hace la app
   (racha, sesiones) y se enseña la sesión registrada de un ensayo previo. No
   se finge: se dice "esta sesión viene del ensayo de esta mañana".
2. **La app no arranca o el pomodoro se atasca** → grabación del ensayo
   (Plan B general de `docs/demo.md`).
3. **Sin sonido para el beep** → el toast y la subida de racha son la señal
   principal; el beep es extra.