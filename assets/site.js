/* ============================================================
   (주)블룸 — site script v3 (2026-12-18)
   세라믹 상판 18종 · 주방가구 하드웨어 1,492종 중심
   no external requests · all data stays in the page
   ============================================================ */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var DATA = window.CATALOG || [];
  var META = window.CATALOG_META || { subs: [], subcount: {} };
  var NEWIDS = window.CATALOG_NEW || [];

  /* ============================================================
     HISTORY — 폰 뒤로가기(Popstate) 처리
     모달·카테고리 시트·메뉴를 열면 히스토리를 하나 쌓고,
     뒤로가기를 누르면 블로그로 나가지 않고 그것만 닫는다.
     ============================================================ */
  var HIST = { ok: true, view: false, skip: false };
  function pushHist(st) {
    if (!HIST.ok) return false;
    try { history.pushState(st, ''); return true; }
    catch (e) { HIST.ok = false; return false; }
  }
  function stepBack() {
    try { history.back(); } catch (e) { HIST.ok = false; }
  }
  function overlayCount() {
    var n = 0;
    if (pModal && pModal._hist) n++;
    if (sheet && sheet._hist) n++;
    if (drawer && drawer._hist) n++;
    return n;
  }
  function openHist(elx, kind) {
    if (!elx) return;
    elx._hist = pushHist({ bloomUi: kind });
  }
  /* 화면에서 닫을 때는 쌓아둔 히스토리를 한 칸 되돌려 정리한다 */
  function closeHist(elx) {
    if (!elx || !elx._hist) return;
    elx._hist = false;
    HIST.skip = true;
    stepBack();
  }
  function closeTopOverlay() {
    if (pModal && pModal.classList.contains('open')) { pModal._hist = false; closeModal(pModal); return true; }
    if (sheet && sheet.classList.contains('open')) { sheet._hist = false; closeSheet(); return true; }
    if (drawer && drawer.classList.contains('open')) { drawer._hist = false; closeDrawer(); return true; }
    return false;
  }
  /* 검색·카테고리로 들어간 보기 — 뒤로가기 한 번은 '전체'로 돌아오게 한다 */
  function syncViewHistory() {
    var deep = !!(state.q || state.tab !== 'all');
    if (deep && !HIST.view) {
      if (pushHist({ bloomView: 1 })) HIST.view = true;
    } else if (!deep && HIST.view) {
      HIST.view = false;
      if (!overlayCount()) { HIST.skip = true; stepBack(); }
    }
  }
  window.addEventListener('popstate', function () {
    if (HIST.skip) { HIST.skip = false; return; }
    if (closeTopOverlay()) return;
    if (HIST.view) { HIST.view = false; setTab('all'); }
  });

  /* ============================================================
     0. HEADER + REVEAL + TO TOP
     ============================================================ */
  var hd = $('#hd');
  var toTop = $('#toTop');
  var filterBar = $('#filterBar');
  var stickTop = 64;
  function measureStick() {
    if (!filterBar) return;
    var t = parseFloat(window.getComputedStyle(filterBar).top);
    if (!isNaN(t)) stickTop = t;
  }
  measureStick();
  window.addEventListener('resize', measureStick);
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    hd.classList.toggle('solid', y > 40);
    if (toTop) toTop.classList.toggle('on', y > 700);
    if (filterBar) {
      var top = filterBar.getBoundingClientRect().top;
      filterBar.classList.toggle('stuck', top <= stickTop + 1);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  window.addEventListener('resize', onScroll);

  /* ---- jump to the product list (mobile lands on the sticky search bar) ---- */
  function goToProducts() {
    var narrow = window.innerWidth <= 820;
    var target = narrow ? (filterBar || document.getElementById('products')) : document.getElementById('products');
    if (!target) return;
    var offset = narrow ? (stickTop + 2) : 86;
    var y = target.getBoundingClientRect().top + (window.scrollY || window.pageYOffset) - offset;
    window.scrollTo({ top: y > 0 ? y : 0, behavior: reduce ? 'auto' : 'smooth' });
  }
  if (toTop) toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });

  if ('IntersectionObserver' in window && !reduce) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); ro.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    $$('.rv').forEach(function (el) { ro.observe(el); });
  } else {
    $$('.rv').forEach(function (el) { el.classList.add('in'); });
  }

  /* active nav on scroll */
  var navLinks = $$('.hd-nav a[href^="#"]');
  var secs = navLinks.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  if ('IntersectionObserver' in window && navLinks.length) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var i = secs.indexOf(en.target);
        if (i < 0) return;
        navLinks.forEach(function (a, k) { a.classList.toggle('on', k === i); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(function (s) { if (s) so.observe(s); });
  }

  /* ============================================================
     1. DRAWER
     ============================================================ */
  var drawer = $('#drawer');
  var burger = $('#burger');
  function openDrawer() {
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lock');
    if (burger) burger.setAttribute('aria-expanded', 'true');
    openHist(drawer, 'drawer');
  }
  function closeDrawer() {
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lock');
    if (burger) burger.setAttribute('aria-expanded', 'false');
    closeHist(drawer);
  }
  if (burger) burger.addEventListener('click', openDrawer);
  var dClose = $('#drawerClose');
  if (dClose) dClose.addEventListener('click', closeDrawer);
  $$('#drawer nav a, .drawer-cta a').forEach(function (a) {
    a.addEventListener('click', function () { setTimeout(closeDrawer, 60); });
  });

  /* ============================================================
     2. CATALOG STATE
     ============================================================ */
  var state = { tab: 'all', sub: '', cat: '', q: '', limit: 36 };
  var PAGE = 36;

  var grid = $('#grid');
  var empty = $('#empty');
  var resText = $('#resText');
  var moreBtn = $('#moreBtn');
  var moreTxt = $('#moreTxt');
  var tabs = $$('.tab');
  var sideList = $('#csList');
  var subRow = $('#subRow');
  var catRow = $('#catRow');
  var q = $('#q');
  var searchBox = $('#searchBox');
  var TAB_LABEL = {
    all: '전체', new: '신제품', ceramic: '세라믹 상판', hamann: '주방가구 하드웨어'
  };

  var norm = function (s) { return (s || '').toLowerCase().replace(/\s+/g, ' '); };
  DATA.forEach(function (p) {
    p._h = norm([p.n, p.c, (p.cc || []).join(' '), p.s, p.g, p.d, p.m].join(' '));
    var ni = NEWIDS.indexOf(p.id);
    if (ni >= 0) p._nr = ni;
  });

  function countFor(k) {
    if (k === 'all') return DATA.length;
    if (k === 'new') return NEWIDS.length;
    return DATA.filter(function (p) { return p.k === k; }).length;
  }
  /* fill tab counts */
  tabs.forEach(function (t) {
    var k = t.getAttribute('data-filter');
    var n = t.querySelector('.n');
    if (n) n.textContent = countFor(k).toLocaleString('ko-KR');
  });

  function filtered() {
    var term = state.q ? norm(state.q) : '';
    if (term) return DATA.filter(function (p) { return p._h.indexOf(term) !== -1; });
    /* 신제품 — 새로 들어온 순서대로 */
    if (state.tab === 'new') {
      return DATA.filter(function (p) { return p._nr != null; })
        .sort(function (a, b) { return a._nr - b._nr; });
    }
    return DATA.filter(function (p) {
      if (state.tab !== 'all' && p.k !== state.tab) return false;
      if (state.sub && p.s !== state.sub) return false;
      if (state.cat && p.g !== state.cat) return false;
      return true;
    });
  }

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }

  function won(n) { return Number(n).toLocaleString('ko-KR') + '원'; }

  function card(p, idx) {
    var b = el('button', 'card' + (p.k !== 'hamann' ? ' paint' : ''));
    b.type = 'button';
    b.setAttribute('data-id', p.id);
    b.setAttribute('aria-label', p.n + ' 상세 보기');

    var ph = el('span', 'ph');
    var img = document.createElement('img');
    img.alt = p.n;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.src = p.img;
    img.addEventListener('load', function () { img.classList.add('loaded'); });
    if (img.complete) img.classList.add('loaded');
    ph.appendChild(img);
    if (p.k !== 'hamann') {
      ph.appendChild(el('span', 'bdg gold', '세라믹'));
    } else if (p.mark) {
      ph.appendChild(el('span', 'bdg', p.mark));
    }
    ph.appendChild(el('span', 'go', '자세히 보기'));
    b.appendChild(ph);

    var meta = el('span', 'meta');
    meta.appendChild(el('span', 'cat', p.k === 'hamann' ? p.s : (p.g || '')));
    meta.appendChild(el('span', 'nm', p.n));
    if (p.c) meta.appendChild(el('span', 'cd', p.c));
    else if (p.d) meta.appendChild(el('span', 'sub', p.d));
    var hasPrice = typeof p.price === 'number' && p.price > 0;
    meta.appendChild(el('span', 'pr' + (hasPrice ? '' : ' ask'), hasPrice ? won(p.price) : '가격 문의'));
    b.appendChild(meta);
    return b;
  }

  var rendered = 0;
  function render(reset) {
    var list = filtered();
    if (reset) {
      grid.innerHTML = '';
      rendered = 0;
      state.limit = PAGE;
    }
    var slice = list.slice(rendered, state.limit);
    var frag = document.createDocumentFragment();
    slice.forEach(function (p) { frag.appendChild(card(p)); });
    grid.appendChild(frag);
    rendered = Math.min(state.limit, list.length);

    /* result text */
    var label = state.q ? '검색 결과' : TAB_LABEL[state.tab] || '전체';
    var parts = [];
    if (state.sub && !state.q) parts.push(state.sub);
    if (state.cat && !state.q) parts.push(state.cat);
    resText.innerHTML = label + (parts.length ? ' · ' + parts.join(' · ') : '') +
      ' <b>' + list.length.toLocaleString('ko-KR') + '</b>종';
    empty.classList.toggle('on', list.length === 0);

    moreBtn.hidden = rendered >= list.length;
    if (!moreBtn.hidden) {
      moreTxt.textContent = (list.length - rendered).toLocaleString('ko-KR') + '종 더 보기';
    }
    /* announce for screen readers */
    resText.setAttribute('aria-live', 'polite');
  }

  function buildSubs() {
    subRow.innerHTML = '';
    var base = el('button', 'chip');
    base.type = 'button';
    base.setAttribute('data-sub', '');
    base.innerHTML = '전체 <b>' + DATA.filter(function (p) { return p.k === 'hamann'; }).length.toLocaleString('ko-KR') + '</b>';
    if (!state.sub) base.setAttribute('aria-pressed', 'true');
    base.addEventListener('click', function () { setSub(''); });
    subRow.appendChild(base);
    META.subs.forEach(function (s) {
      var c = el('button', 'chip');
      c.type = 'button';
      c.setAttribute('data-sub', s);
      c.innerHTML = s + ' <b>' + (META.subcount[s] || 0) + '</b>';
      if (state.sub === s) c.setAttribute('aria-pressed', 'true');
      c.addEventListener('click', function () { setSub(s); });
      subRow.appendChild(c);
    });
    /* keep the selected category in view after a re-render (mobile chips) */
    if (state.sub) {
      var act = null;
      $$('.chip', subRow).forEach(function (c) {
        if (c.getAttribute('data-sub') === state.sub) act = c;
      });
      if (act && subRow.scrollWidth > subRow.clientWidth + 4) {
        var r = act.getBoundingClientRect(), pr = subRow.getBoundingClientRect();
        subRow.scrollLeft += (r.left - pr.left) - 16;
      }
    }
  }

  function buildCats() {
    catRow.innerHTML = '';
    if (!state.sub) { catRow.hidden = true; return; }
    var cats = {};
    DATA.forEach(function (p) { if (p.s === state.sub) cats[p.g] = (cats[p.g] || 0) + 1; });
    var keys = Object.keys(cats).sort(function (a, b) { return cats[b] - cats[a]; });
    if (keys.length < 2) { catRow.hidden = true; return; }
    catRow.hidden = false;
    var all = el('button', 'chip');
    all.type = 'button';
    all.innerHTML = '전체';
    if (!state.cat) all.setAttribute('aria-pressed', 'true');
    all.addEventListener('click', function () { setCat(''); });
    catRow.appendChild(all);
    keys.forEach(function (k) {
      var c = el('button', 'chip');
      c.type = 'button';
      c.setAttribute('data-cat', k);
      c.innerHTML = k + ' <b>' + cats[k] + '</b>';
      if (state.cat === k) c.setAttribute('aria-pressed', 'true');
      c.addEventListener('click', function () { setCat(k); });
      catRow.appendChild(c);
    });
  }

  function syncChips() {
    $$('.chip', subRow).forEach(function (c) {
      c.setAttribute('aria-pressed', c.getAttribute('data-sub') === state.sub ? 'true' : 'false');
    });
    $$('.chip', catRow).forEach(function (c) {
      c.setAttribute('aria-pressed', state.cat && c.getAttribute('data-cat') === state.cat ? 'true' : 'false');
    });
  }

  function buildSide() {
    if (!sideList) return;
    sideList.innerHTML = '';

    var nw = el('button', 'srow snew');
    nw.type = 'button';
    nw.setAttribute('data-side', 'new');
    nw.innerHTML = '<span>신제품 <i class="nwtag">NEW</i></span><b>' +
      NEWIDS.length.toLocaleString('ko-KR') + '</b>';
    nw.addEventListener('click', function () { setTab('new'); });
    sideList.appendChild(nw);

    var all = el('button', 'srow');
    all.type = 'button';
    all.setAttribute('data-side', 'all');
    all.appendChild(el('span', null, '전체'));
    all.appendChild(el('b', null, DATA.length.toLocaleString('ko-KR')));
    all.addEventListener('click', function () { setTab('all'); });
    sideList.appendChild(all);

    var cer = el('button', 'srow');
    cer.type = 'button';
    cer.setAttribute('data-side', 'ceramic');
    cer.appendChild(el('span', null, '세라믹 상판'));
    cer.appendChild(el('b', null, countFor('ceramic').toLocaleString('ko-KR')));
    cer.addEventListener('click', function () { setTab('ceramic'); });
    sideList.appendChild(cer);

    var grp = el('button', 'cs-group');
    grp.type = 'button';
    grp.setAttribute('data-side', 'hamann');
    grp.appendChild(el('span', null, '주방가구 하드웨어'));
    grp.appendChild(el('b', null, countFor('hamann').toLocaleString('ko-KR')));
    grp.addEventListener('click', function () { setTab('hamann'); });
    sideList.appendChild(grp);

    META.subs.forEach(function (s) {
      var r = el('button', 'srow');
      r.type = 'button';
      r.setAttribute('data-side', 'sub');
      r.setAttribute('data-sub', s);
      r.appendChild(el('span', null, s));
      r.appendChild(el('b', null, String(META.subcount[s] || 0)));
      r.addEventListener('click', function () { pickSub(s); });
      sideList.appendChild(r);
    });
  }

  function pickSub(s) {
    if (state.tab !== 'hamann') setTab('hamann', { keepSub: true });
    setSub(s);
  }

  function syncSide() {
    if (!sideList) return;
    $$('[data-side]', sideList).forEach(function (r) {
      var k = r.getAttribute('data-side');
      var on = false;
      if (k === 'all') on = state.tab === 'all' && !state.q;
      else if (k === 'new') on = state.tab === 'new';
      else if (k === 'ceramic') on = state.tab === 'ceramic';
      else if (k === 'hamann') on = state.tab === 'hamann' && !state.sub && !state.cat;
      else if (k === 'sub') on = state.tab === 'hamann' && r.getAttribute('data-sub') === state.sub;
      r.setAttribute('aria-current', on ? 'true' : 'false');
    });
    var cur = $('[aria-current="true"]', sideList);
    if (cur && sideList.scrollHeight > sideList.clientHeight + 4) {
      var top = cur.offsetTop, h = cur.offsetHeight;
      var st = sideList.scrollTop, ch = sideList.clientHeight;
      if (top < st || top + h > st + ch) sideList.scrollTop = top - ch / 2 + h / 2;
    }
  }

  function setTab(k, opts) {
    state.tab = k;
    if (!opts || !opts.keepSub) { state.sub = ''; state.cat = ''; }
    clearQuery();
    tabs.forEach(function (t) {
      t.setAttribute('aria-selected', t.getAttribute('data-filter') === k ? 'true' : 'false');
    });
    /* chips only for the hamann collection */
    var showChips = (k === 'hamann');
    $('#chipwrap').hidden = !showChips;
    buildSubs();
    buildCats();
    syncSide();
    syncCatBtn();
    render(true);
    syncViewHistory();
  }
  function setSub(s) {
    state.sub = s; state.cat = '';
    clearQuery();
    buildSubs(); buildCats(); syncSide(); syncCatBtn(); render(true);
    syncViewHistory();
  }
  function setCat(c) {
    state.cat = c;
    clearQuery();
    syncChips(); syncCatBtn(); render(true);
    syncViewHistory();
  }

  tabs.forEach(function (t) {
    t.addEventListener('click', function () { setTab(t.getAttribute('data-filter')); });
  });
  moreBtn.addEventListener('click', function () {
    state.limit += PAGE;
    render(false);
  });

  /* ---- search: products bar + mobile hero field share one query ---- */
  var qHero = $('#qHero');
  var qfForm = $('#qfForm');

  function syncSearchInputs(v, from) {
    if (q && q !== from) q.value = v;
    if (qHero && qHero !== from) qHero.value = v;
    if (searchBox) searchBox.classList.toggle('filled', !!v);
    if (qfForm) qfForm.classList.toggle('filled', !!v);
  }

  function applyQuery(raw, from) {
    var v = (raw || '').trim();
    state.q = v;
    syncSearchInputs(v, from);
    if (v && state.tab !== 'all') {
      state.tab = 'all'; state.sub = ''; state.cat = '';
      tabs.forEach(function (t) { t.setAttribute('aria-selected', t.getAttribute('data-filter') === 'all' ? 'true' : 'false'); });
      buildSubs(); buildCats(); syncSide();
    }
    /* categories belong to browsing; hide the chip rows while a query is active */
    $('#chipwrap').hidden = v ? true : (state.tab !== 'hamann');
    syncCatBtn();
    render(true);
    syncViewHistory();
  }

  function clearQuery() {
    if (!state.q && !(q && q.value) && !(qHero && qHero.value)) return;
    state.q = '';
    syncSearchInputs('');
  }

  var qTimer = null;
  if (q) {
    q.addEventListener('input', function () {
      searchBox.classList.toggle('filled', !!q.value);
      clearTimeout(qTimer);
      qTimer = setTimeout(function () { applyQuery(q.value, q); }, 130);
    });
  }

  /* hero search: filter live as you type, but never move the page or drop the
     keyboard while typing — a Korean jamo like ㅅ has to be able to grow into
     수도. The page only jumps to the results on an explicit submit
     (Enter / the phone keyboard's search key / the 검색 button). */
  if (qHero) {
    var heroTimer = null;
    qHero.addEventListener('input', function () {
      if (qfForm) qfForm.classList.toggle('filled', !!qHero.value);
      clearTimeout(heroTimer);
      var v = qHero.value;
      heroTimer = setTimeout(function () { applyQuery(v, qHero); }, 250);
    });
    if (qfForm) qfForm.addEventListener('submit', function (e) {
      e.preventDefault();
      clearTimeout(heroTimer);
      applyQuery(qHero.value, qHero);
      if (document.activeElement === qHero) qHero.blur();
      requestAnimationFrame(function () { requestAnimationFrame(goToProducts); });
    });
  }

  var qClear = $('#qClear');
  if (qClear) qClear.addEventListener('click', function () {
    applyQuery('');
    if (q) q.focus();
  });

  /* ---- mobile category sheet ---- */
  var sheet = $('#catSheet');
  var sheetList = $('#sheetList');
  var catOpen = $('#catOpen');

  function buildSheet() {
    if (!sheetList) return;
    var list = sheetList;
    list.innerHTML = '';
    function row(label, count, current, onPick, cls) {
      var b = el('button', 'srow' + (cls ? ' ' + cls : ''));
      b.type = 'button';
      b.appendChild(el('span', null, label));
      if (count != null) b.appendChild(el('b', null, typeof count === 'number' ? count.toLocaleString('ko-KR') : count));
      b.setAttribute('aria-current', current ? 'true' : 'false');
      b.addEventListener('click', function () {
        onPick();
        closeSheet();
        goToProducts();
      });
      list.appendChild(b);
    }
    row('신제품', countFor('new'), state.tab === 'new', function () { setTab('new'); }, 'snew');
    row('세라믹 상판', countFor('ceramic'), state.tab === 'ceramic', function () { setTab('ceramic'); });
    var g = el('div', 'cs-group');
    g.appendChild(el('span', null, '주방가구 하드웨어'));
    g.appendChild(el('b', null, countFor('hamann').toLocaleString('ko-KR')));
    list.appendChild(g);
    row('전체', countFor('hamann'), state.tab === 'hamann' && !state.sub && !state.cat, function () { setTab('hamann'); });
    META.subs.forEach(function (s) {
      row(s, META.subcount[s] || 0, state.tab === 'hamann' && state.sub === s, function () { pickSub(s); });
    });
    var sc = $('#sheetCount');
    if (sc) sc.textContent = META.subs.length + '개 분류 · ' + DATA.length.toLocaleString('ko-KR') + '종';
  }

  function openSheet(opener) {
    if (!sheet) return;
    sheetOpener = opener || document.activeElement;
    buildSheet();
    sheet.classList.add('open');
    sheet.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lock');
    openHist(sheet, 'sheet');
    var f = $('#sheetClose');
    if (f) setTimeout(function () { f.focus({ preventScroll: true }); }, 80);
  }
  function closeSheet() {
    if (!sheet || !sheet.classList.contains('open')) return;
    sheet.classList.remove('open');
    sheet.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lock');
    if (sheetOpener && sheetOpener.focus) sheetOpener.focus({ preventScroll: true });
    sheetOpener = null;
    closeHist(sheet);
  }
  var sheetOpener = null;
  if (catOpen) catOpen.addEventListener('click', function () { openSheet(catOpen); });
  var qfAll = $('#qfAll');
  if (qfAll) qfAll.addEventListener('click', function () { openSheet(qfAll); });
  var sheetClose = $('#sheetClose');
  if (sheetClose) sheetClose.addEventListener('click', closeSheet);
  if (sheet) sheet.addEventListener('click', function (e) { if (e.target === sheet) closeSheet(); });

  /* mark the category button when a category is chosen */
  function syncCatBtn() {
    if (!catOpen) return;
    catOpen.classList.toggle('on', state.tab !== 'all');
  }

  /* jump links (hero / category cards / mobile quick chips) */
  $$('[data-jump]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var parts = a.getAttribute('data-jump').split('|');
      setTab(parts[0] || 'all');
      if (parts[1]) setSub(parts[1]);
      if (parts[2]) setCat(parts[2]);
      closeSheet();
      goToProducts();
    });
  });

  /* header search */
  var hdSearch = $('#hdSearch');
  if (hdSearch) hdSearch.addEventListener('click', function () {
    if (qHero && window.innerWidth <= 820) {
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      setTimeout(function () { qHero.focus({ preventScroll: true }); }, reduce ? 0 : 380);
      return;
    }
    goToProducts();
    setTimeout(function () { if (q) q.focus({ preventScroll: true }); }, reduce ? 0 : 620);
  });

  /* ============================================================
     3. MODALS
     ============================================================ */
  var lastFocus = null;
  function openModal(m) {
    lastFocus = document.activeElement;
    m.classList.add('open');
    m.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lock');
    openHist(m, 'modal');
    var f = m.querySelector('.modal-close');
    if (f) setTimeout(function () { f.focus(); }, 60);
  }
  function closeModal(m) {
    m.classList.remove('open');
    m.setAttribute('aria-hidden', 'true');
    if (!$('.modal.open')) document.body.classList.remove('lock');
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    closeHist(m);
  }
  $$('.modal').forEach(function (m) {
    m.addEventListener('click', function (e) { if (e.target === m) closeModal(m); });
    $$('[data-close]', m).forEach(function (b) {
      b.addEventListener('click', function () { closeModal(m); });
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var m = $('.modal.open');
      if (m) closeModal(m);
      closeSheet();
      if (drawer.classList.contains('open')) closeDrawer();
    }
    if (e.key === 'Tab') {
      var m2 = $('.modal.open') || $('.sheet.open');
      if (!m2) return;
      var f = $$('button, [href], input, select, textarea', m2).filter(function (el) { return el.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  var P = {};
  DATA.forEach(function (p) { P[p.id] = p; });
  var pModal = $('#pModal');
  var currentP = null;

  function fillProduct(p) {
    currentP = p;
    var wrap = $('#pImgWrap');
    wrap.className = 'modal-img' + (p.k !== 'hamann' ? ' paint' : '');
    var img = $('#pImg');
    img.src = p.img;
    img.alt = p.n;
    $('#pCrumb').textContent = p.k === 'hamann' ? (p.s + (p.g ? ' · ' + p.g : '')) : p.g;
    $('#pName').textContent = p.n;
    $('#pEn').textContent = p.m && p.m !== p.n ? p.m : '';
    var codes = (p.cc && p.cc.length ? p.cc : (p.c ? [p.c] : []));
    var cw = $('#pCodes');
    cw.innerHTML = '';
    codes.slice(0, 3).forEach(function (c) { cw.appendChild(el('span', null, c)); });
    cw.hidden = codes.length === 0;

    /* 판매가 — 부가세 포함 · 배송비 별도. 단가가 없는 품목은 '가격 문의' */
    var prBox = $('#pPrice');
    if (prBox) {
      var priced = typeof p.price === 'number' && p.price > 0;
      prBox.classList.toggle('ask', !priced);
      $('#pPriceVal').textContent = priced ? won(p.price) : '가격 문의';
      $('#pPriceNote').textContent = priced ? '부가세 포함 · 배송비 별도' : '정확한 금액은 견적 문의 시 안내해 드립니다';
    }

    /* 상세 사진이 있는 제품은 작은 사진을 눌러 크게 본다 */
    var gal = $('#pGal');
    if (gal) {
      gal.innerHTML = '';
      var shots = [p.img].concat(p.gal || []);
      shots.forEach(function (src, i) {
        var b = el('button', 'gth');
        b.type = 'button';
        b.setAttribute('aria-label', (i === 0 ? '대표 사진' : '상세 사진 ' + i) + ' 크게 보기');
        b.setAttribute('aria-current', i === 0 ? 'true' : 'false');
        var im = document.createElement('img');
        im.src = src;
        im.alt = '';
        im.loading = 'lazy';
        b.appendChild(im);
        b.addEventListener('click', function () {
          img.src = src;
          $$('.gth', gal).forEach(function (o) {
            o.setAttribute('aria-current', o === b ? 'true' : 'false');
          });
        });
        gal.appendChild(b);
      });
      gal.hidden = shots.length < 2;
    }
    $('#pDesc').textContent = p.d || '';
    $('#pDesc').hidden = !p.d;
    var pl = $('#pPoints');
    pl.innerHTML = '';
    (p.sm || []).forEach(function (s) { pl.appendChild(el('li', null, s)); });
    pl.hidden = !(p.sm && p.sm.length);
    var dl = $('#pSpec');
    dl.innerHTML = '';
    (p.sp || []).forEach(function (row) {
      var k = String(row[0]).replace(/^\s*\d+\s*[\.\)\]]\s*/, '').replace(/\s+/g, ' ').trim();
      if (!k) return;
      var d = el('div');
      d.appendChild(el('dt', null, k));
      d.appendChild(el('dd', null, row[1]));
      dl.appendChild(d);
    });
    dl.hidden = !(p.sp && p.sp.length);
    $('#pNote').textContent = p.k === 'hamann'
      ? '※ 정품입니다. 색상·사이즈는 제조사 사정에 따라 다를 수 있으며, 재고·납기는 견적 시 확인해 드립니다.'
      : '※ 사진은 실제 시공·제작 현장에서 촬영한 것입니다. 화면의 색은 모니터 환경에 따라 실물과 차이가 있을 수 있습니다.';

    /* '이 제품 선정하기'는 세라믹 상판에만 — 고른 상판을 사양 체크(check.html)로 넘긴다 */
    var pickBtn = $('#pPick');
    if (pickBtn) pickBtn.style.display = (p.k === 'ceramic') ? '' : 'none';
  }

  grid.addEventListener('click', function (e) {
    var c = e.target.closest('.card');
    if (!c) return;
    var p = P[c.getAttribute('data-id')];
    if (!p) return;
    fillProduct(p);
    openModal(pModal);
  });

  $('#pQuote').addEventListener('click', function () {
    if (!currentP) return;
    var p = currentP;
    var item = p.n + (p.c ? ' (' + p.c + ')' : '');
    $('#fItem').value = item;
    closeModal(pModal);
    var target = document.getElementById('quote');
    var jumped = false;
    function goQuote() {
      if (jumped) return;
      jumped = true;
      window.removeEventListener('popstate', goQuote);
      window.requestAnimationFrame(function () {
        target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      });
    }
    /* 모달을 닫으며 되돌린 히스토리가 스크롤 위치를 복원하므로, 그 복원 뒤에 이동한다 */
    window.addEventListener('popstate', goQuote);
    window.setTimeout(goQuote, 600);
    setTimeout(function () { $('#fMemo').focus({ preventScroll: true }); }, reduce ? 0 : 640);
  });

  /* '이 제품 선정하기' — 고른 세라믹 상판을 사양 체크(check.html)로 넘겨 이어서 고르게 한다 */
  var pickBtn2 = $('#pPick');
  if (pickBtn2) pickBtn2.addEventListener('click', function () {
    if (!currentP || currentP.k !== 'ceramic') return;
    var p = currentP;
    try {
      window.localStorage.setItem('bloom.pick.v1', JSON.stringify({
        mat: 'ceramic', name: p.n, code: p.c || '', group: p.g || '', at: Date.now()
      }));
    } catch (e) { }
    window.location.href = 'check.html?pick_ceramic=' + encodeURIComponent(p.n) + '#color-pick-card';
  });

  /* ============================================================
     4. QUOTE BUILDER
     ============================================================ */
  var form = $('#quoteForm');
  var phoneField = $('#phoneField');
  var result = $('#result');

  /* 카톡 오픈채팅방 · 메일 주소 */
  var KAKAO_ROOM = 'https://open.kakao.com/o/sFq6pM0i';
  var MAIL_TO = 'cnm3000@naver.com';

  /* ---------- 안내 토스트 ---------- */
  var toastEl = $('#shareToast');
  var toastTxt = $('#shareToastTxt');
  var toastTimer = null;
  function showToast(msg) {
    if (!toastEl || !toastTxt) return;
    toastTxt.textContent = msg;
    toastEl.hidden = false;
    window.requestAnimationFrame(function () {
      window.setTimeout(function () { toastEl.classList.add('on'); }, 10);
    });
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove('on');
      window.setTimeout(function () { toastEl.hidden = true; }, 320);
    }, 5200);
  }

  /* ---------- 클립보드 복사 (구형·카톡 인앱은 execCommand 폴백) ---------- */
  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    var ok = false;
    try {
      ta.select();
      ta.setSelectionRange(0, text.length);
      ok = document.execCommand('copy');
    } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function copyText(text, done) {
    function fallback() { done(legacyCopy(text)); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, fallback);
    } else fallback();
  }

  /* ---------- 메일 주소 만들기 ---------- */
  function mailHref(body, item) {
    return 'mailto:' + MAIL_TO + '?subject=' +
      encodeURIComponent('[블룸] 견적 문의 — ' + item) + '&body=' + encodeURIComponent(body);
  }

  /* ---------- 입력값으로 문의 문구 만들기 (연락처 9~11자리 검증) ---------- */
  function buildBody() {
    var phone = $('#fPhone').value.replace(/[^0-9]/g, '');
    var ok = phone.length >= 9 && phone.length <= 11;
    phoneField.classList.toggle('bad', !ok);
    if (!ok) { $('#fPhone').focus(); return null; }

    var item = $('#fItem').value.trim() || '아직 고르지 않음';
    var area = $('#fArea').value.trim() || '-';
    var memo = $('#fMemo').value.trim() || '-';
    var body = [
      '[블룸 견적 문의]',
      '· 품목: ' + item,
      '· 시공·납품 지역: ' + area,
      '· 연락처: ' + $('#fPhone').value.trim(),
      '· 문의 내용: ' + memo,
      '',
      '위 내용으로 방문 실측 및 견적 부탁드립니다.'
    ].join('\n');
    $('#msg').value = body;
    var smsEl = $('#smsBtn');
    if (smsEl) smsEl.href = 'sms:' + $('#fPhone').value.replace(/[^0-9]/g, '') + '?body=' + encodeURIComponent(body);
    result.classList.add('on');
    return { body: body, item: item };
  }

  function revealResult() {
    result.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  }

  /* ---------- 1단계 바로 보내기 ---------- */
  function sendQuote(ch) {
    /* 카톡은 클릭 순간 새 창을 먼저 열어야 팝업 차단에 걸리지 않는다 */
    var win = null;
    if (ch === 'kakao') {
      try { win = window.open('about:blank', '_blank'); } catch (err) { win = null; }
    }

    var q = buildBody();
    if (!q) {
      if (win) { try { win.close(); } catch (err) { } }
      return;
    }
    revealResult();

    if (ch === 'kakao') {
      if (win) {
        try {
          win.location.replace(KAKAO_ROOM);
          win.opener = null;
        } catch (err) { win = null; }
      }
      copyText(q.body, function (ok) {
        if (ok && win) showToast('문의 내용이 복사됐어요! 카톡방에 붙여넣기 후 전송해 주세요.');
        else if (ok) showToast('문의 내용이 복사됐어요! 아래 「카톡방 열기」를 눌러 붙여넣기 해 주세요.');
        else showToast('문구를 복사하지 못했어요. 아래 보낼 문구를 길게 눌러 복사해 주세요.');
      });
      return;
    }

    showToast('메일 앱에 문구가 채워졌어요. 그대로 전송해 주세요.');
    window.location.href = mailHref(q.body, q.item);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    sendQuote('kakao');
  });
  var smsSend = $('#smsSendBtn');
  if (smsSend) smsSend.addEventListener('click', function () { sendQuote('sms'); });
  var mailSend = $('#mailSendBtn');
  if (mailSend) mailSend.addEventListener('click', function () { sendQuote('mail'); });
  $('#fPhone').addEventListener('input', function () { phoneField.classList.remove('bad'); });

  $('#copyBtn').addEventListener('click', function () {
    var btn = this, t = btn.textContent;
    var text = $('#msg').value;
    if (!text) {
      var q = buildBody();
      if (!q) return;
      text = q.body;
      revealResult();
    }
    copyText(text, function (ok) {
      if (!ok) return;
      btn.textContent = '복사되었습니다';
      setTimeout(function () { btn.textContent = t; }, 1800);
    });
  });

  var copyAddr = $('#copyAddr');
  if (copyAddr) copyAddr.addEventListener('click', function () {
    var btn = this, t = btn.textContent;
    var text = '(51132) 경남 창원시 의창구 동읍 동읍로19번길 14 (주)블룸';
    function done() { btn.textContent = '복사되었습니다'; setTimeout(function () { btn.textContent = t; }, 1800); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { });
    } else {
      var ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { }
      document.body.removeChild(ta);
    }
  });

  /* ============================================================
     5. INIT
     ============================================================ */
  var yr = $('#year');
  if (yr) yr.textContent = new Date().getFullYear();

  buildSide();

  /* mobile quick find: category total */
  var qfAllN = $('#qfAllN');
  if (qfAllN) qfAllN.textContent = META.subs.length;

  /* legacy site photos (hero) */
  $$('[data-old]').forEach(function (im) {
    var src = (window.IMG_OLD || {})[im.getAttribute('data-old')];
    if (src) im.src = src;
  });

  /* 홈페이지 밖(사양 체크)에서 넘어온 딥링크 — ?v=ceramic#products 이면 세라믹 탭으로 바로 연다 */
  var DEEP_TABS = { all: 1, new: 1, ceramic: 1, hamann: 1 };
  var deep = '';
  try { deep = (new URLSearchParams(window.location.search)).get('v') || ''; } catch (e) { deep = ''; }
  setTab(DEEP_TABS[deep] ? deep : 'all');
})();
