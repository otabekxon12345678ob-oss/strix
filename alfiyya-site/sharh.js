/* Sharh viewer: opens the commentary at the page where a bayt's sharh starts.
   Ibn Aqil vols 1–2 are built into the app as page images (aqil/pNNN.webp). Each page is
   fetched from the app itself the first time it is shown and kept on the device after that. */
import * as pdfjsLib from './vendor/pdf.min.mjs';

pdfjsLib.GlobalWorkerOptions.workerSrc = './vendor/pdf.worker.min.mjs';

var VOLS = {
  v12: { name: { ar: 'الجزء الأول–الثاني', en: 'Volumes 1–2', ru: 'Тома 1–2', uz: '1–2-jildlar' } },
  v34: { name: { ar: 'الجزء الثالث–الرابع', en: 'Volumes 3–4', ru: 'Тома 3–4', uz: '3–4-jildlar' } },
  h1: { name: { ar: 'حاشية ابن حمدون، الجزء الأول', en: 'Ibn Hamdun gloss, vol 1', ru: 'Хашия Ибн Хамдуна, том 1', uz: 'Ibn Hamdun hoshiyasi, 1-jild' } },
  h2: { name: { ar: 'حاشية ابن حمدون، الجزء الثاني', en: 'Ibn Hamdun gloss, vol 2', ru: 'Хашия Ибн Хамдуна, том 2', uz: 'Ibn Hamdun hoshiyasi, 2-jild' } }
};
var TABS = {
  uz: { bayt: 'Bayt', matn: 'Ibn Aqil sharhi', aqil: 'Ibn Aqil sharhi', hamdun: 'Ibn Hamdun hoshiyasi', none: "Bu bayt uchun alohida sharh yo'q.", loading: 'Sharh yuklanmoqda…', fail: "Sharhni yuklab bo'lmadi. Internetni tekshirib, qayta oching.", src: "Matn: Ibn Aqil sharhi, Muhammad Muhyiddin Abdulhamid nashri (OpenITI korpusi). Ilovaga joylangan, internetsiz ham ochiladi." },
  en: { bayt: 'Verse', matn: 'Ibn Aqil', aqil: 'Ibn Aqil', hamdun: 'Ibn Hamdun', none: 'No separate commentary for this verse.', loading: 'Loading commentary…', fail: 'Could not load the commentary. Check your connection and reopen.', src: 'Text: Sharh Ibn Aqil, ed. M. Muhyi al-Din Abd al-Hamid (OpenITI corpus). Built into the app, works offline.' },
  ru: { bayt: 'Бейт', matn: 'Ибн Акиль', aqil: 'Ибн Акиль', hamdun: 'Ибн Хамдун', none: 'Для этого бейта нет отдельного комментария.', loading: 'Загрузка комментария…', fail: 'Не удалось загрузить комментарий. Проверьте интернет.', src: 'Текст: шарх Ибн Акиля, изд. М. Мухйиддина Абд аль-Хамида (корпус OpenITI). Встроен в приложение, работает офлайн.' },
  ar: { bayt: 'البيت', matn: 'شرح ابن عقيل', aqil: 'شرح ابن عقيل', hamdun: 'حاشية ابن حمدون', none: 'لا يوجد شرح مستقل لهذا البيت.', loading: 'جارٍ تحميل الشرح…', fail: 'تعذّر تحميل الشرح، تحقق من الاتصال.', src: 'النص: شرح ابن عقيل، تحقيق محمد محيي الدين عبد الحميد (مدونة OpenITI). مدمج في التطبيق ويعمل دون إنترنت.' }
};
function T() { return TABS[lang()] || TABS.uz; }
/* Built-in Ibn Aqil text: [[bayt numbers], [paragraphs], chapter heading] per group. */
var AQIL = null, AQIL_IDX = null, aqilLoading = null;
function loadAqil() {
  if (AQIL) return Promise.resolve(AQIL);
  if (!aqilLoading) aqilLoading = fetch('sharh-aqil.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) {
    AQIL = d; AQIL_IDX = {};
    d.forEach(function (sec, i) { sec[0].forEach(function (n) { AQIL_IDX[n] = i; }); });
    return d;
  }).catch(function (e) { aqilLoading = null; throw e; });
  return aqilLoading;
}
var textSec = -1, textBox = null;
function showText(n, secIndex) {
  teardownPages();
  pickBox.hidden = true;
  pageInfo.textContent = '';
  if (!textBox) { textBox = document.createElement('article'); textBox.className = 'aqil-text'; textBox.dir = 'rtl'; }
  body.appendChild(textBox);
  textBox.textContent = T().loading;
  loadAqil().then(function () {
    var i = secIndex != null ? secIndex : AQIL_IDX[n];
    if (i == null) { textBox.textContent = T().none; return; }
    textSec = i;
    var sec = AQIL[i], nums = sec[0];
    textBox.innerHTML = '';
    if (sec[2]) { var h = document.createElement('h3'); h.className = 'aqil-h'; h.textContent = sec[2]; textBox.appendChild(h); }
    nums.forEach(function (k) {
      var b = (window.ALFIYYA || [])[k - 1]; if (!b) return;
      var v = document.createElement('div'); v.className = 'aqil-v' + (k === n ? ' on' : '');
      var num = document.createElement('span'); num.className = 'aqil-n'; num.textContent = digits(k);
      var a = document.createElement('span'); a.textContent = b.a;
      var c = document.createElement('span'); c.textContent = b.b;
      v.appendChild(num); v.appendChild(a); v.appendChild(c); textBox.appendChild(v);
    });
    if (!sec[1].length) { var e = document.createElement('p'); e.className = 'aqil-src'; e.textContent = T().none; textBox.appendChild(e); }
    sec[1].forEach(function (para) { var p = document.createElement('p'); p.textContent = para; textBox.appendChild(p); });
    var src = document.createElement('p'); src.className = 'aqil-src'; src.textContent = T().src; textBox.appendChild(src);
    var first = nums[0], last = nums[nums.length - 1];
    pageInfo.textContent = digits(first) + (last !== first ? '–' + digits(last) : '');
    panel.querySelector('.sharh-title').textContent = T().matn + ' — ' + T().bayt + ' ' + pageInfo.textContent;
    panel.querySelector('.sharh-sub').textContent = '';
    scroller.scrollTop = 0;
  }, function () { textBox.textContent = T().fail; });
}
var currentChoice = 'aqil';
/* Built-in scanned volumes: pages live in the app, cached on the device on first view. */
var EMBED = {
  v12: { base: 'aqil/', total: 609, ratio: '1300 / 1952' },
  v34: { base: 'aqil34/', total: 608, ratio: '1300 / 1824' }
};
var PAGE_CACHE = 'alfiyya-aqil-pages-v2'; // v2: colour pages (v1 was greyscale)
var PAGE_VER = '?v=2';
if (window.caches) caches.delete('alfiyya-aqil-pages-v1').catch(function () {});
var EMB = {
  uz: { dlOne: 'Yuklab olish', missing: "3–4-jildlar (bu bayt sharhi) hali ilovaga joylanmagan.", saved: 'sahifa qurilmada saqlangan', all: 'Hammasini yuklab olish (~75 MB)', dl: 'Yuklanmoqda', done: 'Hammasi qurilmada, internetsiz ochiladi', clear: 'O‘chirish', offline: "Bu sahifa hali yuklanmagan. Internetga ulanib qayta oching.", builtIn: 'Ilovaga joylangan' },
  en: { dlOne: 'Download', missing: 'Volumes 3–4 (this verse’s commentary) are not in the app yet.', saved: 'pages saved on this device', all: 'Download all (~75 MB)', dl: 'Downloading', done: 'All saved, works offline', clear: 'Remove', offline: 'This page is not downloaded yet. Connect to the internet and reopen.', builtIn: 'Built into the app' },
  ru: { dlOne: 'Скачать', missing: 'Тома 3–4 (комментарий к этому бейту) пока не добавлены в приложение.', saved: 'стр. сохранено на устройстве', all: 'Скачать всё (~75 МБ)', dl: 'Загрузка', done: 'Всё сохранено, работает офлайн', clear: 'Удалить', offline: 'Эта страница ещё не загружена. Подключитесь к интернету.', builtIn: 'Встроено в приложение' },
  ar: { dlOne: 'تحميل', missing: 'الجزآن الثالث والرابع (شرح هذا البيت) لم يُضافا إلى التطبيق بعد.', saved: 'صفحة محفوظة على الجهاز', all: 'تحميل الكل (~٧٥ م.ب)', dl: 'جارٍ التحميل', done: 'كل الصفحات محفوظة وتعمل دون إنترنت', clear: 'حذف', offline: 'هذه الصفحة لم تُحمَّل بعد، اتصل بالإنترنت وأعد الفتح.', builtIn: 'مدمج في التطبيق' }
};
function E() { return EMB[lang()] || EMB.uz; }
function pageCache() { return (window.caches && window.isSecureContext !== false) ? caches.open(PAGE_CACHE) : Promise.reject(new Error('no cache')); }
/* Pages are packed 16 to a file (aqil/bNN.pdf, as embedded attachments) with offsets in aqil/index.json.
   Cache-first: a file comes from the device when saved, otherwise from the app and is then saved. */
