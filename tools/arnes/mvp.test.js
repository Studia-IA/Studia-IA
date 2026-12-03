/* Recorrido integrado del MVP en Chrome real con la app y módulos reales.
   Solo Auth y la respuesta remota de Luna usan el doble de auth-mock.js;
   el almacenamiento local y todas las pantallas/módulos son reales. */
'use strict';

var driver = require('./driver');
var sleep = driver.sleep;
var harness = null;
var checks = 0;

function quote(value) { return JSON.stringify(String(value)); }

function requireCheck(label, condition) {
  if (!condition) throw new Error('FALLO: ' + label);
  checks++;
  console.log('  OK · ' + label);
}

function waitFor(expression, label, timeoutMs) {
  var started = Date.now();
  function poll() {
    return harness.eval_(expression).then(function (ready) {
      if (ready) return true;
      if (Date.now() - started >= (timeoutMs || 10000)) throw new Error('Tiempo agotado esperando: ' + label);
      return sleep(100).then(poll);
    });
  }
  return poll();
}

function clickByText(selector, text, label) {
  var expression = '(function(){var nodes=Array.prototype.slice.call(document.querySelectorAll(' + quote(selector) + '));' +
    'var el=nodes.filter(function(n){return n.textContent.trim().indexOf(' + quote(text) + ')!==-1;})[0];' +
    'if(!el)return false;el.click();return true;})()';
  return harness.eval_(expression).then(function (clicked) {
    requireCheck(label || ('clic: ' + text), clicked === true);
  });
}

function setValue(selector, value, label) {
  var expression = '(function(){var el=document.querySelector(' + quote(selector) + ');if(!el)return false;' +
    'el.value=' + quote(value) + ';el.dispatchEvent(new Event("input",{bubbles:true}));' +
    'el.dispatchEvent(new Event("change",{bubbles:true}));return true;})()';
  return harness.eval_(expression).then(function (updated) {
    requireCheck(label || ('campo configurado: ' + selector), updated === true);
  });
}

function login() {
  return harness.eval_(
    '(function(){var e=document.getElementById("loginEmail"),p=document.getElementById("loginPass");' +
    'if(!e||!p)return false;e.value="prueba-e2e@studia.test";p.value="solo-para-prueba-e2e";' +
    'document.querySelector("#loginScreen form button[type=submit]").click();return true;})()'
  ).then(function (submitted) {
    requireCheck('pantalla de acceso permite enviar la cuenta sintética aislada', submitted === true);
    return waitFor("document.body.classList.contains('is-ready')", 'app tras login simulado');
  }).then(function () {
    return harness.eval_(
      '(function(){var root=document.getElementById("onboardingScreen");if(!root||root.hidden)return true;' +
      'var b=Array.prototype.filter.call(root.querySelectorAll("button"),function(x){return x.textContent.trim()==="Omitir";})[0];' +
      'if(!b)return false;b.click();return true;})()'
    );
  }).then(function (skipped) {
    requireCheck('onboarding omitido para la cuenta efímera de prueba', skipped === true);
    return waitFor("document.getElementById('onboardingScreen').hidden", 'cierre del onboarding');
  }).then(function () {
    return harness.eval_("Studia.auth.user().email");
  }).then(function (email) {
    requireCheck('sesión asociada solo al usuario sintético', email === 'prueba-e2e@studia.test');
    return harness.eval_("Studia.store.get().tasks.length===0 && Studia.store.get().events.length===0");
  }).then(function (empty) {
    requireCheck('cuenta de prueba comienza aislada y vacía', empty === true);
  });
}

function createTask(title) {
  return clickByText('a[data-nav]', 'Tareas', 'navegación a Tareas')
    .then(function () { return waitFor("Studia.router.current()==='tasks'", 'vista Tareas'); })
    .then(function () { return clickByText('#appMain button', 'Nueva tarea', 'apertura del formulario de tarea'); })
    .then(function () { return setValue('#modalRoot input[name="title"]', title, 'título de tarea de prueba'); })
    .then(function () { return clickByText('#modalRoot button', 'Crear tarea', 'envío del formulario de tarea'); })
    .then(function () { return waitFor('Studia.store.get().tasks.some(function(t){return t.title===' + quote(title) + ';})', 'guardado de tarea'); })
    .then(function () {
      return harness.eval_('Array.prototype.some.call(document.querySelectorAll("#appMain .task__title"),function(n){return n.textContent==="' + title + '";})');
    }).then(function (visible) {
      requireCheck('la tarea creada aparece en la vista real', visible === true);
    });
}

