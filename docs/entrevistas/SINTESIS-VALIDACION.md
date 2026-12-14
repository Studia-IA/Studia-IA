# Síntesis de validación · Studia-IA v0.1

**Fecha:** 14/12/2026 · **Preparado para:** Issue #46 (V2/V3)
**Fichas fuente:** [`entrevista-Carles-pendiente-cita.md`](entrevista-Carles-pendiente-cita.md) (ATG, 13/12) · [`entrevista-Alex-pendiente-cita.md`](entrevista-Alex-pendiente-cita.md) (C04, 13/12) · [`entrevista-Hector-pendiente-cita.md`](entrevista-Hector-pendiente-cita.md) (sesión real del 13/12, ficha parcialmente completada: los campos vacíos son preguntas sin respuesta del entrevistado, no ausencia de sesión) · [`entrevista-Joan-pendiente-cita.md`](entrevista-Joan-pendiente-cita.md) (pendiente de completar)

> **Estado de la muestra:** 3 sesiones externas **reales** (ATG, C04 y ficha
> Héctor) + 1 ficha pendiente (Joan). Todo lo contado como «2/3» o «3/3»
> **es sobre 3 participantes**, no sobre 4. Con una muestra tan pequeña, nada
> de lo siguiente es generalizable: son señales fuertes y coherentes, no
> estadísticas.

---

## 1. Retrato del usuario (lo que nos dicen antes de usar la app)

| Aspecto | ATG (Carles) | C04 (Alex) | Ficha Héctor |
|---|---|---|---|
| Perfil | 16 · 1º grado medio · **ordenador** | 18–24 · Magisterio Infantil · **móvil** | 18 · 1º de carrera · **móvil** |
| Cómo se organiza hoy | Agenda; prioriza el examen más cercano | Subraya apuntes; se hace calendario de exámenes | Agenda; empieza por lo que más le cuesta |
| Su problema principal | **Comenzar** (pocas ganas) | **Ponerse** (empezar tarde; presión ayuda, pereza frena) | **Apuntar las tareas** en la agenda (tarea administrativa, no estudio) |
| Qué le frena | Las pocas ganas | La pereza | Jugar a la Play |
| Qué le empuja | «No querer suspender» | La presión | Conseguir buenos resultados |
| Usa IA ya | Sí (resúmenes en ChatGPT) | — | Sí (se ayuda con IA para estudiar) |

**Patrón 1 — el dolor real es EMPEZAR, no planificar (2/3 explícito + 1 coherente):**
ATG («comenzar») y C04 («le cuesta ponerse, empieza tarde») lo dicen de forma
directa. El tercero apunta a la tarea administrativa de apuntar, que es el mismo
tipo de fricción de arranque. Los usuarios ya se organizan como pueden; **lo que
no consiguen es arrancar**. Studia-IA encaja justo ahí (pomodoro + plan de Luna
para romper la inercia), y **no** si se vende como otra agenda.

**Patrón 2 — ya usan IA externa (2/3, y el tercero la pide implícitamente):**
dos entrevistados estudian hoy con ChatGPT/resúmenes por IA. Esperan «un ChatGPT
integrado y con contexto». Eso es nuestra ventaja (contexto real de tareas y
exámenes) y nuestra amenaza (si Luna responde peor que lo que ya tienen, sobra).

**Patrón 3 — el móvil es el dispositivo natural (2/3):** C04 y la ficha Héctor
probaron en móvil. El único de escritorio es ATG. La validación móvil importa.

---

## 2. Comportamiento observado en el recorrido

| Paso del recorrido | Resultado | Frecuencia |
|---|---|---|
| Abrir, acceder, entender el panel | ✅ sin ayuda (1 min, ficha H) | 3/3 |
| Crear tarea + examen | ✅ sin ayuda (1 min, ficha H) | 3/3 (con 1 error, ver E2) |
| Preguntar a Luna | ✅ sin ayuda (30 s) | 3/3 (con fricción de respuesta, ver E1/E3) |
| Pomodoro de 1 min | ✅ sin ayuda (15 s) | 3/3 |
| Ver el cambio en Progreso | ✅ sin ayuda (15 s) / ⏱ no probado | 2/3 |
| Recargar y reconocer persistencia | ✅ (C04) / no probado | 1/3 |

**Lo más valioso (3/3):** **nadie necesitó ayuda para completar el recorrido**.
La app se entiende sola: «buscar los apartados le pareció fácil» (ficha H),
«acceder fue fácil» (C04). Los tiempos registrados (ficha H) suman ~3 min
con pomodoro incluido: **la demo del 14 cabe de sobra**.

**Observación de oro (2/3):** **el usuario nuevo va directo a Luna.** ATG fue
directa a la IA al abrir; el entrevistado de la ficha H, al día siguiente,
«usaría la IA para hacer resúmenes y el cronómetro para organizar el tiempo».
Luna + pomodoro son el dúo que el usuario recuerda y reutiliza — el diferencial
está donde decimos que está, pero solo si Luna responde bien.

