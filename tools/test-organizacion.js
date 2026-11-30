#!/usr/bin/env node
/* =========================================================
   Studia-IA · tools/test-organizacion.js
   Pruebas funcionales de Tareas y Asignaturas (rama de Alex).

   Ejecuta el codigo REAL de la aplicacion (core/ y modulos)
   dentro de una ventana DOM simulada (jsdom, ya presente en el
   sistema; no se anade ninguna dependencia al proyecto). La
   pagina se construye en memoria y los .js originales se cargan
   tal cual, sin copias de su logica.

   Aislamiento:
   - localStorage simulado en memoria: nunca toca datos reales.
   - Cada prueba empieza con una cuenta en blanco (startFresh).
   - Los modulos se cargan y se inicializan UNA sola vez (igual
     que el arranque real de main.js); entre pruebas solo se
     limpian los datos y se vuelve a pintar por la ruta real.

   Uso:
     node tools/test-organizacion.js          # requiere jsdom en el sistema
     JSDOM=/ruta/a/jsdom node tools/test-organizacion.js
     # (con Node > 12 anade NODE_PATH al directorio de modulos del sistema)
   Verificado con Node 12.22 + jsdom 19 y con Node 20.11 + jsdom 19
   (NODE_PATH=/usr/share/nodejs). Salida: 0 OK · 1 fallos · 2 sin jsdom.
   ========================================================= */
'use strict';

var fs = require('fs');
var path = require('path');

var ROOT = path.resolve(__dirname, '..');
var jsdomModule;
try {
  jsdomModule = require(process.env.JSDOM || 'jsdom');
} catch (e) {
  console.error('\x1b[33m!\x1b[0m No se puede cargar "jsdom" (' + e.message.split('\n')[0] + ').');
  console.error('  Prueba: JSDOM=/ruta/a/jsdom node tools/test-organizacion.js');
  process.exit(2);
}
var JSDOM = jsdomModule.JSDOM || jsdomModule;

/* ---------------- Utilidades de prueba ---------------- */
function assert(cond, msg) {
  if (!cond) throw new Error(msg || 'comprobacion fallida');
}
function eq(a, b, msg) {
  var ja = JSON.stringify(a), jb = JSON.stringify(b);
  if (ja !== jb) throw new Error((msg ? msg + ': ' : '') + 'esperado ' + jb + ', recibido ' + ja);
}

/* ---------------- Ventana DOM simulada (una vez) ---------------- */
var dom = new JSDOM(
  '<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"></head>' +
  '<body><main id="appMain"></main><div id="modalRoot"></div><div id="toastRoot"></div></body></html>',
  { url: 'http://localhost/index.html', runScripts: 'outside-only' }
);
var win = dom.window;
var document = win.document;

/* localStorage simulado en memoria. */
(function () {
  var data = {};
  Object.defineProperty(win, 'localStorage', {
    configurable: true,
    value: {
      getItem: function (k) { return Object.prototype.hasOwnProperty.call(data, k) ? data[k] : null; },
      setItem: function (k, v) { data[k] = String(v); },
      removeItem: function (k) { delete data[k]; },
      clear: function () { data = {}; }
    }
  });
})();

win.scrollTo = function () {};
win.requestAnimationFrame = function (fn) { return setTimeout(function () { fn(Date.now()); }, 0); };
win.cancelAnimationFrame = function (id) { clearTimeout(id); };

function loadScript(rel) {
  var src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  if (rel === 'assets/js/modules/tasks.js') {
    /* Anzuelo de prueba: permite poner los filtros del modulo a su
       valor de fabrica entre pruebas. Si el codigo de tasks.js cambia
       y el anzuelo deja de encontrar la linea, se avisa (el test de
       conservacion de filtros podria contaminar al resto). */
    var anterior = src;
    src = src.replace("var view = { filter: 'open', subject: 'all', priority: 'all' };",
      "var view = { filter: 'open', subject: 'all', priority: 'all' }; global.__SET_VIEW = function (v) { view.filter = v.filter; view.subject = v.subject; view.priority = v.priority; };");
    if (src === anterior) console.warn('aviso: tasks.js ha cambiado; no se puede resetear el estado de filtros entre pruebas');
  }
  win.eval(src);
}

