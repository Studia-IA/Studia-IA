# Prueba E2E del recorrido MVP

`tools/arnes/mvp.test.js` abre una copia temporal de la aplicación en Google
Chrome y recorre el flujo de login, creación de tarea y examen, pregunta
contextual a Luna, finalización de pomodoro, actualización del progreso y
persistencia tras recargar.

## Ejecutar localmente

Requisitos: Node.js 20 o superior y Google Chrome/Chromium. No hace falta
`npm install` ni instalar paquetes.

Desde la raíz del repositorio, en Linux con Bash como en el CI:

```bash
node tools/arnes/harness.js --full-app
```

En una segunda terminal, sirve la copia temporal y deja ese servidor ejecutándose:

```bash
ARNES_ROOT=/tmp/opencode/arnes/www node tools/arnes/serve.js 8199
```

En una tercera terminal, ejecuta el recorrido:

```bash
CHROME=/usr/bin/google-chrome \
ARNES_BASE=http://127.0.0.1:8199/index.html \
node tools/arnes/mvp.test.js
```

Si Chrome está en otra ruta, cambia `CHROME`. La prueba termina con código `1`
si una aserción falla, Chrome reporta errores de página/consola o hay peticiones
locales fallidas. El arnés usa un perfil temporal de Chrome y lo elimina al
finalizar.

## Qué servicios se simulan y cuáles son reales

El job `e2e-mvp` de `.github/workflows/ci.yml` se ejecuta en cada `push` y cada
Pull Request. Usa `harness.js` y conserva `main.js`, el router, las vistas y la
lógica real de tareas, calendario, Luna, estudio y progreso. En la copia temporal:

- **Autenticación simulada:** `auth-mock.js` presenta una identidad ficticia
  (`prueba-e2e@studia.test`) y no se conecta a Supabase.
- **Respuesta de Luna simulada:** devuelve una respuesta marcada
  `[SIMULADA · E2E]` construida a partir del contexto real que prepara el módulo
  (tarea y examen). No llama a la Edge Function ni a Groq.
- **Pomodoro:** la prueba configura un minuto en la interfaz y acelera el reloj
  del navegador durante la cuenta atrás. Comprueba el registro de la sesión,
  los XP y la tarea completada.
- **Datos aislados:** cada ejecución inicia con un perfil temporal de Chrome y
  `localStorage` vacío. Los registros de tarea, examen, sesión y progreso los
  escriben y leen el `store` y el adaptador local reales de la app. El perfil se
  elimina al cerrar Chrome.
- **No verificado por este job:** login/RLS de Supabase, guardado en PostgreSQL,
  Edge Function y respuesta real de Groq. No se guardan ni usan credenciales en
  el workflow.

Por tanto, el CI verifica el recorrido de interfaz y la persistencia local del
frontend; **no** afirma validar la integración de producción con servicios
remotos. Para probar esos servicios hace falta un proyecto/cuenta Supabase de
prueba aislada y secretos configurados por el equipo; nunca se deben reutilizar
cuentas personales/de producción ni incluir credenciales en código o logs.

**Persistencia remota ([#53](https://github.com/Studia-IA/Studia-IA/issues/53),
cerrada):** `main.js` llama a `Studia.db.use('auto')` al arrancar y `store.js`
selecciona el adaptador al cambiar de sesión. El
[PR #58](https://github.com/Studia-IA/Studia-IA/pull/58) documenta la prueba
con Supabase: una tarea guardada en `state` se recuperó desde otro perfil de
Chrome con la misma cuenta y no era visible para otra cuenta. En el E2E de CI,
`auth-mock.js` no aporta un cliente de Supabase y `db.js` usa el almacenamiento
local.

## Relación con las pruebas existentes

- `tests.html` y `assets/js/tests.js`: pruebas funcionales del núcleo en el
  navegador.
- `tools/arnes/pomodoro.test.js`, `progress.test.js` y `mobile.test.js`:
  pruebas específicas del timer, progreso y viewports móviles con Chrome/CDP.
- Las 18 pruebas de organización del PR #20 (`tools/test-organizacion.js` en la
  rama de Alex) cubren casos específicos de UI/lógica de tareas y asignaturas.
  El recorrido E2E no repite filtros, edición o cascada: prueba la integración de
  creación de una tarea/examen con Luna, pomodoro, progreso y recarga.