**Matiz honesto (ficha H):** en esa sesión hubo ayuda del entrevistador «ir
diciendo lo que tenía que hacer» (guiado durante la sesión). No invalida el
recorrido —no interfirió en los pasos— pero queda anotado.

---

## 3. Errores encontrados (técnicos y de producto)

| # | Error / fricción | Dónde | Severidad | Evidencia |
|---|---|---|---|---|
| **E1** | **Luna dice «no tienes exámenes» cuando el usuario aún no ha creado nada** → no entiende por qué y desconfía | Paso Luna | 🔴 alta (bloqueo de confianza) | ATG: necesitó ayuda del entrevistador para entenderlo |
| **E2** | **Un examen no llegó a crearse** (sin texto exacto del error) | Paso crear tarea/examen | 🟡 media (error técnico a reproducir) | ATG, ~12:05 del 13/12 |
| **E3** | **Luna «no contesta exacto a la pregunta» y «no tiene suficiente contexto para contestar a todas las preguntas»**; propone resúmenes pero no resuelve lo preguntado | Paso Luna | 🔴 alta | Ficha Héctor: marcado como «Error» en la tabla; confianza Luna **2/5** |
| **E4** | **Estilo de texto de Luna poco profesional** (percibido como poco de fiar) | Paso Luna | 🟡 media | C04 (9/10 utilidad, crítica explícita al texto) |
| **E5** | **Diseño móvil: le falta compactación**; la participante dejaría la app si la presentación móvil no es suficientemente compacta | App en móvil | 🟡 media (riesgo abandono) | C04: «aprender a utilizarla» más difícil que acceder |
| **E6** | **Falta música/ambiente de estudio** | Paso Estudio | ⚪ preferencia (con gancho de pago) | Ficha Héctor: motivo de su 4/5 |
| **E7** | **Abandono estacional:** «dejaría de usarla en época que no haya exámenes» | Retención | ⚪ estratégico | Ficha Héctor |
| **E8** | (contexto conocido, ya corregido el 14) Modal de recuperación tapado por el login (`z-index`) | Login | ✅ cerrado | Fix #68 v0.5.16, `analisis-issue-68.md` |

**Patrón transversal — 3/3 los problemas serios del recorrido pasan por Luna.**
Nadie criticó el panel, los formularios ni el pomodoro: los tres fallos graves
registrados (E1, E3, E4) son de Luna. Es a la vez el mayor activo y el mayor
riesgo del producto. **Si se mejora una sola cosa, que sea Luna.**

---

## 4. Valoraciones y disposición a pagar

| Ficha | Utilidad | Facilidad | Confianza Luna | ¿Pagaría 4,99 €/mes? |
|---|---|---|---|---|
| ATG (Carles) | 5/5 | 4/5 | 3/5 | **No** — «no tiene dinero» |
| C04 (Alex) | 9/10 | 7/10 | buena (sin número) | **No** — «debería ser más barato, app recién lanzada sin trayectoria» |
| Ficha Héctor | 4/5 | 5/5 | **2/5** — «no hace las cosas bien, le falta contexto y más opciones útiles» | **Probablemente sí** — «dinero bien invertido», propone 4 € |

**Lectura:**
- **Utilidad alta en los 3** (5, 9/10, 4) → el producto resuena.
- **Confianza en Luna es la nota más baja** (2/5, 3/5) y la única crítica con
  «Error» registrado. Coincide con los 3 problemas del recorrido.
- **Precio: 2/3 rechazan 4,99 €** (uno por dinero, otro por falta de
  trayectoria) y **el que pagaría pide 4 €**. Señal coherente: el precio de
  lanzamiento está alto para una app sin trayectoria. La alternativa de créditos
  pequeños (1,99 €, ya barajada en el README) encaja con este perfil de
  estudiantes.

---

## 5. Mejoras propuestas (ordenadas por frecuencia y coste)

### 🔴 Prioridad 1 — Luna (3/3 la citan; 2 con bloqueo de confianza)

| ID | Mejora | Coste | Origen |
|---|---|---|---|
| **L1** | Luna **nunca debe decir «no tienes X» a secas**: con contexto vacío, guiar con llamada a la acción («aún no tienes exámenes creados → crea el primero y te monto un plan»). Implementable en el `system prompt` de la Edge Function `luna-chat`, sin tocar la vista | Bajo | E1 (ATG) |
| **L2** | **Enriquecer el contexto real que recibe Luna** (tareas vencidas, racha, objetivo diario, asignaturas, minutos de hoy) y endurecer el prompt para que **responda a lo preguntado**, no a lo genérico | Medio | E3 (ficha H) |
| **L3** | **Cuidar el registro de las respuestas**: claras, breves, con formato de lista cuando proceda, sin relleno | Bajo | E4 (C04) |
| **L4** | **Crear desde el chat:** que Luna pueda ofrecer generar la tarea/examen que acaba de recomendar (cerrar el ciclo consejo→acción). El usuario ya va directo a Luna: aprovecharlo | Medio | ATG + ficha H («usaría la IA para…») |
| L5 | Sugerir **resúmenes/planes accionables** dentro de la app: el usuario ya pide eso a ChatGPT; dárselo integrado con sus datos | Medio | ATG + ficha H |