function cachedGet(url) {
  return pageCache().then(function (c) {
    return c.match(url).then(function (hit) {
      if (hit) return hit;
      return fetch(url).then(function (res) {
        if (!res.ok) throw new Error(res.status);
        return c.put(url, res.clone()).catch(function () {}).then(function () { return res; });
      });
    });
  }, function () {
    return fetch(url).then(function (res) { if (!res.ok) throw new Error(res.status); return res; });
  });
}
var IDX = {};
function loadIndex(vol) {
  if (!IDX[vol]) IDX[vol] = cachedGet(EMBED[vol].base + 'index.json' + PAGE_VER).then(function (r) { return r.json(); })
    .catch(function (e) { delete IDX[vol]; throw e; });
  return IDX[vol];
}
function bundleUrl(vol, b) { return EMBED[vol].base + 'b' + String(b).padStart(2, '0') + '.pdf' + PAGE_VER; }
var bundles = new Map();
function fetchBundle(vol, b) {
  var key = vol + ':' + b;
  if (!bundles.has(key)) {
    bundles.set(key, cachedGet(bundleUrl(vol, b)).then(function (r) { return r.blob(); })
      .catch(function (e) { bundles.delete(key); throw e; }));
    if (bundles.size > 6) bundles.delete(bundles.keys().next().value);
  }
  return bundles.get(key);
}
function fetchPage(vol, i) {
  return loadIndex(vol).then(function (ix) {
    var e = ix.p[i - 1];
    return fetchBundle(vol, e[0]).then(function (blob) { return blob.slice(e[1], e[1] + e[2], 'image/webp'); });
  });
}
function prefetch(vol, from, to) {
  loadIndex(vol).then(function (ix) {
    var seen = {};
    for (var i = Math.max(1, from); i <= Math.min(EMBED[vol].total, to); i++) {
      var b = ix.p[i - 1][0];
      if (!seen[b]) { seen[b] = 1; fetchBundle(vol, b).catch(function () {}); }
    }
  }).catch(function () {});
}
function countSaved(vol) {
  return Promise.all([loadIndex(vol), pageCache().then(function (c) { return c.keys(); })]).then(function (r) {
    var ix = r[0], urls = r[1].map(function (q) { return q.url; }), n = 0;
    var nb = Math.ceil(ix.total / ix.per);
    for (var b = 0; b < nb; b++) {
      var u = bundleUrl(vol, b);
      if (urls.some(function (x) { return x.slice(-u.length) === u; })) n += Math.min(ix.per, ix.total - b * ix.per);
    }
    return n;
  }).catch(function () { return 0; });
}
/* Ibn Hamdun volumes are small enough to ship as whole PDFs inside the app (hamdun/h1.pdf, h2.pdf). */
var LOCAL_PDF = { h1: 'hamdun/h1.pdf', h2: 'hamdun/h2.pdf' };
function isSavedUrl(url) {
  return pageCache().then(function (c) { return c.match(url); }).then(function (r) { return !!r; }).catch(function () { return false; });
}
function totalPages() { return EMBED[currentVol] ? EMBED[currentVol].total : (docs[currentVol] ? docs[currentVol].numPages : 0); }
function renderEmbedded(vol, page) {
  teardownPages();
  pickBox.hidden = true;
  currentVol = vol;
  currentPage = page;
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
  var total = EMBED[vol].total;
  for (var i = 1; i <= total; i++) {
    var box = document.createElement('div');
    box.className = 'sharh-page-box';
    box.dataset.page = i;
    box.style.aspectRatio = EMBED[vol].ratio;
    body.appendChild(box);
  }
  observer = new IntersectionObserver(onIntersect, { root: scroller, rootMargin: '900px 0px' });
  body.querySelectorAll('.sharh-page-box').forEach(function (b) { observer.observe(b); });
  var target = body.querySelector('[data-page="' + Math.min(page, total) + '"]');
  if (target) target.scrollIntoView({ block: 'start' });
  updatePageInfo();
  prefetch(vol, page, page + 4);
}
function drawImage(box, num) {
  var vol = currentVol;
  rendered.set(num, box);
  fetchPage(vol, num).then(function (blob) {
    if (currentVol !== vol || rendered.get(num) !== box) return;
    var img = document.createElement('img');
    img.className = 'sharh-canvas';
    img.alt = String(num);
    img.decoding = 'async';
    img.src = URL.createObjectURL(blob);
    box.appendChild(img);
    rendered.set(num, img);
  }).catch(function () {
    rendered.delete(num);
    var m = document.createElement('p'); m.className = 'pick-msg'; m.style.padding = '24px'; m.textContent = E().offline;
    box.appendChild(m);
  });
}
function showMissing() {
  teardownPages();
  pickBox.hidden = false;
  pickBox.innerHTML = '';
  var m = document.createElement('p'); m.className = 'pick-msg'; m.textContent = E().missing;
  pickBox.appendChild(m);
  pageInfo.textContent = '';
}
var LINKS = {};
var docs = {};          // volume key -> PDFDocumentProxy
var observer = null;
var rendered = new Map();
var panel, body, header, pickBox, tabsBox, pageInfo, scroller;
var currentVol = null;
var currentN = null;

