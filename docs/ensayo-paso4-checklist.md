# Checklist de ensayo · paso 4 (Joan)

**Para imprimir o tener abierto el lunes 14 dic.** Complementa el guion de
`docs/joan-paso4.md` (no lo sustituye). Formato pensado para marcar a mano
durante el ensayo general del jueves 3 y el día de la demo.

## Preparación (antes de empezar)

- [ ] Cuenta de **demo** abierta (nunca cuenta real ni de producción).
- [ ] `tools/paso4-demo.js` pegado en la consola (F12) y **F5** hecho.
- [ ] Estado verificado: racha **2** (ayer+anteayer), hoy 0 min, objetivo 120,
      Foco **1 min**, descanso **OFF**, XP **405** (nivel 4).
- [ ] App en `https://studia-ai.netlify.app` (o local como plan B).
- [ ] Cronómetro a mano. Sonido ON (comprobar el beep de antemano).
- [ ] Ventana limpia: DevTools cerrado salvo que toque enseñar algo.

## Coreografía (crono real: ____ s · objetivo 90 s)

| # | Hora | Acción | ✔ |
|---|---|---|---|
| 1 | 3:00 | Navego a **Estudio** desde Luna | |
| 2 | 3:15 | Señalo anillo **01:00** + Mecánica + "Problemas de cinemática" | |
| 3 | 3:30 | Clic **Empezar** → chip del temporizador visible arriba | |
| 4 | 3:40 | **Recargo** con el pomodoro en marcha → sigue, no se reinicia | |
| 5 | 4:20 | Fin solo: **beep + confeti + toast** "+16 XP · racha de 3 días" | |
| 6 | 4:40 | **Panel**: "Hoy" 1 min · anillo 1% · racha 3 · nivel 4 | |
| 7 | 4:55 | **Progreso**: barra del mapa de calor con hoy activo | |
| 8 | 5:00 | Cierre + relevo a Alex/Héctor | |

## Comprobaciones (las del guion, una a una)

- [ ] Chip del temporizador visible durante la ronda.
- [ ] Recarga a mitad: sigue corriendo y **no duplica** sesión al terminar.
- [ ] Toast visible 4 s con la ráfaga de confeti (~0,7 s).
- [ ] "Sesiones de hoy": 1 sesión · Pomodoro · 1 min.
- [ ] Panel: racha 3, anillo al 1% (objetivo 1/120), nivel 4 (XP 421, el número suelto no se pinta).
- [ ] Progreso: "Hoy" abre la rejilla con "1 min · 1 / 120 min del objetivo".
- [x] Con Foco 25 min: tras recargar aparece **"Continuar"** (no "Empezar"). *Verificado
      en el ensayo del 10/12: conserva el progreso de la ronda; con el pomodoro
      ya terminado vuelve a "Empezar", que es lo correcto.*
- [ ] Móvil 360/390 px: anillo y pestañas caben, sin scroll horizontal.

## Frases de salida de emergencia

- **Sobra tiempo** → enseñar "Sesiones de hoy" con calma + modo **sesión
  manual** (botón "Añadir" → "¿Has estudiado sin el temporizador? Apúntalo
  aquí").
- **Falta tiempo** → atajar: toast y Panel; omitir Progreso. Contar el
  recargado sin mostrarlo.
- **No suena el beep** → el toast y la racha son la señal principal.
- **Pomodoro no termina** → enseñar sesión de un ensayo previo **diciéndolo
  en voz alta** ("esta sesión viene del ensayo de esta mañana"). No fingir.
- **App no arranca** → grabación del ensayo (plan B de `docs/demo.md`).

## Registro del ensayo

| Fecha | Tiempo real | Qué ha fallado / ajustado |
|---|---:|---|
| 10/12 (automático, Chromium) | 0 s (no coreografía) | **14/14 comprobaciones en verde** (login, racha 2→3, chip, recarga sin duplicar, sesión, toast, Panel, Progreso). XP 421 y nivel 4 correctos tras ajustar `paso4-demo.js` (era 471: el script no marcaba el hito "Constancia" como concedido). Checklist actualizado (anillo % y "Continuar"). |
|  |  |  |
