/* Mundarija, qidiruv, o'qish joyi, tinglash va yodlash rejimi */
(function () {
  'use strict';

  var DATA = window.ALFIYYA || [];
  var KEY = 'alfiyya-extras-v1';
  var STR = {
    uz: { index: 'Mundarija', search: 'Qidiruv', listen: 'Tinglash', chapters: 'Boblar', marked: 'Belgilanganlar', recent: 'Oxirgilar',
      cont: 'Davom etish', searchPh: "Arabcha so'z yoki bayt raqami", found: 'ta bayt topildi', noneMarked: "Hali belgilangan bayt yo'q. Baytni bosib, rang tanlang yoki izoh yozing.",
      noneRecent: "Hali hech narsa o'qilmagan.", notes: 'Izohlar', bayt: 'bayt', from: 'Boshlanish bayti', to: 'Oxirgi bayt', repeat: 'Har baytni takrorlash', speed: 'Tezlik',
      slow: 'Sekin', mid: "O'rta", normal: 'Odatiy', fast: 'Tez', start: 'Boshlash', voice: 'Ovoz',
      ttsNote: "Qurilmaning sun'iy ovozi o'qiydi. Bu qori qiroati emas, talaffuzda xato bo'lishi mumkin.",
      noVoice: "Bu qurilmada arabcha ovoz topilmadi. Telefon sozlamalarida arab tili uchun «matnni ovozga aylantirish» paketini o'rnating.",
      noTts: "Bu brauzer ovozli o'qishni qo'llamaydi.", ended: "Tinglash tugadi", memo: 'Yodlash rejimi', on: 'Yoqiq', off: "O'chiq",
      memoHint: "Ikkinchi misra yashiriladi. Ochish uchun baytni bosing.", progress: "o'qildi", close: 'Yopish', searchHint: "Harakatsiz yozsangiz ham topadi. Masalan: الفاعل, كان, 250" },
    ar: { index: 'الفهرس', search: 'بحث', listen: 'استماع', chapters: 'الأبواب', marked: 'المظلَّلة', recent: 'الأخيرة',
      cont: 'متابعة', searchPh: 'كلمة أو رقم بيت', found: 'بيتًا', noneMarked: 'لا توجد أبيات مظلَّلة بعد.',
      noneRecent: 'لم تقرأ شيئًا بعد.', notes: 'الملاحظات', bayt: 'بيت', from: 'من البيت', to: 'إلى البيت', repeat: 'تكرار كل بيت', speed: 'السرعة',
      slow: 'بطيء', mid: 'متوسط', normal: 'عادي', fast: 'سريع', start: 'ابدأ', voice: 'الصوت',
      ttsNote: 'يقرأ صوت الجهاز الآلي، وليس تلاوة قارئ، وقد يخطئ في النطق.',
      noVoice: 'لا يوجد صوت عربي على هذا الجهاز. ثبّت حزمة تحويل النص إلى كلام للعربية من إعدادات الجهاز.',
      noTts: 'هذا المتصفح لا يدعم القراءة الصوتية.', ended: 'انتهى الاستماع', memo: 'وضع الحفظ', on: 'مفعّل', off: 'متوقف',
      memoHint: 'يُخفى الشطر الثاني، اضغط على البيت لإظهاره.', progress: 'مقروء', close: 'إغلاق', searchHint: 'يبحث دون اعتبار الحركات. مثال: الفاعل، كان، 250' },
    en: { index: 'Contents', search: 'Search', listen: 'Listen', chapters: 'Chapters', marked: 'Highlighted', recent: 'Recent',
      cont: 'Continue', searchPh: 'Arabic word or verse number', found: 'verses found', noneMarked: 'No highlighted verses yet.',
      noneRecent: 'Nothing read yet.', notes: 'Notes', bayt: 'verse', from: 'From verse', to: 'To verse', repeat: 'Repeat each verse', speed: 'Speed',
      slow: 'Slow', mid: 'Medium', normal: 'Normal', fast: 'Fast', start: 'Start', voice: 'Voice',
      ttsNote: "Your device's synthetic voice reads the text. It is not a reciter and may mispronounce words.",
      noVoice: 'No Arabic voice on this device. Install an Arabic text-to-speech voice in system settings.',
      noTts: 'This browser does not support speech.', ended: 'Finished', memo: 'Memorize mode', on: 'On', off: 'Off',
      memoHint: 'The second half is hidden. Tap a verse to reveal it.', progress: 'read', close: 'Close', searchHint: 'Works without vowel marks. E.g. الفاعل, كان, 250' },
    ru: { index: 'Оглавление', search: 'Поиск', listen: 'Слушать', chapters: 'Главы', marked: 'Отмеченные', recent: 'Недавние',
      cont: 'Продолжить', searchPh: 'Арабское слово или номер бейта', found: 'бейтов найдено', noneMarked: 'Отмеченных бейтов пока нет.',
      noneRecent: 'Вы ещё ничего не читали.', notes: 'Заметки', bayt: 'бейт', from: 'С бейта', to: 'По бейт', repeat: 'Повтор каждого бейта', speed: 'Скорость',
      slow: 'Медленно', mid: 'Средне', normal: 'Обычно', fast: 'Быстро', start: 'Начать', voice: 'Голос',
      ttsNote: 'Читает синтезированный голос устройства, а не чтец; возможны ошибки произношения.',
      noVoice: 'На устройстве нет арабского голоса. Установите арабский синтез речи в настройках.',
      noTts: 'Браузер не поддерживает озвучивание.', ended: 'Прослушивание завершено', memo: 'Режим заучивания', on: 'Вкл', off: 'Выкл',
      memoHint: 'Второе полустишие скрыто. Нажмите на бейт, чтобы открыть.', progress: 'прочитано', close: 'Закрыть', searchHint: 'Ищет без огласовок. Например: الفاعل, كان, 250' }
  };
  function lang() { return (window.__lang && window.__lang()) || 'uz'; }
  function s(k) { return (STR[lang()] || STR.uz)[k]; }
  function digits(n) { return lang() === 'ar' ? String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }) : String(n); }
  function esc(x) { return String(x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(q) { return document.querySelector(q); }
  function toast(m) { var t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(function () { t.hidden = true; }, 1800); }

  var st = (function () { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || {}; } catch (e) { return {}; } })();
  st.last = st.last || 1; st.max = st.max || 0; st.recent = st.recent || []; st.memo = !!st.memo; st.rep = st.rep || 1; st.rate = st.rate || 0.8; st.voice = st.voice || '';
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* ignore */ } }
  function base() { try { return JSON.parse(localStorage.getItem('alfiyya-v1') || 'null') || {}; } catch (e) { return {}; } }

  var CH = []; DATA.forEach(function (b) { if (b.h) CH.push([b.n, b.h]); });
  if (!CH.length || CH[0][0] !== 1) CH.unshift([1, 'مُقَدِّمَةُ النَّاظِمِ']);
  function chapOf(n) { var i = 0; for (var k = 0; k < CH.length; k++) if (CH[k][0] <= n) i = k; return i; }
  function chapEnd(i) { return i + 1 < CH.length ? CH[i + 1][0] - 1 : DATA.length; }
  function card(n) { return document.querySelector('.bayt[data-n="' + n + '"]'); }
  var norm = function (x) { return x.replace(/[ً-ٰٟـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه'); };

  /* ---------- progress bar & bottom buttons ---------- */
  var bar = document.createElement('div'); bar.className = 'read-bar'; bar.innerHTML = '<i></i>';
  $('#topbar').appendChild(bar);
  var jb = $('#jumpbar');
  function mk(id, cls) { var b = document.createElement('button'); b.id = id; b.className = 'jump-btn ' + (cls || ''); return b; }
  var bIndex = mk('btn-index'), bSearch = mk('btn-search'), bCont = mk('btn-cont', 'cont');
  bIndex.innerHTML = '<svg class="jb-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r=".6"/><circle cx="4" cy="12" r=".6"/><circle cx="4" cy="18" r=".6"/></svg><span></span>';
  bSearch.innerHTML = '<svg class="jb-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><span></span>';
  bCont.innerHTML = '<svg class="jb-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v17l-6-4-6 4z"/></svg><span></span>';
  // One floating dock (contents · jump · search); "continue" sits above it as its own chip.
  var dock = document.createElement('div'); dock.className = 'dock';
  dock.appendChild(bIndex); dock.appendChild($('#btn-jump')); dock.appendChild(bSearch);
  jb.appendChild(bCont); jb.appendChild(dock);
  bCont.hidden = true;
  // Tuck the dock away while reading downwards; bring it back on any scroll up.
  var lastY = 0;
  document.addEventListener('scroll', function (e) {
    var t = e.target === document ? (document.scrollingElement || document.documentElement) : e.target;
    if (!t || (t !== document.scrollingElement && t !== document.documentElement && t.id !== 'reader')) return;
    var y = t.scrollTop, d = y - lastY; lastY = y;
    if (y < 80 || d < -6) jb.classList.remove('tuck'); else if (d > 6) jb.classList.add('tuck');
  }, { passive: true, capture: true });

  function labels() {
    bIndex.lastChild.textContent = s('index'); bSearch.lastChild.textContent = s('search');
    bCont.lastChild.textContent = s('cont') + ' · ' + digits(resumeAt);
    var r = document.getElementById('memo-row'); if (r) fillMemoRow(r);
    var a = document.getElementById('act-listen'); if (a) a.lastChild.textContent = s('listen');
  }

  /* ---------- reading position ---------- */
  var ready = false;
  function markRead(n) {
    st.last = n; if (n > st.max) st.max = n;
    var c = chapOf(n); if (st.recent[0] !== c) { st.recent = [c].concat(st.recent.filter(function (x) { return x !== c; })).slice(0, 10); }
    save(); bar.firstChild.style.width = (st.max / DATA.length * 100) + '%';
  }
  bar.firstChild.style.width = (st.max / DATA.length * 100) + '%';
  var io = new IntersectionObserver(function (es) {
    if (!ready) return;
    /* reading position is tracked on scroll, see curCard below */
  }, { rootMargin: '-90px 0px -65% 0px' });
  document.querySelectorAll('.bayt').forEach(function (c) { io.observe(c); });
  setTimeout(function () { ready = true; }, 800);
  // The saved position is the first bayt that sits just under the top bar.
  function curCard() {
    var tb = $('#topbar').getBoundingClientRect().bottom + 10;
    var cs = document.querySelectorAll('.bayt');
    for (var i = 0; i < cs.length; i++) { if (cs[i].getBoundingClientRect().bottom > tb) return +cs[i].dataset.n; }
    return null;
  }
  // Put bayt n right under the top bar, whether the window or #reader scrolls.
  function placeAt(n) {
    var c = card(n); if (!c) return;
    var tb = $('#topbar').getBoundingClientRect().bottom + 8;
    var d = c.getBoundingClientRect().top - tb;
    if (Math.abs(d) < 2) return;
    var r = $('#reader');
    if (r && r.scrollHeight > r.clientHeight + 5 && /(auto|scroll)/.test(getComputedStyle(r).overflowY)) r.scrollTop += d;
    else window.scrollTo(0, window.pageYOffset + d);
  }
  var scrollT = null;
  document.addEventListener('scroll', function () {
    clearTimeout(scrollT);
    scrollT = setTimeout(function () { if (!ready) return; var n = curCard(); if (n) markRead(n); }, 250);
  }, { passive: true, capture: true });
  var resumeAt = st.last;
  if (resumeAt > 3 && !window.__hashBayt) { bCont.hidden = false; } /* a #bN link already says where to read */
  function goTo(n) {
    var c = card(n); if (!c) return;
    placeAt(n);
    [80, 250, 600, 1200].forEach(function (t) { setTimeout(function () { placeAt(n); }, t); });
    c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash');
  }
  bCont.addEventListener('click', function () { bCont.hidden = true; goTo(resumeAt); });

  /* ---------- generic sheet ---------- */
  var scrim = $('#scrim');
  var sheet = document.createElement('section'); sheet.className = 'sheet x-sheet'; sheet.hidden = true;
  sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true');
  document.body.appendChild(sheet);
  function open(html) {
    ['#bayt-sheet', '#settings-sheet', '#jump-sheet'].forEach(function (q) { $(q).hidden = true; });
    sheet.innerHTML = '<div class="sheet-handle"></div>' + html; sheet.hidden = false; scrim.hidden = false;
    var f = sheet.querySelector('[autofocus]'); if (f) setTimeout(function () { f.focus(); }, 60);
  }
  function close() { sheet.hidden = true; }
  scrim.addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  sheet.addEventListener('click', function (e) {
    var g = e.target.closest('[data-go]');
    if (g) { close(); scrim.hidden = true; goTo(+g.dataset.go); return; }
    var tb = e.target.closest('[data-tab]'); if (tb) indexSheet(tb.dataset.tab);
  });

  /* ---------- contents ---------- */
  var tab = 'ch';
  function row(n, ar, side) {
    return '<button class="x-row" data-go="' + n + '"><span class="x-n">' + digits(n) + '</span><span class="x-ar" dir="rtl">' + esc(ar) + '</span>' + (side ? '<span class="x-side">' + side + '</span>' : '') + '</button>';
  }
  function indexSheet(t) {
    tab = t || tab;
    var T = [['ch', s('chapters')], ['mk', s('marked')], ['rc', s('recent')]];
    var h = '<h2 class="sheet-title">' + esc(s('index')) + '</h2><div class="x-tabs" role="tablist">' + T.map(function (x) {
      return '<button role="tab" data-tab="' + x[0] + '" aria-selected="' + (x[0] === tab) + '">' + esc(x[1]) + '</button>';
    }).join('') + '</div><div class="x-list">';
    if (tab === 'ch') {
      h += CH.map(function (c, i) {
        var e = chapEnd(i), done = Math.max(0, Math.min(e, st.max) - c[0] + 1), pc = Math.round(done / (e - c[0] + 1) * 100);
        return row(c[0], c[1], '<span class="x-pc"><i style="width:' + pc + '%"></i></span>');
      }).join('');
    }
    if (tab === 'mk') {
      var b = base(), marks = b.marks || {}, notes = b.notes || {};
      var ns = Object.keys(marks).concat(Object.keys(notes)).map(Number).filter(function (v, i, a) { return a.indexOf(v) === i; }).sort(function (x, y) { return x - y; });
      h += ns.length ? ns.map(function (n) {
        var side = (marks[n] ? '<span class="x-dot" style="background:var(--hl-' + esc(marks[n]) + ')"></span>' : '') + (notes[n] ? '<span class="x-note">✎ ' + esc(notes[n]) + '</span>' : '');
        return row(n, DATA[n - 1].a, side);
      }).join('') : '<p class="x-empty">' + esc(s('noneMarked')) + '</p>';
    }
    if (tab === 'rc') {
      h += st.recent.length ? st.recent.map(function (i) { return row(CH[i][0], CH[i][1], ''); }).join('') : '<p class="x-empty">' + esc(s('noneRecent')) + '</p>';
    }
    h += '</div><p class="x-prog">' + digits(st.max) + ' / ' + digits(DATA.length) + ' ' + esc(s('progress')) + '</p>';
    open(h);
  }
  bIndex.addEventListener('click', function () { indexSheet(); });

  /* ---------- search ---------- */
  function searchSheet() {
    open('<h2 class="sheet-title">' + esc(s('search')) + '</h2><input id="x-q" class="x-input" type="search" dir="auto" autocomplete="off" autofocus placeholder="' + esc(s('searchPh')) + '"><div class="x-list" id="x-res"><p class="x-empty">' + esc(s('searchHint')) + '</p></div>');
    var tm; $('#x-q').addEventListener('input', function (e) { clearTimeout(tm); tm = setTimeout(function () { find(e.target.value); }, 200); });
  }
  function find(q) {
    var raw = window.latinDigits(q).trim(), out = $('#x-res'); if (!raw) { out.innerHTML = ''; return; }
    if (/^\d+$/.test(raw)) { var n = +raw; out.innerHTML = n >= 1 && n <= DATA.length ? row(n, DATA[n - 1].a, '') : ''; return; }
    var k = norm(raw), hits = [];
    DATA.forEach(function (b) { if (norm(b.a + ' ' + b.b).indexOf(k) >= 0) hits.push(b.n); });
    function hl(x) {
      var bs = '', map = []; for (var i = 0; i < x.length; i++) { var c = norm(x[i]); if (c) { map.push(i); bs += c; } }
      var ix = bs.indexOf(k); if (ix < 0) return esc(x);
      var a = map[ix], z = ix + k.length < map.length ? map[ix + k.length] : x.length;
      return esc(x.slice(0, a)) + '<mark>' + esc(x.slice(a, z)) + '</mark>' + esc(x.slice(z));
    }
    out.innerHTML = '<p class="x-prog">' + digits(hits.length) + ' ' + esc(s('found')) + '</p>' + hits.slice(0, 200).map(function (n) {
      var b = DATA[n - 1];
      return '<button class="x-row" data-go="' + n + '"><span class="x-n">' + digits(n) + '</span><span class="x-ar" dir="rtl">' + hl(b.a) + '<br>' + hl(b.b) + '</span></button>';
    }).join('');
  }
  bSearch.addEventListener('click', searchSheet);

  /* ---------- memorize mode (row in settings) ---------- */
  function fillMemoRow(r) {
    r.innerHTML = '<span>' + esc(s('memo')) + '</span><div class="seg"><button data-memo="0" aria-pressed="' + !st.memo + '">' + esc(s('off')) + '</button><button data-memo="1" aria-pressed="' + st.memo + '">' + esc(s('on')) + '</button></div><small class="x-hint">' + esc(s('memoHint')) + '</small>';
  }
  var memoRow = document.createElement('div'); memoRow.className = 'setting'; memoRow.id = 'memo-row';
  var ss = $('#settings-sheet'); ss.insertBefore(memoRow, ss.querySelector('#btn-clear-marks').closest('.setting'));
  memoRow.addEventListener('click', function (e) {
    var b = e.target.closest('[data-memo]'); if (!b) return;
    st.memo = b.dataset.memo === '1'; save(); applyMemo(); fillMemoRow(memoRow);
  });
  function applyMemo() { document.documentElement.classList.toggle('memo', st.memo); document.querySelectorAll('.bayt.shown').forEach(function (c) { c.classList.remove('shown'); }); }
  // In memorize mode the first tap reveals the hidden half instead of opening the menu.
  $('#reader').addEventListener('click', function (e) {
    var c = e.target.closest('.bayt'); if (!c) return;
    lastTapped = +c.dataset.n;
    markRead(lastTapped);
    if (st.memo && !c.classList.contains('shown')) { c.classList.add('shown'); e.stopPropagation(); }
  }, true);
  var lastTapped = 0;

  /* ---------- listen (speech synthesis) ---------- */
  var syn = window.speechSynthesis, voices = [];
  function loadV() { try { voices = syn.getVoices().filter(function (v) { return /^ar/i.test(v.lang); }); } catch (e) { voices = []; } }
  if (syn) { loadV(); try { syn.onvoiceschanged = loadV; } catch (e) { /* ignore */ } }
  var P = { on: false, paused: false, n: 1, half: 0, rep: 0, from: 1, to: 1 };
  var player = document.createElement('div'); player.className = 'x-player'; player.hidden = true;
  player.innerHTML = '<button class="icon-btn" data-p="prev" aria-label="prev">⏮</button><button class="icon-btn x-big" data-p="tog" aria-label="pause">⏸</button><button class="icon-btn" data-p="next" aria-label="next">⏭</button><span class="x-plbl"></span><button class="icon-btn" data-p="opt" aria-label="settings">⚙</button><button class="icon-btn" data-p="stop" aria-label="stop">✕</button>';
  document.body.appendChild(player);
  function listenSheet(start) {
    loadV();
    var ci = chapOf(start);
    var vo = voices.length ? '<label class="x-lbl" for="x-vc">' + esc(s('voice')) + '</label><select id="x-vc" class="x-input">' + voices.map(function (v) {
      return '<option value="' + esc(v.name) + '"' + (v.name === st.voice ? ' selected' : '') + '>' + esc(v.name) + ' (' + esc(v.lang) + ')</option>';
    }).join('') + '</select>' : '<p class="x-hint">' + esc(syn ? s('noVoice') : s('noTts')) + '</p>';
    var rates = [[0.6, 'slow'], [0.8, 'mid'], [1, 'normal'], [1.2, 'fast']];
    open('<h2 class="sheet-title">' + esc(s('listen')) + '</h2><p class="x-hint">' + esc(s('ttsNote')) + '</p>' + '<a class="btn x-wide" href="https://old.islamhouse.com/69811/en/ar/audios/Alfeyyat_Ibn_Malek_(Recitation)" target="_blank" rel="noopener">🎧 Qori ovozi (Islamhouse)</a>' + vo +
      '<div class="x-two"><div><label class="x-lbl" for="x-f">' + esc(s('from')) + '</label><input id="x-f" class="x-input" type="text" inputmode="numeric" autocomplete="off" value="' + start + '"></div>' +
      '<div><label class="x-lbl" for="x-t">' + esc(s('to')) + '</label><input id="x-t" class="x-input" type="text" inputmode="numeric" autocomplete="off" value="' + chapEnd(ci) + '"></div></div>' +
      '<label class="x-lbl">' + esc(s('repeat')) + '</label><div class="seg x-seg" id="x-rep">' + [1, 2, 3, 5, 10].map(function (x) { return '<button data-v="' + x + '" aria-pressed="' + (x === st.rep) + '">' + digits(x) + '×</button>'; }).join('') + '</div>' +
      '<label class="x-lbl">' + esc(s('speed')) + '</label><div class="seg x-seg" id="x-rate">' + rates.map(function (r) { return '<button data-v="' + r[0] + '" aria-pressed="' + (r[0] === st.rate) + '">' + esc(s(r[1])) + '</button>'; }).join('') + '</div>' +
      '<button class="btn x-wide" id="x-go"' + (syn ? '' : ' disabled') + '>▶ ' + esc(s('start')) + '</button>');
    ['#x-rep', '#x-rate'].forEach(function (q) {
      $(q).addEventListener('click', function (e) { var b = e.target.closest('[data-v]'); if (!b) return; $(q).querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); });
    });
    $('#x-go').addEventListener('click', function () {
      st.rep = +$('#x-rep [aria-pressed=true]').dataset.v; st.rate = +$('#x-rate [aria-pressed=true]').dataset.v;
      if ($('#x-vc')) st.voice = $('#x-vc').value; save();
      var f = Math.max(1, Math.min(DATA.length, +window.latinDigits($('#x-f').value).trim() || 1)), t = Math.max(f, Math.min(DATA.length, +window.latinDigits($('#x-t').value).trim() || f));
      close(); scrim.hidden = true; P = { on: true, paused: false, n: f, half: 0, rep: 0, from: f, to: t }; speak();
    });
  }
  function speak() {
    if (!P.on) return; try { syn.cancel(); } catch (e) { /* ignore */ }
    document.querySelectorAll('.bayt.playing').forEach(function (c) { c.classList.remove('playing'); });
    var c = card(P.n); if (c) { c.classList.add('playing'); if (P.half === 0 && P.rep === 0) c.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    player.hidden = false; player.querySelector('[data-p=tog]').textContent = '⏸';
    player.querySelector('.x-plbl').textContent = s('bayt') + ' ' + digits(P.n) + ' · ' + digits(P.rep + 1) + '/' + digits(st.rep);
    var b = DATA[P.n - 1], u = new SpeechSynthesisUtterance(P.half ? b.b : b.a);
    u.lang = 'ar'; u.rate = st.rate;
    var v = voices.filter(function (x) { return x.name === st.voice; })[0] || voices[0]; if (v) u.voice = v;
    u.onend = function () {
      if (!P.on || P.paused) return;
      if (P.half === 0) P.half = 1;
      else { P.half = 0; P.rep++; if (P.rep >= st.rep) { P.rep = 0; P.n++; if (P.n > P.to) { stop(); toast(s('ended')); return; } } }
      setTimeout(speak, P.half ? 250 : 600);
    };
    try { syn.speak(u); } catch (e) { stop(); toast(s('noTts')); }
  }
  function stop() { P.on = false; try { syn.cancel(); } catch (e) { /* ignore */ } player.hidden = true; document.querySelectorAll('.bayt.playing').forEach(function (c) { c.classList.remove('playing'); }); }
  player.addEventListener('click', function (e) {
    var a = e.target.closest('[data-p]'); if (!a) return; a = a.dataset.p;
    if (a === 'stop') return stop();
    if (a === 'tog') { if (!P.paused) { P.paused = true; try { syn.cancel(); } catch (x) { /* ignore */ } player.querySelector('[data-p=tog]').textContent = '▶'; } else { P.paused = false; P.half = 0; speak(); } }
    if (a === 'next' && P.n < P.to) { P.n++; P.half = 0; P.rep = 0; P.paused = false; speak(); }
    if (a === 'prev' && P.n > P.from) { P.n--; P.half = 0; P.rep = 0; P.paused = false; speak(); }
    if (a === 'opt') { P.paused = true; try { syn.cancel(); } catch (x) { /* ignore */ } listenSheet(P.n); }
  });


  // "Listen from here" in the bayt menu


  /* ---------- language changes ---------- */
  document.querySelectorAll('[data-lang]').forEach(function (b) { b.addEventListener('click', function () { setTimeout(labels, 0); }); });

  labels(); applyMemo();
})();