/* Keep the reader's own PDF on the device so it is picked only once. */
var DB_NAME = 'alfiyya-sharh';
function openDb() {
  return new Promise(function (resolve, reject) {
    if (!window.indexedDB) { reject(new Error('no idb')); return; }
    var req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = function () { req.result.createObjectStore('files'); };
    req.onsuccess = function () { resolve(req.result); };
    req.onerror = function () { reject(req.error); };
  });
}
/* Storage: the Origin Private File System holds the reader's PDF (reliable for large files
   on iPad/Android); IndexedDB is the fallback. Either way the file is picked once, not every time. */
function opfsDir() {
  if (!navigator.storage || !navigator.storage.getDirectory) return Promise.reject(new Error('no opfs'));
  return navigator.storage.getDirectory();
}
function idbSave(vol, file) {
  return openDb().then(function (db) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction('files', 'readwrite');
      tx.objectStore('files').put({ name: file.name, blob: file }, vol);
      tx.oncomplete = function () { db.close(); resolve(); };
      tx.onerror = function () { db.close(); reject(tx.error); };
    });
  });
}
function idbLoad(vol) {
  return openDb().then(function (db) {
    return new Promise(function (resolve, reject) {
      var req = db.transaction('files', 'readonly').objectStore('files').get(vol);
      req.onsuccess = function () { db.close(); resolve(req.result ? req.result.blob : null); };
      req.onerror = function () { db.close(); reject(req.error); };
    });
  }).catch(function () { return null; });
}
function idbDelete(vol) {
  return openDb().then(function (db) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction('files', 'readwrite');
      tx.objectStore('files').delete(vol);
      tx.oncomplete = function () { db.close(); resolve(); };
      tx.onerror = function () { db.close(); reject(tx.error); };
    });
  }).catch(function () {});
}
/* Resolves true when the file is stored, false when no storage could keep it. */
function saveFile(vol, file) {
  return opfsDir().then(function (dir) {
    return dir.getFileHandle(vol + '.pdf', { create: true }).then(function (h) {
      return h.createWritable().then(function (w) {
        return w.write(file).then(function () { return w.close(); });
      });
    });
  }).then(function () { return true; }, function () {
    return idbSave(vol, file).then(function () { return true; }, function () { return false; });
  }).then(function (ok) {
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
    return ok;
  });
}
function loadFile(vol) {
  return opfsDir()
    .then(function (dir) { return dir.getFileHandle(vol + '.pdf'); })
    .then(function (h) { return h.getFile(); })
    .catch(function () { return idbLoad(vol); });
}
function deleteFile(vol) {
  return opfsDir()
    .then(function (dir) { return dir.removeEntry(vol + '.pdf'); })
    .catch(function () {})
    .then(function () { return idbDelete(vol); });
}
function openVolume(vol, blob) {
  return blob.arrayBuffer().then(function (buf) {
    return pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise;
  });
}

