/* =========================================================
   Studia-IA · modules/schedule.js
   Horario semanal: clases, laboratorios, detección de
   solapamientos y resumen de horas por asignatura.
   ========================================================= */
(function (global) {
  'use strict';

  var Studia = global.Studia = global.Studia || {};
  var U = Studia.utils, store = Studia.store, ui = Studia.ui;

  var HOUR_H = 56;          // px por hora
  var DAY_H = 24;           // el horario no pasa de medianoche
  var DEFAULT_START_H = 8;  // primera hora si no hay clases
  var DEFAULT_END_H = 21;   // última hora si no hay clases
  var MIN_SPAN_H = 6;       // tramo mínimo para que la rejilla se lea entera

  var view = { showWeekend: false, selectedDay: null, hiddenSubjects: {} };

  var dragClass = null;
  var dragCol = null;
  var dragMoved = false;
  var suppressClick = false;
  var movedByDrag = false;

  function visibleClasses() {
    return store.get().timetable.filter(function (c) { return !view.hiddenSubjects[c.subjectId]; });
  }

  /* Rango de horas visible: la rejilla empieza SIEMPRE en la hora de la
     primera clase de la semana y termina en la hora en que acaba la última.
     Si el tramo queda muy corto (una clase suelta de una hora) se alarga hasta
     MIN_SPAN_H horas, primero por abajo y, si no caben ahí, por arriba (tope:
     las 24:00). El rango no depende de los filtros, así la rejilla no salta al
     ocultar asignaturas. Sin horario se muestran las 8:00–21:00, por dar
     contexto. */
  function visibleHoursRange() {
    var first = NaN, last = NaN;
    store.get().timetable.forEach(function (c) {
      var sp = spanOf(c);
      if (!isNaN(sp.s)) first = isNaN(first) ? sp.s : Math.min(first, sp.s);
      if (!isNaN(sp.e)) last = isNaN(last) ? sp.e : Math.max(last, sp.e);
    });
    if (isNaN(first)) return { startH: DEFAULT_START_H, endH: DEFAULT_END_H };

    var lo = Math.max(0, Math.floor(first / 60));                       // primera clase
    var hi = Math.min(DAY_H, Math.max(Math.ceil(last / 60), lo + 1));    // última clase
    if (last > 1440) hi = Math.ceil(last / 60);  // madrugada: la cola se pinta el día siguiente (sin tope de 24 h)
    var startH = lo, endH = hi;
    if (hi - lo < MIN_SPAN_H) {
      var below = Math.max(0, Math.min(lo, MIN_SPAN_H - (hi - lo)));    // horas que caben por abajo
      startH -= below;
      endH = Math.min(DAY_H, Math.max(hi, startH + MIN_SPAN_H));
    }
    return { startH: startH, endH: endH };
  }

  function subjectIdsInTimetable() {
    var ids = [];
    store.get().timetable.forEach(function (c) {
      if (ids.indexOf(c.subjectId) === -1) ids.push(c.subjectId);
    });
    return ids.sort(function (a, b) {
      return store.subjectName(a).localeCompare(store.subjectName(b), 'es');
    });
  }

  function subjectFilterBar() {
    var ids = subjectIdsInTimetable();
    if (!ids.length) return null;
    var all = ids.every(function (id) { return !view.hiddenSubjects[id]; });
    var chips = ids.map(function (id) {
      var on = !view.hiddenSubjects[id];
      var color = store.subjectColor(id);
      return U.h('button.badge.badge--outline', {
        style: {
          cursor: 'pointer',
          opacity: on ? '1' : '.45',
          borderColor: on ? color : 'var(--border)',
          color: on ? color : 'var(--text-soft)'
        },
        title: on ? 'Ocultar ' + store.subjectName(id) : 'Mostrar ' + store.subjectName(id),
        onclick: function () {
          if (view.hiddenSubjects[id]) delete view.hiddenSubjects[id];
          else view.hiddenSubjects[id] = true;
          refresh();
        }
      }, [U.h('span.dot-color', { style: { background: color } }), store.subjectName(id)]);
    });
    chips.push(U.h('button.btn.btn--ghost.btn--sm', {
      style: { marginLeft: 'auto' },
      onclick: function () {
        if (all) {
          ids.forEach(function (id) { view.hiddenSubjects[id] = true; });
        } else {
          view.hiddenSubjects = {};
        }
        refresh();
      }
    }, all ? 'Ocultar todas' : 'Mostrar todas'));
    return U.h('div.row.row--wrap.gap-1', { style: { padding: '0 18px 12px' } }, chips);
  }

  /* ---------------- Detección de conflictos ---------------- */
  /* Horas de inicio/fin pasadas por el formulario. Con el flag de madrugada
     ("acaba al día siguiente"), el fin se pasa de medianoche (1440+día+1). */
  function spanOf(c) {
    var s = U.timeToMinutes(c.start);
    var e = U.timeToMinutes(c.end);
    if (c.endNextDay) e += 1440;
    return { s: s, e: e };
  }

  function conflictsOf(day) {
    var list = store.get().timetable.filter(function (c) { return c.day === day; });
    var pairs = [];
    for (var i = 0; i < list.length; i++) {
      for (var j = i + 1; j < list.length; j++) {
        var a = list[i], b = list[j];
        var aS = spanOf(a), bS = spanOf(b);
        if (aS.s < bS.e && bS.s < aS.e) pairs.push([a.id, b.id]);
      }
    }
    return pairs;
  }

  function isConflicting(id) {
    return conflictsOf(store.find('timetable', id).day)
      .some(function (p) { return p[0] === id || p[1] === id; });
  }

  /* Mover con botones: funciona también en móvil, donde el arrastre HTML5
     no está disponible. Los conflictos se sinalizan en la propia tarjeta
     (clase en rojo + panel de solapamientos) y en el aviso al solapar. */
  function shiftClass(c, delta) {
    /* Semana circular: lunes ⇄ domingo. Si el fin de semana está oculto,
       el hueco del fin de se semana se salta (viernes → lunes). */
    var days = view.showWeekend ? 7 : 5;
    var destino = (c.day + delta + days) % days;
    var dur = U.timeToMinutes(c.end) - U.timeToMinutes(c.start);
    var inicio = U.timeToMinutes(c.start);
    store.updateRow('timetable', c.id, {
      day: destino,
      start: U.minutesToTime(inicio),
      end: U.minutesToTime(Math.min(inicio + dur, 1440)),
      endNextDay: inicio + dur > 1440
    });
    ui.toast(store.subjectName(c.subjectId) + ' movida al ' + U.DIAS[destino], 'success');
    refresh();
  }

  function slideClass(c, delta) {
    /* Sin tope en el rango visible: mover una clase del borde sigue funcionando.
       El rango visible ya se calcula sobre TODAS las clases (visibleHoursRange),
       así que la clase nueva encaja en la rejilla al repintar. */
    var dur = U.timeToMinutes(c.end) - U.timeToMinutes(c.start);
    var inicio = U.clamp(U.timeToMinutes(c.start) + delta, 0, 1440 - dur);
    store.updateRow('timetable', c.id, {
      day: c.day,
      start: U.minutesToTime(inicio),
      end: U.minutesToTime(Math.min(inicio + dur, 1440)),
      endNextDay: inicio + dur > 1440
    });
    ui.toast(store.subjectName(c.subjectId) + ' a las ' + U.minutesToTime(inicio), 'success');
    refresh();
  }

  /* Devuelve la clase de ese día que pisa el tramo [s,e), o null. */
  function overlapAt(day, s, e, exceptId) {
    var list = store.get().timetable.filter(function (c) {
      return c.day === day && c.id !== exceptId;
    });
    for (var i = 0; i < list.length; i++) {
      var sp = spanOf(list[i]);
      if (s < sp.e && sp.s < e) return list[i];
    }
    return null;
  }

  /* Hueco libre más cercano a partir de min. Si no hay sitio antes del final
     del rango, devuelve -1. */
  function firstFreeFrom(day, min, want, rangeEnd) {
    var dur = Math.max(30, want);
    var busy = store.get().timetable.filter(function (c) { return c.day === day; })
      .map(function (c) { var sp = spanOf(c); return [sp.s, sp.e]; })
      .sort(function (a, b) { return a[0] - b[0]; });
    var cur = min;
    for (var i = 0; i < busy.length && cur + dur <= rangeEnd; i++) {
      if (busy[i][1] <= cur) continue;
      if (busy[i][0] >= cur + dur) break;
      cur = busy[i][1];
    }
    return cur + dur <= rangeEnd ? cur : -1;
  }

  /* ---------------- Resumen ---------------- */
  function weeklySummary() {
    var bySubject = {};
    visibleClasses().forEach(function (c) {
      var mins = (c.endNextDay ? 1440 : 0) + U.minutesBetween(c.start, c.end);
      bySubject[c.subjectId] = (bySubject[c.subjectId] || 0) + mins;
    });
    return Object.keys(bySubject).map(function (id) {
      return { subjectId: id, minutes: bySubject[id], hours: (bySubject[id] / 60).toFixed(1) };
    }).sort(function (a, b) { return b.minutes - a.minutes; });
  }

  /* ---------------- Render ---------------- */
  function render(root) {
    suppressClick = false;
    dragClass = null;
    dragCol = null;
    dragMoved = false;
    U.clear(root);
    root.appendChild(U.h('div.grid.grid--split', { style: { '--split': '320px' } }, [
      scheduleCard(),
      sideColumn()
    ]));
  }

  /* Propuesta razonable para el botón "+ Clase": hoy (o el primer día que
     tenga hueco) a la primera hora libre. */
  function nextFreeSlot(startMin, endMin) {
    var today = U.dayIndex(new Date());
    var from = view.showWeekend ? 0 : Math.min(today, 4);
    var to = view.showWeekend ? 6 : 4;
    for (var step = 0; step <= to - from; step++) {
      var day = (from + step) % (to + 1);
      var libre = firstFreeFrom(day, startMin, 90, endMin);
      if (libre >= 0) {
        return { day: day, start: U.minutesToTime(libre), end: U.minutesToTime(Math.min(libre + 90, endMin)) };
      }
    }
    return null;
  }

  function scheduleCard() {
    var range = visibleHoursRange();
    var START_H = range.startH, END_H = range.endH;
    var startMin = START_H * 60, endMin = END_H * 60;

    function hourLabel(m) {
      var h = Math.floor(m / 60);
      var mm = m % 60;
      if (h >= 24) h -= 24;
      return U.pad(h) + ':' + (mm ? U.pad(mm) : '00');
    }

    function yOf(min) { return (min - startMin) / 60 * HOUR_H; }

    var days = view.showWeekend ? 7 : 5;
    var todayIdx = U.dayIndex(new Date());
    var gridTpl = '64px repeat(' + days + ', minmax(0, 1fr))';

    var colWidth = days >= 7 ? 96 : 128;
    var bodyMinWidth = 64 + days * colWidth;

    var head = U.h('div.tt__head', { style: { gridTemplateColumns: gridTpl } }, [U.h('div.tt__corner', 'Hora')]);
    for (var d = 0; d < days; d++) {
      head.appendChild(U.h('div.tt__day' + (d === todayIdx ? '.tt__day--today' : ''), U.DIAS[d].slice(0, 3) + (d === todayIdx ? ' · hoy' : '')));
    }

    var body = U.h('div.tt__body', { style: { gridTemplateColumns: gridTpl } });

    /* Columna de horas: una fila por hora (HOUR_H px) con la etiqueta arriba
       del todo, para que cada hora se lea a la altura de su raya. Al final va
       una fila muda: es el hueco de la última hora, que solo cierra el tramo. */
    var hours = U.h('div.tt__hours');
    for (var hh = START_H; hh < END_H; hh++) {
      hours.appendChild(U.h('div.tt__hour', {
        style: { height: HOUR_H + 'px' },
        title: hourLabel(hh * 60)
      }, hourLabel(hh * 60) + (hh >= 24 ? ' del día siguiente' : '')));
    }
    // Fila vacía al final: el hueco de la última hora, que solo cierra el tramo.
    hours.appendChild(U.h('div.tt__hour', { style: { height: HOUR_H + 'px' } }));
    body.appendChild(hours);

    /* Columnas de días */
    for (var day = 0; day < days; day++) {
      (function (day) {
        var col = U.h('div.tt__col' + (day === todayIdx ? '.tt__col--today' : ''));
        // Raya en cada media hora del tramo, salvo la primera: la superior ya
        // es el borde de la cabecera. La última hora sí lleva su raya de cierre.
        for (var half = START_H * 2 + 1; half <= END_H * 2; half++) {
          var isMid = half % 2 === 0;
          col.appendChild(U.h('div.tt__grid-line' + (half % 2 ? '.tt__grid-line--half' : '') + (isMid && half / 2 === 24 ? '.tt__grid-line--midnight' : ''), {
            style: { top: ((half - START_H * 2) * HOUR_H / 2) + 'px' }
          }));
        }
        col.addEventListener('click', function (ev) {
          if (suppressClick) { suppressClick = false; return; }
          if (ev.target !== col) return;
          var rect = col.getBoundingClientRect();
          var minutes = startMin + Math.round((ev.clientY - rect.top) / HOUR_H * 60 / 15) * 15;
          minutes = U.clamp(minutes, startMin, endMin - 60);
          openForm(null, { day: day, start: U.minutesToTime(minutes), end: U.minutesToTime(Math.min(minutes + 90, endMin)) }, true);
        });
        col.addEventListener('dragover', function (ev) {
          if (!dragClass) return;
          ev.preventDefault();
          ev.dataTransfer.dropEffect = 'move';
          if (dragCol !== col) {
            if (dragCol) dragCol.classList.remove('tt__col--droptarget');
            dragCol = col;
            col.classList.add('tt__col--droptarget');
          }
        });
        col.addEventListener('dragleave', function () { col.classList.remove('tt__col--droptarget'); });
        col.addEventListener('drop', function (ev) {
          ev.preventDefault();
          col.classList.remove('tt__col--droptarget');
          if (!dragClass) return;
          var moved = dragClass;
          var rect = col.getBoundingClientRect();
          var dur = U.timeToMinutes(moved.end) - U.timeToMinutes(moved.start);
          var minutes = U.clamp(
            startMin + Math.round((ev.clientY - rect.top) / HOUR_H * 60 / 15) * 15,
            startMin, Math.max(startMin, endMin - dur)
          );
          dragClass = null; dragCol = null; dragMoved = true; suppressClick = true;
          store.updateRow('timetable', moved.id, {
            day: day,
            start: U.minutesToTime(minutes),
            end: U.minutesToTime(Math.min(minutes + dur, 1440))
          });
          ui.toast(store.subjectName(moved.subjectId) + ' movida al ' + U.DIAS[day] + ' a las ' + U.minutesToTime(minutes), 'success');
          refresh();
        });

        visibleClasses().filter(function (c) { return c.day === day; }).forEach(function (c) {
          var sp = spanOf(c);
          var s = sp.s, e = sp.e;
          var top = yOf(s);
          var height = Math.max(26, (e - s) / 60 * HOUR_H - 3);
          var color = store.subjectColor(c.subjectId);
          var card = U.h('button.tt__class' + (isConflicting(c.id) ? '.tt__class--conflict' : ''), {
            style: { top: top + 'px', height: height + 'px', borderLeftColor: color, background: 'color-mix(in srgb, ' + color + ' 12%, var(--surface))' },
            draggable: 'true',
            onclick: function (ev) {
              if (suppressClick || movedByDrag) { suppressClick = false; movedByDrag = false; return; }
              if (ev.target.closest('.tt__move')) return;
              openForm(c);
            },
            ondragstart: function (ev) { dragClass = c; ev.dataTransfer.effectAllowed = 'move'; },
            ondragend: function () {
              if (dragCol) dragCol.classList.remove('tt__col--droptarget');
              if (dragMoved) { suppressClick = true; dragMoved = false; }
              dragClass = null; dragCol = null;
            },
            title: c.start + '–' + c.end + ' · ' + store.subjectName(c.subjectId)
          }, [
            U.h('strong', store.subjectName(c.subjectId)),
            U.h('span', c.start.slice(0, 5) + '–' + (c.endNextDay ? '+' : '') + c.end.slice(0, 5) + (c.room ? ' · ' + c.room : '')),
            U.h('span.tt__moves', [
              U.h('button.tt__move', {
                type: 'button', title: 'Adelantar 15 minutos', 'aria-label': 'Adelantar ' + store.subjectName(c.subjectId) + ' 15 minutos',
                onclick: function (ev) { ev.stopPropagation(); movedByDrag = true; slideClass(c, -15); }
              }, U.icon('chev-down', 'tt__move--flip')),
              U.h('button.tt__move', {
                type: 'button', title: 'Retrasar 15 minutos', 'aria-label': 'Retrasar ' + store.subjectName(c.subjectId) + ' 15 minutos',
                onclick: function (ev) { ev.stopPropagation(); movedByDrag = true; slideClass(c, 15); }
              }, U.icon('chev-down')),
              U.h('button.tt__move', {
                type: 'button', title: 'Mover al día anterior', 'aria-label': 'Mover ' + store.subjectName(c.subjectId) + ' al día anterior',
                onclick: function (ev) { ev.stopPropagation(); movedByDrag = true; shiftClass(c, -1); }
              }, U.icon('chev-left')),
              U.h('button.tt__move', {
                type: 'button', title: 'Mover al día siguiente', 'aria-label': 'Mover ' + store.subjectName(c.subjectId) + ' al día siguiente',
                onclick: function (ev) { ev.stopPropagation(); movedByDrag = true; shiftClass(c, 1); }
              }, U.icon('chev-right'))
            ])
          ]);
          col.appendChild(card);
        });

        /* Línea de "ahora" */
        if (day === todayIdx) {
          var now = new Date();
          var nowMin = now.getHours() * 60 + now.getMinutes();
          if (nowMin >= startMin && nowMin <= endMin) {
            col.appendChild(U.h('div.tt__now', { style: { top: yOf(nowMin) + 'px' } }));
          }
        }
        body.appendChild(col);
      })(day);
    }

    var wrap = U.h('div.tt', { style: { '--tt-min-w': bodyMinWidth + 'px' } }, [head, body]);

    function nuevoBoton() {
      var hoy = U.dayIndex(new Date());
      var dia = (view.showWeekend || hoy <= 4) ? hoy : 0;
      var def = { day: dia, start: '09:00', end: '10:30' };
      return U.h('button.btn.btn--primary.btn--sm', {
        onclick: function () { openForm(null, def, false); }
      }, [U.icon('plus'), 'Clase']);
    }

    return U.h('div.card.card--flush', [
      U.h('div.row.row--between.row--wrap.gap-2', { style: { padding: '16px 18px' } }, [
        U.h('div', [
          U.h('h3', 'Horario semanal'),
          U.h('p.tiny.soft', 'Haz clic en una franja para crear una clase · arrastra una clase o usa las flechas de su esquina para moverla')
        ]),
        U.h('div.row.gap-1', [
          U.h('div.segmented', [
            U.h('button', { class: view.showWeekend ? '' : 'is-active', onclick: function () { view.showWeekend = false; refresh(); } }, 'L–V'),
            U.h('button', { class: view.showWeekend ? 'is-active' : '', onclick: function () { view.showWeekend = true; refresh(); } }, 'L–D')
          ]),
          nuevoBoton()
        ])
      ]),
      subjectFilterBar(),
      store.get().timetable.length ? wrap : U.h('div.empty', { style: { margin: '8px 18px 18px' } }, [
        U.h('div.empty__icon', U.icon('clock')),
        U.h('h4', 'Todavía no tienes horario'),
        U.h('p', 'Añade tus clases de la semana y verás aquí las horas por asignatura, los solapamientos y las clases de cada día.'),
        U.h('button.btn.btn--primary.btn--sm', { onclick: function () { openForm(null, { day: U.dayIndex(new Date()), start: '09:00', end: '10:30' }); } }, [U.icon('plus'), 'Añadir clase'])
      ]),
      U.h('p.tt-hint.tiny.soft', 'Desliza en horizontal para ver toda la semana')
    ]);
  }

  function sideColumn() {
    var summary = weeklySummary();
    var conflicts = [];
    for (var d = 0; d < 7; d++) {
      conflictsOf(d).forEach(function (p) { conflicts.push({ day: d, ids: p }); });
    }
    var today = store.todayClasses().filter(function (c) { return !view.hiddenSubjects[c.subjectId]; });

    return U.h('div.col.gap-2', [
      U.h('div.card', [
        U.h('div.card__head', [U.h('h3', 'Hoy en clase'), U.h('span.badge.badge--brand', today.length + ' clases')]),
        today.length ? U.h('div.col.gap-1', today.map(function (c) {
          return U.h('div.row.gap-2', [
            U.h('span.mono.small.soft.nowrap', c.start.slice(0, 5)),
            U.h('span.dot-color', { style: { background: store.subjectColor(c.subjectId) } }),
            U.h('span.small.grow.truncate', store.subjectName(c.subjectId)),
            U.h('span.tiny.soft.nowrap', c.room || '')
          ]);
        })) : U.h('p.small.soft', 'Hoy no tienes clases registradas.')
      ]),
      U.h('div.card', [
        U.h('div.card__head', [U.h('h3', 'Horas por asignatura'), U.h('span.tiny.soft', 'semanales')]),
        U.h('div.col.gap-2', summary.length ? summary.map(function (s) {
          var total = summary.reduce(function (a, b) { return a + b.minutes; }, 0);
          return U.h('div.goal', [
            U.h('div.goal__row', [
              U.h('span.row.gap-2', [U.h('span.dot-color', { style: { background: store.subjectColor(s.subjectId) } }), U.h('span.small', store.subjectName(s.subjectId))]),
              U.h('span.small.strong', s.hours + ' h')
            ]),
            U.h('div.progress.progress--thin', U.h('div.progress__bar', { style: { width: (s.minutes / total * 100) + '%', background: store.subjectColor(s.subjectId) } }))
          ]);
        }) : U.h('p.small.soft', 'Añade clases para ver el reparto de horas.'))
      ]),
      conflicts.length ? U.h('div.card', { style: { borderColor: 'rgba(244,63,94,.4)' } }, [
        U.h('div.card__head', [U.h('h3', 'Solapamientos'), U.h('span.badge.badge--rose', conflicts.length)]),
        U.h('div.col.gap-1', conflicts.map(function (c) {
          var a = store.find('timetable', c.ids[0]), b = store.find('timetable', c.ids[1]);
          return U.h('p.small', [
            U.h('strong', U.DIAS[c.day] + ': '),
            store.subjectName(a.subjectId) + ' y ' + store.subjectName(b.subjectId) + ' se pisan.'
          ]);
        }))
      ]) : null
    ]);
  }

  function notifyOverlap(day, s, e, exceptId) {
    var hit = overlapAt(day, s, e, exceptId);
    if (hit) {
      ui.toast('Se solapa con ' + store.subjectName(hit.subjectId) + ' (' + hit.start.slice(0, 5) + '–' + hit.end.slice(0, 5) + ')', 'warn');
      return true;
    }
    return false;
  }

  /* hueco: franja vacía propuesta al crear una clase (clic en la rejilla) */
  function openForm(existing, defaults, hueco) {
    var isNew = !existing;
    var range = visibleHoursRange();
    var startMin = range.startH * 60, endMin = range.endH * 60;
    var c = existing || Object.assign({ subjectId: '', day: 0, start: '09:00', end: '10:30', room: '', type: 'class', endNextDay: false }, defaults || {});
    if (hueco && isNew) {
      var libre = firstFreeFrom(c.day, U.clamp(U.timeToMinutes(c.start), startMin, endMin - 30), 90, endMin);
      if (libre >= 0) {
        c.start = U.minutesToTime(libre);
        c.end = U.minutesToTime(Math.min(libre + 90, endMin));
      } else {
        var slot = nextFreeSlot(startMin, endMin);
        if (slot) {
          c.day = slot.day; c.start = slot.start; c.end = slot.end;
        } else {
          ui.toast('No queda ningún hueco libre de 1 hora en la semana', 'warn');
        }
      }
    }
    var subjectOptions = store.get().subjects.map(function (s) { return { value: s.id, label: s.name }; });

    var form = U.h('form', { onsubmit: function (ev) { ev.preventDefault(); if (submit() !== false) ui.closeAllModals(); } });
    var inputs = {};

    function fieldRow(f) {
      var el = U.h('div.field');
      if (f.label) el.appendChild(U.h('label.field__label', f.label));
      el.appendChild(buildInput(f));
      if (f.hint) el.appendChild(U.h('span.field__hint', f.hint));
      return el;
    }

    function hourLabel(m) {
      var h = Math.floor(m / 60);
      var mm = m % 60;
      if (h >= 24) h -= 24;
      return U.pad(h) + ':' + (mm ? U.pad(mm) : '00');
    }

    function buildInput(f) {
      var input;
      if (f.type === 'select') {
        input = U.h('select.select', { name: f.name });
        (f.options || []).forEach(function (o) {
          var opt = U.h('option', { value: o.value }, o.label);
          if (String(o.value) === String(f.value)) opt.selected = true;
          input.appendChild(opt);
        });
      } else if (f.type === 'minutes') {
        /* Campo de hora nativo + opción "al día siguiente" (solo en el fin)
           para clases que cruzan la medianoche. step=60 evita el desplegable
           de segundos: la selección es exacta, con hora y minutos. */
        input = U.h('input.input', { type: 'time', name: f.name, step: '60' });
        input.value = f.value ? String(f.value).slice(0, 5) : '';
        if (f.name === 'end') {
          var wrapM = U.h('div.col.gap-1', [input]);
          var chk = U.h('input', { type: 'checkbox', id: 'tt-next-end', style: { accentColor: 'var(--brand-500)' } });
          chk.checked = !!c.endNextDay;
          wrapM.appendChild(U.h('label.tiny.soft.row.gap-1', { for: 'tt-next-end', style: { alignItems: 'center', cursor: 'pointer' } }, [
            chk, 'Acaba al día siguiente (madrugada)'
          ]));
          inputs.endNextDay = chk;
          inputs[f.name] = input;
          return wrapM;
        }
      } else {
        input = U.h('input.input', {
          type: f.type || 'text', name: f.name,
          placeholder: f.placeholder || ''
        });
        input.value = f.value === undefined || f.value === null ? '' : f.value;
      }
      inputs[f.name] = input;
      return input;
    }

    var FIELDS = [
      { name: 'subjectId', label: 'Asignatura', type: 'select', value: c.subjectId, options: subjectOptions, required: true },
      { name: 'day', label: 'Día', type: 'select', value: c.day, options: U.DIAS.map(function (d, i) { return { value: i, label: d }; }) },
      { name: 'start', label: 'Hora de inicio', type: 'minutes', value: c.start, hint: 'Cualquier minuto, no solo medias y cuartos.', required: true },
      { name: 'end', label: 'Hora de fin', type: 'minutes', value: c.end, hint: 'Cualquier minuto, no solo medias y cuartos.', required: true },
      { name: 'type', label: 'Tipo', type: 'select', value: c.type, options: [
        { value: 'class', label: 'Clase' }, { value: 'lab', label: 'Laboratorio' }, { value: 'study', label: 'Sesión de estudio' }
      ] }
    ];

    FIELDS.forEach(function (f) { form.appendChild(fieldRow(f)); });
    form.appendChild(U.h('div.field', [
      U.h('label.field__label', 'Aula'),
      U.h('div.row.gap-1', { style: { alignItems: 'center' } }, [
        buildInput({ name: 'room', placeholder: 'B-204, Lab. 3…', value: c.room }),
        isNew ? null : U.h('button.btn.btn--danger', {
          style: { flex: 'none', height: '42px' },
          onclick: function () { removeClass(c); }
        }, [U.icon('trash'), 'Eliminar'])
      ])
    ]));

    function submit() {
      var values = {};
      var missing = null;
      Object.keys(inputs).forEach(function (k) { values[k] = inputs[k].value; });
      var madrugada = !!inputs.endNextDay.checked;
      if (!String(values.subjectId || '').trim()) missing = 'Asignatura';
      else if (!String(values.start || '').trim()) missing = 'Hora de inicio';
      else if (!String(values.end || '').trim()) missing = 'Hora de fin';
      if (missing) {
        ui.toast('Rellena «' + missing + '»', 'warn');
        inputs[{ 'Asignatura': 'subjectId', 'Hora de inicio': 'start', 'Hora de fin': 'end' }[missing]].focus();
        return false;
      }
      if (!madrugada && U.timeToMinutes(values.end) <= U.timeToMinutes(values.start)) {
        ui.toast('La hora de fin debe ser posterior a la de inicio (o marca «Acaba al día siguiente»)', 'warn');
        return false;
      }
      var eAbs = U.timeToMinutes(values.end) + (madrugada ? 1440 : 0);
      var solapa = overlapAt(+values.day, U.timeToMinutes(values.start), eAbs, existing && existing.id);
      var payload = {
        subjectId: values.subjectId, day: +values.day, start: values.start, end: values.end,
        room: values.room, type: values.type, endNextDay: madrugada
      };
      if (solapa) {
        var avisoHecho = false;
        ui.confirm({
          title: 'Horario solapado',
          message: 'Se solapa con ' + store.subjectName(solapa.subjectId) + ' (' + solapa.start.slice(0, 5) + '–' + solapa.end.slice(0, 5) + '). ¿Quieres guardarlo igualmente?',
          okLabel: 'Guardar igualmente',
          danger: true
        }).then(function (ok) {
          if (!ok) return;
          guardar(payload);
          if (!avisoHecho) {
            avisoHecho = true;
            ui.toast('Guardada en solapamiento', 'info');
          }
        });
        return false;
      }
      guardar(payload);
      return true;
    }

    function guardar(payload) {
      if (isNew) {
        store.add('timetable', payload);
        ui.toast('Clase añadida al horario', 'success');
      } else {
        store.updateRow('timetable', c.id, payload);
        ui.toast('Clase actualizada', 'success');
      }
      refresh();
    }

    ui.modal({
      title: isNew ? 'Nueva clase' : 'Editar clase',
      subtitle: 'El horario se actualiza al instante y avisa de solapamientos.',
      body: form,
      actions: [
        { label: 'Cancelar', variant: 'ghost' },
        { label: isNew ? 'Añadir al horario' : 'Guardar', variant: 'primary', onClick: function () { if (submit() !== false) ui.closeAllModals(); return false; } }
      ]
    });
  }

  function removeClass(c) {
    ui.confirm({
      title: '¿Eliminar esta clase?',
      message: U.DIAS[c.day] + ' ' + c.start.slice(0, 5) + '–' + c.end.slice(0, 5) + ' · ' + store.subjectName(c.subjectId) + '. Se quitará del horario.',
      okLabel: 'Sí, eliminar',
      danger: true
    }).then(function (ok) {
      if (!ok) return;
      ui.closeAllModals();
      store.remove('timetable', c.id);
      ui.toast('Clase eliminada del horario', 'success');
      refresh();
    });
  }

  function refresh() {
    var main = document.getElementById('appMain');
    if (main && Studia.router.current() === 'schedule') render(main);
  }

  function init() {
    store.subscribe(function () {
      if (Studia.router.current() === 'schedule') refresh();
    });
  }

  Studia.modules = Studia.modules || {};
  Studia.modules.schedule = { init: init, render: render };
  Studia.router.register('schedule', {
    title: 'Horario',
    subtitle: 'Tus clases, laboratorios y sesiones de la semana',
    render: render
  });
})(window);
