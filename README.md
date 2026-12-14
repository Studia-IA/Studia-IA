# Studia-IA

Studia-IA es una aplicación web para ayudar a estudiantes de ciclos formativos a
organizar tareas y exámenes, planificar el estudio y recibir orientación de
Luna, un asistente conectado a IA. La demo de la versión 0.1 se centra en **Juan**,
un estudiante de 19 años de grado medio de Mecánica que procrastina y se agobia
cuando no sabe por dónde empezar.

**Revisión para la defensa del 14/12/2026** · La v0.1 identifica la entrega del
curso. La versión técnica de `main` en `09e2952` es **0.5.15**.

## Aplicación pública

**URL de la demo: <https://studia-ai.netlify.app>.** El 14/12/2026 respondió
con HTTP 200 y Chrome cargó el formulario de acceso de Studia-IA en un perfil
limpio. `studia-ia.netlify.app` (con «ia») corresponde a otra aplicación.
Las incidencias de dominio [#51](https://github.com/Studia-IA/Studia-IA/issues/51)
y [#59](https://github.com/Studia-IA/Studia-IA/issues/59) están cerradas.

**Antes de presentar:** el HTML y `assets/js/main.js` públicos indican
**0.5.11**, frente a **0.5.15** en `main`. El `main.js` publicado aún no incluye
la [corrección del arranque sin estado](https://github.com/Studia-IA/Studia-IA/commit/b57486a9e7e8e9094edad9ae18937c763260754b).
Revisar el [despliegue de Netlify](https://app.netlify.com/projects/studia-ai)
y ensayar los [cuatro pasos](docs/demo.md) con la cuenta de demostración.
La comprobación del 14/12 llegó hasta el formulario, sin iniciar sesión.

## Funcionalidades y alcance

El repositorio contiene actualmente:

- **Integrado en el código:** autenticación por email con Supabase, persistencia
  por usuario protegida con Row Level Security (RLS), panel, tareas, asignaturas,
  calendario/horario, sesiones de estudio y vistas de progreso.
- **Luna:** llamada a Groq mediante la Edge Function `luna-chat` de Supabase; la
  clave privada de Groq permanece en los Secrets del servidor. Hay un motor
  local alternativo si la llamada remota no está disponible. Luna no interpreta
  apuntes subidos ni es un sistema RAG.
- **Recorrido integrado:** panel con racha y objetivo → crear tarea y examen →
  consultar a Luna → completar un pomodoro y ver el progreso. Para preparar la
  cuenta, «Cargar datos de Juan» añade tres tareas y dos exámenes ficticios
  ([script de la demo](tools/cargar-datos-juan.js)).
- **Simulado/no comercial:** Premium no procesa pagos; el plan y el acceso
  Premium no equivalen a una suscripción cobrada. No se ofrece checkout.
- **Fuera del alcance actual:** RAG sobre apuntes, sincronización con Google o
  Outlook, panel de administración para usuarios y pagos reales con Stripe.

El [guion de la demo](docs/demo.md) detalla las evidencias de cada paso y la
[decisión 004](docs/decisiones.md) explica los recortes de alcance.

## Tecnologías y arquitectura

- **Frontend:** HTML, CSS y JavaScript clásico organizado en IIFE bajo
  `window.Studia`; módulos por vista y rutas hash. No usa framework ni proceso de
  compilación.
- **SDK:** cliente JavaScript de Supabase cargado desde CDN. La aplicación
  también requiere conexión a Internet para Auth, base de datos y servicios
  remotos.
- **Backend y datos:** Supabase Auth y PostgreSQL. El estado de la aplicación se
  guarda como JSON por usuario; RLS limita el acceso a la fila del usuario
  autenticado.
- **Asistente:** Supabase Edge Function `luna-chat` valida el JWT y llama al
  modelo `openai/gpt-oss-20b` a través de Groq. `GROQ_API_KEY` es un secreto del
  servidor y no debe añadirse al frontend ni al repositorio.
- **Publicación:** Netlify sirve los archivos estáticos por HTTPS. La
  [versión pública comprobada](#aplicación-pública) difiere de la de `main`.
- **Calidad/CI:** GitHub Actions ejecuta `.github/workflows/ci.yml` en cada `push`
  y cada `pull_request` con dos trabajos en Ubuntu y Node.js 20:
  - `check`: ejecuta `node tools/check.js` (sintaxis, rutas, versiones, iconos y
    anti-XSS).
  - `e2e-mvp` («Recorrido E2E del MVP (servicios simulados)»): prepara una copia
    aislada de la app con `tools/arnes/harness.js --full-app`, la sirve en local,
    abre Google Chrome y ejecuta `tools/arnes/mvp.test.js`. La prueba termina con
    código `1` si una aserción falla, Chrome reporta errores de página/consola o
    hay peticiones locales fallidas, por lo que el trabajo falla.
  `tests.html` contiene pruebas adicionales que se ejecutan en el navegador.
  Detalle completo en [`docs/pruebas-e2e.md`](docs/pruebas-e2e.md).

La URL de Supabase y su `anon key` son configuración pública del cliente; la
seguridad de los datos depende de RLS. Nunca publiques `service_role`, claves de
Groq, contraseñas ni tokens de usuarios.

## Requisitos

- Git para clonar el repositorio.
- XAMPP con Apache (o un servidor web estático equivalente) para ejecutar la
  aplicación local. **No se debe abrir `index.html` con `file://`**: el inicio de
  sesión requiere un origen HTTP.
- Navegador moderno y conexión a Internet para iniciar sesión y usar Supabase y
  Luna remota.
- Node.js **20 o superior** para `tools/check.js` y la prueba E2E. No hay
  `npm install` ni dependencias locales que instalar.

## Clonar y ejecutar en local

1. Instala e inicia Apache desde XAMPP.
2. Abre una terminal en la carpeta `htdocs` de XAMPP y clona el repositorio:

   ```bash
   git clone https://github.com/Studia-IA/Studia-IA.git
   ```

3. Abre <http://localhost/Studia-IA/> en el navegador. Si has clonado con otro
   nombre de carpeta, sustituye `Studia-IA` en la URL por ese nombre.
4. Inicia sesión o crea una cuenta de prueba. La autenticación y los redirects
   dependen de la configuración del proyecto Supabase; usa únicamente cuentas
   de prueba y no compartas credenciales.

No se ejecuta una compilación y no hace falta instalar paquetes. Para abrir las
pruebas del núcleo en el navegador, visita
<http://localhost/Studia-IA/tests.html>.

## Comprobaciones

Desde la carpeta del repositorio:

```bash
node --version          # debe ser v20 o superior para las herramientas
node tools/check.js     # sintaxis, rutas, versiones, iconos y anti-XSS
```

`tests.html` contiene pruebas en navegador de piezas del núcleo. El chequeo de
Node no sustituye el ensayo manual del recorrido de login, tarea/examen, Luna y
pomodoro en la instancia que se vaya a presentar.

### Prueba E2E del recorrido principal

`tools/arnes/mvp.test.js` abre la aplicación en Google Chrome real y comprueba el
flujo principal del MVP: inicio de sesión (con onboarding omitido) en una cuenta
de prueba vacía, creación de una tarea, creación de un examen en el calendario,
pregunta contextual a Luna (cuya respuesta usa el título de la tarea y del
examen), pomodoro de 1 minuto asociado a la tarea que registra sesión, minutos,
XP y marca la tarea como hecha, vista de Progreso con estadísticas y, tras
recargar la página, persistencia de tarea, examen y sesión sin toasts de error.
También verifica que no hay errores de consola ni peticiones locales fallidas.

Se ejecuta automáticamente en GitHub Actions: el job `e2e-mvp` de
`.github/workflows/ci.yml` corre en cada `push` y cada `pull_request` (con
`timeout-minutes: 8`), sobre una copia aislada de la app servida en `127.0.0.1`.

Para ejecutarla en local hacen falta Node.js 20+ y Google Chrome/Chromium (sin
`npm install`). Estos comandos para Linux (Bash) se explican en
[`docs/pruebas-e2e.md`](docs/pruebas-e2e.md):

```bash
node tools/arnes/harness.js --full-app
# en otra terminal:
ARNES_ROOT=/tmp/opencode/arnes/www node tools/arnes/serve.js 8199
# en una tercera:
CHROME=/usr/bin/google-chrome \
ARNES_BASE=http://127.0.0.1:8199/index.html \
node tools/arnes/mvp.test.js
```

**Servicios simulados:** la autenticación (`auth-mock.js` con la identidad
ficticia `prueba-e2e@studia.test`, sin conectarse a Supabase) y la respuesta de
Luna (marcada `[SIMULADA · E2E]`, sin llamar a la Edge Function ni a Groq).
**Reales:** `main.js`, el router, todas las vistas y módulos (tareas, calendario,
Luna, estudio, progreso), la lógica del temporizador (con reloj acelerado),
el `store`, la persistencia local y el propio Chrome.

**Limitaciones:** el job verifica el recorrido de interfaz y la persistencia
local del frontend; **no** valida el login real con Supabase, ni RLS, ni el
guardado en PostgreSQL, ni la Edge Function, ni la respuesta real de Groq, y no
usa ni guarda credenciales. El arnés usa un perfil temporal de Chrome que se
elimina al terminar. Que el job aparezca en el workflow no equivale a que esté
configurado como comprobación obligatoria para fusionar (branch protection):
eso lo debe confirmar Héctor en la configuración de `main`.

## Responsabilidades del equipo

Reparto de la v0.1 para la demo del 14 de diciembre:

| Persona | Responsabilidades principales |
|---|---|
| **Héctor** | Coordinación, `index.html`, `main.js`, núcleo, Supabase, arquitectura, panel y Luna. |
| **Carles** | Tareas, eventos, calendario y horario; creación de tarea/examen y datos demo de Juan. |
| **Joan** | Pomodoro, estudio, progreso y racha; validación de su pieza. |
| **Alex** | Documentación, README, pruebas/UI, plantillas y validación de entrega. |

Las asignaciones detalladas y revisores por Issue están en
[`docs/roles-y-tareas.md`](docs/roles-y-tareas.md). Los cambios se integran por
Pull Request revisado; no se trabaja directamente sobre `main`.

## Modelo de ingresos y costes estimados

El modelo propuesto es freemium: funciones básicas gratuitas y una suscripción
Premium orientativa de **4,99 €/mes**. La suscripción, Stripe y cualquier cobro
son propuestas; **no están implementados ni se está cobrando**.

Estimación preliminar mensual conservada del plan de negocio (no es factura ni
coste real medido):

| Concepto | Estimación inicial |
|---|---:|
| Hosting estático (Netlify) | 0 €/mes en nivel gratuito |
| Supabase | 0 €/mes mientras baste el nivel gratuito |
| Dominio | 2–4 €/mes en la estimación anterior; comprobar tarifa y renovación. La nota de equipo menciona ~9 € para el registro anual previsto. |
| Uso de IA | Presupuesto de referencia de 10 €/mes; depende del uso y tarifa real de Groq. |
| **Total de referencia** | **12–14 €/mes** |

Con la hipótesis usada anteriormente de 14 €/mes y una comisión orientativa de
Stripe del 1,5 % + 0,25 €, se estimaron unos **4,66 € netos** por suscriptor de
4,99 €/mes y **3 suscriptores** para cubrir ese coste. Alternativas exploradas:
9 paquetes de créditos de 1,99 € (unos 1,71 € netos cada uno, con la misma
comisión hipotética) o un patrocinio de 15 €/mes. Son cálculos de planificación:
hay que confirmar comisiones, impuestos, coste del dominio, planes gratuitos y
precio/consumo real de IA antes de tomar decisiones comerciales.

## Validación con usuarios externos

El **13/12/2026**, dos estudiantes universitarios externos al equipo probaron
la versión pública de Studia-IA desde dispositivos móviles. Con estas dos
entrevistas se cerró la [#33 (V1)](https://github.com/Studia-IA/Studia-IA/issues/33).
La [#46 (V2)](https://github.com/Studia-IA/Studia-IA/issues/46) sigue abierta:
el equipo acordó reunir cuatro fichas y en `main` faltan los resultados de
Joan y Carles. Ver el [índice de sesiones](docs/entrevistas/README.md).

### Resultados

| Aspecto | Entrevista de Héctor | Entrevista de Alex (C04) |
|---|---|---|
| Utilidad | 4/5 | 9/10 |
| Facilidad de uso | 5/5 | 7/10 |
| Confianza en Luna | 2/5 | Buena |
| Disposición a pagar 4,99 €/mes | Probablemente pagaría | No pagaría |

### Principales hallazgos

- Ambos participantes identificaron aspectos mejorables en las respuestas de Luna.
- Ambos propusieron cambios relacionados con el diseño.
- La participante C04 completó el recorrido sin ayuda, aunque manifestó dificultades para aprender a utilizar la aplicación.
- La adaptación a dispositivos móviles puede influir en la continuidad de uso.
- Los dos participantes sugirieron un precio de Premium inferior al propuesto.

### Mejoras propuestas para el próximo sprint

| Prioridad propuesta | Mejora |
|---|---|
| Alta | Mejorar la contextualización, precisión y profesionalidad de las respuestas de Luna. |
| Alta | Optimizar el diseño responsive y la navegación desde móviles. |
| Media | Facilitar el aprendizaje inicial de las funcionalidades. |
| Media | Evaluar diferentes precios de Premium mediante más entrevistas. |

### Evidencias

- [Entrevista de Héctor](docs/entrevistas/entrevista-Hector-pendiente-cita.md):
  registro parcial; la comprobación de la recarga quedó sin anotar.
- [Entrevista de Alex (C04)](docs/entrevistas/entrevista-Alex-pendiente-cita.md):
  consta el recorrido con recarga, sin precisar qué datos se comprobaron.

### Limitaciones

La muestra es pequeña y universitaria: no permite generalizar a estudiantes de
ciclos formativos. Las escalas distintas impiden comparar directamente las
valoraciones. La disposición a pagar es hipotética y no representa compras reales.

Las mejoras propuestas están pendientes de priorización por parte del equipo.

## Documentación del proyecto

- [Arquitectura actual](docs/arquitectura.md)
- [Guion y estado de la demo](docs/demo.md)
- [Decisiones y alcance del MVP](docs/decisiones.md)
- [Roadmap v0.1](docs/roadmap.md)
- [Roles y tareas](docs/roles-y-tareas.md)
- [Proceso de trabajo para la demo](docs/proceso-demo-14.md)
- [Configuración y backend](docs/backend.md)
- [Planes propuestos](docs/planes.md)
- [Entrevistas de validación](docs/entrevistas/)
- [Notas de revisión](docs/notas-revision.md)
- [Pruebas del núcleo](tests.html)
- [Prueba E2E del recorrido MVP](docs/pruebas-e2e.md)