function $(id) { return document.getElementById(id); }
function lang() { return (window.__lang && window.__lang()) || 'uz'; }
function strings() {
  return window.I18N[lang()].sharhUi || window.I18N.uz.sharhUi;
}
function digits(n) {
  var s = String(n);
  return lang() === 'ar' ? s.replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }) : s;
}

function ensurePanel() {
  if (panel) return;
  panel = document.createElement('section');
  panel.id = 'sharh-panel';
  panel.className = 'sharh-panel';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.innerHTML =
    '<header class="sharh-head">' +
      '<button class="icon-btn" id="sharh-close" aria-label="close">✕</button>' +
      '<div class="sharh-titles"><div class="sharh-title"></div><div class="sharh-sub"></div></div>' +
      '<button class="icon-btn" id="sharh-lib" aria-label="library">☰</button>' +
      '<div class="sharh-nav">' +
        '<button class="icon-btn" id="sharh-prev" aria-label="prev">‹</button>' +
        '<span class="sharh-page"></span>' +
        '<button class="icon-btn" id="sharh-next" aria-label="next">›</button>' +
      '</div>' +
    '</header>' +
    '<div class="sharh-tabs" hidden></div>' +
    '<div class="sharh-pick" hidden></div>' +
    '<div class="sharh-scroll"><div class="sharh-pages"></div></div>';
  document.body.appendChild(panel);
  header = panel.querySelector('.sharh-head');
  body = panel.querySelector('.sharh-pages');
  scroller = panel.querySelector('.sharh-scroll');
  pickBox = panel.querySelector('.sharh-pick');
  tabsBox = panel.querySelector('.sharh-tabs');
  pageInfo = panel.querySelector('.sharh-page');

  panel.querySelector('#sharh-close').addEventListener('click', close);
  panel.querySelector('#sharh-prev').addEventListener('click', function () { step(-1); });
  panel.querySelector('#sharh-next').addEventListener('click', function () { step(1); });
  panel.querySelector('#sharh-lib').addEventListener('click', showLibrary);
  scroller.addEventListener('scroll', function () { if (currentChoice !== 'matn') updatePageInfo(); }, { passive: true });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) close(); });
}

