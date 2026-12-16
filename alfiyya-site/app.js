/* Arabic-Indic (٠-٩) and Persian (۰-۹) digits -> 0-9, so bayt numbers can be typed either way. */
window.latinDigits = function (v) {
  return String(v == null ? '' : v).replace(/[\u0660-\u0669]/g, function (d) { return d.charCodeAt(0) - 0x660; }).replace(/[\u06F0-\u06F9]/g, function (d) { return d.charCodeAt(0) - 0x6F0; });
};
(function () {
  'use strict';

  var KEY = 'alfiyya-v1';
  window.__lang = function () { return state.lang; };
  var DATA = window.ALFIYYA || [];
  var I18N = window.I18N;
  var COLORS = ['gold', 'green', 'blue', 'rose'];
  var state = load();
  if (!I18N[state.lang]) state.lang = 'uz';

  var reader = document.getElementById('reader');
  var sheet = document.getElementById('bayt-sheet');
  var scrim = document.getElementById('scrim');
  var settingsSheet = document.getElementById('settings-sheet');
  var jumpSheet = document.getElementById('jump-sheet');
  var current = null;

  /* ---------- helpers ---------- */
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (s && typeof s === 'object') {
        s.marks = s.marks || {};
        s.notes = s.notes || {};
        s.lang = s.lang || 'uz';
        return s;
      }
    } catch (e) { /* storage unavailable */ }
    return { marks: {}, notes: {}, theme: 'auto', size: 'm', lang: 'uz', last: 1 };
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }
  function L() { return I18N[state.lang]; }
  function t(key) { return L()[key]; }
  function digits(n) {
    var s = String(n);
    if (L().digits !== 'ar') return s;
    return s.replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; });
  }
  function toast(msg) {
    var el = document.getElementById('toast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.hidden = true; }, 1800);
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /* ---------- language ---------- */
  function applyLang() {
    var dict = L();
    var html = document.documentElement;
    html.setAttribute('lang', dict.lang);
    html.setAttribute('dir', dict.dir);

    document.querySelectorAll('[data-i18n]').forEach(function (n) {
      n.textContent = dict[n.getAttribute('data-i18n')];
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (n) {
      n.setAttribute('aria-label', dict[n.getAttribute('data-i18n-aria')]);
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(function (n) {
      n.setAttribute('placeholder', dict[n.getAttribute('data-i18n-ph')]);
    });
    document.querySelectorAll('[data-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.lang === state.lang));
    });
    updateProgress();
    rebuildNumbers();
    var sn = document.getElementById('sheet-num');
    if (current) sn.textContent = digits(current);
    if (current) document.getElementById('sharh-text').textContent = dict.sharhText;
    if (!sheet.hidden && current) sn.textContent = digits(current);
    syncSegs();
  }

  function rebuildNumbers() {
    reader.querySelectorAll('.bayt').forEach(function (card) {
      var n = Number(card.dataset.n);
      card.querySelector('.num').textContent = digits(n);
      card.setAttribute('aria-label', L().beytLabel + ' ' + digits(n));
    });
    reader.querySelectorAll('.section-head').forEach(function () {});
    var firstNote = reader.querySelector('.first-note');
    if (firstNote) firstNote.textContent = t('firstNote');
  }

  /* ---------- theme & size ---------- */
  function applyTheme() {
    var root = document.documentElement;
    var dark = state.theme === 'dark' ||
      (state.theme === 'auto' && !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches));
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
    document.getElementById('meta-theme').setAttribute('content', dark ? '#15130f' : '#fbf7ef');
    var icon = document.getElementById('theme-icon');
    icon.innerHTML = dark
      ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'
      : '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>';
    syncSegs();
  }
  function applySize() {
    document.documentElement.setAttribute('data-size', state.size);
    syncSegs();
  }
  function syncSegs() {
    document.querySelectorAll('[data-size]').forEach(function (b) {
      if (b.tagName === 'BUTTON') b.setAttribute('aria-pressed', String(b.dataset.size === state.size));
    });
    document.querySelectorAll('[data-theme]').forEach(function (b) {
      if (b.tagName === 'BUTTON') b.setAttribute('aria-pressed', String(b.dataset.theme === state.theme));
    });
  }

  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    if (mq.addEventListener) mq.addEventListener('change', applyTheme);
  }

  /* ---------- rendering ---------- */
  function render() {
    reader.textContent = ''; /* drop the static copy that index.html ships for search engines */
    var frag = document.createDocumentFragment();
    DATA.forEach(function (b) {
      if (b.h) {
        var head = el('div', 'section-head');
        head.appendChild(el('h2', 'section-title', b.h));
        frag.appendChild(head);
      }
      if (b.n === 1) {
        frag.appendChild(el('p', 'first-note', t('firstNote')));
        // As in the printed matn: the basmala, then the opening sentence before bayt 1.
        var opening = el('div', 'opening');
        opening.appendChild(el('p', 'basmala', 'بِسْمِ اللهِ الرَّحْمَنِ الرَّحِيمِ'));
        opening.appendChild(el('p', 'opening-line', 'قَالَ الشَّيْخُ الْإِمَامُ الْعَلَّامَةُ جَمَالُ الدِّينِ أَبُو عَبْدِ اللهِ مُحَمَّدُ بْنُ عَبْدِ اللهِ بْنِ مَالِكٍ الطَّائِيُّ الْجَيَّانِيُّ الْأَنْدَلُسِيُّ رَحِمَهُ اللهُ تَعَالَى:'));
        frag.appendChild(opening);
      }
      frag.appendChild(buildBayt(b));
    });
    if (window.ALFIYYA_CLOSING) {
      var closing = el('div', 'closing');
      closing.appendChild(el('div', 'closing-rule'));
      window.ALFIYYA_CLOSING.forEach(function (line) {
        closing.appendChild(el('p', 'closing-line', line));
      });
      frag.appendChild(closing);
    }
    reader.appendChild(frag);
    paintAll();
  }

  function buildBayt(b) {
    var card = el('article', 'bayt');
    card.id = 'b' + b.n;
    card.dataset.n = b.n;
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');

    card.appendChild(el('div', 'num', digits(b.n)));

    var hem = el('div', 'hemistichs');
    hem.appendChild(el('div', 'a', b.a));
    hem.appendChild(el('div', 'b', b.b));
    card.appendChild(hem);

    var noteBody = el('div', 'note-body');
    noteBody.hidden = true;
    card.appendChild(noteBody);
    var mark = el('span', 'note-mark', '✎');
    mark.hidden = true;
    card.appendChild(mark);

    card.addEventListener('click', function () {
      if (window.getSelection && String(window.getSelection()).length > 0) return;
      openBayt(b.n);
    });
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openBayt(b.n); }
    });
    return card;
  }

  function paintCard(card) {
    if (!card) return;
    var n = card.dataset.n;
    var color = state.marks[n];
    COLORS.forEach(function (c) { card.classList.remove('marked-' + c); });
    if (color) card.classList.add('marked-' + color);

    var noteText = state.notes[n];
    var noteBody = card.querySelector('.note-body');
    var mark = card.querySelector('.note-mark');
    if (noteText) {
      noteBody.textContent = noteText;
      noteBody.hidden = false;
      mark.hidden = false;
    } else {
      noteBody.hidden = true;
      mark.hidden = true;
    }
  }

  function paintAll() {
    reader.querySelectorAll('.bayt').forEach(paintCard);
  }

  function cardFor(n) {
    return reader.querySelector('.bayt[data-n="' + n + '"]');
  }

  /* ---------- bayt menu ---------- */
  function openBayt(n) {
    var b = DATA[n - 1];
    if (!b) return;
    current = n;
    document.getElementById('sheet-num').textContent = digits(n);
    document.getElementById('sheet-preview').textContent = b.a + ' ' + b.b;
    document.getElementById('note-view').hidden = true;
    document.getElementById('sharh-view').hidden = true;
    document.getElementById('sharh-text').textContent = t('sharhText');
    document.getElementById('note-text').value = state.notes[n] || '';
    markSwatch(state.marks[n] || '');
    var card = cardFor(n);
    if (card) card.classList.add('is-current');
    scrim.hidden = false;
    sheet.hidden = false;
  }

  function closeSheets() {
    sheet.hidden = true;
    settingsSheet.hidden = true;
    jumpSheet.hidden = true;
    if (shareSheet) shareSheet.hidden = true;
    scrim.hidden = true;
    reader.querySelectorAll('.is-current').forEach(function (c) { c.classList.remove('is-current'); });
    current = null;
  }

  function markSwatch(color) {
    document.querySelectorAll('.swatch').forEach(function (s) {
      s.setAttribute('aria-pressed', String(s.dataset.color === color && color !== ''));
    });
  }

  document.querySelectorAll('.swatch').forEach(function (s) {
    s.addEventListener('click', function () {
      if (!current) return;
      var c = s.dataset.color;
      if (c) state.marks[current] = c;
      else delete state.marks[current];
      save();
      paintCard(cardFor(current));
      markSwatch(c);
      toast(c ? t('toastMarked') : t('toastUnmarked'));
    });
  });

  document.getElementById('act-note').addEventListener('click', function () {
    var v = document.getElementById('note-view');
    document.getElementById('sharh-view').hidden = true;
    v.hidden = !v.hidden;
    if (!v.hidden) document.getElementById('note-text').focus();
  });
  document.getElementById('note-cancel').addEventListener('click', function () {
    document.getElementById('note-view').hidden = true;
  });
  document.getElementById('note-save').addEventListener('click', function () {
    if (!current) return;
    var text = document.getElementById('note-text').value.trim();
    if (text) state.notes[current] = text;
    else delete state.notes[current];
    save();
    paintCard(cardFor(current));
    document.getElementById('note-view').hidden = true;
    toast(t('toastNoteSaved'));
  });

  document.getElementById('act-sharh').addEventListener('click', function () {
    var n = current;
    closeSheets();
    if (n && window.openSharh) window.openSharh(n);
  });

  document.getElementById('act-copy').addEventListener('click', function () {
    if (!current) return;
    var b = DATA[current - 1];
    var text = b.a + '  ' + b.b + '  (' + digits(current) + ')';
    copyText(text).then(function (ok) {
      toast(ok ? t('toastCopied') : t('toastCopyFail'));
    });
  });

  document.getElementById('act-share').addEventListener('click', function () {
    if (!current) return;
    var b = DATA[current - 1];
    var text = b.a + '\n' + b.b + '\n— ' + t('shareSuffix') + ' ' + digits(current);
    var link = baytUrl(current);
    closeSheets();
    /* Inside the embedded viewer the system share sheet may be blocked; then our own list opens. */
    var allowed = !(document.featurePolicy && document.featurePolicy.allowsFeature && !document.featurePolicy.allowsFeature('web-share'));
    if (navigator.share && allowed) {
      navigator.share({ title: 'ألفية ابن مالك', text: text + '\n' + link }).catch(function (e) {
        if (!e || e.name !== 'AbortError') openShareSheet(text, link);
      });
    } else {
      openShareSheet(text, link);
    }
  });

  var APP_URL = (location.protocol.indexOf('http') === 0 && location.hostname.indexOf('claude') < 0) ? location.origin + '/' : 'https://claude.ai/artifact/TyixQ97m5Gub9QJikPKF3X';
  /* Each bayt has its own link: #b523 opens the reader at bayt 523. */
  function baytUrl(n) { return APP_URL + '#b' + n; }
  var SHARE_UI = {
    uz: { title: 'Ulashish', copy: 'Nusxa olish', mail: 'Email', sms: 'SMS', more: 'Boshqa ilovalar', moreHint: 'Nusxalandi. Istalgan ilovani ochib, joylashtiring (Paste).' },
    en: { title: 'Share', copy: 'Copy', mail: 'Email', sms: 'Messages', more: 'Other apps', moreHint: 'Copied. Open any app and paste.' },
    ru: { title: 'Поделиться', copy: 'Копировать', mail: 'Почта', sms: 'SMS', more: 'Другие приложения', moreHint: 'Скопировано. Откройте любое приложение и вставьте.' },
    ar: { title: 'مشاركة', copy: 'نسخ', mail: 'البريد', sms: 'الرسائل', more: 'تطبيقات أخرى', moreHint: 'تم النسخ. افتح أي تطبيق والصق النص.' }
  };
  var shareSheet = null;
  function openShareSheet(text, link) {
    var L = SHARE_UI[(window.__lang && window.__lang()) || 'uz'] || SHARE_UI.uz;
    link = link || APP_URL;
    var full = text + '\n' + link, enc = encodeURIComponent(full);
    if (!shareSheet) {
      shareSheet = document.createElement('section');
      shareSheet.className = 'sheet'; shareSheet.id = 'share-sheet';
      shareSheet.setAttribute('role', 'dialog'); shareSheet.setAttribute('aria-modal', 'true');
      document.body.appendChild(shareSheet);
    }
    var apps = [
      ['Telegram', 'https://t.me/share/url?url=' + encodeURIComponent(link) + '&text=' + encodeURIComponent(text)],
      ['WhatsApp', 'https://wa.me/?text=' + enc],
      [L.sms, 'sms:?&body=' + enc],
      [L.mail, 'mailto:?subject=' + encodeURIComponent('ألفية ابن مالك') + '&body=' + enc],
      ['Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(link)],
      ['X', 'https://x.com/intent/post?text=' + enc]
    ];
    shareSheet.innerHTML = '<div class="sheet-handle"></div><h2 class="sheet-title"></h2><div class="share-grid"></div>';
    shareSheet.querySelector('.sheet-title').textContent = L.title;
    var grid = shareSheet.querySelector('.share-grid');
    apps.forEach(function (a) {
      var el = document.createElement('a');
      el.className = 'btn share-app'; el.href = a[1]; el.target = '_blank'; el.rel = 'noopener';
      el.textContent = a[0];
      el.addEventListener('click', function () { setTimeout(closeShare, 300); });
      grid.appendChild(el);
    });
    [[L.copy, t('toastCopied')], [L.more, L.moreHint]].forEach(function (c) {
      var b = document.createElement('button');
      b.className = 'btn ghost share-app'; b.textContent = c[0];
      b.addEventListener('click', function () {
        copyText(full).then(function (ok) { toast(ok ? c[1] : t('toastCopyFail')); closeShare(); });
      });
      grid.appendChild(b);
    });
    shareSheet.hidden = false;
    scrim.hidden = false;
  }
  function closeShare() { if (shareSheet) shareSheet.hidden = true; scrim.hidden = true; }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, fallback);
    }
    return Promise.resolve(fallback());
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    }
  }

  scrim.addEventListener('click', closeSheets);

  /* ---------- settings ---------- */
  document.getElementById('btn-settings').addEventListener('click', function () {
    closeSheets();
    syncSegs();
    scrim.hidden = false;
    settingsSheet.hidden = false;
  });
  document.getElementById('btn-close-settings').addEventListener('click', closeSheets);
  document.querySelectorAll('[data-lang]').forEach(function (b) {
    b.addEventListener('click', function () {
      state.lang = b.dataset.lang;
      save();
      applyLang();
    });
  });
  document.querySelectorAll('[data-size]').forEach(function (b) {
    if (b.tagName !== 'BUTTON') return;
    b.addEventListener('click', function () { state.size = b.dataset.size; save(); applySize(); });
  });
  document.querySelectorAll('[data-theme]').forEach(function (b) {
    if (b.tagName !== 'BUTTON') return;
    b.addEventListener('click', function () { state.theme = b.dataset.theme; save(); applyTheme(); });
  });
  document.getElementById('btn-clear-marks').addEventListener('click', function () {
    if (!window.confirm(t('confirmClear'))) return;
    state.marks = {};
    state.notes = {};
    save();
    paintAll();
    toast(t('toastCleared'));
  });

  document.getElementById('btn-theme').addEventListener('click', function () {
    var order = ['auto', 'light', 'dark'];
    state.theme = order[(order.indexOf(state.theme) + 1) % order.length];
    save();
    applyTheme();
    toast(state.theme === 'dark' ? t('toastDark') : state.theme === 'light' ? t('toastLight') : t('toastAuto'));
  });

  /* ---------- jump & bookmark ---------- */
  function goTo(n, flash) {
    var card = cardFor(n);
    if (!card) return;
    card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (flash) {
      card.classList.remove('flash');
      void card.offsetWidth;
      card.classList.add('flash');
    }
  }
  document.getElementById('btn-jump').addEventListener('click', function () {
    closeSheets();
    scrim.hidden = false;
    jumpSheet.hidden = false;
    setTimeout(function () { document.getElementById('jump-input').focus(); }, 60);
  });
  function doJump() {
    var n = parseInt(window.latinDigits(document.getElementById('jump-input').value).trim(), 10);
    if (!(n >= 1 && n <= DATA.length)) { toast(t('jumpRange') + ' ' + DATA.length); return; }
    closeSheets();
    goTo(n, true);
    setHash(n);
  }
  function setHash(n) {
    try { history.replaceState(null, '', '#b' + n); } catch (e) { /* ignore */ }
  }
  function hashBayt() {
    var m = /^#b(\d+)$/.exec(location.hash || '');
    var n = m ? parseInt(m[1], 10) : 0;
    return n >= 1 && n <= DATA.length ? n : 0;
  }
  window.addEventListener('hashchange', function () {
    var n = hashBayt();
    if (n) { closeSheets(); goTo(n, true); }
  });
  document.getElementById('jump-go').addEventListener('click', doJump);
  document.getElementById('jump-input').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') doJump();
  });

  function updateProgress() {
    document.getElementById('progress-label').textContent = digits(DATA.length) + ' ' + L().beytLabel;
  }

  /* ---------- keyboard close ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeSheets();
  });

  /* ---------- boot ---------- */
  applySize();
  applyTheme();
  render();
  applyLang();
  window.__hashBayt = hashBayt();
  if (window.__hashBayt) {
    var hb = window.__hashBayt;
    [0, 300, 900].forEach(function (d) { setTimeout(function () { goTo(hb, d === 900); }, d); });
  }

  /* Not inside an embedding viewer: there the worker is refused and only adds a console error. */
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0 && window.self === window.top) {
    navigator.serviceWorker.register('sw.js').catch(function () { /* optional */ });
  }
})();