### 🟡 Prioridad 2 — Móvil (2/3 lo usan; 1 riesgo de abandono declarado)

| ID | Mejora | Coste | Origen |
|---|---|---|---|
| **M1** | **Compactar la vista móvil** del panel y del recorrido (360 px, como exige AGENTS.md): menos scroll, acciones principales a la vista | Medio | E5 (C04) + ficha H (móvil) |
| M2 | **Onboarding de primera sesión** (3 pasos): «acceder es fácil, aprender a usarla no». El onboarding existe: añadir atajo visible a Luna y al pomodoro desde el panel | Bajo | C04 |

### 🟡 Prioridad 3 — Errores técnicos abiertos

| ID | Mejora | Coste | Origen |
|---|---|---|---|
| **T1** | **Reproducir E2**: probar creación de examen en todas las combinaciones (sin fecha, sin asignatura, sola, dos seguidas…). Añadir test cuando se localice | Bajo | E2 (ATG) |
| T2 | Confirmar E7/#68 en la preview de producción (email real de recuperación) | Bajo | PR #71 |

### ⚪ Prioridad 4 — Retención y negocio (más evidencia antes de decidir)

| ID | Mejora | Origen |
|---|---|---|
| P1 | **Música/ambiente de estudio** (ruido blanco, lo-fi) en Estudio — candidato claro a **función Premium** (el entrevistado lo pidió y pagaría) | Ficha H |
| P2 | **Precio de lanzamiento menor** (≈2,99–4 €) o pack de créditos pequeños (1,99 €) — 2/3 rechazan 4,99 €, el pagario propone 4 € | ATG + C04 + ficha H |
| P3 | **Ritual en épocas sin exámenes** (E7): racha, objetivos semanales, repaso espaciado — para que la app no dependa solo de épocas de examen | Ficha H |
| P4 | Tema de color (preferencia individual, no priorizar) | Ficha H |

---

## 6. Qué NO se probó (deuda de validación)

- **Persistencia tras recargar** observada solo en C04; ATG y ficha H no lo
  registraron. **Ensayarlo en el recorrido del 14.**
- Ficha **Joan** pendiente de completar → la muestra subirá a 4 cuando esté.
- Ficha Héctor: cerrar campos vacíos restantes (cita textual, severidad,
  limitaciones) y la fila de recarga/persistencia.

---

## 7. Qué hacemos con esto (propuesta para el grupo)

1. **Demo del 14:** el recorrido demostrado es sólido (3/3 sin ayuda):
   presentadlo tal cual. Luna se muestra **después** de crear el examen (evitar
   el momento «no tienes exámenes» en vivo).
2. **Sprint post-14:** issues **L1 + L2 + L3** (Luna) y **M1** (móvil): las 3/3
   señales apuntan ahí. **T1** para cazar el error del examen. **L4** como
   siguiente iteración si L1-L3 van bien.
3. **Negocio:** replantear el precio (P2) y valorar música como Premium (P1)
   antes de activar cobros.
4. **V3 (Alex):** usar esta síntesis + fichas completadas para el README v2,
   declarando muestra (3, de ellas 1 menor de edad y perfiles mixtos) y límites.

---

## 8. Registro de patrones (para la V3)

| Patrón | Frecuencia (sobre 3) | Severidad |
|---|---|---|
| El problema del usuario es **empezar**, no planificar | 2/3 explícito, 3/3 coherente | — (contexto de producto) |
| El usuario nuevo **va directo a Luna** y la reutilizaría | 2/3 | — (positivo: valida el diferencial) |
| **Recorrido completo (4 pasos) sin ayuda** | 3/3 | — (positivo: la demo es segura) |
| **Luna: contexto pobre / respuesta no accionable** | 2/3 (una marcado «Error») + 1/3 desconfianza | 🔴 bloqueo de confianza |
| **Luna: estilo de texto poco profesional** | 1/3 | fricción |
| Crítica de **diseño/compactación móvil** | 1/3 (con riesgo de abandono) | fricción |
| **Rechazo del precio 4,99 €** | 2/3 | preferencia/comercial |
| Pide **música de estudio** (y pagaría con ese extra) | 1/3 | preferencia + gancho Premium |
| **Usa IA externa (ChatGPT) ya** para estudiar | 2/3 | contexto de producto |
| **Abandono estacional** (épocas sin exámenes) | 1/3 | estratégico |
