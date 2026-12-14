# Síntesis de validación · Studia-IA v0.1

**Fecha:** 14/12/2026 · **Preparado para:** Issue #46 (V2/V3)
**Fichas fuente:** [`entrevista-Carles-pendiente-cita.md`](entrevista-Carles-pendiente-cita.md) (ATG, 13/12) · [`entrevista-Alex-pendiente-cita.md`](entrevista-Alex-pendiente-cita.md) (C04, 13/12) · [`entrevista-Joan-pendiente-cita.md`](entrevista-Joan-pendiente-cita.md) (sin completar) · [`entrevista-Hector-pendiente-cita.md`](entrevista-Hector-pendiente-cita.md) (parcial: 30 min, móvil)

> **Estado de la muestra:** 2 fichas completas + 1 parcialmente rellena + 1 pendiente.
> Las sesiones de Joan y Héctor deben completarse y actualizarse aquí.
> Los hallazgos de **las 3 sesiones (ATG, C04, ficha de Héctor)** se cuentan
> como 1/N o 2/N (mostrado por N personas), no como afirmaciones generales.
> Con una muestra tan pequeña, nada de lo siguiente es generalizable: son
> señales a aprovechar, no estadísticas.

---

## 1. Retrat del usuario (lo que nos dicen antes de usar la app)

| Aspecto | ATG (Carles) | C04 (Alex) | Ficha Héctor (parcial) |
|---|---|---|---|
| Perfil | 16 · 1º grado medio · ordenador | 18–24 · Magisterio Infantil · **móvil** | 18 · 1º de carrera · **móvil** |
| Cómo se organiza hoy | Agenda; prioriza el examen más cercano | Subraya apuntes; se hace calendario de exámenes | Agenda; empieza por lo que más le cuesta |
| Su problema principal | **Comenzar** (pocas ganas) | **Ponerse** (empezar tarde; presión ayuda, pereza frena) | Apuntar tareas en la agenda |
| Usa IA ya | Sí (resúmenes en ChatGPT) | — | Sí (se ayuda con IA para estudiar) |

**Patrón claro (2/3, los 3 coinciden donde registrado):** el dolor **no es
planificar, es EMPEZAR**. Los usuarios se organizan como pueden (agenda, papel,
calendario propio), pero les cuesta arrancar. Studia-IA encaja en ese hueco
justo si ayuda a romper la inercia inicial (pomodoro + plan de Luna), no si
compite contra la agenda.

**Otro patrón:** dos de los tres **ya usan IA para estudiar** (resúmenes con
ChatGPT). Esperan que Luna funcione "como ChatGPT pero integrada": es nuestra
ventaja y nuestra amenaza (si Luna responde peor que lo que ya tienen, pierden).

---

## 2. Comportamiento observado en el recorrido

| Paso del recorrido | Resultado | Quién |
|---|---|---|
| Abrir, acceder, entender el panel | ✅ sin ayuda (3/3) | ATG, C04, ficha H |
| Crear tarea + examen | ✅ sin ayuda (3/3) | los 3 |
| Preguntar a Luna | ✅ sin ayuda (3/3) | los 3 |
| Pomodoro de 1 min | ✅ sin ayuda (3/3) | los 3 |
| Ver el cambio en Progreso | ✅ (C04, ficha H) / ⏱ no probado (ATG) | 2/3 |
| Recargar y reconocer persistencia | ✅ (C04) / no probado | 1/3 |

**Lo más valioso:** **nadie necesitó ayuda para el recorrido completo**. La app
se entiende sola. Los tiempos registrados (ficha Héctor): panel 1 min, crear
tarea/examen 1 min, Luna 30 s, pomodoro 15 s, progreso 15 s. El recorrido
completo cabe de sobra en los 5 min de la demo.

**Observación de oro (ATG):** *"cuando abrió la aplicación fue directa a
preguntar a la IA"*. Luna es el gancho del producto, no el panel. La primera
interacción del usuario nuevo es el chat, no las vistas.

---

## 3. Errores encontrados (técnicos y de producto)

