/* =========================================================
   Studia-IA · modules/social.js
   Comunidad estudiantil: feed, dudas, recursos y apuntes.

   Arquitectura preparada para el futuro foro multiusuario con
   Supabase (v2):
     · El estado remoto debe seguir el esquema `schemaVersion: 2`
       de las filas de `forum` (ver normalizePost): comentarios,
       guardados, estado de duda y autor con id, todos en el
       propio registro.
     · El feed personal (cuenta actual) y el contenido de
       demostración (seed) se distinguen con DEMO_AUTHOR_NAMES;
       nada de aquí simula interacciones de otras cuentas reales.
     · Ningún lector asume campos nuevos: normalizePost tolera
       el formato antiguo, así que una fila parcial de v2 nunca
       rompe la vista.
   ========================================================= */
(function (global) {
  'use strict';

  var Studia = global.Studia = global.Studia || {};
  var U = Studia.utils, store = Studia.store, ui = Studia.ui;

  var COLORS = ['#6366f1', '#10b981', '#f59e0b', '#0ea5e9', '#f43f5e', '#8b5cf6'];
  var POST_TYPES = {
    question: 'Duda',
    note: 'Apunte',
    resource: 'Recurso',
    announcement: 'Aviso',
    general: 'General'
  };
  var TYPE_BADGE = {
    general: '',
    question: 'badge--sky',
    note: 'badge--violet',
    resource: 'badge--mint',
    announcement: 'badge--amber'
  };
  /* Nombres que aporta el seed: contenido de demostración, no personas reales. */
  var DEMO_AUTHOR_NAMES = ['Núria Bosch', 'Marc Vidal', 'Pau Ferrer', 'Laia Serra', 'Ivan Costa'];
  var MAX_TEXT = 800;
  var HOUR = 3600 * 1000;

  var expandedPosts = {};
  var openReplies = {};
  var hiddenReplies = {};
  var lastLikeAt = {};
  var lastShareAt = {};
  var lastSaveAt = {};
  var draft = null;
  var filters = { q: '', subject: '', type: '', sort: 'recent' };
  var view = 'home';
  var viewSig = null;
  var detailId = null;
  var detailReturn = null;

  /* ---------------------------------------------------------
     Utilidades puras (sin DOM): reutilizables por el futuro
     adaptador remoto de la comunidad.
     --------------------------------------------------------- */

  function blankDraft() {
    return { text: '', type: 'question', subjectId: '', noteId: '', resourceTitle: '', resourceUrl: '' };
  }

  function initialsOf(name) {
    return String(name || 'Estudiante').split(/\s+/).map(function (p) { return p[0] || ''; }).join('').slice(0, 2).toUpperCase();
  }

  function colorOf(name) {
    var sum = 0, value = String(name || 'Estudiante');
    for (var i = 0; i < value.length; i++) sum += value.charCodeAt(i);
    return COLORS[sum % COLORS.length];
  }

  function timeAgo(iso) {
    var d = new Date(iso || Date.now());
    var mins = Math.max(0, Math.round((Date.now() - d.getTime()) / 60000));
    if (mins < 1) return 'ahora';
    if (mins < 60) return 'hace ' + mins + ' min';
    var hours = Math.round(mins / 60);
    if (hours < 24) return 'hace ' + hours + ' h';
    var days = Math.round(hours / 24);
    if (days < 7) return 'hace ' + days + ' días';
    return U.fmtDate(d, { short: true, day: true });
  }

  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

  function typeLabel(type) { return POST_TYPES[type] || POST_TYPES.general; }

  /* Solo admite enlaces HTTP/HTTPS absolutos; devuelve '' si no lo son. */
  function safeResourceUrl(value) {
    var url = String(value || '').trim();
    if (!url) return '';
    if (!/^https?:\/\//i.test(url)) return '';
    try {
      var parsed = new URL(url);
      return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && parsed.hostname ? parsed.href : '';
    } catch (e) { return ''; }
  }

  function looksLikeUrl(value) {
    return /https?:\/\/\S/i.test(String(value || ''));
  }

  function urlHost(url) {
    try { return new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return url; }
  }

  function commentsFromLegacy(post, legacy) {
    return legacy.map(function (reply, index) {
      return {
        id: 'legacy-' + post.id + '-' + index,
        author: reply.author || 'Estudiante',
        text: reply.text || '',
        createdAt: reply.createdAt || post.createdAt,
        replies: [],
        isSolution: false
      };
    });
  }

  /* Normaliza el formato v2; tolera el antiguo («replies») sin mutar el dato. */
  function commentsOf(post) {
    var legacy = Array.isArray(post.replies) ? post.replies : [];
    if (Array.isArray(post.comments)) {
      if (!post.comments.length && legacy.length) return commentsFromLegacy(post, legacy);
      return post.comments;
    }
    return commentsFromLegacy(post, legacy);
  }

  function replyCount(comments) {
    return comments.reduce(function (total, comment) {
      return total + 1 + (Array.isArray(comment.replies) ? comment.replies.length : 0);
    }, 0);
  }

  function isQuestion(post) { return post.type === 'question'; }

  function isSolved(post) {
    if (!isQuestion(post)) return false;
    if (post.solved === true) return true;
    return commentsOf(post).some(function (c) { return c.isSolution === true; });
  }

  function questionState(post) { return isQuestion(post) ? (isSolved(post) ? 'solved' : 'open') : ''; }

  function isSaved(post) { return Array.isArray(post.savedBy) && post.savedBy.indexOf(myName()) !== -1; }

  function isDemoAuthor(name) { return DEMO_AUTHOR_NAMES.indexOf(name) !== -1; }

  function myName() {
    var p = store.get().profile;
    return (p && p.name) || 'Estudiante';
  }

  function isMine(post) { return post.author === myName(); }

  /* Utilidad de una publicación (orden «Útiles»): me gustas + 2·comentarios
     + 3·si es un recurso guardado. Contadores reales, sin inventar. */
  function utilityOf(post) {
    var u = (Number(post.likes) || 0) + 2 * replyCount(commentsOf(post));
    if (Array.isArray(post.savedBy) && post.savedBy.length) u += 3;
    return u;
  }

  function currentViewSig() {
    var state = store.get();
    var names = (state.subjects || []).map(function (s) { return s.id + ':' + (s.name || ''); }).join('|');
    return [filters.q, filters.subject, filters.type, filters.sort, view, detectProtocol(), names, myName()].join('\u0001');
  }

  function detectProtocol() {
    return (document.documentElement.getAttribute('data-theme') === 'dark') ? 'dark' : 'light';
  }

  function inView(p) {
    if (view === 'saved') return isSaved(p);
    if (view === 'unanswered') return isQuestion(p) && !isSolved(p) && commentsOf(p).length === 0;
    return true;
  }

  function matchesFilters(p) {
    if (!inView(p)) return false;
    if (filters.type && p.type !== filters.type) return false;
    if (filters.subject && p.subjectId !== filters.subject) return false;
    if (filters.q) {
      var hay = U.norm([p.text, p.author, typeLabel(p.type), p.subjectId ? store.subjectName(p.subjectId) : ''].join(' '));
      if (hay.indexOf(U.norm(filters.q)) === -1) return false;
    }
    return true;
  }

  function orderPosts(posts) {
    if (filters.sort === 'useful') return U.sortBy(posts, utilityOf, 'desc');
    return U.sortBy(posts, function (p) { return p.createdAt || ''; }, 'desc');
  }

  function postsInFeed() {
    var posts = store.get().forum || [];
    return orderPosts(posts.filter(matchesFilters));
  }

  /* Datos del panel derecho: todo calculado del estado actual. */
  function communityStats() {
    var posts = store.get().forum || [];
    var now = Date.now();
    var mine = posts.filter(function (p) { return p.author === myName(); });
    var myLikes = posts.reduce(function (t, p) {
      return t + (Array.isArray(p.likesBy) && p.likesBy.indexOf(myName()) !== -1 ? 1 : 0);
    }, 0);
    var savedCount = posts.filter(function (p) { return isSaved(p); }).length;
    var questions = posts.filter(isQuestion);
    return {
      total: posts.length,
      mine: mine.length,
      myLikes: myLikes,
      saved: savedCount,
      questions: questions.length,
      answered: questions.filter(isSolved).length,
      recent: posts.filter(function (p) { return now - new Date(p.createdAt || 0).getTime() < 7 * 24 * HOUR; }).length,
      old: posts.filter(function (p) { return !p.createdAt || now - new Date(p.createdAt || 0).getTime() >= 7 * 24 * HOUR; }).length
    };
  }

  /* ---------------------------------------------------------
     Render
     --------------------------------------------------------- */

  function render(root) {
    detailId = null;
    U.clear(root);
    var sig = currentViewSig();
    var keepScroll = viewSig !== null && viewSig === sig;
    var scrollY = keepScroll ? (global.pageYOffset || 0) : 0;

    var subjects = store.get().subjects || [];
    var posts = store.get().forum || [];
    var visible = postsInFeed();
    var filtering = !!(filters.q || filters.subject || filters.type);

    root.appendChild(U.h('div.grid.grid--split.social-layout', { style: { '--split': '310px', gap: '22px' } }, [
      U.h('div.social-main.col', [
        header(subjects, posts),
        composer(),
        toolbar(subjects, posts, visible.length, filtering),
        visible.length
          ? U.h('div.social-feed', visible.map(postRow))
          : U.h('div.card', [emptyState()])
      ]),
      aside(subjects, posts)
    ]));

    viewSig = sig;
    if (keepScroll) global.scrollTo(0, scrollY);
  }

  function emptyState() {
    if (view === 'saved') return U.h('div.empty', [
      U.h('div.empty__icon', U.icon('star')),
      U.h('h4', 'Todavía no has guardado nada'),
      U.h('p', 'Usa el icono de guardar en cualquier publicación para tenerla a mano cuando la necesites.')
    ]);
    if (view === 'unanswered') return U.h('div.empty', [
      U.h('div.empty__icon', U.icon('check-square')),
      U.h('h4', 'No hay dudas sin responder'),
      U.h('p', 'Cuando alguien publique una duda sin comentarios, aparecerá aquí para poder echar una mano.')
    ]);
    if (filters.q || filters.subject || filters.type) return U.h('div.empty', [
      U.h('div.empty__icon', U.icon('search')),
      U.h('h4', 'Sin resultados con estos filtros'),
      U.h('p', 'Prueba con otras palabras o quita los filtros para ver todo el feed.'),
      U.h('button.btn.btn--soft.btn--sm.mt-2', { onclick: clearFilters }, [U.icon('close'), 'Quitar filtros'])
    ]);
    return U.h('div.empty', [
      U.h('div.empty__icon', U.icon('users')),
      U.h('h4', 'La comunidad empieza contigo'),
      U.h('p', 'Comparte una duda, un recurso o un avance para iniciar la conversación con tu clase.')
    ]);
  }

  /* ---------- Cabecera de comunidad ---------- */

  function header(subjects, posts) {
    var search = U.h('div.social-search', [
      U.icon('search'),
      U.h('input.input.social-search__input', {
        type: 'search', placeholder: 'Buscar en la comunidad…', 'aria-label': 'Buscar publicaciones',
        value: filters.q,
        oninput: function (e) { filters.q = e.target.value; refresh(); }
      })
    ]);
    var demoCount = posts.filter(function (p) { return isDemoAuthor(p.author); }).length;
    var tabs = [
      { key: 'home', label: 'Inicio', icon: 'home' },
      { key: 'explore', label: 'Explorar', icon: 'target' },
      { key: 'unanswered', label: 'Sin responder', icon: 'alert' },
      { key: 'saved', label: 'Guardados', icon: 'star' }
    ].map(function (t) {
      var n = t.key === 'saved' ? posts.filter(isSaved).length :
        (t.key === 'unanswered' ? posts.filter(function (p) { return isQuestion(p) && !isSolved(p) && commentsOf(p).length === 0; }).length : 0);
      return U.h('button.social-tab' + (view === t.key ? '.is-active' : ''), {
        type: 'button', role: 'tab', 'aria-selected': view === t.key,
        onclick: function () { setView(t.key); }
      }, [U.icon(t.icon), t.label, n ? U.h('span.social-tab__count', n) : null]);
    });
    return U.h('div.social-header', [
      U.h('div.row.row--wrap.gap-2.row--between', [
        U.h('div.grow', [
          U.h('h2.social-header__title', 'Comunidad estudiantil'),
          U.h('p.social-header__sub', 'Feed personal de esta cuenta · ' + plural(posts.length, 'publicación', 'publicaciones') + (demoCount ? ' · ' + plural(demoCount, 'demo', 'demos') + ' de demostración' : ''))
        ]),
        search
      ]),
      U.h('div.social-tabs', { role: 'tablist', 'aria-label': 'Secciones de la comunidad' }, tabs)
    ]);
  }

  function setView(next) {
    view = next;
    if (next === 'explore') filters.sort = 'useful';
    refresh();
  }

  /* ---------- Publicador compacto ---------- */

  function composer() {
    if (!draft) draft = blankDraft();
    var profile = store.get().profile || {};
    var text = U.h('textarea.social-composer__textarea', {
      placeholder: '¿Qué quieres compartir con la comunidad? (Pega un enlace y se añade como recurso)',
      rows: '1', maxlength: String(MAX_TEXT), 'aria-label': 'Texto de la publicación'
    });
    text.value = draft.text;
    text.style.height = 'auto';
    if (draft.text) text.style.height = Math.min(text.scrollHeight + 2, 190) + 'px';

    var counter = U.h('span.tiny.soft.social-composer__count');
    function syncCount() {
      counter.textContent = draft.text.length + '/' + MAX_TEXT;
      counter.classList.toggle('is-near', draft.text.length > MAX_TEXT - 120);
    }
    var dupNote = U.h('p.tiny.social-composer__dup', { hidden: true, role: 'status', 'aria-live': 'polite' });
    function announceDup(message) {
      if (message) { dupNote.textContent = message; dupNote.removeAttribute('hidden'); }
      else dupNote.setAttribute('hidden', '');
    }

    function showAdv() {
      if (adv.hasAttribute('hidden')) { adv.removeAttribute('hidden'); buildAdv(); toggle.setAttribute('aria-expanded', 'true'); }
    }
    var adv = U.h('div.social-composer__adv', { hidden: true });
    var toggle = U.h('button.social-composer__tool', {
      type: 'button', 'aria-label': 'Opciones avanzadas de la publicación', 'aria-expanded': 'false',
      onclick: function () {
        var open = adv.hasAttribute('hidden');
        if (open) { adv.removeAttribute('hidden'); buildAdv(); } else adv.setAttribute('hidden', '');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      }
    }, U.icon('chev-down'));
    /* Acceso directo visible al bloque de recurso: hace el panel de enlaces
       evidente sin pasar por «avanzadas» (en la revision del #72 se vio que
       autodetectar la URL solo al pegar confundia a quien prueba la vista). */
    var resourceTool = U.h('button.social-composer__tool', {
      type: 'button', 'aria-label': 'Añadir enlace o recurso', title: 'Añadir enlace o recurso',
      onclick: showAdv
    }, U.icon('link'));

    var send = U.h('button.social-composer__send', {
      type: 'button', 'aria-label': 'Publicar', onclick: publishPost
    }, U.icon('send'));

    function buildAdv() {
      U.clear(adv);
      var chips = U.h('div.social-type-chips.row--wrap', { role: 'group', 'aria-label': 'Tipo de publicación' }, Object.keys(POST_TYPES).map(function (key) {
        return U.h('button.social-type-chip' + (draft.type === key ? '.is-active' : ''), {
          type: 'button', role: 'radio', 'aria-checked': draft.type === key, dataset: { type: key },
          onclick: function () {
            draft.type = key;
            U.$$('.social-type-chip', chips).forEach(function (chip) {
              var on = chip.dataset.type === key;
              chip.setAttribute('aria-checked', on ? 'true' : 'false');
              chip.classList.toggle('is-active', on);
            });
          }
        }, POST_TYPES[key]);
      }));
      var subject = U.h('select.select.select--sm', { 'aria-label': 'Asignatura de la publicación', onchange: function (e) { draft.subjectId = e.target.value; } }, [
        U.h('option', { value: '' }, 'Sin asignatura')
      ].concat((store.get().subjects || []).map(function (s) {
        var opt = U.h('option', { value: s.id }, s.name);
        if (s.id === draft.subjectId) opt.selected = true;
        return opt;
      })));
      var title = U.h('input.input.input--sm', { placeholder: 'Título del recurso', 'aria-label': 'Título del recurso', value: draft.resourceTitle, oninput: function (e) { draft.resourceTitle = e.target.value; } });
      var url = U.h('input.input.input--sm', { type: 'text', inputmode: 'url', placeholder: 'https://…', 'aria-label': 'Enlace HTTP o HTTPS', value: draft.resourceUrl, oninput: function (e) { draft.resourceUrl = e.target.value; } });
      var notePicker = U.h('select.select.select--sm', { 'aria-label': 'Adjuntar un apunte guardado' }, [
        U.h('option', { value: '' }, 'Sin apunte adjunto')
      ].concat((store.get().notes || []).map(function (note) {
        var opt = U.h('option', { value: note.id }, note.title + ' · ' + store.subjectName(note.subjectId));
        if (note.id === draft.noteId) opt.selected = true;
        return opt;
      })));
      notePicker.addEventListener('change', function () {
        draft.noteId = notePicker.value;
        var note = store.find('notes', notePicker.value);
        if (!note) return;
        if (!draft.resourceTitle) draft.resourceTitle = note.title;
        if (!draft.resourceUrl && note.url) draft.resourceUrl = note.url;
        if (!draft.subjectId && note.subjectId) draft.subjectId = note.subjectId;
        if (draft.type === 'general') draft.type = 'note';
        syncAll();
      });
      adv.appendChild(U.h('div.row.gap-1.row--wrap', [chips, subject]));
      adv.appendChild(U.h('div.row.gap-1.row--wrap.mt-1', [title, url]));
      adv.appendChild(U.h('div.mt-1', notePicker));
    }

    function autoGrow() {
      text.style.height = 'auto';
      text.style.height = Math.min(text.scrollHeight + 2, 190) + 'px';
    }
    function syncAll() {
      text.value = draft.text;
      autoGrow();
      syncCount();
      announceDup(dupWarning(draft.text));
      if (!adv.hasAttribute('hidden')) buildAdv();
    }

    text.addEventListener('input', function () {
      draft.text = text.value;
      autoGrow();
      syncCount();
      announceDup(dupWarning(text.value));
    });
    text.addEventListener('blur', function () { announceDup(''); });
    text.addEventListener('paste', function (event) {
      var pasted = (event.clipboardData || global.clipboardData) ? String((event.clipboardData || global.clipboardData).getData('text') || '') : '';
      var found = /[a-z][a-z0-9+.-]*:\/\/\S/i.exec(pasted);
      var match = found && /^https?:\/\//i.test(found[0]) ? found[0].split(/\s+/)[0] : '';
      if (match && !draft.resourceUrl) {
        draft.resourceUrl = match;
        if (!draft.resourceTitle) draft.resourceTitle = urlHost(match);
        ui.toast('Enlace detectado y añadido como recurso', 'info');
      }
      setTimeout(function () {
        draft.text = text.value;
        autoGrow();
        syncCount();
        announceDup(dupWarning(text.value));
      }, 0);
    });
    text.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); publishPost(); }
    });

    syncCount();
    announceDup(dupWarning(draft.text));

    var card = U.h('div.social-composer', [
      U.h('div.row.gap-2', [
        U.h('div.post__avatar', { style: { background: colorOf(profile.name) } }, profile.initials || initialsOf(profile.name)),
        U.h('div.grow', [
          text,
          dupNote,
          U.h('div.row.row--between.social-composer__tools', [
            U.h('div.row.gap-1', [resourceTool, toggle, U.h('span.tiny.soft.social-composer__hint', 'Ctrl+Entrar para publicar')]),
            U.h('div.row.gap-2', [counter, send])
          ]),
          adv
        ])
      ])
    ]);
    card.__sync = syncAll;
    card.__focus = function () { text.focus(); };
    return card;
  }

  function dupWarning(textValue) {
    var content = String(textValue || '').trim();
    if (content.length < 8) return '';
    var name = myName();
    var cut = Date.now() - 2 * HOUR;
    var norm = U.norm(content);
    var similar = (store.get().forum || []).some(function (p) {
      if (p.author !== name || !p.text) return false;
      if (new Date(p.createdAt || 0).getTime() < cut) return false;
      var other = U.norm(p.text);
      return other === norm || other.indexOf(norm) !== -1 || norm.indexOf(other) !== -1;
    });
    return similar ? 'Casi igual a una publicación tuya de las últimas 2 horas. Publícala solo si es un recordatorio intencionado.' : '';
  }

  function publishPost() {
    if (!draft) return;
    var content = String(draft.text || '').trim();
    if (!content) { ui.toast('Escribe algo antes de publicar', 'warn'); focusComposer(); return; }
    if (content.length > MAX_TEXT) { ui.toast('El texto supera los ' + MAX_TEXT + ' caracteres', 'warn'); focusComposer(); return; }
    var selectedNote = draft.noteId ? store.find('notes', draft.noteId) : null;
    var resourceTitle = String(draft.resourceTitle || '').trim() || (selectedNote ? selectedNote.title : '');
    var rawUrl = String(draft.resourceUrl || '').trim() || (selectedNote ? selectedNote.url || '' : '');
    if (rawUrl && !safeResourceUrl(rawUrl)) { ui.toast('El enlace debe empezar por http:// o https://', 'warn'); return; }
    if (dupWarning(content)) {
      ui.toast('Texto casi idéntico a una publicación reciente tuya; revísalo antes de publicar', 'warn');
      return;
    }
    var resource = (resourceTitle || rawUrl || selectedNote) ? {
      title: resourceTitle || 'Recurso compartido',
      url: rawUrl,
      type: selectedNote ? selectedNote.type : 'link',
      noteId: selectedNote ? selectedNote.id : null,
      subjectId: selectedNote ? selectedNote.subjectId : (draft.subjectId || null),
      size: selectedNote ? selectedNote.size || '' : ''
    } : null;
    var p = store.get().profile;
    store.add('forum', {
      schemaVersion: 2,
      author: p.name, authorId: null, initials: p.initials || initialsOf(p.name), color: colorOf(p.name),
      subjectId: draft.subjectId || (selectedNote && selectedNote.subjectId) || '',
      text: content, type: POST_TYPES[draft.type] ? draft.type : 'question', resource: resource,
      likes: 0, likesBy: [], savedBy: [], solved: null,
      createdAt: new Date().toISOString(), comments: [], shares: 0
    });
    draft = blankDraft();
    ui.toast('Publicado en la comunidad', 'success');
  }

  function focusComposer() {
    var card = document.querySelector('.social-composer');
    if (card && card.__focus) card.__focus();
  }

  function syncComposer() {
    var card = document.querySelector('.social-composer');
    if (card && card.__sync) card.__sync();
  }

  /* ---------- Barra de filtros ---------- */

  function toolbar(subjects, posts, shown, filtering) {
    var typeSelect = U.h('select.select.select--sm', {
      'aria-label': 'Filtrar por categoría', onchange: function (e) { filters.type = e.target.value; refresh(); }
    }, [U.h('option', { value: '' }, 'Todas las categorías')].concat(Object.keys(POST_TYPES).map(function (key) {
      var opt = U.h('option', { value: key }, typeLabel(key));
      if (key === filters.type) opt.selected = true;
      return opt;
    })));
    var subjectSelect = U.h('select.select.select--sm', {
      'aria-label': 'Filtrar por asignatura', onchange: function (e) { filters.subject = e.target.value; refresh(); }
    }, [U.h('option', { value: '' }, 'Todas las asignaturas')].concat(subjects.map(function (s) {
      var opt = U.h('option', { value: s.id }, s.name);
      if (s.id === filters.subject) opt.selected = true;
      return opt;
    })));
    var sorts = [
      { key: 'recent', label: 'Recientes' },
      { key: 'useful', label: 'Útiles' }
    ].map(function (s) {
      return U.h('button.social-sort' + (filters.sort === s.key ? '.is-active' : ''), {
        type: 'button', 'aria-pressed': filters.sort === s.key,
        onclick: function () { filters.sort = s.key; refresh(); }
      }, s.label);
    });
    var count = U.h('span.tiny.soft.social-toolbar__count', filtering || view !== 'home' ? plural(shown, 'publicación', 'publicaciones') : plural(posts.length, 'publicación', 'publicaciones'));
    var clearBtn = filtering ? U.h('button.social-toolbar__clear', {
      type: 'button', 'aria-label': 'Quitar todos los filtros', onclick: clearFilters
    }, [U.icon('close'), 'Limpiar']) : null;
    return U.h('div.social-toolbar', [
      U.h('div.row.gap-1.row--wrap', [typeSelect, subjectSelect]),
      U.h('div.social-sort-group', sorts),
      U.h('div.row.gap-2', [count, clearBtn])
    ]);
  }

  function setSubjectFilter(subjectId) {
    filters.subject = (filters.subject === subjectId) ? '' : subjectId;
    refresh();
  }

  function clearFilters() {
    filters.q = '';
    filters.subject = '';
    filters.type = '';
    refresh();
  }

  /* ---------- Columna derecha ---------- */

  function aside(subjects, posts) {
    var now = Date.now();
    var subjectsWithPosts = subjects.filter(function (s) {
      return posts.some(function (p) { return p.subjectId === s.id; });
    });
    var trending = U.sortBy(subjectsWithPosts, function (s) {
      var own = posts.filter(function (p) { return p.subjectId === s.id; });
      return own.reduce(function (t, p) { return t + utilityOf(p) + (now - new Date(p.createdAt || 0).getTime() < 2 * 24 * HOUR ? 4 : 0); }, 0);
    }, 'desc').slice(0, 4);

    var resources = posts.filter(function (p) { return p.resource || p.type === 'note' || p.type === 'resource'; });
    var recentResources = U.sortBy(resources, function (p) { return p.createdAt || ''; }, 'desc').slice(0, 4);
    var st = communityStats();

    return U.h('aside.social-aside.col', [
      U.h('section.social-rail', [
        U.h('h3.social-rail__title', [U.icon('chart'), 'Temas académicos populares']),
        trending.length ? U.h('div.col.gap-1', trending.map(function (s, i) {
          var own = posts.filter(function (p) { return p.subjectId === s.id; });
          return U.h('button.social-trend.row.gap-2', {
            type: 'button', 'aria-label': 'Ver publicaciones de ' + s.name,
            onclick: function () { setSubjectFilter(s.id); }
          }, [
            U.h('span.social-trend__rank', i + 1),
            U.h('span.grow.small', s.name),
            U.h('span.tiny.soft', plural(own.length, 'publicación', 'publicaciones'))
          ]);
        })) : U.h('p.tiny.soft', 'Cuando publiques con asignatura, aquí saldrán los temas con más actividad.')
      ]),
      U.h('section.social-rail', [
        U.h('h3.social-rail__title', [U.icon('book'), 'Asignaturas activas']),
        subjects.length ? U.h('div.row.gap-1.row--wrap', subjects.map(function (s) {
          var n = posts.filter(function (p) { return p.subjectId === s.id; }).length;
          return U.h('button.social-subject-pill', {
            type: 'button', 'aria-label': 'Filtrar por ' + s.name,
            onclick: function () { setSubjectFilter(s.id); }
          }, [U.h('span', { style: { width: '8px', height: '8px', borderRadius: '50%', background: s.color || 'var(--brand-500)', display: 'inline-block', flex: 'none' } }), s.name, U.h('span.tiny.soft', n)]);
        })) : U.h('p.tiny.soft', 'Añade asignaturas para etiquetar tus publicaciones.')
      ]),
      U.h('section.social-rail', [
        U.h('h3.social-rail__title', [U.icon('link'), 'Recursos recientes']),
        recentResources.length ? U.h('div.col.gap-1', recentResources.map(function (p) {
          var href = p.resource ? safeResourceUrl(p.resource.url) : '';
          return U.h('div.social-mini-resource.row.gap-2', [
            U.icon(p.resource && p.resource.type === 'video' ? 'video' : 'file'),
            U.h('div.grow.mini', [
              U.h('div.small', (p.resource && p.resource.title) || p.text.slice(0, 60)),
              U.h('div.tiny.soft', p.author + ' · ' + timeAgo(p.createdAt) + (href ? ' · ' + urlHost(href) : ''))
            ]),
            href ? U.h('a.social-mini-resource__open', { href: href, target: '_blank', rel: 'noopener noreferrer', 'aria-label': 'Abrir recurso' }, U.icon('arrow-up')) : null
          ]);
        })) : U.h('p.tiny.soft', 'Comparte un enlace o un apunte y aparecerá aquí.')
      ]),
      U.h('section.social-rail', [
        U.h('h3.social-rail__title', [U.icon('users'), 'Tu actividad']),
        U.h('div.social-activity', [
          activityTile(st.mine, 'tuyas'),
          activityTile(st.myLikes, 'me gustas dados'),
          activityTile(st.saved, 'guardadas'),
          activityTile(st.recent, 'esta semana'),
          activityTile(st.old, 'más antiguas'),
          activityTile(st.answered, 'dudas resueltas')
        ]),
        st.total ? U.h('p.tiny.soft', 'De ' + plural(st.total, 'publicación', 'publicaciones') + ' en el feed, ' + plural(st.questions, 'es una duda', 'son dudas') + (st.questions ? ' · ' + st.answered + ' resueltas.' : '.')) : null
      ]),
      U.h('section.social-rail', [
        U.h('p.tiny.soft', 'Las publicaciones firmadas por otros nombres son contenido de demostración: el feed es personal y aún no hay interacciones entre cuentas.'),
        U.h('button.btn.btn--primary.btn--block', { onclick: shareNote }, [U.icon('file'), 'Compartir un apunte'])
      ])
    ]);
  }

  function activityTile(n, label) {
    return U.h('div.social-activity__tile', [
      U.h('strong', n),
      U.h('span.tiny.soft', label)
    ]);
  }

  function shareNote() {
    var notes = store.get().notes || [];
    if (!notes.length) { ui.toast('Primero guarda un apunte en Asignaturas', 'info'); return; }
    if (!draft) draft = blankDraft();
    if (!draft.noteId) draft.noteId = notes[0].id;
    var note = store.find('notes', draft.noteId) || notes[0];
    draft.noteId = note.id;
    if (!draft.resourceTitle) draft.resourceTitle = note.title;
    if (!draft.resourceUrl && note.url) draft.resourceUrl = note.url;
    if (!draft.subjectId && note.subjectId) draft.subjectId = note.subjectId;
    if (!draft.type || draft.type === 'general') draft.type = 'note';
    var toggle = document.querySelector('.social-composer__tool');
    if (toggle && toggle.getAttribute('aria-expanded') !== 'true') toggle.click();
    syncComposer();
    focusComposer();
    ui.toast('Apunte añadido: completa el texto y publica', 'info');
  }

  /* ---------- Publicación (fila del feed) ---------- */

  function actionButton(post, opts) {
    var props = {
      type: 'button', title: opts.title, 'aria-label': opts.ariaLabel || opts.title,
      onclick: opts.onclick
    };
    if (opts.pressed !== undefined && opts.pressed !== null) props['aria-pressed'] = !!opts.pressed;
    if (opts.expanded !== undefined && opts.expanded !== null) props['aria-expanded'] = !!opts.expanded;
    return U.h('button.social-post__action' + (opts.active ? '.is-active' : ''), props, [
      U.icon(opts.icon), U.h('span', opts.label)
    ]);
  }

  function postRow(p) {
    var comments = commentsOf(p);
    var count = replyCount(comments);
    var liked = Array.isArray(p.likesBy) && p.likesBy.indexOf(myName()) !== -1;
    var state = questionState(p);
    var body = [
      U.h('div.social-post__head', [
        U.h('span.social-post__author', p.author || 'Estudiante'),
        isMine(p) ? U.h('span.social-post__chip.social-post__chip--mine', 'tuya') : (isDemoAuthor(p.author) ? U.h('span.social-post__chip.social-post__chip--demo', 'demo') : null),
        U.h('span.social-post__time', { title: timeAgo(p.createdAt) }, timeAgo(p.createdAt)),
        U.h('span.badge.social-badge--type' + (TYPE_BADGE[p.type] ? '.' + TYPE_BADGE[p.type] : ''), typeLabel(p.type)),
        p.subjectId ? U.h('button.badge.social-badge--subject', { type: 'button', 'aria-label': 'Filtrar por ' + store.subjectName(p.subjectId), onclick: function () { setSubjectFilter(p.subjectId); } }, store.subjectName(p.subjectId)) : null,
        state ? U.h('span.social-post__state' + (state === 'solved' ? '.is-solved' : ''), state === 'solved' ? 'resuelta' : 'pendiente') : null,
        postMenu(p)
      ]),
      U.h('button.social-post__text', { type: 'button', onclick: function () { openDetail(p.id); } }, p.text || ''),
      p.sharedText ? U.h('blockquote.social-quote', [
        U.h('div.tiny.soft', 'Publicación de ' + (p.sharedFromAuthor || 'Estudiante')),
        U.h('div', p.sharedText)
      ]) : null,
      p.resource ? resourceCard(p.resource) : null,
      U.h('div.social-post__actions', [
        actionButton(p, { icon: 'star', label: String(p.likes || 0), active: liked, pressed: liked, title: (liked ? 'Quitar me gusta' : 'Me gusta') + ' · ' + (p.likes || 0), ariaLabel: (liked ? 'Quitar me gusta' : 'Me gusta') + ' · ' + (p.likes || 0), onclick: function () { toggleLike(p.id, this); } }),
        actionButton(p, { icon: 'send', label: String(count), expanded: !!expandedPosts[p.id], title: plural(count, 'comentario', 'comentarios') + ' · ver y responder', onclick: function () { toggleComments(p.id, this, commentHost); } }),
        actionButton(p, { icon: 'crown', label: isSaved(p) ? 'Guardada' : 'Guardar', active: isSaved(p), pressed: isSaved(p), title: isSaved(p) ? 'Quitar de guardadas' : 'Guardar publicación', onclick: function () { toggleSave(p.id, this); } }),
        isMine(p)
          ? actionButton(p, { icon: 'layers', label: 'Compartir', title: 'No puedes compartir tu propia publicación', onclick: function () { ui.toast('No puedes compartir tu propia publicación', 'info'); } })
          : actionButton(p, { icon: 'layers', label: p.shares ? String(p.shares) : 'Compartir', title: 'Compartir en mi feed', onclick: function () { sharePost(p.id, this); } })
      ]),
      U.h('div.social-comments', { hidden: !expandedPosts[p.id] })
    ];
    var host = U.h('div.social-post__body', body);
    return U.h('article.social-post', { dataset: { postId: p.id } }, [
      p.sharedFrom ? U.h('div.tiny.soft.social-post__shared-line', [U.icon('layers'), 'Compartido desde ' + (p.sharedFromAuthor || 'Estudiante')]) : null,
      U.h('div.social-post__rail', [
        U.h('div.post__avatar', { style: { background: p.color || colorOf(p.author) } }, p.initials || initialsOf(p.author))
      ]),
      host
    ]);
  }

  function postMenu(p) {
    if (!isMine(p)) return null;
    var items = [
      { icon: 'send', label: 'Responder', fn: function () { toggleComments(p.id, null, commentHostOf, true); } },
      { icon: 'link', label: 'Copiar enlace de la publicación', fn: function () { copyPermalink(p.id); } },
      { icon: 'edit', label: 'Editar publicación', fn: function () { editPost(p.id); } },
      { icon: 'trash', label: 'Eliminar publicación', fn: function () { deletePost(p.id); }, danger: true }
    ];
    if (isQuestion(p)) {
      items.splice(1, 0, {
        icon: 'check',
        label: isSolved(p) ? 'Marcar como pendiente' : 'Marcar duda como resuelta',
        fn: function () { setSolved(p.id, !isSolved(p)); }
      });
    }
    var menu = U.h('div.social-post__menu', [
      U.h('button.social-post__kebab', {
        type: 'button', 'aria-label': 'Opciones de tu publicación', 'aria-haspopup': 'true', 'aria-expanded': 'false',
        onclick: function (e) {
          e.stopPropagation();
          var open = !menu.classList.contains('is-open');
          menu.classList.toggle('is-open', open);
          this.setAttribute('aria-expanded', open ? 'true' : 'false');
        }
      }, U.icon('settings')),
      U.h('div.social-post__dropdown', items.map(function (item) {
        return U.h('button.social-post__option' + (item.danger ? '.social-post__option--danger' : ''), {
          type: 'button',
          onclick: function () { menu.classList.remove('is-open'); item.fn(); }
        }, [U.icon(item.icon), item.label]);
      }))
    ]);
    setTimeout(function () {
      document.addEventListener('click', function (e) {
        if (menu.isConnected && !menu.contains(e.target)) {
          menu.classList.remove('is-open');
          var btn = U.$('.social-post__kebab', menu);
          if (btn) btn.setAttribute('aria-expanded', 'false');
        }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && menu.isConnected) menu.classList.remove('is-open');
      });
    }, 0);
    return menu;
  }

  function resourceCard(resource) {
    var href = safeResourceUrl(resource.url);
    return U.h('div.social-resource', [
      U.h('div.social-resource__icon', U.icon(resource.type === 'video' ? 'video' : 'file')),
      U.h('div.grow', [
        U.h('strong.small', resource.title || 'Recurso compartido'),
        U.h('div.tiny.soft', [
          resource.type === 'file' ? 'Referencia de archivo · sin subida' : (href ? urlHost(href) : 'Recurso educativo'),
          resource.subjectId ? ' · ' + store.subjectName(resource.subjectId) : ''
        ].join(''))
      ]),
      href ? U.h('a.btn.btn--ghost.btn--sm', { href: href, target: '_blank', rel: 'noopener noreferrer' }, [U.icon('link'), 'Abrir']) : U.h('span.tiny.soft', 'Sin enlace válido')
    ]);
  }

  /* ---------- Comentarios ---------- */

  function commentHost(postId, open) {
    var current = store.find('forum', postId);
    if (!current) return null;
    var comments = commentsOf(current);
    var host = document.querySelector('[data-post-id="' + CSS.escape(postId) + '"] .social-comments');
    if (!host) return null;
    U.clear(host);
    host.appendChild(U.h('div.col.gap-2', comments.length ? comments.map(function (c) { return commentNode(postId, c); }) : [
      U.h('p.tiny.soft', 'Todavía no hay comentarios. Abre la conversación con una respuesta útil.')
    ]));
    host.appendChild(commentComposer(postId, open));
    return host;
  }

  function toggleComments(postId, button, hostFn, forceOpen) {
    var willOpen = forceOpen || !expandedPosts[postId];
    expandedPosts[postId] = willOpen;
    var host = hostFn ? hostFn(postId, willOpen) : commentHost(postId, willOpen);
    if (!host) return;
    host.hidden = !willOpen;
    if (button) {
      button.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      var cur = store.find('forum', postId);
      if (cur) button.title = plural(replyCount(commentsOf(cur)), 'comentario', 'comentarios') + ' · ver y responder';
    }
    if (willOpen) {
      var ta = host.querySelector('textarea');
      if (forceOpen && ta) ta.focus();
    }
  }

  function commentHostOf() { return commentHost; }

  function commentComposer(postId, focus) {
    var text = U.h('textarea.textarea', { rows: '2', placeholder: 'Escribe un comentario…', 'aria-label': 'Nuevo comentario' });
    var send = U.h('button.btn.btn--primary.btn--sm', { type: 'button', onclick: function () {
      var value = text.value.trim();
      if (!value || send.disabled) return;
      var current = store.find('forum', postId);
      if (!current) return;
      send.disabled = true;
      text.disabled = true;
      var comments = commentsOf(current).slice();
      comments.push({ id: U.uid('comment'), author: myName(), text: value, createdAt: new Date().toISOString(), replies: [], isSolution: false });
      expandedPosts[postId] = true;
      store.updateRow('forum', postId, { comments: comments });
    } }, [U.icon('send'), 'Comentar']);
    text.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); send.click(); }
    });
    if (focus) setTimeout(function () { text.focus(); }, 30);
    return U.h('div.social-comment-form', [text, U.h('div.social-comment-form__actions', send)]);
  }

  function solutionLabel(comment) {
    if (comment.isSolution !== true) return null;
    return U.h('span.social-comment__solution', [U.icon('check-square'), 'Respuesta marcada como solución']);
  }

  function solutionToggle(postId, comment) {
    var current = store.find('forum', postId);
    if (!current) return null;
    var label = current.solved === true && !comment.isSolution;
    var on = comment.isSolution === true || label;
    return U.h('button.social-comment__solve' + (on ? '.is-on' : ''), {
      type: 'button', 'aria-pressed': !!on,
      title: label ? 'Duda marcada como resuelta: desmarcar solución' : (on ? 'Quitar como solución' : 'Marcar como solución'),
      onclick: function () { markSolution(postId, comment.id); }
    }, [U.icon('check'), on ? (label ? 'Solución' : 'Es la solución') : 'Marcar como solución']);
  }

  function markSolution(postId, commentId) {
    var current = store.find('forum', postId);
    if (!current || !isMine(current)) return;
    var comments = commentsOf(current).map(function (item) {
      var next = Object.assign({}, item);
      if (item.id === commentId) next.isSolution = item.isSolution !== true;
      if (next.isSolution === false) delete next.isSolution;
      return next;
    });
    var anySolution = comments.some(function (c) { return c.isSolution === true; });
    /* solved solo significa «resuelta sin señalar una solución concreta». */
    store.updateRow('forum', postId, { comments: comments, solved: anySolution ? null : current.solved });
    if (detailId === postId) renderDetailBody();
    else refresh();
  }

  function setSolved(postId, solved) {
    var current = store.find('forum', postId);
    if (!current || !isMine(current) || !isQuestion(current)) return;
    store.updateRow('forum', postId, { solved: solved ? true : null });
    if (detailId === postId) renderDetailBody();
    else refresh();
  }

  function commentNode(postId, comment) {
    var replies = Array.isArray(comment.replies) ? comment.replies : [];
    var replyKey = postId + ':' + comment.id;
    var replyText = U.h('textarea.textarea', { rows: '2', placeholder: 'Responde a ' + (comment.author || 'este comentario') + '…', 'aria-label': 'Responder a ' + (comment.author || 'comentario') });
    var replyButton = U.h('button.btn.btn--soft.btn--sm', { type: 'button', onclick: function () {
      var value = replyText.value.trim();
      if (!value || replyButton.disabled) return;
      var current = store.find('forum', postId);
      if (!current) return;
      var comments = commentsOf(current).map(function (item) {
        if (item.id !== comment.id) return item;
        var nextReplies = (item.replies || []).slice();
        nextReplies.push({ id: U.uid('reply'), author: myName(), replyTo: item.author, text: value, createdAt: new Date().toISOString() });
        return Object.assign({}, item, { replies: nextReplies });
      });
      replyButton.disabled = true;
      replyText.disabled = true;
      expandedPosts[postId] = true;
      openReplies[replyKey] = false;
      store.updateRow('forum', postId, { comments: comments });
    } }, 'Enviar respuesta');
    replyText.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); replyButton.click(); }
    });
    var replyForm = U.h('div.social-reply-form', { hidden: !openReplies[replyKey] }, [replyText, U.h('div.social-comment-form__actions', replyButton)]);

    function replyNode(reply) {
      return U.h('div.social-reply', [
        U.h('span.social-reply__arrow', '↳'),
        U.h('div', [
          U.h('div.tiny.soft', [
            U.h('strong', reply.author || 'Estudiante'),
            ' respondió a ' + (reply.replyTo || comment.author || 'comentario') + ' · ' + timeAgo(reply.createdAt)
          ]),
          U.h('div.small', reply.text || '')
        ])
      ]);
    }

    var listShown = hiddenReplies[replyKey] !== true;
    var list = U.h('div.social-reply-list', { hidden: !listShown }, replies.map(replyNode));
    var currentPost = store.find('forum', postId) || {};
    var canSolve = isMine(currentPost) && isQuestion(currentPost);

    return U.h('div.social-comment' + (comment.isSolution === true ? '.is-solution' : ''), { dataset: { commentId: comment.id } }, [
      U.h('div.row.gap-2', [
        U.h('div.post__avatar.post__avatar--sm', { style: { background: colorOf(comment.author) } }, initialsOf(comment.author)),
        U.h('div.grow', [
          U.h('div.row.gap-2.row--wrap', [
            U.h('strong.small', comment.author || 'Estudiante'),
            U.h('span.tiny.soft', timeAgo(comment.createdAt))
          ]),
          U.h('div.small.social-comment__text', comment.text || '')
        ])
      ]),
      solutionLabel(comment),
      U.h('div.row.gap-1.row--wrap.social-comment__tools', [
        U.h('button.post__action', {
          type: 'button', 'aria-expanded': !!openReplies[replyKey],
          onclick: function () {
            openReplies[replyKey] = !openReplies[replyKey];
            replyForm.hidden = !openReplies[replyKey];
            this.setAttribute('aria-expanded', openReplies[replyKey] ? 'true' : 'false');
            if (openReplies[replyKey]) replyText.focus();
          }
        }, [U.icon('send'), replies.length ? plural(replies.length, 'respuesta', 'respuestas') : 'Responder']),
        replies.length ? U.h('button.post__action', {
          type: 'button', 'aria-expanded': listShown ? 'true' : 'false',
          onclick: function () {
            var nowShown = hiddenReplies[replyKey] === true;
            if (nowShown) delete hiddenReplies[replyKey]; else hiddenReplies[replyKey] = true;
            list.hidden = !nowShown;
            this.setAttribute('aria-expanded', nowShown ? 'true' : 'false');
            this.textContent = '';
            this.appendChild(U.icon('chev-down'));
            this.appendChild(document.createTextNode(nowShown ? 'Ocultar respuestas' : 'Ver ' + plural(replies.length, 'respuesta', 'respuestas')));
          }
        }, [U.icon('chev-down'), listShown ? 'Ocultar respuestas' : 'Ver ' + plural(replies.length, 'respuesta', 'respuestas')]) : null,
        canSolve ? solutionToggle(postId, comment) : null
      ]),
      list,
      replyForm
    ]);
  }

  /* ---------- Vista detallada (modal) ---------- */

  function openDetail(postId) {
    if (!store.find('forum', postId)) return;
    detailId = postId;
    detailReturn = { view: view, filters: Object.assign({}, filters), scroll: global.pageYOffset || 0 };
    var post = store.find('forum', postId);
    var m = ui.modal({
      title: 'Publicación',
      subtitle: (post.author || 'Estudiante') + ' · ' + timeAgo(post.createdAt),
      wide: true,
      body: U.h('div.social-detail'),
      actions: [
        { label: 'Copiar texto', variant: 'ghost', onClick: function () { copyText(postId); return false; } },
        { label: 'Volver al feed', variant: 'primary' }
      ]
    });
    m.onClose = detailClosed;

    function detailClosed() {
      if (detailId !== postId) return;
      detailId = null;
      var keep = detailReturn;
      detailReturn = null;
      if (keep) {
        view = keep.view;
        filters = keep.filters;
        viewSig = '\u0000restored';
        refresh();
        setTimeout(function () { global.scrollTo(0, keep.scroll); }, 30);
      }
    }
    renderDetailBody();
  }

  function closeDetail() {
    detailId = null;
    ui.closeAllModals();
  }

  function renderDetailBody() {
    var host = document.querySelector('.social-detail');
    if (!host || !detailId) return;
    var p = store.find('forum', detailId);
    if (!p) { host.textContent = 'Esta publicación ya no existe.'; return; }
    U.clear(host);
    var comments = commentsOf(p);
    var state = questionState(p);
    host.appendChild(U.h('div.social-detail__post', [
      U.h('div.post__avatar', { style: { background: p.color || colorOf(p.author), width: '42px', height: '42px' } }, p.initials || initialsOf(p.author)),
      U.h('div.grow', [
        U.h('div.row.gap-2.row--wrap', [
          U.h('strong', p.author || 'Estudiante'),
          isMine(p) ? U.h('span.social-post__chip.social-post__chip--mine', 'tuya') : (isDemoAuthor(p.author) ? U.h('span.social-post__chip.social-post__chip--demo', 'demo') : null),
          U.h('span.tiny.soft', timeAgo(p.createdAt)),
          U.h('span.badge.social-badge--type' + (TYPE_BADGE[p.type] ? '.' + TYPE_BADGE[p.type] : ''), typeLabel(p.type)),
          p.subjectId ? U.h('button.badge.social-badge--subject', { type: 'button', onclick: function () { setSubjectFilter(p.subjectId); closeDetail(); } }, store.subjectName(p.subjectId)) : null,
          state ? U.h('span.social-post__state' + (state === 'solved' ? '.is-solved' : ''), state === 'solved' ? 'duda resuelta' : 'duda pendiente') : null
        ]),
        U.h('div.social-detail__text', p.text || ''),
        p.sharedText ? U.h('blockquote.social-quote', [U.h('div.tiny.soft', 'Publicación de ' + (p.sharedFromAuthor || 'Estudiante')), U.h('div', p.sharedText)]) : null,
        p.resource ? resourceCard(p.resource) : null,
        U.h('div.social-post__actions', [
          U.h('span.tiny.soft', plural(p.likes || 0, 'me gusta', 'me gustas') + ' · ' + plural(replyCount(comments), 'comentario', 'comentarios') + (p.shares ? ' · ' + plural(p.shares, 'vez', 'veces') + ' compartida' : '')),
          isMine(p) ? U.h('span.tiny.soft', 'Tienes permisos de edición sobre esta publicación') : null
        ])
      ])
    ]));
    if (isMine(p)) {
      host.appendChild(U.h('div.row.gap-1.row--wrap.mt-2', [
        U.h('button.btn.btn--soft.btn--sm', { onclick: function () { editPost(p.id); } }, [U.icon('edit'), 'Editar']),
        U.h('button.btn.btn--soft.btn--sm', { onclick: function () { copyPermalink(p.id); } }, [U.icon('link'), 'Copiar enlace']),
        U.h('button.btn.btn--sm.social-detail__danger', { onclick: function () { deletePost(p.id); } }, [U.icon('trash'), 'Eliminar']),
        isQuestion(p) ? U.h('button.btn.btn--soft.btn--sm', {
          onclick: function () { setSolved(p.id, !isSolved(p)); }
        }, [U.icon('check'), isSolved(p) ? 'Marcar pendiente' : 'Marcar resuelta']) : null
      ]));
    }
    host.appendChild(U.h('div.social-detail__thread', [
      U.h('h4.social-detail__thread-title', plural(comments.length, 'comentario', 'comentarios')),
      U.h('div.col.gap-2', comments.length ? sortCommentsForDetail(comments).map(function (c) { return commentNode(p.id, c); }) : [
        U.h('p.tiny.soft', 'Todavía no hay comentarios. Abre la conversación con una respuesta útil.')
      ]),
      commentComposer(p.id, true)
    ]));
  }

  function sortCommentsForDetail(comments) {
    return comments.slice().sort(function (a, b) {
      if (a.isSolution === true && b.isSolution !== true) return -1;
      if (b.isSolution === true && a.isSolution !== true) return 1;
      return String(a.createdAt || '').localeCompare(String(b.createdAt || ''));
    });
  }

  function closeDetail() {
    ui.closeAllModals();
  }

  /* ---------- Acciones ---------- */

  function toggleLike(postId, button) {
    var current = store.find('forum', postId);
    if (!current || !button || button.disabled) return;
    var now = Date.now();
    if (lastLikeAt[postId] && now - lastLikeAt[postId] < 350) return;
    lastLikeAt[postId] = now;
    var actor = myName();
    var by = Array.isArray(current.likesBy) ? current.likesBy.slice() : [];
    by = by.filter(function (name, index) { return by.indexOf(name) === index; });
    var index = by.indexOf(actor);
    var total = Number(current.likes);
    if (!isFinite(total) || total < 0) total = by.length;
    if (index === -1) { by.push(actor); total++; }
    else { by.splice(index, 1); total = Math.max(0, total - 1); }
    button.disabled = true;
    store.updateRow('forum', postId, { likesBy: by, likes: total });
  }

  function toggleSave(postId, button) {
    var current = store.find('forum', postId);
    if (!current || !button || button.disabled) return;
    var now = Date.now();
    if (lastSaveAt[postId] && now - lastSaveAt[postId] < 350) return;
    lastSaveAt[postId] = now;
    var actor = myName();
    var by = Array.isArray(current.savedBy) ? current.savedBy.filter(function (name, index) { return current.savedBy.indexOf(name) === index; }) : [];
    var on = by.indexOf(actor) !== -1;
    if (on) by = by.filter(function (name) { return name !== actor; });
    else by.push(actor);
    button.disabled = true;
    store.updateRow('forum', postId, { savedBy: by });
    ui.toast(on ? 'Quitada de tus guardadas' : 'Guardada para más tarde', 'success');
  }

  function sharePost(postId, button) {
    var original = store.find('forum', postId);
    if (!original) return;
    var profile = store.get().profile;
    if (original.author === profile.name) {
      ui.toast('No puedes compartir tu propia publicación', 'info');
      return;
    }
    if (lastShareAt[original.id] && Date.now() - lastShareAt[original.id] < 400) return;
    var alreadyShared = (store.get().forum || []).some(function (p) {
      return p.author === profile.name && p.sharedFrom === original.id &&
        Date.now() - new Date(p.createdAt || 0).getTime() < HOUR;
    });
    if (alreadyShared) {
      ui.toast('Ya has compartido esta publicación hace poco', 'info');
      return;
    }
    lastShareAt[original.id] = Date.now();
    store.add('forum', {
      schemaVersion: 2,
      author: profile.name, authorId: null, initials: profile.initials || initialsOf(profile.name), color: colorOf(profile.name),
      subjectId: original.subjectId || '', type: 'general',
      text: 'Compartida desde ' + (original.author || 'Estudiante'),
      sharedFrom: original.id, sharedFromAuthor: original.author || 'Estudiante',
      sharedText: original.text || '', resource: original.resource || null,
      likes: 0, likesBy: [], savedBy: [], solved: null,
      comments: [], shares: 0, createdAt: new Date().toISOString()
    });
    store.updateRow('forum', postId, { shares: (Number(original.shares) || 0) + 1 });
    if (button) {
      button.textContent = '';
      button.appendChild(U.icon('layers'));
      button.appendChild(U.h('span', String(Number(original.shares) || 0) + 1));
    }
    ui.toast('Copia añadida a tu feed personal', 'success');
  }

  function copyText(postId) {
    var p = store.find('forum', postId);
    if (!p) return;
    U.copy((p.text || '') + (p.resource && p.resource.url ? '\n' + p.resource.url : '')).then(
      function () { ui.toast('Texto copiado al portapapeles', 'success'); },
      function () { ui.toast('Tu navegador ha bloqueado el portapapeles', 'error'); }
    );
  }

  function copyPermalink(postId) {
    try {
      var url = global.location.href.split('#')[0] + '#/social?post=' + encodeURIComponent(postId);
      U.copy(url).then(
        function () { ui.toast('Enlace copiado · abrirá esta publicación', 'success'); },
        function () { ui.toast('Tu navegador ha bloqueado el portapapeles', 'error'); }
      );
    } catch (e) { /* sin portapapeles */ }
  }

  function editPost(postId) {
    var post = store.find('forum', postId);
    if (!post) return;
    var resource = post.resource || null;
    var wasSolved = post.solved === true;
    ui.formModal({
      title: 'Editar publicación',
      subtitle: 'Solo puedes editar tus propias publicaciones.',
      fields: [
        { name: 'text', label: 'Texto', type: 'textarea', value: post.text || '', required: true, rows: 4, placeholder: '¿Qué quieres contar?', hint: 'Obligatorio. Máximo ' + MAX_TEXT + ' caracteres.' },
        { name: 'type', label: 'Categoría', type: 'select', value: post.type || 'general', options: Object.keys(POST_TYPES).map(function (key) { return { value: key, label: POST_TYPES[key] }; }) },
        { name: 'subjectId', label: 'Asignatura', type: 'select', value: post.subjectId || '', options: [{ value: '', label: 'Sin asignatura' }].concat((store.get().subjects || []).map(function (s) { return { value: s.id, label: s.name }; })) },
        { name: 'resourceTitle', label: 'Título del recurso', value: resource ? resource.title || '' : '', placeholder: 'Opcional' },
        { name: 'resourceUrl', label: 'Enlace del recurso', value: resource ? resource.url || '' : '', placeholder: 'https://…', hint: 'Solo enlaces http:// o https://' }
      ],
      submitLabel: 'Guardar cambios',
      onSubmit: function (values) {
        var content = String(values.text || '').trim();
        if (!content) { ui.toast('La publicación necesita texto', 'warn'); return false; }
        if (content.length > MAX_TEXT) { ui.toast('El texto supera los ' + MAX_TEXT + ' caracteres', 'warn'); return false; }
        var rawUrl = String(values.resourceUrl || '').trim();
        if (rawUrl && !safeResourceUrl(rawUrl)) { ui.toast('El enlace debe empezar por http:// o https://', 'warn'); return false; }
        var patch = { text: content, type: POST_TYPES[values.type] ? values.type : 'general', subjectId: values.subjectId || '' };
        var title = String(values.resourceTitle || '').trim();
        if (post.resource || title || rawUrl) {
          patch.resource = {
            title: title || 'Recurso compartido',
            url: rawUrl,
            type: (post.resource && post.resource.type) || 'link',
            noteId: post.resource ? post.resource.noteId || null : null,
            subjectId: post.resource ? post.resource.subjectId || (values.subjectId || null) : (values.subjectId || null),
            size: post.resource ? post.resource.size || '' : ''
          };
        }
        store.updateRow('forum', postId, patch);
        /* Si el cambio de categoría deja de ser duda, se retira el estado. */
        if (patch.type !== 'question' && wasSolved) store.updateRow('forum', postId, { solved: null });
        ui.toast('Publicación actualizada', 'success');
        if (detailId === postId) setTimeout(renderDetailBody, 60);
      }
    });
  }

  function deletePost(postId) {
    var post = store.find('forum', postId);
    if (!post) return;
    ui.confirm({
      title: '¿Eliminar esta publicación?',
      message: 'Se borrarán también sus comentarios. Esta acción no se puede deshacer.',
      danger: true,
      okLabel: 'Sí, eliminar'
    }).then(function (ok) {
      if (!ok) return;
      store.remove('forum', postId);
      delete expandedPosts[postId];
      if (detailId === postId) closeDetail();
      ui.toast('Publicación eliminada', 'success');
    });
  }

  /* ---------------------------------------------------------
     Ciclo de vida
     --------------------------------------------------------- */

  var renderTimer = null;
  function refresh() {
    if (renderTimer) return;
    renderTimer = setTimeout(function () {
      renderTimer = null;
      if (detailId && store.find('forum', detailId)) { renderDetailBody(); return; }
      var main = document.getElementById('appMain');
      if (main && Studia.router.current() === 'social') render(main);
    }, 0);
  }

  /* Enlace profundo preparado para el futuro foro: #/social?post=… */
  function checkDeepLink() {
    if (Studia.router.current() !== 'social') return;
    var search = (global.location.hash.split('?')[1] || '');
    var match = /(?:^|&)post=([^&]+)/.exec(search);
    if (!match) return;
    try {
      var postId = decodeURIComponent(match[1]);
      if (store.find('forum', postId)) openDetail(postId);
    } catch (e) { /* hash malformado: se ignora */ }
  }

  var inited = false;
  function init() {
    if (inited) return;
    inited = true;
    store.subscribe(function () {
      if (Studia.router.current() === 'social') refresh();
    });
    global.addEventListener('hashchange', function () { setTimeout(checkDeepLink, 60); });
    document.addEventListener('click', function (e) {
      var input = e.target && e.target.closest ? e.target.closest('.social-search__input') : null;
      if (input && !input.value) { filters.q = ''; refresh(); }
    });
    setTimeout(checkDeepLink, 60);
  }

  Studia.modules = Studia.modules || {};
  Studia.modules.social = { init: init, render: render };
  Studia.router.register('social', {
    title: 'Social',
    subtitle: 'Comunidad estudiantil · dudas, apuntes y recursos',
    render: render
  });
})(window);
