/* =========================================================
   Studia-IA · tools/paso4-demo.js
   Consola del navegador: deja los datos de Juan para ensayar
   el paso 4 de la demo (pomodoro de 1 minuto que sube racha
   y progreso). AutocontenidO: sin dependencias externas.
   Uso: pegar el archivo entero en la consola (F12) una vez la
   app esté cargada. Al terminar, recargar con F5.
   ========================================================= */
(function () {
  'use strict';
  var S = window.Studia;
  if (!S || !S.store || !S.utils) {
    console.warn('[paso4-demo] la app no está cargada todavía');
    return;
  }
  var U = S.utils;

  function b(n) {
    for (var a = [], i = 0; i < n; i++) a.push(U.toISO(U.addDays(new Date(), -i)));
    return a;
  }

  var d0 = U.today();
  var man = U.toISO(U.addDays(new Date(), 1));
  function uid(p) { return p + '_juan_' + Math.floor(Math.random() * 1e9).toString(36); }

  var subjects = [
    { id: 'sub_mec', code: 'MEC', name: 'Mecánica', color: '#6366f1', teacher: '', credits: 6, room: '' },
    { id: 'sub_tec', code: 'TEC', name: 'Tecnología', color: '#10b981', teacher: '', credits: 6, room: '' },
    { id: 'sub_mat', code: 'MAT', name: 'Matemáticas', color: '#f59e0b', teacher: '', credits: 6, room: '' }
  ];

  var tasks = [
    { title: 'Apuntes de distribución', subjectId: 'sub_mec', due: d0, priority: 'alta', notes: '', done: false },
    { title: 'Problemas de cinemática', subjectId: 'sub_mec', due: man, priority: 'media', notes: '', done: false },
    { title: 'Leer tema 5: poleas', subjectId: 'sub_tec', due: U.toISO(U.addDays(new Date(), 3)), priority: 'baja', notes: '', done: false }
  ];

  var events = [
    { title: 'Examen Mecánica (tema 4)', date: man, start: '09:00', end: '10:30', allDay: false, notes: '', subjectId: 'sub_mec', type: 'exam' },
    { title: 'Entrega práctica taller', date: U.toISO(U.addDays(new Date(), 4)), start: '', end: '', allDay: true, notes: '', subjectId: 'sub_tec', type: 'deadline' }
  ];

  /* Sesiones de ayer y anteayer (racha de 2; el pomodoro en vivo la sube a
     3). Hoy a 0 minutos, para que la subida de hoy se vea en directo. Las
     sesiones llevan hora de inicio y fin para que el horario las pinte. */
  var dayMinutes = { 1: 120, 2: 105 };   /* ayer, anteayer */
  var sessions = [];
  b(3).slice(1).forEach(function (iso, di) {
    var mins = dayMinutes[di + 1], left = mins, sesiones = [];
    while (left > 30) { sesiones.push({ mode: 'pomodoro', minutes: 25 }); left -= 25; }
    if (left > 0) sesiones.push({ mode: 'manual', minutes: left });
    sesiones.forEach(function (s, si) {
      var h = 9 + si;
      sessions.push({
        id: uid('ses'), date: iso, minutes: s.minutes,
        subjectId: subjects[(di + si) % 3].id,
        taskId: null, mode: s.mode,
        notes: s.mode === 'manual' ? 'Sesión manual' : '',
        start: iso + 'T' + U.pad(h) + ':00', end: iso + 'T' + U.pad(Math.min(21, h + 1)) + ':00'
      });
    });
  });

  var history = {};
  history[d0] = 0;
  history[b(2)[1]] = dayMinutes[1];   /* ayer */
  history[b(3)[2]] = dayMinutes[2];   /* anteayer */

  var xp = Math.round((dayMinutes[1] + dayMinutes[2]) * 0.6) + 18 * 15;   /* ≈ 710 */

  var state = {
    profile: {
      onboarded: true, name: 'Juan', initials: 'JU',
      university: 'ECF', course: 'CFGM Mecánica',
      municipio: '', plan: 'free'
    },
    subjects: subjects,
    tasks: tasks.map(function (t) { return Object.assign({ id: uid('task') }, t); }),
    events: events.map(function (e) { return Object.assign({ id: uid('ev') }, e); }),
    sessions: sessions,
    xp: xp,
    streak: { best: 2, history: history },
    /* racha de 2 con hito de 3 días ya concedido en una vida anterior de la
       cuenta demo: 405 − 50 del hito "Constancia" = 355 base. Al terminar el
       pomodoro en vivo: +16 sesión +50 hito = 421 (nivel 4), como marca el
       checklist del ensayo. */
    rewards: { claimed: ['r_3'] },
    settings: {
      dailyGoal: 120,
      pomodoro: { work: 1, short: 0, long: 0, cycle: 4, autoBreak: false },
      holidayRegions: []
    }
  };

  S.store.startFresh();
  S.store.update(function (s) { Object.assign(s, state); });
  S.store.flush();
  console.log('[paso4-demo] datos de Juan listos: racha 2 (hoy a 0), objetivo 0/120, foco 1 min y autoBreak OFF. Recarga con F5.');
})();