| # | Error / fricción | Dónde | Severidad | Evidencia |
|---|---|---|---|---|
| **E1** | **Luna dice «no tienes exámenes» cuando el usuario aún no ha creado nada** → el usuario no entiende por qué y desconfía | Paso Luna | 🔴 alta | ATG: necesitó ayuda del entrevistador para entenderlo |
| **E2** | **Un examen no llegó a crearse** (sin texto exacto del error) | Paso crear tarea/examen | 🟡 media | ATG, ~12:05 del 13/12. **Hay que reproducirlo** |
| **E3** | **Luna «no contesta exacto a la pregunta»** y «no tiene suficiente contexto»; propone hacer resúmenes pero sin resolver lo preguntado | Paso Luna | 🔴 alta | Ficha Héctor: confianza en Luna 2/5 — «No hace las cosas bien. Le falta contexto» |
| **E4** | **Estilo de texto de Luna poco profesional** (descuidado/tono informal percibido como poco de fiar) | Paso Luna | 🟡 media | C04 (9/10 utilidad pero crítica explícita al texto) |
| **E5** | **Diseño móvil: le falta compactación**; la participante dejaría de usarla si la presentación en móvil no mejora | Toda la app en móvil | 🟡 media | C04 (móvil, 30 min): "aprender a utilizarla" más difícil que acceder |
| **E6** | **Falta música/ambiente de estudio** | Paso Estudio | ⚪ preferencia | Ficha Héctor: motivo de su 4/5 en utilidad |
| **E7** | (contexto conocido, ya corregido) Modal de recuperación quedaba tapado por el login | Login | ✅ cerrado | Fix #68 (v0.5.16), ver `analisis-issue-68.md` |

**Patrón transversal (3/3):** **Luna es a la vez el mayor activo y el mayor
riesgo**. Nadie criticó el panel, el formulario ni el pomodoro — todos los
problemas serios del recorrido pasan por Luna (E1, E3, E4). Si mejoramos solo
una cosa, que sea Luna.

---

## 4. Valoraciones y disposición a pagar

| Ficha | Utilidad | Facilidad | Confianza Luna | Pagaría 4,99 €/mes |
|---|---|---|---|---|
| ATG (Carles) | 5/5 | 4/5 | 3/5 | **No** («no tiene dinero») |
| C04 (Alex) | 9/10 | 7/10 | buena | **No** («debería ser más barato, app sin trayectoria») |
| Ficha Héctor | 4/5 | 5/5 | **2/5** | **Probablemente sí** («dinero bien invertido»; propone 4 €) |

- Utilidad media ≈ 8/10: **el producto interesa**.
- Confianza en Luna es la nota más baja (2/5, 3/5) y con más motivos: el
  diferencial del producto es su punto débil actual.
- Precio: 2 de 3 rechazan 4,99 € (motivo económico / falta de trayectoria), 1
  pagaría pero a 4 €. **Señal (no estadística): el precio de lanzamiento está
  alto y sin justificación de trayectoria visible.**

---

## 5. Mejoras propuestas (ordenadas por frecuencia y coste)

### 🔴 Prioridad 1 — Luna (3/3 fichas la citan, 2 con bloqueo de confianza)

| ID | Mejora | Coste | Origen |
|---|---|---|---|
| **L1** | Cuando el contexto esté vacío, Luna **no debe decir «no tienes X» a secas**: debe guiar con llamada a la acción («aún no tienes exámenes creados → crea el primero y te monto un plan»). Implementable en el `system prompt` de `luna-chat` (Edge Function) sin tocar la vista | Bajo | E1 (ATG) |
| **L2** | **Aumentar el contexto real que recibe Luna** y exigirle respuesta accionable: hoy «no contesta exacto a la pregunta». Revisar qué campos del estado se mandan en `ctx` (tareas vencidas, racha, objetivo diario, asignatura) y endurecer el system prompt | Medio | E3 (ficha H) |
| **L3** | **Mejorar el registro/tono de las respuestas** (claras, breves, sin relleno, con formato de lista cuando proceda) | Bajo | E4 (C04) |
| L4 | Ofrecer en Luna **lo que el usuario ya pide a ChatGPT**: plan de estudio + resumen. Encajar el prompt para que proponga acciones concretas dentro de la app, no consejos genéricos | Medio | ATG + C04 |