/* Los filtros de la vista Tareas son estado del modulo (view) que la
   app comparte entre navegaciones. En estas pruebas se parte siempre
   del defecto (Pendientes / todo / cualquier prioridad); el test de
   conservacion de filtros lo cubre por la via real (los botones). */
function resetFiltros() {
  if (win.__SET_VIEW) win.__SET_VIEW({ filter: 'open', subject: 'all', priority: 'all' });
}

/* Carga del codigo real de la app, en el mismo orden que tests.html.
   Solo hace falta: utils -> ui -> db -> store -> router, seed y los
   dos modulos en prueba. */
loadScript('assets/js/core/utils.js');
loadScript('assets/js/core/ui.js');
loadScript('assets/js/core/db.js');
loadScript('assets/js/core/store.js');
loadScript('assets/js/core/router.js');
loadScript('assets/js/data/seed.js');
loadScript('assets/js/modules/subjects.js');
loadScript('assets/js/modules/tasks.js');

var Studia = win.Studia;
var store = Studia.store;
var U = Studia.utils;
var KEY = Studia.db.KEY;

/* El router pinta un fallback de error si una vista lanza. En las
   pruebas eso debe ser un fallo sonoro, no una pantalla vacia. */
var erroresDeVista = [];
Studia.captureError = function (kind, message, detail) {
  erroresDeVista.push(kind + ': ' + message + '\n' + (detail || ''));
};

/* Arranque equivalente al de main.js: store.load() crea el estado
   (el localStorage imitado arranca vacio, sin datos de nadie) e
   init() una sola vez por modulo. OJO: tasks.js tiene un guard
   "inited" (solo suscribe la primera vez); subjects.js no tiene
   guard, por eso aqui se llama una unica vez. */
store.load();
Studia.modules.subjects.init();
Studia.modules.tasks.init();

/* ---------------- Helpers de acceso a la vista ---------------- */
function rawStore() {
  var raw = win.localStorage.getItem(KEY);
  return raw ? JSON.parse(raw) : null;
}

function lastModal() {
  var roots = Array.prototype.slice.call(document.querySelectorAll('#modalRoot .modal'));
  return roots.length ? roots[roots.length - 1] : null;
}

function click(node, msg) {
  assert(node, (msg || 'elemento') + ': no encontrado en la vista');
  node.dispatchEvent(new win.MouseEvent('click', { bubbles: true, cancelable: true }));
  return node;
}

/* Cerrar el modal con su propia X: es lo que hace el usuario al acabar
   un formulario, y en esta version del nucleo (0.5.7) es lo que
   provoca que la vista se re-renderice con los datos nuevos (el
   suscriptor del modulo se disparaba mientras el modal tapaba la
   vista y su repintado quedaba perdido detras del backdrop).
   closeAllModals no existe hasta 0.5.8, por eso se pulsa la X. */
function closeLastModal() {
  var m = lastModal();
  if (!m) return;
  var x = m.querySelector('.modal__head .icon-btn');
  if (x) click(x, 'cerrar modal');
}

function nav(view) {
  /* Los modales abiertos se cierran (la app hace lo mismo al cambiar
     de vista): si no, el siguiente formulario reutilizaria el viejo. */
  var guardas = 0;
  while (lastModal() && guardas < 8) { closeLastModal(); guardas++; }
  win.location.hash = '#/' + view;
  Studia.router.render();
  if (erroresDeVista.length) {
    var e = erroresDeVista.splice(0).join('\n');
    throw new Error('la vista ' + view + ' ha lanzado: ' + e);
  }
  return document.getElementById('appMain');
}

function byText(sel, text) {
  var nodes = Array.prototype.slice.call(document.querySelectorAll(sel));
  return nodes.filter(function (n) { return n.textContent.trim() === text; })[0] || null;
}

