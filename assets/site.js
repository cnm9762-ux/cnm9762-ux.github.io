/* ============================================================
   (주)블룸 — site script
   no external requests · all data stays in the page
   ============================================================ */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var DATA = window.CATALOG || [];
  var META = window.CATALOG_META || { subs: [], subcount: {} };

  /* ============================================================
     0. HEADER + REVEAL + TO TOP
     ============================================================ */
  var hd = $('#hd');
  var toTop = $('#toTop');
  var filterBar = $('#filterBar');
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    hd.classList.toggle('solid', y > 40);
    if (toTop) toTop.classList.toggle('on', y > 700);
    if (filterBar) {
      var top = filterBar.getBoundingClientRect().top;
      filterBar.classList.toggle('stuck', top <= 1);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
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
  }
  function closeDrawer() {
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lock');
    if (burger) burger.setAttribute('aria-expanded', 'false');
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
    all: '전체', ceramic: '세라믹 상판', hamann: '주방가구 하드웨어'
  };

  var norm = function (s) { return (s || '').toLowerCase().replace(/\s+/g, ' '); };
  DATA.forEach(function (p) {
    p._h = norm([p.n, p.c, (p.cc || []).join(' '), p.s, p.g, p.d, p.m].join(' '));
  });

  function countFor(k) {
    if (k === 'all') return DATA.length;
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
    return DATA.filter(function (p) {
      if (term) return p._h.indexOf(term) !== -1;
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
    tabs.forEach(function (t) {
      t.setAttribute('aria-selected', t.getAttribute('data-filter') === k ? 'true' : 'false');
    });
    /* chips only for the hamann collection */
    var showChips = (k === 'hamann');
    $('#chipwrap').hidden = !showChips;
    buildSubs();
    buildCats();
    syncSide();
    render(true);
  }
  function setSub(s) {
    state.sub = s; state.cat = '';
    buildSubs(); buildCats(); syncSide(); render(true);
  }
  function setCat(c) {
    state.cat = c;
    syncChips(); render(true);
  }

  tabs.forEach(function (t) {
    t.addEventListener('click', function () { setTab(t.getAttribute('data-filter')); });
  });
  moreBtn.addEventListener('click', function () {
    state.limit += PAGE;
    render(false);
  });

  var qTimer = null;
  if (q) {
    q.addEventListener('input', function () {
      searchBox.classList.toggle('filled', !!q.value);
      clearTimeout(qTimer);
      qTimer = setTimeout(function () {
        var v = q.value.trim();
        state.q = v;
        if (v && state.tab !== 'all') {
          state.tab = 'all'; state.sub = ''; state.cat = '';
          tabs.forEach(function (t) { t.setAttribute('aria-selected', t.getAttribute('data-filter') === 'all' ? 'true' : 'false'); });
          $('#chipwrap').hidden = false;
          buildSubs(); buildCats(); syncSide();
        }
        render(true);
      }, 130);
    });
  }
  var qClear = $('#qClear');
  if (qClear) qClear.addEventListener('click', function () {
    q.value = ''; state.q = ''; searchBox.classList.remove('filled'); render(true); q.focus();
  });

  /* jump links (hero / category cards) */
  $$('[data-jump]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var parts = a.getAttribute('data-jump').split('|');
      setTab(parts[0] || 'all');
      if (parts[1]) setSub(parts[1]);
      if (parts[2]) setCat(parts[2]);
      var target = document.getElementById('products');
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      }
    });
  });

  /* header search */
  var hdSearch = $('#hdSearch');
  if (hdSearch) hdSearch.addEventListener('click', function () {
    document.getElementById('products').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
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
    var f = m.querySelector('.modal-close');
    if (f) setTimeout(function () { f.focus(); }, 60);
  }
  function closeModal(m) {
    m.classList.remove('open');
    m.setAttribute('aria-hidden', 'true');
    if (!$('.modal.open')) document.body.classList.remove('lock');
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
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
      if (drawer.classList.contains('open')) closeDrawer();
    }
    if (e.key === 'Tab') {
      var m2 = $('.modal.open');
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
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    setTimeout(function () { $('#fMemo').focus({ preventScroll: true }); }, reduce ? 0 : 640);
  });

  /* ============================================================
     4. QUOTE BUILDER
     ============================================================ */
  var form = $('#quoteForm');
  var phoneField = $('#phoneField');
  var result = $('#result');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var phone = $('#fPhone').value.replace(/[^0-9]/g, '');
    var ok = phone.length >= 9 && phone.length <= 11;
    phoneField.classList.toggle('bad', !ok);
    if (!ok) { $('#fPhone').focus(); return; }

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
    var enc = encodeURIComponent(body);
    $('#smsBtn').href = 'sms:01097623000?body=' + enc;
    $('#mailBtn').href = 'mailto:cnm3000@naver.com?subject=' +
      encodeURIComponent('[블룸] 견적 문의 — ' + item) + '&body=' + enc;
    result.classList.add('on');
    result.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  });
  $('#fPhone').addEventListener('input', function () { phoneField.classList.remove('bad'); });

  $('#copyBtn').addEventListener('click', function () {
    var btn = this, t = btn.textContent;
    var text = $('#msg').value;
    function done() { btn.textContent = '복사되었습니다'; setTimeout(function () { btn.textContent = t; }, 1800); }
    function fallback() {
      var ta = $('#msg'); ta.select();
      try { document.execCommand('copy'); done(); } catch (err) { }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else fallback();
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

  /* legacy site photos (hero) */
  $$('[data-old]').forEach(function (im) {
    var src = (window.IMG_OLD || {})[im.getAttribute('data-old')];
    if (src) im.src = src;
  });

  setTab('all');
})();