function createExam(title) {
  return clickByText('a[data-nav]', 'Calendario', 'navegación a Calendario')
    .then(function () { return waitFor("Studia.router.current()==='calendar'", 'vista Calendario'); })
    .then(function () { return clickByText('#appMain button', 'Evento', 'apertura del formulario de evento'); })
    .then(function () { return setValue('#modalRoot input[name="title"]', title, 'título de examen de prueba'); })
    .then(function () { return setValue('#modalRoot select[name="type"]', 'exam', 'tipo Examen seleccionado'); })
    .then(function () { return harness.eval_("Studia.utils.today()"); })
    .then(function (today) { return setValue('#modalRoot input[name="date"]', today, 'fecha de examen de prueba'); })
    .then(function () { return clickByText('#modalRoot button', 'Crear evento', 'envío del formulario de examen'); })
    .then(function () { return waitFor('Studia.store.get().events.some(function(e){return e.title===' + quote(title) + ' && e.type==="exam";})', 'guardado de examen'); })
    .then(function () {
      return harness.eval_('document.getElementById("appMain").textContent.indexOf(' + quote(title) + ')!==-1');
    }).then(function (visible) {
      requireCheck('el examen creado aparece en el calendario', visible === true);
    });
}

function askLuna(taskTitle, examTitle) {
  var prompt = '¿Qué debería priorizar para ' + examTitle + '?';
  return clickByText('a[data-nav]', 'Luna (IA)', 'navegación a Luna')
    .then(function () { return waitFor("Studia.router.current()==='ai' && !!document.querySelector('#appMain textarea')", 'vista Luna'); })
    .then(function () { return setValue('#appMain textarea', prompt, 'pregunta contextual para Luna'); })
    .then(function () { return clickByText('#appMain .composer button', 'Enviar', 'envío de pregunta a Luna'); })
    .then(function () { return waitFor('Studia.store.get().ai.messages.some(function(m){return m.role==="ai";})', 'respuesta de Luna'); })
    .then(function () {
      return harness.eval_('(function(){var m=Studia.store.get().ai.messages.filter(function(x){return x.role==="ai";}).pop();return JSON.stringify({' +
        'text:m&&m.text,engine:Studia.ai.engineName(),hasTask:m&&m.text.indexOf(' + quote(taskTitle) + ')!==-1,' +
        'hasExam:m&&m.text.indexOf(' + quote(examTitle) + ')!==-1});})()').then(JSON.parse);
    }).then(function (result) {
      requireCheck('Luna responde mediante el doble de servicio y explicita la simulación', result.engine === 'luna-edge' && result.text.indexOf('[SIMULADA · E2E]') !== -1);
      requireCheck('la respuesta simulada usa el contexto de la tarea', result.hasTask === true);
      requireCheck('la respuesta simulada usa el contexto del examen', result.hasExam === true);
    });
}

function completePomodoro(taskTitle) {
  return clickByText('a[data-nav]', 'Estudio', 'navegación a Estudio')
    .then(function () { return waitFor("Studia.router.current()==='study'", 'vista Estudio'); })
    .then(function () {
      return harness.eval_('(function(){var fields=Array.prototype.slice.call(document.querySelectorAll("#appMain .field"));' +
        'var f=fields.filter(function(x){return x.textContent.indexOf("Foco (min)")!==-1;})[0];' +
        'if(!f)return false;var i=f.querySelector("input[type=number]");i.value="1";i.dispatchEvent(new Event("change",{bubbles:true}));return true;})()');
    }).then(function (ok) { requireCheck('temporizador configurado a un minuto por interfaz', ok === true); })
    .then(function () {
      return harness.eval_('(function(){var labels=Array.prototype.slice.call(document.querySelectorAll("#appMain label"));' +
        'var l=labels.filter(function(x){return x.textContent.indexOf("Descanso automático")!==-1;})[0];' +
        'if(!l)return false;var i=l.querySelector("input[type=checkbox]");if(i.checked)i.click();return true;})()');
    }).then(function (ok) { requireCheck('descanso automático desactivado para cerrar el ciclo en el test', ok === true); })
    .then(function () {
      return harness.eval_('(function(){var selects=Array.prototype.slice.call(document.querySelectorAll("#appMain select"));' +
        'var s=selects.filter(function(x){return Array.prototype.some.call(x.options,function(o){return o.textContent==="' + taskTitle + '";});})[0];' +
        'if(!s)return false;var o=Array.prototype.filter.call(s.options,function(x){return x.textContent==="' + taskTitle + '";})[0];' +
        's.value=o.value;s.dispatchEvent(new Event("change",{bubbles:true}));return true;})()');
    }).then(function (ok) { requireCheck('pomodoro asociado a la tarea creada', ok === true); })
    .then(function () { return clickByText('#appMain .timer__controls button', 'Empezar', 'inicio del pomodoro por la interfaz'); })
    .then(function () { return harness.eval_('__CLOCK.speed(600)'); })
    .then(function () {
      return waitFor('Studia.store.get().sessions.length===1 && !Studia.modules.study.state().running', 'finalización del pomodoro y registro de sesión', 15000);
    }).then(function () { return harness.eval_('__CLOCK.speed(1)'); })
    .then(function () { return harness.eval_('Studia.store.flush()'); })
    .then(function () {
      return harness.eval_('(function(){var s=Studia.store.get();return JSON.stringify({' +
        'sessions:s.sessions.length,minutes:s.sessions.reduce(function(n,x){return n+x.minutes;},0),' +
        'taskDone:s.tasks[0]&&s.tasks[0].done,xp:s.xp});})()').then(JSON.parse);
    }).then(function (state) {
      requireCheck('pomodoro completado registra una sesión y minutos de estudio', state.sessions === 1 && state.minutes === 1);
      requireCheck('completar el pomodoro actualiza el progreso y marca su tarea', state.xp > 0 && state.taskDone === true);
    });
}