### 🟡 Prioridad 2 — Móvil (1/3 pero con riesgo de abandono declarado)

| ID | Mejora | Coste | Origen |
|---|---|---|---|
| **M1** | **Compactar la vista móvil**: panel y recorrido principal sin scroll de más; comprobar 360 px (lo pide AGENTS.md) | Medio | E5 (C04, la que más tiempo usó la app en móvil) |
| M2 | Revisar onboarding/primera sesión: «acceder es fácil, aprender a usarla no» → una guía de 3 pasos al entrar (ya existe el onboarding: hacerle una pasada) | Bajo | C04 |

### 🟡 Prioridad 3 — Errores técnicos abiertos

| ID | Mejora | Coste | Origen |
|---|---|---|---|
| **T1** | **Reproducir el fallo E2**: crear examen y ver si falla alguna combinación (sin fecha, sin asignatura, hora…). Añadir test cuando se localice | Bajo | E2 (ATG) |
| T2 | Confirmar E7 en la preview de producción del PR #71 (email real de recuperación) | Bajo | fix #68 |

### ⚪ Prioridad 4 — Producto/comercial (más evidencia antes de decidir)

| ID | Mejora | Origen |
|---|---|---|
| P1 | **Música/ambiente de estudio** (ruido blanco, lo-fi) en Estudio — posible función Premium | Ficha H |
| P2 | **Precio de lanzamiento** inferior (≈2,99–4 €) o pack de créditos pequeños (los 1,99 € ya barajados en el README) — 2/3 rechazan 4,99 € | ATG + C04 |
| P3 | Luna puede ayudar al usuario a **crear la tarea/examen desde el chat** (el 2 de los 3 ya va directo a Luna; cerrar el ciclo) — idea propia del análisis | ATG |
| P4 | Tema de color (un usuario cambiaría «el color de la web») — preferencia individual, no priorizar | Ficha H |

---

## 6. Qué NO se probó (deuda de validación)

- **Progreso y persistencia tras recargar** no se observaron en ATG (tiempo) ni
  en gran detalle en las otras. **Ensayar en el recorrido del 14.**
- Ficha Joan pendiente. Ficha Héctor: cerrar tabla, errores técnicos, cita y
  síntesis.
- Pruebas pendientes del ensayo del 13→14 (demo) en producción.

---

## 7. Qué hacemos con esto (propuesta para el grupo)

1. **Antes de la demo del 14:** nada nuevo en código; E7 ya corregido y en verde.
   Demostrad el recorrido tal cual (los 3 lo hicieron sin ayuda → la demo es segura).
2. **Sprint post-14:** abrir issues de L1 + L2 + L3 (Luna) y M1 (móvil). Son
   donde 3/3 señales apuntan. T1 (exámen que no se creó) para reproducirlo
   quieto.
3. **V3 (Alex):** con esta síntesis + las fichas completadas, actualizar README
   con método/muestra, hallazgos y cambios previstos (con los límites de la
   muestra declarados).

---

## 8. Registro de patrones (para la V3)

| Patrón | Frecuencia | Severidad |
|---|---|---|
| El problema es **empezar**, no planificar | 2/2 registrado | — (contexto de producto) |
| El usuario nuevo **va directo a Luna** | 2/2 | — |
| **Recorrido completo sin ayuda** (4 pasos) | 3/3 | — (positivo) |
| **Luna: contexto pobre o respuestas poco accionables** | 3/3 | bloqueo de confianza (1), fricción (2) |
| Crítica de **diseño/compactación móvil** | 1/3 (la usuaria móvil) | fricción + riesgo abandono |
| **Rechazo del precio 4,99 €** | 2/3 | preferencia/comercial |
| Pide **música de estudio** | 1/3 | preferencia |
| Usa **IA externa (ChatGPT) ya** para estudiar | 2/3 | contexto de producto |
