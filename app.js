(function () {
  'use strict';
  var doc = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var q = function (s, r) { return (r || document).querySelector(s); };
  var qa = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var NB = ' ';
  var KEY = 'pion-cookies';           // '1' принято, '0' отклонено
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; }
  function sess(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) {} return null; }
  function nbsp(s) { return String(s).replace(/ /g, NB); }

  /* ---- шапка ---- */
  var hdr = q('#top'), burger = q('#burger'), nav = q('#nav');
  var isHome = doc.querySelector('body.home') !== null;
  var ck = q('#ck');
  function onScroll() {
    if (isHome) hdr.classList.toggle('solid', scrollY > innerHeight * 0.6);
    var h = ck && !ck.hidden && !ck.classList.contains('ck-pop') ? ck.offsetHeight : 0;
    doc.style.setProperty('--ckoff', Math.max(0, h - scrollY) + 'px');
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  function closeMenu() { nav.classList.remove('open'); hdr.classList.remove('menu-open'); burger.setAttribute('aria-expanded', 'false'); }
  burger.addEventListener('click', function () {
    var o = !nav.classList.contains('open');
    nav.classList.toggle('open', o); hdr.classList.toggle('menu-open', o); burger.setAttribute('aria-expanded', o ? 'true' : 'false');
  });
  qa('a', nav).forEach(function (a) { a.addEventListener('click', closeMenu); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeMenu(); closeSheet(); } });
  document.addEventListener('pointerdown', function (e) { if (nav.classList.contains('open') && !nav.contains(e.target) && !burger.contains(e.target)) closeMenu(); });
  var y0 = scrollY;
  addEventListener('scroll', function () { if (nav.classList.contains('open') && Math.abs(scrollY - y0) > 40) closeMenu(); y0 = scrollY; }, { passive: true });

  /* ---- якоря на главной: заголовок раздела не прячется под шапкой ---- */
  function goTo(id, smooth) {
    var el = q(id); if (!el) return;
    var off = (hdr.offsetHeight || (innerWidth < 900 ? 64 : 80)) - 1; /* 1 px под шапку: без полоски предыдущего блока */
    var y = el.getBoundingClientRect().top + scrollY - off;
    scrollTo({ top: Math.max(0, y), behavior: reduce || !smooth ? 'auto' : 'smooth' });
  }
  if (isHome) {
    qa('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (id === '#top') { e.preventDefault(); closeMenu(); scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); return; }
        if (id.length < 2 || !q(id)) return;
        e.preventDefault(); goTo(id, true); history.replaceState(null, '', id);
      });
    });
    var secs = ['ceny', 'raboty', 'mastera', 'garantiya', 'kontakty'];
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          qa('#nav a').forEach(function (a) { a.classList.toggle('cur', a.getAttribute('href') === '#' + e.target.id); });
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      secs.forEach(function (id) { var s = q('#' + id); if (s) io.observe(s); });
    }
  }

  /* ---- демо-кнопки (отклик на вакансию) ---- */
  qa('[data-demo]').forEach(function (b) {
    b.addEventListener('click', function () {
      var n = b.nextElementSibling; if (!n) return;
      var o = n.hidden; n.hidden = !o; b.setAttribute('aria-expanded', o ? 'true' : 'false');
    });
  });

  /* ---- мессенджеры и календарь: заглушка показывает подсказку рядом с нажатой кнопкой ---- */
  var tip = document.createElement('p'); tip.className = 'tip'; tip.id = 'tip'; tip.setAttribute('role', 'status'); tip.hidden = true; document.body.appendChild(tip);
  var mbarNote = q('#mbarNote'), mT = 0, tT = 0, sheet = q('#msgSheet'), msgOpen = q('#msgOpen');
  function closeSheet() { if (sheet && !sheet.hidden) { sheet.hidden = true; if (msgOpen) msgOpen.setAttribute('aria-expanded', 'false'); } }
  function showTip(b, t) {
    if (b.closest('#msgSheet') || b.closest('#mbar')) {
      if (!mbarNote) return;
      mbarNote.textContent = t; mbarNote.hidden = false; clearTimeout(mT); mT = setTimeout(function () { mbarNote.hidden = true; }, 4000); closeSheet(); return;
    }
    tip.textContent = t; tip.hidden = false;
    var r = b.getBoundingClientRect();
    var th = tip.offsetHeight || 60, top = r.bottom + scrollY + 6;
    if (r.bottom + 6 + th > innerHeight - 8) top = r.top + scrollY - th - 6;
    tip.style.left = Math.max(8, Math.min(r.left + scrollX, scrollX + innerWidth - 276)) + 'px';
    tip.style.top = Math.max(scrollY + 4, top) + 'px';
    clearTimeout(tT); tT = setTimeout(function () { tip.hidden = true; }, 5000);
  }
  qa('[data-msg],[data-note]').forEach(function (b) {
    b.addEventListener('click', function () {
      var n = b.getAttribute('data-msg');
      var t = b.getAttribute('data-note') || (n === 'Календарь' ? 'Демо: в рабочей версии здесь скачивается файл для календаря.' : 'Демо: в рабочей версии здесь ссылка на ' + n + ' студии.');
      showTip(b, t);
    });
  });
  if (msgOpen && sheet) msgOpen.addEventListener('click', function () {
    var o = sheet.hidden; sheet.hidden = !o; msgOpen.setAttribute('aria-expanded', o ? 'true' : 'false');
  });
  document.addEventListener('pointerdown', function (e) {
    if (sheet && !sheet.hidden && !sheet.contains(e.target) && !(msgOpen && msgOpen.contains(e.target))) closeSheet();
    if (!tip.hidden && !e.target.closest('[data-msg],[data-note]')) tip.hidden = true;
  });

  /* ---- нижняя панель прячется у записи ---- */
  (function () {
    var bar = q('#mbar'), zap = q('#zapis'), hero = q('.hero'), inZap = false, inHero = !!hero;
    function upd() { var off = inZap || inHero; bar.classList.toggle('off', off); if (off) closeSheet(); }
    if (bar && 'IntersectionObserver' in window) {
      if (zap) new IntersectionObserver(function (e) { inZap = e[0].isIntersecting; upd(); }, { threshold: 0.15 }).observe(zap);
      if (hero) new IntersectionObserver(function (e) { inHero = e[0].intersectionRatio > 0.25; upd(); }, { threshold: [0, 0.25, 0.5, 1] }).observe(hero);
      upd();
    }
  })();

  /* ---- cookies и карта ---- */
  var mapbox = q('#mapbox'), mapLoaded = false;
  function loadMap() {
    if (mapLoaded || !mapbox) return;
    mapLoaded = true;
    var f = document.createElement('iframe');
    f.src = mapbox.getAttribute('data-src'); f.title = 'Карта: студия «Пион», Казань, ул. Пушкина, 14';
    f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade'; f.width = 640; f.height = 440;
    var ph = q('#mapPh'); if (ph) ph.hidden = true;
    mapbox.appendChild(f);
  }
  function removeMap() {
    if (!mapbox) return;
    var f = q('iframe', mapbox); if (f) f.remove();
    mapLoaded = false; var ph = q('#mapPh'); if (ph) ph.hidden = false;
  }
  function hideCk() { if (ck) { ck.hidden = true; ck.classList.remove('ck-pop'); doc.style.setProperty('--ckh', '0px'); onScroll(); } }
  function sizeCk() { if (ck && !ck.hidden && !ck.classList.contains('ck-pop')) { doc.style.setProperty('--ckh', ck.offsetHeight + 'px'); onScroll(); } }
  var saved = store(KEY);
  if (ck && !saved && mapbox) { ck.hidden = false; sizeCk(); addEventListener('resize', sizeCk); } else if (ck) { ck.hidden = true; }
  if (saved === '1') loadMap();
  var ok = q('#ckOk'), no = q('#ckNo'), mshow = q('#mapShow'), cset = q('#ckSet');
  if (ok) ok.addEventListener('click', function () { store(KEY, '1'); hideCk(); loadMap(); });
  if (no) no.addEventListener('click', function () { store(KEY, '0'); hideCk(); removeMap(); });
  if (mshow) mshow.addEventListener('click', function () { store(KEY, '1'); hideCk(); loadMap(); });
  if (cset && ck) cset.addEventListener('click', function () {
    var ct = q('#ckT', ck); if (ct && !mapbox) ct.textContent = 'Сторонних cookies здесь нет. Выбор запомним для сайта.';
    store(KEY, null); doc.classList.remove('ck-off'); ck.hidden = false; ck.classList.add('ck-pop'); doc.style.setProperty('--ckh', '0px'); onScroll();
    var b = q('#ckNo', ck); if (b) b.focus();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ck && ck.classList.contains('ck-pop')) hideCk(); });

  /* ---- ленты: точки, жест только вбок ---- */
  qa('[data-strip-box]').forEach(function (rb) {
    var items = Array.prototype.slice.call(rb.children);
    var dots = document.createElement('div'); dots.className = 'dots'; dots.setAttribute('aria-hidden', 'true');
    items.forEach(function () { dots.appendChild(document.createElement('i')); });
    var cnt = null;
    if (rb.hasAttribute('data-cnt')) { cnt = document.createElement('span'); cnt.className = 'dn'; dots.appendChild(cnt); }
    rb.parentNode.insertBefore(dots, rb.nextSibling);
    function upd() {
      var best = 0, bd = 1e9, pl = parseFloat(getComputedStyle(rb).paddingLeft) || 0;
      items.forEach(function (it, i) { var d = Math.abs(it.offsetLeft - rb.scrollLeft - pl); if (d < bd) { bd = d; best = i; } });
      if (rb.scrollLeft > 0 && rb.scrollWidth > rb.clientWidth + 4 && rb.scrollLeft + rb.clientWidth >= rb.scrollWidth - 4) best = items.length - 1;
      items.forEach(function (x, i) { dots.children[i].classList.toggle('on', i === best); });
      if (cnt) cnt.textContent = (best + 1) + ' из ' + items.length;
    }
    rb.addEventListener('scroll', upd, { passive: true }); upd();
    addEventListener('load', upd); addEventListener('resize', upd); addEventListener('pageshow', upd);
    if ('ResizeObserver' in window) new ResizeObserver(upd).observe(rb);
    var sx = 0, sy = 0, axis = '';
    rb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; axis = ''; }, { passive: true });
    rb.addEventListener('touchmove', function (e) {
      if (!axis) { var dx = Math.abs(e.touches[0].clientX - sx), dy = Math.abs(e.touches[0].clientY - sy); if (dx > 8 || dy > 8) axis = dx > dy ? 'x' : 'y'; }
      if (axis === 'x' && e.cancelable) e.preventDefault();
    }, { passive: false });
  });

  /* ---- цены: уровень мастера ---- */
  qa('[data-lvl]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.getAttribute('data-lvl') === 't';
      qa('[data-lvl]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      qa('.pr[data-m]').forEach(function (p) {
        var v = t ? p.getAttribute('data-t') : p.getAttribute('data-m');
        p.textContent = 'от' + NB + String(v).replace(/\B(?=(\d{3})+$)/g, NB) + NB + '₽' + (p.getAttribute('data-suf') || '').replace(/ /g, NB);
      });
    });
  });

  /* ---- работы: фильтры (мастер можно задать ссылкой ?m=Алина) ---- */
  (function () {
    var items = qa('.look'); if (!items.length) return;
    var fm = 'all', fc = 'all', empty = q('#lkempty');
    function apply() {
      var n = 0;
      items.forEach(function (it) { var ok = (fm === 'all' || it.getAttribute('data-m') === fm) && (fc === 'all' || it.getAttribute('data-c') === fc); it.hidden = !ok; if (ok) n++; });
      if (empty) empty.hidden = n > 0;
    }
    function setBtns(attr, v) { qa('[' + attr + ']').forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute(attr) === v ? 'true' : 'false'); }); }
    qa('[data-fm]').forEach(function (b) { b.addEventListener('click', function () { fm = b.getAttribute('data-fm'); setBtns('data-fm', fm); apply(); }); });
    qa('[data-fc]').forEach(function (b) { b.addEventListener('click', function () { fc = b.getAttribute('data-fc'); setBtns('data-fc', fc); apply(); }); });
    try { var m = new URLSearchParams(location.search).get('m'); if (m && qa('[data-fm="' + m + '"]').length) { fm = m; setBtns('data-fm', m); apply(); } } catch (e) {}
  })();

  /* ---- выбор цвета лака: кадр меняется за 400 мс, кнопка записи подставляет работу ---- */
  (function () {
    var box = q('#pick'); if (!box) return;
    var imgs = qa('#stage img'), sws = qa('.sw-b', box), cap = q('#pickCap'), meta = q('#pickMeta'), go = q('#pickGo');
    function set(i) {
      var b = sws[i];
      imgs.forEach(function (im, k) { im.classList.toggle('on', k === i); });
      sws.forEach(function (s, k) { s.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      cap.textContent = [b.getAttribute('data-look'), nbsp(b.getAttribute('data-price')), b.getAttribute('data-master')].join('\u00a0· ');
      meta.textContent = 'Форма: ' + b.getAttribute('data-form') + '\u00a0· ' + nbsp(b.getAttribute('data-t'));
      ['data-look', 'data-price', 'data-service', 'data-master', 'data-t'].forEach(function (a) { go.setAttribute(a, b.getAttribute(a) || ''); });
    }
    sws.forEach(function (b, i) { b.addEventListener('click', function () { set(i); }); });
    set(0);
  })();

  /* ---- запись: передача выбора на главную с других страниц ---- */
  var wz = q('#wz');
  function data(a) { return { name: a.getAttribute('data-look'), price: a.getAttribute('data-price'), t: a.getAttribute('data-t'), service: (a.getAttribute('data-service') || '').replace(/ /g, ' '), master: a.getAttribute('data-master') }; }
  if (!wz) {
    qa('[data-service],[data-master],[data-look]').forEach(function (a) {
      a.addEventListener('click', function () { sess('pion-pre', JSON.stringify(data(a))); });
    });
    return;
  }

  /* ---- мастер записи: услуга → мастер → время → контакты ---- */
  var SERV = [['Маникюр с покрытием', 2200, '2 ч 30 мин', 150], ['Маникюр без покрытия', 1400, '1 ч 30 мин', 90], ['Наращивание', 3200, '3 ч', 180], ['Педикюр', 2600, '2 ч', 120], ['Дизайн ногтей', 100, 'по рисунку', 60], ['Снятие покрытия', 400, '30 мин', 30], ['Не знаю, подберите на месте', 0, 'цену назовём до начала работы', 60]];
  var MAST = [['Любой', 'ближайшее свободное окно', 1], ['Алина', 'мастер', 1], ['Диана', 'мастер', 1], ['Ирина', 'ведущий мастер, +30 %', 1.3]];
  var DAYS = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'], MON = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  var TIMES = ['10:00', '11:30', '13:00', '14:30', '16:00', '17:30', '19:00'];
  var st = fresh();
  function fresh() { return { step: 1, service: 0, master: 0, day: -1, time: '', look: null, newc: false }; }
  var form = q('#form'), msg = q('#form-msg'), next = q('#wz-next'), back = q('#wz-back'), after = q('#wz-after');
  var oS = q('#o-service'), oM = q('#o-master'), days = q('#days'), slots = q('#slots'), sum = q('#wz-sum'), tot = q('#wz-tot');
  var newc = q('#newc');
  function money(p) { return String(p).replace(/\B(?=(\d{3})+$)/g, NB); }
  function round10(x) { return Math.round(x / 10) * 10; }
  function mult() { return MAST[st.master][2]; }
  function disc(p) { return st.newc ? round10(p * 0.85) : p; }
  function dur() { return st.look && st.look.dur ? st.look.dur : SERV[st.service][3]; }
  function parseDur(t) { var m = String(t || '').match(/([\d,]+)\s*ч/); return m ? Math.round(parseFloat(m[1].replace(',', '.')) * 60) : 0; }
  function prepay() { return st.service === 2 || st.service === 4; }
  function priceOf(i, base, withDisc) {
    if (SERV[i][1] === 0 && base == null) return null;
    var p = round10((base != null ? base : SERV[i][1]) * mult());
    return withDisc ? disc(p) : p;
  }
  function priceStr(i) { var p = priceOf(i, null, false); return p === null ? 'цену назовём до начала работы' : 'от' + NB + money(p) + NB + '₽' + (i === 4 ? NB + 'за' + NB + 'ноготь' : ''); }
  function lookP(wd) { var p = round10(st.look.base * mult()); return 'от' + NB + money(wd ? disc(p) : p) + NB + '₽'; }
  function curPrice() {
    if (st.look) return lookP(true);
    var p = priceOf(st.service, null, true);
    return p === null ? 'цену назовём до начала работы' : 'от' + NB + money(p) + NB + '₽' + (st.service === 4 ? NB + 'за' + NB + 'ноготь' : '');
  }
  function hhmm(min) { var h = Math.floor(min / 60), m = min % 60; return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m; }
  function startMin(t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; }
  function closeMin(d) { var w = d.getDay(); return (w === 0 || w === 6) ? 20 * 60 : 21 * 60; }
  function fits(k, t) { return startMin(t) + dur() <= closeMin(dayObj(k)); }
  function opt(name, checked, title, sub, pick) {
    var l = document.createElement('label'); l.className = 'opt';
    l.innerHTML = '<input type="radio" name="' + name + '"><span><b></b><small></small></span>';
    var inp = l.firstChild; inp.checked = checked; q('b', l).textContent = title; q('small', l).textContent = sub;
    inp.addEventListener('change', pick); return l;
  }
  function renderServ() { oS.innerHTML = ''; SERV.forEach(function (s, i) { oS.appendChild(opt('service', i === st.service, s[0], (SERV[i][1] ? priceStr(i) + ' · ' : '') + s[2], function () { st.service = i; st.look = null; if (st.time && st.day >= 0 && !fits(st.day, st.time)) st.time = ''; renderServ(); renderSlots(); show(); })); }); }
  function renderMast() { oM.innerHTML = ''; MAST.forEach(function (m, i) { oM.appendChild(opt('master', i === st.master, m[0], m[1], function () { st.master = i; st.time = ''; renderSlots(); renderServ(); show(); })); }); }
  var base = new Date(); base.setHours(0, 0, 0, 0);
  function dayObj(k) { var d = new Date(base); d.setDate(d.getDate() + k + 1); return d; }
  function renderDays() {
    days.innerHTML = '';
    for (var k = 0; k < 7; k++) (function (k) {
      var d = dayObj(k), b = document.createElement('button');
      b.type = 'button'; b.className = 'day' + (st.day === k ? ' on' : ''); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', st.day === k ? 'true' : 'false');
      b.innerHTML = '<small>' + DAYS[d.getDay()] + '</small><b>' + d.getDate() + '</b><small>' + MON[d.getMonth()] + '</small>';
      b.addEventListener('click', function () { st.day = k; st.time = ''; renderDays(); renderSlots(); show(); });
      days.appendChild(b);
    })(k);
  }
  function busy(k, i) { var h = ((k + 1) * 31 + (i + 1) * 17 + st.master * 13) % 7; return st.master === 0 ? h === 0 && i % 2 === 0 : h < 2; }
  function renderSlots() {
    slots.innerHTML = '';
    if (st.day < 0) { slots.innerHTML = '<p class="wz-hint">Выберите день, чтобы увидеть свободные окна.</p>'; return; }
    TIMES.forEach(function (t, i) {
      var b = document.createElement('button'), bz = busy(st.day, i), late = !fits(st.day, t);
      b.type = 'button'; b.className = 'slot' + (st.time === t ? ' on' : ''); b.textContent = t;
      b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', st.time === t ? 'true' : 'false');
      if (bz || late) { b.disabled = true; b.title = late ? 'не успеем до закрытия' : 'занято'; b.setAttribute('aria-label', t + (late ? ', не успеем до закрытия' : ', занято')); }
      b.addEventListener('click', function () { st.time = t; renderSlots(); show(); });
      slots.appendChild(b);
    });
  }
  function save() {
    if (!st.step) return;
    sess('pion-wz', JSON.stringify({ step: st.step, service: st.service, master: st.master, day: st.day, time: st.time, look: st.look, newc: st.newc }));
  }
  function restore() {
    var raw = sess('pion-wz'); if (!raw) return false;
    try {
      var o = JSON.parse(raw);
      if (o.service < 0 || o.service >= SERV.length || o.master < 0 || o.master >= MAST.length || o.step < 1 || o.step > 4) return false;
      st = fresh(); st.step = o.step; st.service = o.service; st.master = o.master; st.day = (o.day >= 0 && o.day < 7) ? o.day : -1;
      st.time = TIMES.indexOf(o.time) > -1 && st.day >= 0 ? o.time : ''; st.look = o.look && o.look.name ? o.look : null; st.newc = !!o.newc;
      if (st.step >= 4 && !st.time) st.step = 3;
      return true;
    } catch (e) { return false; }
  }
  function show() {
    qa('.wz-p', wz).forEach(function (p) { p.classList.toggle('on', +p.getAttribute('data-p') === st.step); });
    qa('.wz-steps li', wz).forEach(function (li, i) { li.classList.toggle('on', i + 1 === st.step); li.classList.toggle('done', i + 1 < st.step); var b = li.querySelector('button'); if (b) { if (i + 1 === st.step) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); } });
    back.hidden = st.step === 1;
    var lk = q('#wz-look'); lk.hidden = !st.look;
    if (st.look) {
      lk.textContent = '';
      ['Образ: ' + st.look.name + ' ·', lookP(false) + ' ·', (st.master ? 'мастер ' + MAST[st.master][0] : 'любой мастер')].forEach(function (t, i) {
        if (i) lk.appendChild(document.createTextNode(' '));
        var sp = document.createElement('span'); sp.textContent = t; lk.appendChild(sp);
      });
    }
    next.textContent = st.step === 4 ? (st.time ? 'Записаться на' + NB + st.time : 'Отправить заявку') : st.step === 2 ? 'Выбрать время' : 'Далее';
    after.hidden = st.step !== 4;
    if (newc) newc.checked = st.newc;
    if (st.step === 4) {
      var d = dayObj(st.day);
      sum.textContent = (st.look ? st.look.name : SERV[st.service][0]) + ' · ' + MAST[st.master][0] + ' · ' + d.getDate() + ' ' + MON[d.getMonth()] + ', ' + st.time + '–' + hhmm(startMin(st.time) + dur());
      var extra = st.master === 3 ? 'Цена Ирины включает +30 % к цене мастера.' : 'Цену называем до начала работы.';
      if (st.newc) extra += ' С учётом −15 % на первый визит.';
      if (prepay()) extra += ' Предоплата 500 ₽ вычитается из итоговой суммы.';
      tot.innerHTML = 'Итого: <span></span><small></small>'; q('span', tot).textContent = curPrice(); q('small', tot).textContent = extra + (st.service === 4 && !st.look ? ' Цена дизайна — за каждый ноготь.' : '');
    }
    msg.textContent = ''; msg.className = 'form-msg';
    save();
  }
  function err(t) { msg.className = 'form-msg err'; msg.textContent = t; }
  function fieldErr(inp, id, t) {
    var e = q('#' + id); if (e) e.textContent = 'Ошибка: ' + t;
    if (inp.type !== 'checkbox') { inp.classList.add('invalid'); inp.setAttribute('aria-invalid', 'true'); }
    inp.focus(); try { inp.scrollIntoView({ block: 'center' }); } catch (e2) {}
  }
  function clearErr() {
    ['name', 'phone', 'agree'].forEach(function (n) { var e = q('#e-' + n); if (e) e.textContent = ''; });
    [form.elements.name, form.elements.phone].forEach(function (i) { i.classList.remove('invalid'); i.removeAttribute('aria-invalid'); });
  }
  function phoneOk(v) {
    var d = v.replace(/\D/g, '');
    if (d.length === 11 && (d.charAt(0) === '7' || d.charAt(0) === '8') && '3489'.indexOf(d.charAt(1)) > -1) return true;
    return d.length === 10 && '3489'.indexOf(d.charAt(0)) > -1;
  }
  if (newc) newc.addEventListener('change', function () { st.newc = newc.checked; show(); });
  next.addEventListener('click', function () {
    if (form.hidden) return;
    if (st.step === 3 && (st.day < 0 || !st.time)) { err('Выберите день и свободное время.'); return; }
    if (st.step < 4) { st.step++; show(); return; }
    var name = form.elements.name, phone = form.elements.phone, agree = form.elements.agree;
    clearErr();
    if (st.service < 0 || st.master < 0) { st.step = 1; show(); err('Выберите услугу и мастера.'); return; }
    if (st.day < 0 || !st.time) { st.step = 3; show(); err('Выберите день и свободное время.'); return; }
    if (!name.value.trim()) { fieldErr(name, 'e-name', 'укажите имя.'); return; }
    if (!phoneOk(phone.value)) { fieldErr(phone, 'e-phone', 'введите российский номер: +7 и 10 цифр, например +7 900 000-00-00.'); return; }
    if (!agree.checked) { fieldErr(agree, 'e-agree', 'нужно согласие на обработку персональных данных.'); return; }
    var d = dayObj(st.day), res = q('#wz-res');
    var rows = [['Услуга', SERV[st.service][0]]].concat(st.look ? [['Образ', st.look.name]] : [], [['Мастер', MAST[st.master][0]], ['Дата и время', d.getDate() + ' ' + MON[d.getMonth()] + ', ' + st.time + '–' + hhmm(startMin(st.time) + dur())], ['Стоимость', curPrice()]], st.newc ? [['Скидка', '−15 % на первый визит']] : [], prepay() ? [['Предоплата', '500 ₽, вычитается из суммы']] : [], [['Имя', name.value.trim()]]);
    res.innerHTML = '';
    rows.forEach(function (r) { var a = document.createElement('div'), t = document.createElement('dt'), v = document.createElement('dd'); t.textContent = r[0]; v.textContent = r[1]; a.appendChild(t); a.appendChild(v); res.appendChild(a); });
    var pp = q('#wz-prepay'); if (pp) pp.hidden = !prepay();
    var again = q('#wz-again'); again.disabled = true; setTimeout(function () { again.disabled = false; }, 900);
    form.hidden = true; q('.wz-steps', wz).hidden = true; q('#wz-look').hidden = true; q('#wz-done').hidden = false; q('#wz-done').focus(); form.reset();
    sess('pion-wz', null); st.step = 0;
  });
  back.addEventListener('click', function () { if (st.step > 1) { st.step--; show(); } });
  /* шаги-плашки: переход к любому шагу; к контактам — только когда выбрано время */
  qa('.wz-steps button', wz).forEach(function (b) {
    b.addEventListener('click', function () {
      if (form.hidden) return;
      var n = +b.getAttribute('data-go');
      if (n === st.step) return;
      clearErr();
      if (n === 4 && (st.day < 0 || !st.time)) { st.step = 3; show(); err('Сначала выберите день и свободное время.'); return; }
      st.step = n; show();
    });
  });
  function reopen() { st = fresh(); q('#wz-done').hidden = true; form.hidden = false; q('.wz-steps', wz).hidden = false; clearErr(); renderServ(); renderMast(); renderDays(); renderSlots(); show(); }
  q('#wz-again').addEventListener('click', function () { if (this.disabled) return; reopen(); goTo('#zapis', true); });
  function pre(d) {
    reopen();
    if (d.name) {   // работа из ленты или выбор цвета: услуга и мастер выбраны, просим только время
      var si = SERV.findIndex(function (x) { return x[0] === d.service; }), mi = MAST.findIndex(function (m) { return m[0] === d.master; });
      if (si >= 0) st.service = si; if (mi >= 0) st.master = mi;
      var pn = parseInt(String(d.price).replace(/\D/g, ''), 10) || 0;
      st.look = { name: d.name, base: d.master === 'Ирина' ? Math.round(pn / 1.3 / 10) * 10 : pn, dur: parseDur(d.t) }; st.step = 3;
    } else if (d.master) { var m2 = MAST.findIndex(function (m) { return m[0] === d.master; }); if (m2 >= 0) st.master = m2; st.step = 1; var sv = SERV.findIndex(function (x) { return x[0] === d.service; }); if (sv >= 0) { st.service = sv; st.step = 3; } else st.step = 1; if (d.master && !d.service) st.step = 1; }
    else if (d.service) { var s2 = SERV.findIndex(function (x) { return x[0] === d.service; }); if (s2 >= 0) { st.service = s2; st.step = 2; } }
    renderServ(); renderMast(); renderDays(); renderSlots(); show();
  }
  qa('a[href="#zapis"]').forEach(function (a) {
    a.addEventListener('click', function () {
      if (a.hasAttribute('data-look') || a.hasAttribute('data-service') || a.hasAttribute('data-master')) pre(data(a)); else if (!q('#wz-done').hidden) reopen();
    });
  });
  var sv0 = sess('pion-pre');
  if (sv0) { sess('pion-pre', null); try { pre(JSON.parse(sv0)); } catch (e) {} setTimeout(function () { goTo('#zapis', false); }, 60); }
  else if (restore()) { renderServ(); renderMast(); renderDays(); renderSlots(); show(); }
  else { renderServ(); renderMast(); renderDays(); renderSlots(); show(); }
  onScroll();
})();

