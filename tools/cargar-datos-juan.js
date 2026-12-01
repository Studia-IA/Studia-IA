/* =========================================================
   Studia-IA · tools/cargar-datos-juan.js
   Carga los datos de la demo (el cliente "Juan") sin rellenar
   formularios en directo. Tarea S1 · issue #36.

   No toca el HTML ni el núcleo: es un script aparte que solo usa
   la API pública de la app (Studia.store / Studia.ui / Studia.utils)
   y las asignaturas del seed para que los textos se vean coherentes.

   Uso en la demo (consola de F12):
     Studia.demoJuan.carregar()      carga las tareas y exámenes de Juan
     Studia.demoJuan.quitar()        borra lo que se ha cargado
     Studia.demoJuan.etiquetas()     ve lo que se crearía (fechas reales)

   Crea 3 tareas y 2 exámenes, uno de ellos para mañana. Es idempotente:
   si ya están cargados, no los duplica.
   ========================================================= */
(function (global) {
  'use strict';

  var MARCA = 'juan-s1';   /* etiqueta para poder borrarlos después */

  function rel(n) {
    return Studia.utils.toISO(Studia.utils.addDays(new Date(), n));
  }

  /* El guion de Juan, con las fechas calculadas en el momento. */
  function plan() {
    return {
      tareas: [
        { titulo: 'Terminar los ejercicios de punteros', sub: 0, dias: 2, prio: 'alta', notas: 'Entregar antes del jueves. Tema del examen de mañana.' },
        { titulo: 'Resumir el tema 4 (memoria y stacks)', sub: 0, dias: 0, prio: 'media', notas: 'Para repasar hoy de camino a clase.' },
        { titulo: 'Montar el maqueta del taller', sub: 0, dias: 5, prio: 'baja', notas: 'Grupo de tres · llevar cartulina.' }
      ],
      examenes: [
        { titulo: 'Examen de Programación I', sub: 0, dias: 1, inicio: '09:00', fin: '10:30', lugar: 'Aula A-204', notas: 'Todo el tema 1 al 4 · entra el examen de mañana.' },
        { titulo: 'Examen de Inglés Técnico', sub: 0, dias: 8, inicio: '12:00', fin: '13:00', lugar: 'Aula A-101', notas: 'Unit 4-6 · listening y writing.' }
      ]
    };
  }

  function hay(state) {
    var t = (state.tasks || []).some(function (x) { return x.etiqueta === MARCA; });
    var e = (state.events || []).some(function (x) { return x.etiqueta === MARCA; });
    return t || e;
  }

  function carregar() {
    var S = global.Studia;
    if (!S || !S.store || !S.ui || !S.utils) {
      console.error('[Studia] La app todavía no está lista. Recarga la página y vuelve a intentarlo.');
      return false;
    }
    var st = S.store.get();
    if (!st) {
      console.error('[Studia] Espera a que carguen los datos (store listo).');
      return false;
    }
    if (!st.subjects || !st.subjects.length) {
      console.warn('[Studia] No hay asignaturas; abre una cuenta de demo (Restablecer demo) y vuelve a intentarlo.');
    }
    if (hay(st)) {
      quitar();
      st = S.store.get();
    }

    var p = plan();
    var sub = function (i) {
      return (st.subjects && st.subjects[i]) ? st.subjects[i].id : '';
    };

    p.tareas.forEach(function (t) {
      S.store.add('tasks', {
        subjectId: sub(t.sub),
        title: t.titulo,
        due: rel(t.dias),
        priority: t.prio,
        done: false,
        notes: t.notas,
        etiqueta: MARCA
      });
    });

    p.examenes.forEach(function (e) {
      S.store.add('events', {
        type: 'exam',
        subjectId: sub(e.sub),
        title: e.titulo,
        date: rel(e.dias),
        start: e.inicio,
        end: e.fin,
        location: e.lugar,
        notes: e.notas,
        etiqueta: MARCA
      });
    });

    S.store.flush();
    S.ui.toast('Datos de Juan cargados: ' + p.tareas.length + ' tareas y ' + p.examenes.length + ' exámenes', 'success');
    if (S.router) S.router.render();
    return true;
  }

  function quitar() {
    var S = global.Studia;
    var st = S.store.get();
    st.tasks = (st.tasks || []).filter(function (x) { return x.etiqueta !== MARCA; });
    st.events = (st.events || []).filter(function (x) { return x.etiqueta !== MARCA; });
    S.store.update(function () {});   /* persistir + notificar */
    if (S.router) S.router.render();
    return true;
  }

  function etiquetas() {
    var p = plan();
    console.log('Tareas de Juan:');
    p.tareas.forEach(function (t) { console.log('  · ' + t.titulo + '  (entrega ' + rel(t.dias) + ')'); });
    console.log('Exámenes de Juan:');
    p.examenes.forEach(function (e) { console.log('  · ' + e.titulo + '  (' + rel(e.dias) + ' ' + e.inicio + ')'); });
    return p;
  }

  global.Studia = global.Studia || {};
  global.Studia.demoJuan = {
    carregar: carregar,
    quitar: quitar,
    etiquetas: etiquetas,
    marca: MARCA,
    plan: plan
  };
})(window);
