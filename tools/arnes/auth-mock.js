/* Doble de prueba para el recorrido E2E local. Solo se carga en la copia
   temporal que monta harness.js con --full-app; nunca se sirve en producción. */
(function (global) {
  'use strict';

  var SESSION_KEY = 'studia.e2e.mock-session.v1';
  var listeners = [];
  var current = null;

  try { current = JSON.parse(global.localStorage.getItem(SESSION_KEY) || 'null'); }
  catch (e) { current = null; }

  function notify() {
    listeners.slice().forEach(function (fn) { fn(current, true); });
  }

  global.Studia = global.Studia || {};
  global.Studia.auth = {
    _arnesMock: true,
    ready: Promise.resolve(true),
    init: function () { return Promise.resolve(!!current); },
    user: function () { return current; },
    email: function () { return current ? current.email : ''; },
    name: function () { return current && current.user_metadata ? current.user_metadata.name : ''; },
    token: function () { return Promise.resolve(current ? 'token-local-solo-pruebas' : ''); },
    client: function () { return null; },
    profile: function () { return Promise.resolve({ role: 'free', plan: 'free' }); },
    onChange: function (fn) {
      listeners.push(fn);
      return function () { listeners = listeners.filter(function (item) { return item !== fn; }); };
    },
    signIn: function (email, password) {
      if (String(email).trim().toLowerCase() !== 'prueba-e2e@studia.test' || password !== 'solo-para-prueba-e2e') {
        return Promise.reject(new Error('Credenciales incorrectas para el doble E2E'));
      }
      current = {
        id: 'usuario-e2e-aislado',
        email: 'prueba-e2e@studia.test',
        user_metadata: { name: 'Usuario E2E' }
      };
      global.localStorage.setItem(SESSION_KEY, JSON.stringify(current));
      notify();
      return Promise.resolve(current);
    },
    signUp: function () { return Promise.reject(new Error('El registro no forma parte del doble E2E')); },
    signOut: function () {
      current = null;
      global.localStorage.removeItem(SESSION_KEY);
      notify();
      return Promise.resolve();
    },
    resetPassword: function () { return Promise.resolve(true); },
    askLuna: function (_messages, context) {
      var tasks = (context && context.openTasks || []).map(function (task) { return task.title; });
      var exam = context && context.nextExam ? context.nextExam.title : 'sin examen';
      return Promise.resolve('[SIMULADA · E2E] Tareas pendientes: ' + (tasks.join(', ') || 'ninguna') + '. Próximo examen: ' + exam + '.');
    }
  };
})(window);