function close() {
  if (!panel) return;
  panel.hidden = true;
  teardownPages();
}

function teardownPages() {
  if (observer) observer.disconnect();
  observer = null;
  rendered.clear();
  if (body) body.innerHTML = '';
}

function setTitle(n) {
  var s = strings();
  panel.querySelector('.sharh-title').textContent = (currentChoice === 'hamdun' ? T().hamdun : s.title) + ' — ' + s.beyt + ' ' + digits(n);
  panel.querySelector('.sharh-sub').textContent = VOLS[currentVol] ? VOLS[currentVol].name[lang()] || VOLS[currentVol].name.en : '';
}

function showPicker(vol) {
  pickBox.hidden = false;
  body.innerHTML = '';
  var s = strings();
  pickBox.innerHTML = '';
  var msg = document.createElement('p');
  msg.className = 'pick-msg';
  msg.textContent = s.pick + ' — ' + VOLS[vol].name[lang()];
  var btn = document.createElement('button');
  btn.className = 'btn';
  btn.textContent = s.choose;
  var input = document.createElement('input');
  input.type = 'file';
  input.accept = 'application/pdf';
  input.hidden = true;
  btn.addEventListener('click', function () { input.click(); });
  input.addEventListener('change', function () {
    var f = input.files && input.files[0];
    if (!f) return;
    btn.disabled = true;
    btn.textContent = s.loading;
    saveFile(vol, f).then(function () { return openVolume(vol, f); }).then(function (pdf) {
      docs[vol] = pdf;
      pickBox.hidden = true;
      renderDoc(vol, currentPage);
    }).catch(function () {
      btn.disabled = false;
      btn.textContent = s.choose;
      msg.textContent = s.fail;
    });
  });
  pickBox.appendChild(msg);
  pickBox.appendChild(btn);
  pickBox.appendChild(input);
  if (LINKS[vol]) {
    var open = document.createElement('a');
    open.className = 'btn';
    open.href = LINKS[vol];
    open.target = '_blank';
    open.rel = 'noopener';
    open.textContent = (LIB[lang()] || LIB.uz).openDrive;
    pickBox.appendChild(open);
  }
}

var currentPage = 1;

function renderDoc(vol, page) {
  if (EMBED[vol]) { renderEmbedded(vol, page); return; }
  var pdf = docs[vol];
  teardownPages();
  pickBox.hidden = true;
  if (!pdf) { showPicker(vol); return; }
  currentVol = vol;
  currentPage = page;
  pdf.getPage(1).then(function (first) {
    var base = first.getViewport({ scale: 1 });
    var pages = [];
    var total = pdf.numPages;
    for (var i = 1; i <= total; i++) {
      var box = document.createElement('div');
      box.className = 'sharh-page-box';
      box.dataset.page = i;
      box.style.aspectRatio = base.width + ' / ' + base.height;
      body.appendChild(box);
      pages.push(box);
    }
    observer = new IntersectionObserver(onIntersect, { root: scroller, rootMargin: '900px 0px' });
    pages.forEach(function (b) { observer.observe(b); });
    var target = body.querySelector('[data-page="' + Math.min(page, total) + '"]');
    if (target) target.scrollIntoView({ block: 'start' });
    updatePageInfo();
  });
}