function setSelect(node, value, msg) {
  assert(node, (msg || 'select') + ': no encontrado en la vista');
  node.value = value;
  node.dispatchEvent(new win.Event('change', { bubbles: true }));
}

function clickFilter(label) {
  click(byText('.task-filters button', label), 'boton de filtro ' + label);
}

function visibleTaskTitles() {
  return Array.prototype.slice.call(document.querySelectorAll('.task')).map(function (r) {
    return r.querySelector('.task__title').textContent;
  });
}

function taskRowByTitle(title) {
  return Array.prototype.slice.call(document.querySelectorAll('.task')).filter(function (r) {
    return r.querySelector('.task__title').textContent === title;
  })[0] || null;
}

function taskButton(row, title) {
  assert(row, 'fila de tarea no encontrada al buscar el boton "' + title + '"');
  return Array.prototype.slice.call(row.querySelectorAll('button[title]')).filter(function (b) {
    return b.getAttribute('title') === title;
  })[0] || null;
}

function subjectCard(name) {
  return Array.prototype.slice.call(document.querySelectorAll('.subject-card')).filter(function (c) {
    return c.querySelector('.subject-card__name').textContent === name;
  })[0] || null;
}

function fillModal(values) {
  var m = lastModal();
  assert(m, 'no hay modal abierto');
  Object.keys(values).forEach(function (name) {
    var f = m.querySelector('[name="' + name + '"]');
    assert(f, 'campo "' + name + '" no existe en el modal');
    f.value = values[name];
  });
  return m;
}

function submitModal() {
  var m = lastModal();
  var btn = Array.prototype.slice.call(m.querySelectorAll('button')).filter(function (b) {
    return /Crear|Guardar/.test(b.textContent);
  })[0];
  click(btn, 'boton de enviar del modal');
}

function createSubject(values) {
  var s = Object.assign({ name: 'Matematicas', code: 'MAT', teacher: '', credits: 6, room: '' }, values || {});
  nav('subjects');
  click(byText('button.btn--primary', 'Nueva asignatura'), 'boton Nueva asignatura');
  fillModal({ name: s.name, code: s.code, teacher: s.teacher, credits: s.credits, room: s.room });
  submitModal();
  closeLastModal();
  var creadas = store.get().subjects.filter(function (x) { return x.name === s.name; });
  assert(creadas.length >= 1, 'la asignatura "' + s.name + '" no se ha guardado al enviar el formulario');
  return creadas[creadas.length - 1];
}

function createTask(values) {
  var t = Object.assign({ title: 'Tarea', subjectId: null, due: U.today(), priority: 'media', notes: '' }, values || {});
  nav('tasks');
  click(byText('button.btn--primary', 'Nueva tarea'), 'boton Nueva tarea');
  fillModal({ title: t.title, subjectId: t.subjectId, due: t.due, priority: t.priority, notes: t.notes });
  submitModal();
  closeLastModal();
  assert(taskRowByTitle(t.title), 'la vista no refleja la tarea recien creada "' + t.title + '" (vistas=' + visibleTaskTitles().join('/') + ')');
  var creadas = store.get().tasks.filter(function (x) { return x.title === t.title; });
  assert(creadas.length >= 1, 'la tarea "' + t.title + '" no se ha guardado al enviar el formulario');
  return creadas[creadas.length - 1];
}

function dayOffset(n) { return U.toISO(U.addDays(U.today(), n)); }

/* El modal de confirmacion (ui.confirm) se monta con una animacion
   (rAF). Esperamos un tick y se pulsa el boton indicado. */
function confirmDanger(boton) {
  return new Promise(function (resolve, reject) {
    setTimeout(function () {
      try {
        var m = lastModal();
        assert(m, 'no aparece el modal de confirmacion');
        var b = Array.prototype.slice.call(m.querySelectorAll('button')).filter(function (x) {
          return x.textContent.trim() === boton;
        })[0];
        click(b, 'boton "' + boton + '" del modal de confirmacion');
        resolve();
      } catch (e) { reject(e); }
    }, 80);
  });
}