/* ---- движение как у Cure: фото проявляются и поднимаются, рукописные слова «пишутся», точки появляются ---- */
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('mo')) return;
  var sel = '.meet .ph, .pair .ph, .clean .ph, .steps li, .works .work, .masters .master, .lb .work, .ph';
  var set = [];
  Array.prototype.forEach.call(document.querySelectorAll(sel), function (el) {
    if (el.closest('.hero') || el.closest('.rv')) return;
    el.classList.add('rv'); set.push(el);
  });
  Array.prototype.forEach.call(document.querySelectorAll('main h2, section h2'), function (el) {
    if (el.closest('.hero') || el.closest('.final') || el.closest('.book')) return;
    el.classList.add('rv-f'); set.push(el);
  });
  Array.prototype.forEach.call(document.querySelectorAll('.deco, .scr, .sig, .final'), function (el) { set.push(el); });
  function show(list) {
    list.forEach(function (el, i) {
      var extra = (el.classList.contains('float') || el.closest('.smalls')) ? 0.35 : 0;
      el.style.setProperty('--d', (Math.min(i, 5) * 0.12 + extra).toFixed(2) + 's');
      if (el.classList.contains('scr') || el.classList.contains('sig')) el.style.setProperty('--ink-d', el.closest('.hero') ? '.9s' : (0.3 + extra) + 's');
      el.classList.add('in');
    });
  }
  if (!('IntersectionObserver' in window)) { show(set); return; }
  var io = new IntersectionObserver(function (es) {
    var vis = [];
    es.forEach(function (e) { if (!e.isIntersecting) return; io.unobserve(e.target); if (ink.has(e.target)) vis = vis.concat(ink.get(e.target)); if (set.indexOf(e.target) > -1) vis.push(e.target); });
    if (vis.length) show(vis);
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  // рукописные слова под маской браузер считает невидимыми — следим за их строкой
  var ink = new Map();
  set.forEach(function (el) {
    if (el.classList.contains('scr') || el.classList.contains('sig')) {
      var p = el.parentElement; if (!ink.has(p)) { ink.set(p, []); io.observe(p); } ink.get(p).push(el);
    } else io.observe(el);
  });
  // страховка: якорный переход или печать — показать всё
  addEventListener('beforeprint', function () { show(set); });
  addEventListener('hashchange', function () { setTimeout(function () { set.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) show([el]); }); }, 50); });
})();