function onIntersect(entries) {
  entries.forEach(function (en) {
    var box = en.target;
    var num = Number(box.dataset.page);
    if (en.isIntersecting) {
      if (!rendered.has(num)) { if (EMBED[currentVol]) drawImage(box, num); else drawPage(box, num); }
    } else if (rendered.has(num) && Math.abs(num - currentPage) > 6) {
      var c = rendered.get(num);
      if (c.tagName === 'IMG') { URL.revokeObjectURL(c.src); c.remove(); }
      else if (c.tagName === 'CANVAS') { c.width = 0; c.height = 0; c.remove(); }
      rendered.delete(num);
    }
  });
}

function drawPage(box, num) {
  var pdf = docs[currentVol];
  if (!pdf) return;
  rendered.set(num, box); // placeholder until canvas ready (also prevents double draw)
  pdf.getPage(num).then(function (page) {
    var wide = Math.min(scroller.clientWidth - 24, 900);
    var vp1 = page.getViewport({ scale: 1 });
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var scale = (wide / vp1.width) * dpr;
    var vp = page.getViewport({ scale: scale });
    var canvas = document.createElement('canvas');
    canvas.width = Math.floor(vp.width);
    canvas.height = Math.floor(vp.height);
    canvas.style.width = (vp.width / dpr) + 'px';
    canvas.style.height = (vp.height / dpr) + 'px';
    canvas.className = 'sharh-canvas';
    box.appendChild(canvas);
    rendered.set(num, canvas);
    return page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
  }).catch(function () { rendered.delete(num); });
}

function updatePageInfo() {
  var boxes = body.querySelectorAll('.sharh-page-box');
  var top = scroller.getBoundingClientRect().top + 60;
  var cur = 1;
  for (var i = 0; i < boxes.length; i++) {
    var r = boxes[i].getBoundingClientRect();
    if (r.bottom > top) { cur = Number(boxes[i].dataset.page); break; }
  }
  if (EMBED[currentVol] && cur !== currentPage) prefetch(currentVol, cur + 1, cur + 3);
  currentPage = cur;
  var total = totalPages();
  pageInfo.textContent = digits(cur) + ' / ' + digits(total);
}