function verifyProgressAndReload(taskTitle, examTitle) {
  return clickByText('a[data-nav]', 'Progreso', 'navegación a Progreso')
    .then(function () { return waitFor("Studia.router.current()==='progress'", 'vista Progreso'); })
    .then(function () {
      return harness.eval_('(function(){var values=Array.prototype.map.call(document.querySelectorAll("#appMain .stat__value"),function(x){return x.textContent.trim();});' +
        'return JSON.stringify({values:values,text:document.getElementById("appMain").textContent,minutes:Studia.store.get().sessions[0].minutes});})()').then(JSON.parse);
    }).then(function (progress) {
      requireCheck('la vista de progreso muestra el total de la sesión', progress.values[0] === '1 min' && progress.minutes === 1);
      requireCheck('la vista incluye estadísticas de racha y nivel', progress.values.length >= 4 && /Racha actual/.test(progress.text) && /Nivel de estudiante/.test(progress.text));
      return harness.reload();
    }).then(function () {
      return waitFor("Studia.auth.user() && Studia.router.current()==='progress'", 'restauración de sesión y vista tras recarga');
    }).then(function () {
      return harness.eval_('(function(){var s=Studia.store.get();var text=document.getElementById("appMain").textContent;' +
        'return JSON.stringify({task:s.tasks.some(function(t){return t.title===' + quote(taskTitle) + ' && t.done;}),' +
        'exam:s.events.some(function(e){return e.title===' + quote(examTitle) + ' && e.type==="exam";}),' +
        'sessions:s.sessions.length,minutes:s.sessions.reduce(function(n,x){return n+x.minutes;},0),' +
        'progress:Array.prototype.map.call(document.querySelectorAll("#appMain .stat__value"),function(x){return x.textContent.trim();}),' +
        'errors:!!document.querySelector(".toast--error")});})()').then(JSON.parse);
    }).then(function (saved) {
      requireCheck('tras recargar persisten tarea y examen de prueba', saved.task === true && saved.exam === true);
      requireCheck('tras recargar persiste la sesión de pomodoro y sus minutos', saved.sessions === 1 && saved.minutes === 1);
      requireCheck('tras recargar Progreso repinta las estadísticas persistidas', saved.progress[0] === '1 min' && saved.progress.length >= 4);
      requireCheck('el recorrido no dejó toasts de error en la aplicación', saved.errors === false);
    });
}

async function run() {
  var id = String(Date.now());
  var taskTitle = 'E2E Tarea ' + id;
  var examTitle = 'E2E Examen ' + id;
  var outcome;
  try {
    harness = new driver.Harness('recorrido-mvp');
    await harness.start({ waitForLogin: true });
    requireCheck('se abre la aplicación real con el formulario de login', true);
    await login();
    await createTask(taskTitle);
    await createExam(examTitle);
    await askLuna(taskTitle, examTitle);
    await completePomodoro(taskTitle);
    await verifyProgressAndReload(taskTitle, examTitle);
    if (harness.pageErrors.length || harness.errors.length || harness.netFailures.length) {
      throw new Error('errores Chrome: ' + JSON.stringify({ page: harness.pageErrors, console: harness.errors, network: harness.netFailures }));
    }
    requireCheck('consola, errores JavaScript y peticiones locales sin fallos', true);
    outcome = 0;
    console.log('\nE2E MVP simulado: ' + checks + ' comprobaciones correctas. Auth/Luna simuladas; UI, módulos, temporizador, progreso y persistencia local reales.');
  } catch (error) {
    outcome = 1;
    console.error('\nE2E MVP FALLÓ tras ' + checks + ' comprobaciones: ' + (error && error.stack || error));
  }
  if (harness) {
    try { await harness.stop('recorrido-mvp'); } catch (cleanupError) {
      console.error('No se pudo cerrar Chrome limpiamente: ' + cleanupError.message);
      outcome = 1;
    }
  }
  process.exitCode = outcome;
}

run();