/* Cada prueba arranca con la cuenta en blanco, sin datos de ejemplo. */
function fresh() {
  if (erroresDeVista.length) {
    var e = erroresDeVista.splice(0).join('\n');
    throw new Error('errores de vista acumulados:\n' + e);
  }
  resetFiltros();
  store.startFresh();
}

/* ---------------- Pruebas ---------------- */
var tests = [
  /* ---------- Asignaturas ---------- */
  ['asignaturas: creacion desde la vista, con id y color asignados', function () {
    fresh();
    var s = createSubject({ name: 'Historia', code: 'HIS', credits: 6 });
    assert(s && s.id, 'no se ha guardado la asignatura');
    eq(s.code, 'HIS');
    eq(s.credits, 6);
    assert(/^#[0-9a-f]{6}$/i.test(s.color || ''), 'color no valido: ' + s.color);
    nav('subjects');
    assert(subjectCard('Historia'), 'la tarjeta de la asignatura no aparece en la vista');
  }],

  ['asignaturas: estado vacio cuando no hay ninguna', function () {
    fresh();
    nav('subjects');
    var empty = document.querySelector('#appMain .empty h4');
    assert(empty && /no tienes asignaturas/i.test(empty.textContent), 'falta el estado vacio');
  }],

  ['tareas: creacion vinculada a la asignatura creada por la UI', function () {
    fresh();
    var s = createSubject({ name: 'Fisica' });
    var t = createTask({ title: 'Problemas tema 2', subjectId: s.id, due: dayOffset(3), priority: 'alta' });
    assert(t && t.id, 'tarea no guardada');
    eq(t.subjectId, s.id, 'subjectId');
    eq(t.priority, 'alta');
    nav('tasks');
    var row = taskRowByTitle('Problemas tema 2');
    assert(row, 'la tarea no aparece en la lista');
    assert(row.textContent.indexOf('Fisica') !== -1, 'la fila no muestra el nombre de la asignatura');
  }],

  ['tareas: edicion desde el modal, sin duplicados', function () {
    fresh();
    var s = createSubject();
    createTask({ title: 'Tarea editable', subjectId: s.id, due: dayOffset(2), priority: 'baja' });
    nav('tasks');
    var row = taskRowByTitle('Tarea editable');
    click(taskButton(row, 'Editar'), 'boton editar');
    fillModal({ title: 'Tarea editada', priority: 'alta', due: dayOffset(5) });
    submitModal();
    closeLastModal();
    eq(store.get().tasks.length, 1, 'no debe crearse una tarea nueva al editar');
    var saved = store.get().tasks[0];
    eq(saved.title, 'Tarea editada');
    eq(saved.priority, 'alta');
    eq(saved.due, dayOffset(5));
  }],

  ['tareas: filtro por asignatura', function () {
    fresh();
    var a = createSubject({ name: 'Lengua' });
    var b = createSubject({ name: 'Tecnologia' });
    createTask({ title: 'Ensayo', subjectId: a.id });
    createTask({ title: 'Maqueta', subjectId: b.id });
    nav('tasks');
    setSelect(document.querySelector('select[aria-label="Filtrar por asignatura"]'), a.id, 'select de asignatura');
    eq(visibleTaskTitles(), ['Ensayo']);
  }],

  ['tareas: filtro por prioridad', function () {
    fresh();
    var s = createSubject();
    createTask({ title: 'Alta', subjectId: s.id, priority: 'alta' });
    createTask({ title: 'Media', subjectId: s.id, priority: 'media' });
    createTask({ title: 'Baja', subjectId: s.id, priority: 'baja' });
    nav('tasks');
    setSelect(document.querySelector('select[aria-label="Filtrar por prioridad"]'), 'baja', 'select de prioridad');
    eq(visibleTaskTitles(), ['Baja']);
  }],

  ['tareas: filtro por estado (pendientes / completadas / vencidas)', function () {
    fresh();
    var s = createSubject();
    createTask({ title: 'Pendiente', subjectId: s.id, due: dayOffset(2) });
    createTask({ title: 'Vencida', subjectId: s.id, due: dayOffset(-3) });
    var t = createTask({ title: 'Hecha', subjectId: s.id, due: dayOffset(-3) });
    store.updateRow('tasks', t.id, { done: true, completedAt: U.today() });
    nav('tasks');
    eq(visibleTaskTitles().sort(), ['Pendiente', 'Vencida'], 'vista Pendientes');
    clickFilter('Completadas');
    eq(visibleTaskTitles(), ['Hecha'], 'vista Completadas');
    clickFilter('Vencidas');
    eq(visibleTaskTitles(), ['Vencida'], 'vista Vencidas');
    clickFilter('Todas');
    eq(visibleTaskTitles().length, 3, 'vista Todas');
  }],

  ['tareas: filtros combinados (asignatura + prioridad + estado)', function () {
    fresh();
    var a = createSubject({ name: 'Quimica' });
    var b = createSubject({ name: 'Biologia' });
    createTask({ title: 'Q-alta', subjectId: a.id, priority: 'alta', due: dayOffset(1) });
    createTask({ title: 'Q-baja', subjectId: a.id, priority: 'baja', due: dayOffset(1) });
    createTask({ title: 'B-alta', subjectId: b.id, priority: 'alta', due: dayOffset(1) });
    nav('tasks');
    setSelect(document.querySelector('select[aria-label="Filtrar por asignatura"]'), a.id, 'select de asignatura');
    setSelect(document.querySelector('select[aria-label="Filtrar por prioridad"]'), 'alta', 'select de prioridad');
    eq(visibleTaskTitles(), ['Q-alta']);
  }],

  ['tareas: limpiar filtros deja las dos vistas por defecto', function () {
    fresh();
    var a = createSubject({ name: 'Quimica' });
    var b = createSubject({ name: 'Biologia' });
    createTask({ title: 'Q-alta', subjectId: a.id, priority: 'alta' });
    createTask({ title: 'B-baja', subjectId: b.id, priority: 'baja' });
    nav('tasks');
    setSelect(document.querySelector('select[aria-label="Filtrar por asignatura"]'), a.id, 'select de asignatura');
    clickFilter('Completadas');
    eq(visibleTaskTitles(), [], 'con filtros no debe verse nada');
    click(byText('.btn--ghost', 'Limpiar filtros'), 'boton Limpiar filtros');
    eq(visibleTaskTitles().sort(), ['B-baja', 'Q-alta'], 'tras limpiar vuelven las pendientes');
    var sel = document.querySelector('select[aria-label="Filtrar por asignatura"]');
    eq(sel.value, 'all', 'el filtro de asignatura debe quedar en all');
  }],

  ['tareas: deteccion de vencidas (aviso, etiqueta y las futuras fuera)', function () {
    fresh();
    var s = createSubject();
    createTask({ title: 'Caducada', subjectId: s.id, due: dayOffset(-1) });
    createTask({ title: 'Futura', subjectId: s.id, due: dayOffset(1) });
    eq(store.overdueTasks().map(function (t) { return t.title; }), ['Caducada']);
    nav('tasks');
    /* el aviso de vencidas es la tarjeta con borde rose (la etiqueta
       "Vencida" de cada fila tambien usa .badge--rose) */
    var aviso = Array.prototype.slice.call(document.querySelectorAll('#appMain .card'))
      .filter(function (c) { return /tareas? han? vencido/.test(c.textContent); })[0];
    assert(aviso && /1 tarea ha vencido/.test(aviso.textContent), 'el aviso dice: ' + (aviso ? aviso.textContent : 'ninguna tarjeta de aviso'));
    var row = taskRowByTitle('Caducada');
    assert(row && /Vencida/.test(row.textContent), 'la tarea vencida no lleva etiqueta Vencida');
    assert(!/Vencida/.test(taskRowByTitle('Futura').textContent), 'una tarea futura no debe salir vencida');
  }],

  ['tareas: completar y reabrir desde la vista', function () {
    fresh();
    var s = createSubject();
    createTask({ title: 'Para completar', subjectId: s.id, due: dayOffset(1) });
    nav('tasks');
    click(taskRowByTitle('Para completar').querySelector('.task__check'), 'check de completado');
    var t = store.get().tasks[0];
    eq(t.done, true, 'done');
    eq(t.completedAt, U.today(), 'completedAt de hoy');
    assert(!taskRowByTitle('Para completar'), 'al completar debe salir de Pendientes');
    clickFilter('Completadas');
    assert(taskRowByTitle('Para completar'), 'debe verse en Completadas');
    assert(taskRowByTitle('Para completar').classList.contains('is-done'), 'falta la clase is-done');
    click(taskRowByTitle('Para completar').querySelector('.task__check'), 'reabrir');
    eq(store.get().tasks[0].done, false, 'reabierta');
  }],

  ['tareas: posponer vencidas 7 dias desde la vista', function () {
    fresh();
    var s = createSubject();
    var t = createTask({ title: 'Vencida posponer', subjectId: s.id, due: dayOffset(-2) });
    nav('tasks');
    var posp = taskButton(taskRowByTitle('Vencida posponer'), 'Posponer 7 días');
    assert(posp, 'una tarea vencida debe ofrecer el boton Posponer 7 días');
    var antes = U.today();
    click(posp);
    var nuevoDue = store.find('tasks', t.id).due;
    eq(U.daysBetween(antes, nuevoDue), 7, 'el nuevo plazo debe ser hoy + 7');
    eq(store.overdueTasks().length, 0, 'deja de estar vencida');
    nav('tasks');
    assert(taskRowByTitle('Vencida posponer'), 'sigue en Pendientes tras posponerla');
  }],

  ['tareas: eliminacion desde la vista', function () {
    fresh();
    var s = createSubject();
    createTask({ title: 'A borrar', subjectId: s.id });
    nav('tasks');
    click(taskButton(taskRowByTitle('A borrar'), 'Eliminar'), 'boton eliminar');
    eq(store.get().tasks.length, 0, 'no debe quedar ninguna tarea');
    assert(!taskRowByTitle('A borrar'), 'la fila debe desaparecer de la vista');
  }],

  ['persistencia: store.flush escribe en localStorage y db.load recupera', function () {
    fresh();
    var s = createSubject({ name: 'Ingles' });
    createTask({ title: 'Essay', subjectId: s.id, due: dayOffset(1), priority: 'alta' });
    store.flush();
    var raw = rawStore();
    assert(raw, 'localStorage esta vacio tras flush()');
    eq(raw.tasks.length, 1);
    eq(raw.subjects.length, 1);
    eq(raw.tasks[0].title, 'Essay');
    eq(raw.tasks[0].subjectId, raw.subjects[0].id, 'la relacion tarea-asignatura debe persistir');
    return Studia.db.load().then(function (saved) {
      assert(saved && saved.tasks.length === 1, 'db.load() no recupera la tarea');
      assert(saved.subjects[0].name === 'Ingles', 'db.load() no recupera la asignatura');
    });
  }],

  ['persistencia: exportData + importData (copia de seguridad)', function () {
    fresh();
    var s = createSubject({ name: 'Geografia' });
    createTask({ title: 'Mapa', subjectId: s.id });
    var copia = JSON.parse(JSON.stringify(store.exportData()));
    store.startFresh();
    eq(store.get().tasks.length, 0, 'tras empezar de cero no debe haber tareas');
    store.importData(copia);
    eq(store.get().tasks.length, 1, 'la copia recupera la tarea');
    eq(store.get().subjects[0].name, 'Geografia');
    eq(store.get().tasks[0].subjectId, store.get().subjects[0].id, 'la relacion sobrevive a la copia');
  }],

  ['filtros: se conservan al cambiar de vista y volver', function () {
    fresh();
    var s = createSubject({ name: 'Arte' });
    createTask({ title: 'Cuadro', subjectId: s.id });
    createTask({ title: 'Escultura', subjectId: s.id });
    nav('tasks');
    clickFilter('Completadas');
    eq(visibleTaskTitles(), [], 'Completadas filtra las pendientes');
    nav('dashboard');
    nav('tasks');
    var activo = Array.prototype.slice.call(document.querySelectorAll('.task-filters button'))
      .filter(function (b) { return b.classList.contains('is-active'); })
      .map(function (b) { return b.textContent; });
    eq(activo, ['Completadas'], 'el filtro de estado debe seguir activo');
    eq(visibleTaskTitles(), [], 'Completadas sigue filtrando tras volver');
  }],

  /* ---------- Eliminacion en cascada ---------- */
  ['eliminacion de asignatura: borra tareas, apuntes y eventos asociados', function () {
    fresh();
    var s = createSubject({ name: 'A borrar' });
    createTask({ title: 'Asociada', subjectId: s.id });
    store.add('notes', { subjectId: s.id, title: 'Apunte', type: 'link', url: '', size: '' });
    store.add('events', { subjectId: s.id, title: 'Examen final', type: 'exam', date: dayOffset(10) });
    var otra = createSubject({ name: 'A conservar' });
    createTask({ title: 'De la otra', subjectId: otra.id });
    nav('subjects');
    click(taskButton(subjectCard('A borrar'), 'Eliminar'), 'boton eliminar asignatura');
    return confirmDanger('Eliminar').then(function () {
      eq(store.get().subjects.map(function (x) { return x.name; }), ['A conservar'], 'asignaturas restantes');
      eq(store.get().tasks.map(function (t) { return t.title; }), ['De la otra'], 'tareas restantes');
      eq(store.get().notes.length, 0, 'apuntes restantes');
      eq(store.get().events.length, 0, 'eventos restantes');
    });
  }],

  ['eliminacion de asignatura: cancelar deja todos los datos intactos', function () {
    fresh();
    var s = createSubject({ name: 'Viva la resistencia' });
    createTask({ title: 'Intacta', subjectId: s.id });
    nav('subjects');
    click(taskButton(subjectCard('Viva la resistencia'), 'Eliminar'), 'boton eliminar asignatura');
    return confirmDanger('Cancelar').then(function () {
      eq(store.get().subjects.length, 1, 'la asignatura no debe borrarse');
      eq(store.get().tasks.length, 1, 'las tareas no deben borrarse');
    });
  }]
];

/* ---------------- Ejecucion ---------------- */
function run() {
  var pendientes = Promise.resolve();
  var resultados = [];
  tests.forEach(function (t) {
    pendientes = pendientes.then(function () {
      return new Promise(function (resolve) {
        var p;
        try { p = t[1](); } catch (e) { p = Promise.reject(e); }
        Promise.resolve(p).then(
          function () { resultados.push({ name: t[0], ok: true }); },
          function (e) { resultados.push({ name: t[0], ok: false, error: (e && e.message) || String(e) }); }
        ).then(resolve);
      });
    });
  });
  return pendientes.then(function () { return resultados; });
}

function pad(s, n) { s = String(s); return s.length >= n ? s : s + ' '.repeat(n - s.length); }

var GREEN = '\x1b[32m', RED = '\x1b[31m', RESET = '\x1b[0m';

console.log('\nStudia-IA · pruebas funcionales de Tareas y Asignaturas\n');

run().then(function (res) {
  var ok = 0, fallos = [];
  res.forEach(function (r) {
    if (r.ok) { ok++; console.log('  ' + GREEN + '✓ ' + pad(r.name, 72) + ' OK' + RESET); }
    else { fallos.push(r); console.log('  ' + RED + '✗ ' + pad(r.name, 72) + ' FALLO' + RESET + '\n      ' + RED + r.error + RESET); }
  });
  console.log('\n  ' + ok + '/' + res.length + ' pruebas correctas');
  if (fallos.length) {
    console.log(RED + '  ' + fallos.length + ' fallo(s)' + RESET + '\n');
    process.exitCode = 1;
  } else {
    console.log(GREEN + '  ✓ Todo correcto' + RESET + '\n');
  }
}).catch(function (e) {
  console.error(RED + '\n  Error en el conjunto de pruebas: ' + (e && e.stack || e) + RESET);
  process.exitCode = 1;
});