function step(d) {
  if (currentChoice === 'matn') {
    if (AQIL && textSec + d >= 0 && textSec + d < AQIL.length) { currentN = AQIL[textSec + d][0][0]; showText(currentN, textSec + d); }
    return;
  }
  var t = body.querySelector('[data-page="' + (currentPage + d) + '"]');
  if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* Commentary library: lists each volume, whether it is saved on this device,
   and lets the reader add or remove the file they own. Nothing is downloaded. */
var LIB = {
  uz: { title: 'Sharhlar', saved: 'Qurilmada saqlangan — oflaynda ham ochiladi', none: 'Hali saqlanmagan', load: 'Yuklash', remove: 'O‘chirish', back: 'Orqaga', note: 'Har bir sharh faylini bir marta yuklang; u shu qurilmada saqlanadi va internetsiz ham ishlaydi.', openDrive: 'Drive’da ochish', loading: 'Yuklanmoqda…', fail: 'Yuklab bo‘lmadi' },
  en: { title: 'Commentaries', saved: 'Saved on this device — works offline', none: 'Not saved yet', load: 'Load', remove: 'Remove', back: 'Back', note: 'Download each commentary once; it is saved on this device and works offline.', openDrive: 'Open in Drive', loading: 'Downloading…', fail: 'Download failed' },
  ru: { title: 'Комментарии', saved: 'Сохранено на устройстве — работает офлайн', none: 'Ещё не сохранено', load: 'Загрузить', remove: 'Удалить', back: 'Назад', note: 'Загрузите каждый комментарий один раз; он сохранится на устройстве и будет работать офлайн.', openDrive: 'Открыть в Drive', loading: 'Загрузка…', fail: 'Не удалось загрузить' },
  ar: { title: 'الشروح', saved: 'محفوظ على الجهاز — يعمل بلا إنترنت', none: 'غير محفوظ بعد', load: 'تحميل', remove: 'حذف', back: 'رجوع', note: 'حمّل كل شرح مرة واحدة؛ يُحفظ على الجهاز ويعمل دون إنترنت.', openDrive: 'فتح في Drive', loading: 'جارٍ التحميل…', fail: 'تعذر التحميل' }
};

function renderTabs(n, cur, aq, hm) {
  tabsBox.innerHTML = '';
  tabsBox.hidden = false;
  [].concat(aq ? ['aqil'] : [], hm ? ['hamdun'] : []).forEach(function (k) {
    var b = document.createElement('button');
    b.className = 'sharh-tab' + (k === cur ? ' on' : '');
    b.textContent = (TABS[lang()] || TABS.uz)[k];
    b.addEventListener('click', function () { window.openSharh(n, k); });
    tabsBox.appendChild(b);
  });
}

function showLibrary() {
  ensurePanel();
  panel.hidden = false;
  teardownPages();
  tabsBox.hidden = true;
  var L = LIB[lang()] || LIB.uz;
  panel.querySelector('.sharh-title').textContent = L.title;
  panel.querySelector('.sharh-sub').textContent = '';
  pageInfo.textContent = '';
  pickBox.hidden = false;
  pickBox.innerHTML = '';
  var note = document.createElement('p');
  note.className = 'pick-msg';
  note.textContent = L.note;
  var list = document.createElement('div');
  list.className = 'lib-list';
  var back = document.createElement('button');
  back.className = 'btn';
  back.textContent = L.back;
  back.addEventListener('click', function () { if (currentN) window.openSharh(currentN); else close(); });
  pickBox.appendChild(note);
  pickBox.appendChild(list);
  pickBox.appendChild(back);
  Promise.all(Object.keys(VOLS).map(function (vol) {
    if (EMBED[vol]) return countSaved(vol).then(function (k) { return { vol: vol, saved: k }; });
    if (LOCAL_PDF[vol]) return isSavedUrl(LOCAL_PDF[vol]).then(function (k) { return { vol: vol, local: k }; });
    return loadFile(vol).then(function (blob) { return { vol: vol, blob: blob }; });
  })).then(function (items) {
    items.forEach(function (it) { list.appendChild(EMBED[it.vol] ? embRow(it.vol, it.saved) : LOCAL_PDF[it.vol] ? localRow(it.vol, it.local) : libRow(it.vol, it.blob, L)); });
  });
}

function embRow(vol, saved) {
  var X = E(), total = EMBED[vol].total;
  var row = document.createElement('div'); row.className = 'lib-row';
  var info = document.createElement('div'); info.className = 'lib-info';
  var nm = document.createElement('div'); nm.className = 'lib-name';
  nm.textContent = (TABS[lang()] || TABS.uz).aqil.replace(' (PDF)', '') + ' — ' + (VOLS[vol].name[lang()] || VOLS[vol].name.en);
  var st = document.createElement('div'); st.className = 'lib-status';
  function status(k) { st.textContent = X.builtIn + ' · ' + (k >= total ? X.done : digits(k) + ' / ' + digits(total) + ' ' + X.saved); }
  status(saved);
  info.appendChild(nm); info.appendChild(st);
  var acts = document.createElement('div'); acts.className = 'lib-acts';
  if (saved < total) {
    var all = document.createElement('button'); all.className = 'btn'; all.textContent = X.all;
    all.addEventListener('click', function () {
      all.disabled = true;
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
      var nb = Math.ceil(total / 16), next = 0, done = 0;
      function worker() {
        if (next >= nb) return Promise.resolve();
        var b = next++;
        return cachedGet(bundleUrl(vol, b)).catch(function () {}).then(function () {
          done++;
          all.textContent = X.dl + ' ' + Math.round(done * 100 / nb) + '%';
          return worker();
        });
      }
      Promise.all([worker(), worker(), worker()]).then(function () {
        countSaved(vol).then(function (k) { status(k); all.hidden = k >= total; all.disabled = false; all.textContent = X.all; });
      });
    });
    acts.appendChild(all);
  }
  if (saved > 0) {
    var rm = document.createElement('button'); rm.className = 'btn'; rm.textContent = X.clear;
    rm.addEventListener('click', function () {
      pageCache().then(function (c) { return c.keys().then(function (ks) { return Promise.all(ks.filter(function (r) { return r.url.indexOf('/' + EMBED[vol].base) !== -1; }).map(function (r) { return c.delete(r); })); }); })
        .catch(function () {}).then(showLibrary);
    });
    acts.appendChild(rm);
  }
  row.appendChild(info); row.appendChild(acts);
  return row;
}

function localRow(vol, saved) {
  var X = E(), url = LOCAL_PDF[vol];
  var row = document.createElement('div'); row.className = 'lib-row';
  var info = document.createElement('div'); info.className = 'lib-info';
  var nm = document.createElement('div'); nm.className = 'lib-name'; nm.textContent = VOLS[vol].name[lang()] || VOLS[vol].name.en;
  var st = document.createElement('div'); st.className = 'lib-status'; st.textContent = X.builtIn + (saved ? ' · ' + X.done : '');
  info.appendChild(nm); info.appendChild(st);
  var acts = document.createElement('div'); acts.className = 'lib-acts';
  if (!saved) {
    var dl = document.createElement('button'); dl.className = 'btn'; dl.textContent = X.dlOne;
    dl.addEventListener('click', function () {
      dl.disabled = true; dl.textContent = X.dl + '…';
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
      cachedGet(url).then(showLibrary, function () { dl.disabled = false; dl.textContent = X.dlOne; });
    });
    acts.appendChild(dl);
  } else {
    var rm = document.createElement('button'); rm.className = 'btn'; rm.textContent = X.clear;
    rm.addEventListener('click', function () {
      pageCache().then(function (c) { return c.delete(url); }).catch(function () {}).then(function () { delete docs[vol]; showLibrary(); });
    });
    acts.appendChild(rm);
  }
  row.appendChild(info); row.appendChild(acts);
  return row;
}

function libRow(vol, blob, L) {
  var row = document.createElement('div');
  row.className = 'lib-row';
  var info = document.createElement('div');
  info.className = 'lib-info';
  var nm = document.createElement('div');
  nm.className = 'lib-name';
  nm.textContent = VOLS[vol].name[lang()] || VOLS[vol].name.en;
  var st = document.createElement('div');
  st.className = 'lib-status';
  st.textContent = blob ? L.saved : L.none;
  info.appendChild(nm);
  info.appendChild(st);
  var acts = document.createElement('div');
  acts.className = 'lib-acts';
  var input = document.createElement('input');
  input.type = 'file';
  input.accept = 'application/pdf';
  input.hidden = true;
  var load = document.createElement('button');
  load.className = 'btn';
  load.textContent = L.load;
  load.addEventListener('click', function () {
    input.click();
  });
  input.addEventListener('change', function () {
    var f = input.files && input.files[0];
    if (!f) return;
    saveFile(vol, f).then(function () { delete docs[vol]; showLibrary(); });
  });
  acts.appendChild(load);
  acts.appendChild(input);
  if (LINKS[vol]) {
    var open = document.createElement('a');
    open.className = 'btn';
    open.href = LINKS[vol];
    open.target = '_blank';
    open.rel = 'noopener';
    open.textContent = L.openDrive;
    acts.appendChild(open);
  }
  if (blob) {
    var rm = document.createElement('button');
    rm.className = 'btn';
    rm.textContent = L.remove;
    rm.addEventListener('click', function () {
      deleteFile(vol).then(function () { delete docs[vol]; showLibrary(); });
    });
    acts.appendChild(rm);
  }
  row.appendChild(info);
  row.appendChild(acts);
  return row;
}

window.openSharh = function (n, which) {
  ensurePanel();
  var aq = window.SHARH_MAP && window.SHARH_MAP[n];
  var hm = window.SHARH_MAP_H && window.SHARH_MAP_H[n];
  var choice = which || (aq ? 'aqil' : (hm ? 'hamdun' : 'matn'));
  currentN = n;
  currentChoice = choice;
  panel.hidden = false;
  renderTabs(n, choice, aq, hm);
  if (choice === 'matn') { showText(n); return; }
  var m = choice === 'aqil' ? aq : hm;
  if (!m) { showText(n); return; }
  currentVol = m.v;
  setTitle(n);
  if (EMBED[m.v]) { renderEmbedded(m.v, m.p); return; }
  if (docs[m.v]) {
    renderDoc(m.v, m.p);
    return;
  }
  currentVol = m.v;
  currentPage = m.p;
  var getBlob = LOCAL_PDF[m.v]
    ? (function () {
        teardownPages(); pickBox.hidden = false; pickBox.innerHTML = '';
        var w = document.createElement('p'); w.className = 'pick-msg'; w.textContent = T().loading; pickBox.appendChild(w);
        return cachedGet(LOCAL_PDF[m.v]).then(function (r) { return r.blob(); });
      })()
    : loadFile(m.v);
  getBlob.then(function (blob) {
    if (!blob) { showPicker(m.v); return null; }
    pickBox.hidden = true;
    return openVolume(m.v, blob).then(function (pdf) {
      docs[m.v] = pdf;
      if (currentVol === m.v) renderDoc(m.v, m.p);
    }, function () { showPicker(m.v); });
  }, function () {
    pickBox.hidden = false; pickBox.innerHTML = '';
    var f = document.createElement('p'); f.className = 'pick-msg'; f.textContent = E().offline; pickBox.appendChild(f);
  });
};
