/* ============================================================
   (주)블룸 — site script v2
   3 소재 쇼룸(도어 · 인조대리석 · 세라믹) + 컬러 보드
   보조 영역: 주방 하드웨어 1,492종
   no external requests · all data stays in the page
   ============================================================ */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var norm = function (s) { return (s || '').toLowerCase().replace(/\s+/g, ' '); };
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  /* 스프라이트 시트 한 칸(sp=[열,행,전체열,전체행]) 또는 단일 사진을 배경으로 채운다 */
  function paint(elx, src, sp, fit) {
    if (!elx) return;
    elx.style.backgroundImage = 'url("' + src + '")';
    if (sp && sp.length === 4) {
      elx.style.backgroundSize = (sp[2] * 100) + '% ' + (sp[3] * 100) + '%';
      elx.style.backgroundPosition =
        (sp[2] > 1 ? (sp[0] / (sp[2] - 1)) * 100 : 0) + '% ' +
        (sp[3] > 1 ? (sp[1] / (sp[3] - 1)) * 100 : 0) + '%';
      elx.style.backgroundRepeat = 'no-repeat';
      elx.classList.add('spr');
    } else {
      elx.style.backgroundSize = fit || 'contain';
      elx.style.backgroundPosition = 'center';
      elx.style.backgroundRepeat = 'no-repeat';
      elx.classList.add('plain');
    }
  }

  /* ============================================================
     DATA
     ============================================================ */
  var ALL = window.CATALOG || [];
  var EXTRA = window.CATALOG_MATERIALS || [];
  var META = window.CATALOG_META || { subs: [], subcount: {} };
  var NEWIDS = window.CATALOG_NEW || [];

  var MATS = ALL.filter(function (p) { return p.k === 'ceramic'; }).concat(EXTRA);
  var HW = ALL.filter(function (p) { return p.k === 'hamann'; });

  MATS.forEach(function (p) {
    if (p.k === 'ceramic' && p.g && p.g.indexOf(' · ') > -1) {
      p._g = p.g.split(' · ').pop().trim();
    } else {
      p._g = p.g || '';
    }
    p._h = norm([p.n, p.c, p.s, p.g, p.d, p.mat].join(' '));
  });
  HW.forEach(function (p) {
    p._h = norm([p.n, p.c, (p.cc || []).join(' '), p.s, p.g, p.d, p.m].join(' '));
    var ni = NEWIDS.indexOf(p.id);
    if (ni >= 0) p._nr = ni;
  });

  var P = {};
  MATS.concat(HW).forEach(function (p) { P[p.id] = p; });

  var MAT_LABEL = { door: '도어', himacs: '인조대리석', ceramic: '세라믹' };
  var MAT_SOURCE = { door: '한솔 스토리보드', himacs: 'LX 하이막스', ceramic: '블룸 직접 시공' };

  /* ============================================================
     HISTORY — 폰 뒤로가기 처리 (모달·드로어)
     ============================================================ */
  var HIST = { ok: true, skip: false };
  function pushHist(st) {
    if (!HIST.ok) return false;
    try { history.pushState(st, ''); return true; }
    catch (e) { HIST.ok = false; return false; }
  }
  function stepBack() { try { history.back(); } catch (e) { HIST.ok = false; } }
  function openHist(e, kind) { if (e) e._hist = pushHist({ bloomUi: kind }); }
  function closeHist(e) {
    if (!e || !e._hist) return;
    e._hist = false; HIST.skip = true; stepBack();
  }

  /* ============================================================
     0. HEADER + REVEAL + TO TOP
     ============================================================ */
  var hd = $('#hd');
  var toTop = $('#toTop');
  var filterBar = $('#filterBar');
  var stickTop = 64;
  window.addEventListener('scroll', function () {
    var y = window.scrollY || window.pageYOffset;
    if (hd) hd.classList.toggle('solid', y > 40);
    if (toTop) toTop.classList.toggle('on', y > 700);
  }, { passive: true });

  if ('IntersectionObserver' in window && !reduce) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); ro.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    $$('.rv').forEach(function (e) { ro.observe(e); });
  } else {
    $$('.rv').forEach(function (e) { e.classList.add('in'); });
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

  function scrollToSec(id) {
    var t = document.getElementById(id);
    if (!t) return;
    var y = t.getBoundingClientRect().top + (window.scrollY || window.pageYOffset) - 70;
    window.scrollTo({ top: y > 0 ? y : 0, behavior: reduce ? 'auto' : 'smooth' });
  }
  function goToProducts() {
    var narrow = window.innerWidth <= 820;
    var target = narrow ? (filterBar || document.getElementById('products')) : document.getElementById('products');
    if (!target) return;
    var offset = narrow ? 62 : 80;
    var y = target.getBoundingClientRect().top + (window.scrollY || window.pageYOffset) - offset;
    window.scrollTo({ top: y > 0 ? y : 0, behavior: reduce ? 'auto' : 'smooth' });
  }
  if (toTop) toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });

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
     2. COLOR BOARD (도어 · 인조대리석 · 세라믹)
     ============================================================ */
  var PAGE = 60;
  var mState = { tab: 'door', sub: '', q: '', limit: PAGE };
  var grid = $('#grid');
  var empty = $('#empty');
  var resText = $('#resText');
  var moreBtn = $('#moreBtn');
  var moreTxt = $('#moreTxt');
  var subRow = $('#subRow');
  var q = $('#q');
  var qHero = $('#qHero');
  var searchBox = $('#searchBox');
  var qfForm = $('#qfForm');
  var mTabs = $$('.mtab');

  var SUBDEF = {
    door: [['', '전체'], ['시그니처', '시그니처'], ['스페셜', '스페셜'], ['엔트리', '엔트리'], ['LPM', 'LPM'], ['틴타', '틴타']],
    himacs: [['', '전체'], ['오로라', '오로라'], ['그라빌라', '그라빌라'], ['칼라카타', '칼라카타'], ['그라나이트&콘크리트', '그라나이트&콘크리트']],
    ceramic: [['', '전체'], ['화이트·마블', '화이트·마블'], ['베이지·트레버틴', '베이지·트레버틴'], ['그레이·블랙', '그레이·블랙'], ['포인트·판도라', '포인트·판도라']]
  };

  function matList(t) { return MATS.filter(function (p) { return p.k === t; }); }
  function inSub(p, sub) {
    if (!sub) return true;
    if (p.k === 'door' && sub === 'LPM') return p.mat === 'LPM';
    return p._g === sub;
  }
  function subCount(mat, sub) {
    return matList(mat).filter(function (p) { return inSub(p, sub); }).length;
  }
  function matFiltered() {
    var term = mState.q ? norm(mState.q) : '';
    if (term) return MATS.filter(function (p) { return p._h.indexOf(term) !== -1; });
    return matList(mState.tab).filter(function (p) { return inSub(p, mState.sub); });
  }

  function buildSubs() {
    subRow.innerHTML = '';
    var defs = SUBDEF[mState.tab] || [['', '전체']];
    defs.forEach(function (d) {
      var c = el('button', 'subchip');
      c.type = 'button';
      c.setAttribute('data-sub', d[0]);
      var n = subCount(mState.tab, d[0]);
      c.innerHTML = d[1] + ' <b>' + n.toLocaleString('ko-KR') + '</b>';
      if ((mState.sub || '') === d[0]) c.setAttribute('aria-pressed', 'true');
      c.addEventListener('click', function () { setSub(d[0]); });
      subRow.appendChild(c);
    });
  }

  function swatch(p) {
    var b = el('button', 'csw');
    b.type = 'button';
    b.setAttribute('data-id', p.id);
    b.setAttribute('aria-label', p.n + ' 상세 보기');
    var ph = el('span', 'csw-ph');
    var pic = el('span', 'csw-im');
    pic.setAttribute('role', 'img');
    pic.setAttribute('aria-label', p.n);
    paint(pic, p.img, p.spr, 'cover');
    ph.appendChild(pic);
    if (p.k === 'door' && p._g) ph.appendChild(el('span', 'csw-b', p._g));
    b.appendChild(ph);
    var meta = el('span', 'csw-meta');
    meta.appendChild(el('span', 'csw-nm', p.n));
    if (p.c) meta.appendChild(el('span', 'csw-cd', p.c));
    b.appendChild(meta);
    return b;
  }

  var mRendered = 0;
  function renderBoard(reset) {
    var list = matFiltered();
    if (reset) { grid.innerHTML = ''; mRendered = 0; mState.limit = PAGE; }
    var slice = list.slice(mRendered, mState.limit);
    var frag = document.createDocumentFragment();
    slice.forEach(function (p) { frag.appendChild(swatch(p)); });
    grid.appendChild(frag);
    mRendered = Math.min(mState.limit, list.length);

    var parts = [];
    if (mState.q) parts.push('검색 결과');
    else {
      parts.push(MAT_LABEL[mState.tab]);
      if (mState.sub) parts.push(mState.sub === 'LPM' ? 'LPM' : mState.sub);
    }
    resText.innerHTML = parts.join(' · ') + ' <b>' + list.length.toLocaleString('ko-KR') + '</b>종';
    empty.classList.toggle('on', list.length === 0);
    moreBtn.hidden = mRendered >= list.length;
    if (!moreBtn.hidden) moreTxt.textContent = (list.length - mRendered).toLocaleString('ko-KR') + '종 더 보기';
    resText.setAttribute('aria-live', 'polite');
  }

  function syncMats() {
    mTabs.forEach(function (t) {
      t.setAttribute('aria-selected', t.getAttribute('data-mat') === mState.tab ? 'true' : 'false');
    });
    var c = mTabs.filter(function (t) { return t.getAttribute('data-mat') === mState.tab; })[0];
    if (c) {
      var n = c.querySelector('.mt-c');
      if (n) n.textContent = matList(mState.tab).length.toLocaleString('ko-KR');
    }
  }
  function setMat(k, opts) {
    mState.tab = k;
    mState.sub = '';
    clearQuery();
    syncMats();
    buildSubs();
    renderBoard(true);
    if (opts && opts.scroll) goToProducts();
  }
  function setSub(s) {
    mState.sub = s;
    clearQuery();
    buildSubs();
    renderBoard(true);
  }

  mTabs.forEach(function (t) {
    t.addEventListener('click', function () { setMat(t.getAttribute('data-mat')); });
  });
  moreBtn.addEventListener('click', function () { mState.limit += PAGE; renderBoard(false); });

  /* search — hero field and board field share one query (materials) */
  function syncSearchInputs(v, from) {
    if (q && q !== from) q.value = v;
    if (qHero && qHero !== from) qHero.value = v;
    if (searchBox) searchBox.classList.toggle('filled', !!v);
    if (qfForm) qfForm.classList.toggle('filled', !!v);
  }
  function applyQuery(raw, from) {
    var v = (raw || '').trim();
    mState.q = v;
    syncSearchInputs(v, from);
    renderBoard(true);
  }
  function clearQuery() {
    if (!mState.q && !(q && q.value) && !(qHero && qHero.value)) return;
    mState.q = '';
    syncSearchInputs('');
  }
  var qTimer = null;
  if (q) q.addEventListener('input', function () {
    searchBox.classList.toggle('filled', !!q.value);
    clearTimeout(qTimer);
    qTimer = setTimeout(function () { applyQuery(q.value, q); }, 130);
  });
  if (qHero) {
    var hTimer = null;
    qHero.addEventListener('input', function () {
      if (qfForm) qfForm.classList.toggle('filled', !!qHero.value);
      clearTimeout(hTimer);
      var v = qHero.value;
      hTimer = setTimeout(function () { applyQuery(v, qHero); }, 250);
    });
    if (qfForm) qfForm.addEventListener('submit', function (e) {
      e.preventDefault();
      clearTimeout(hTimer);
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

  /* ============================================================
     3. HARDWARE (보조 영역)
     ============================================================ */
  var hwState = { tab: 'all', sub: '', cat: '', q: '', limit: 36 };
  var hwGrid = $('#hwGrid');
  var hwEmpty = $('#hwEmpty');
  var hwRes = $('#hwResText');
  var hwMore = $('#hwMore');
  var hwMoreTxt = $('#hwMoreTxt');
  var hwSubRow = $('#hwSubRow');
  var hwCatRow = $('#hwCatRow');
  var hwQ = $('#hwQ');
  var hwBuilt = false;
  var hwBody = $('#hwBody');
  var hwToggle = $('#hwToggle');

  function hwFiltered() {
    var term = hwState.q ? norm(hwState.q) : '';
    if (term) return HW.filter(function (p) { return p._h.indexOf(term) !== -1; });
    if (hwState.tab === 'new') {
      return HW.filter(function (p) { return p._nr != null; })
        .sort(function (a, b) { return a._nr - b._nr; });
    }
    return HW.filter(function (p) {
      if (hwState.sub && p.s !== hwState.sub) return false;
      if (hwState.cat && p.g !== hwState.cat) return false;
      return true;
    });
  }

  function card(p) {
    var b = el('button', 'card');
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
    if (p.mark) ph.appendChild(el('span', 'bdg', p.mark));
    ph.appendChild(el('span', 'go', '자세히 보기'));
    b.appendChild(ph);
    var meta = el('span', 'meta');
    meta.appendChild(el('span', 'cat', p.s));
    meta.appendChild(el('span', 'nm', p.n));
    if (p.c) meta.appendChild(el('span', 'cd', p.c));
    b.appendChild(meta);
    return b;
  }

  var hwRendered = 0;
  function renderHW(reset) {
    var list = hwFiltered();
    if (reset) { hwGrid.innerHTML = ''; hwRendered = 0; hwState.limit = 36; }
    var slice = list.slice(hwRendered, hwState.limit);
    var frag = document.createDocumentFragment();
    slice.forEach(function (p) { frag.appendChild(card(p)); });
    hwGrid.appendChild(frag);
    hwRendered = Math.min(hwState.limit, list.length);

    var label = hwState.q ? '검색 결과' : (hwState.tab === 'new' ? '신제품' : '주방 하드웨어');
    var parts = [];
    if (hwState.sub && !hwState.q) parts.push(hwState.sub);
    if (hwState.cat && !hwState.q) parts.push(hwState.cat);
    hwRes.innerHTML = label + (parts.length ? ' · ' + parts.join(' · ') : '') +
      ' <b>' + list.length.toLocaleString('ko-KR') + '</b>종';
    hwEmpty.classList.toggle('on', list.length === 0);
    hwMore.hidden = hwRendered >= list.length;
    if (!hwMore.hidden) hwMoreTxt.textContent = (list.length - hwRendered).toLocaleString('ko-KR') + '종 더 보기';
  }

  function buildHWSubs() {
    hwSubRow.innerHTML = '';
    var base = el('button', 'chip');
    base.type = 'button';
    base.setAttribute('data-sub', '');
    base.innerHTML = '전체 <b>' + HW.length.toLocaleString('ko-KR') + '</b>';
    if (!hwState.sub) base.setAttribute('aria-pressed', 'true');
    base.addEventListener('click', function () { setHWSub(''); });
    hwSubRow.appendChild(base);
    META.subs.forEach(function (s) {
      var c = el('button', 'chip');
      c.type = 'button';
      c.setAttribute('data-sub', s);
      c.innerHTML = s + ' <b>' + (META.subcount[s] || 0) + '</b>';
      if (hwState.sub === s) c.setAttribute('aria-pressed', 'true');
      c.addEventListener('click', function () { setHWSub(s); });
      hwSubRow.appendChild(c);
    });
    if (hwState.sub) {
      var act = null;
      $$('.chip', hwSubRow).forEach(function (c) {
        if (c.getAttribute('data-sub') === hwState.sub) act = c;
      });
      if (act && hwSubRow.scrollWidth > hwSubRow.clientWidth + 4) {
        var r = act.getBoundingClientRect(), pr = hwSubRow.getBoundingClientRect();
        hwSubRow.scrollLeft += (r.left - pr.left) - 16;
      }
    }
  }
  function buildHWCats() {
    hwCatRow.innerHTML = '';
    if (!hwState.sub) { hwCatRow.hidden = true; return; }
    var cats = {};
    HW.forEach(function (p) { if (p.s === hwState.sub) cats[p.g] = (cats[p.g] || 0) + 1; });
    var keys = Object.keys(cats).sort(function (a, b) { return cats[b] - cats[a]; });
    if (keys.length < 2) { hwCatRow.hidden = true; return; }
    hwCatRow.hidden = false;
    var all = el('button', 'chip');
    all.type = 'button';
    all.innerHTML = '전체';
    if (!hwState.cat) all.setAttribute('aria-pressed', 'true');
    all.addEventListener('click', function () { hwState.cat = ''; buildHWCats(); renderHW(true); });
    hwCatRow.appendChild(all);
    keys.forEach(function (k) {
      var c = el('button', 'chip');
      c.type = 'button';
      c.innerHTML = k + ' <b>' + cats[k] + '</b>';
      if (hwState.cat === k) c.setAttribute('aria-pressed', 'true');
      c.addEventListener('click', function () { hwState.cat = k; buildHWCats(); renderHW(true); });
      hwCatRow.appendChild(c);
    });
  }
  function setHWTab(k) {
    hwState.tab = k; hwState.sub = ''; hwState.cat = '';
    clearHWQuery();
    $$('[data-hw-tab]').forEach(function (t) {
      t.setAttribute('aria-selected', t.getAttribute('data-hw-tab') === k ? 'true' : 'false');
    });
    $('#chipwrap').hidden = k !== 'all';
    buildHWSubs(); buildHWCats(); renderHW(true);
  }
  function setHWSub(s) {
    hwState.sub = s; hwState.cat = '';
    clearHWQuery();
    buildHWSubs(); buildHWCats(); renderHW(true);
  }
  function clearHWQuery() {
    hwState.q = '';
    if (hwQ) hwQ.value = '';
    var b = $('#hwSearchBox');
    if (b) b.classList.remove('filled');
  }
  function hwBuild() {
    if (hwBuilt) return;
    hwBuilt = true;
    $$('[data-hw-tab]').forEach(function (t) {
      t.addEventListener('click', function () { setHWTab(t.getAttribute('data-hw-tab')); });
    });
    hwMore.addEventListener('click', function () { hwState.limit += 36; renderHW(false); });
    if (hwQ) {
      var t = null;
      hwQ.addEventListener('input', function () {
        var b = $('#hwSearchBox');
        if (b) b.classList.toggle('filled', !!hwQ.value);
        clearTimeout(t);
        t = setTimeout(function () { hwState.q = hwQ.value.trim(); renderHW(true); }, 140);
      });
    }
    var hwClear = $('#hwQClear');
    if (hwClear) hwClear.addEventListener('click', function () { clearHWQuery(); renderHW(true); if (hwQ) hwQ.focus(); });
    var nw = $('[data-hw-tab="new"] .n');
    if (nw) nw.textContent = NEWIDS.length.toLocaleString('ko-KR');
    var al = $('[data-hw-tab="all"] .n');
    if (al) al.textContent = HW.length.toLocaleString('ko-KR');
    buildHWSubs(); buildHWCats(); renderHW(true);
  }
  function openHW(scroll) {
    if (!hwBody) return;
    if (hwBody.hidden) {
      hwBody.hidden = false;
      hwToggle.setAttribute('aria-expanded', 'true');
      hwToggle.classList.add('open');
      var t = hwToggle.querySelector('.hw-arrow-t');
      if (t) t.textContent = '접기';
      hwBuild();
    }
    if (scroll) {
      var y = hwToggle.getBoundingClientRect().top + (window.scrollY || window.pageYOffset) - 70;
      window.scrollTo({ top: y > 0 ? y : 0, behavior: reduce ? 'auto' : 'smooth' });
    }
  }
  if (hwToggle) hwToggle.addEventListener('click', function () {
    if (hwBody.hidden) { openHW(false); return; }
    hwBody.hidden = true;
    hwToggle.setAttribute('aria-expanded', 'false');
    hwToggle.classList.remove('open');
    var t = hwToggle.querySelector('.hw-arrow-t');
    if (t) t.textContent = '펼쳐보기';
  });

  /* ============================================================
     4. JUMP LINKS (hero chips · showroom cards)
     ============================================================ */
  $$('[data-jump]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var parts = a.getAttribute('data-jump').split('|');
      var k = parts[0] || 'door';
      if (k === 'hamann' || k === 'new' || k === 'all') {
        openHW(true);
        if (k === 'hamann') { setHWTab('all'); if (parts[1]) setHWSub(parts[1]); }
        else setHWTab(k);
        return;
      }
      setMat(k, { scroll: true });
    });
  });
  $$('[data-hw]').forEach(function (a) {
    a.addEventListener('click', function () { openHW(true); });
  });

  /* 메뉴 '04 부품소개' → 메뉴를 닫고 하드웨어 패널을 펼친 뒤 그 자리로 이동 */
  $$('[data-hw-link]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      if (drawer && drawer.classList.contains('open')) closeDrawer();
      setTimeout(function () { openHW(true); }, reduce ? 0 : 420);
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
     5. MODAL
     ============================================================ */
  var lastFocus = null;
  var pModal = $('#pModal');
  var currentP = null;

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
      if (drawer.classList.contains('open')) closeDrawer();
    }
    if (e.key === 'Tab') {
      var m2 = $('.modal.open');
      if (!m2) return;
      var f = $$('button, [href], input, select, textarea', m2).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  window.addEventListener('popstate', function () {
    if (HIST.skip) { HIST.skip = false; return; }
    var m = $('.modal.open');
    if (m) { m._hist = false; closeModal(m); return; }
    if (drawer.classList.contains('open')) { drawer._hist = false; closeDrawer(); }
  });

  function crumbFor(p) {
    if (p.k === 'door') return '한솔 스토리보드 · ' + (p._g || '');
    if (p.k === 'himacs') return 'LX 하이막스 · ' + (p._g || '');
    if (p.k === 'ceramic') return p.g || '세라믹 상판';
    return p.s + (p.g ? ' · ' + p.g : '');
  }
  function noteFor(p) {
    if (p.k === 'door') return '※ 한솔홈데코 스토리보드 정품입니다. 색상·사이즈는 제조사 사정에 따라 다를 수 있으며, 재고·납기·단가는 견적 시 확인해 드립니다.';
    if (p.k === 'himacs') return '※ LX 하우시스 하이막스 정품입니다. 화면의 색은 모니터 환경에 따라 실물과 차이가 있을 수 있으니, 실물 샘플로 확인해 드립니다.';
    if (p.k === 'ceramic') return '※ 사진은 실제 시공·제작 현장에서 촬영한 것입니다. 화면의 색은 모니터 환경에 따라 실물과 차이가 있을 수 있습니다.';
    return '※ 정품입니다. 색상·사이즈는 제조사 사정에 따라 다를 수 있으며, 재고·납기는 견적 시 확인해 드립니다.';
  }

  function fillProduct(p) {
    currentP = p;
    var wrap = $('#pImgWrap');
    wrap.className = 'modal-img' + (p.k === 'ceramic' ? ' paint' : '');
    var img = $('#pImg');
    img.setAttribute('aria-label', p.n);
    paint(img, p.img, p.spr, 'contain');
    $('#pCrumb').textContent = crumbFor(p);
    $('#pName').textContent = p.n;
    $('#pEn').textContent = p.m && p.m !== p.n ? p.m : '';
    var codes = (p.cc && p.cc.length ? p.cc : (p.c ? [p.c] : []));
    var cw = $('#pCodes');
    cw.innerHTML = '';
    codes.slice(0, 3).forEach(function (c) { cw.appendChild(el('span', null, c)); });
    cw.hidden = codes.length === 0;

    var gal = $('#pGal');
    if (gal) {
      gal.innerHTML = '';
      var shots = [{ src: p.img, spr: p.spr }].concat(p.gal || []);
      shots.forEach(function (shot, i) {
        var b = el('button', 'gth');
        b.type = 'button';
        b.setAttribute('aria-label', (i === 0 ? '대표 사진' : '시공 사진 ' + i) + ' 크게 보기');
        b.setAttribute('aria-current', i === 0 ? 'true' : 'false');
        var im = el('span', 'gth-im');
        paint(im, shot.src, shot.spr, 'cover');
        b.appendChild(im);
        b.addEventListener('click', function () {
          paint(img, shot.src, shot.spr, 'contain');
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
    $('#pNote').textContent = noteFor(p);

    /* '이 제품 선정하기' — 도어·인조대리석·세라믹만 (하드웨어는 사양 체크에 없음) */
    var pickBtn = $('#pPick');
    if (pickBtn) {
      var canPick = (p.k === 'door' || p.k === 'himacs' || p.k === 'ceramic');
      pickBtn.style.display = canPick ? '' : 'none';
    }
  }

  function bindGrid(g) {
    if (!g) return;
    g.addEventListener('click', function (e) {
      var c = e.target.closest('[data-id]');
      if (!c) return;
      var p = P[c.getAttribute('data-id')];
      if (!p) return;
      fillProduct(p);
      openModal(pModal);
    });
  }
  bindGrid(grid);
  bindGrid(hwGrid);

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
    window.addEventListener('popstate', goQuote);
    window.setTimeout(goQuote, 600);
    setTimeout(function () { $('#fMemo').focus({ preventScroll: true }); }, reduce ? 0 : 640);
  });

  /* '이 제품 선정하기' — 고른 컬러를 사양 체크(check.html)로 넘겨 이어서 상판을 고르게 한다 */
  var pickBtn2 = $('#pPick');
  if (pickBtn2) pickBtn2.addEventListener('click', function () {
    if (!currentP) return;
    var p = currentP;
    var key = p.k === 'door' ? 'door' : (p.k === 'himacs' ? 'himacs' : (p.k === 'ceramic' ? 'ceramic' : ''));
    if (!key) return;
    var payload = { mat: key, name: p.n, code: p.c || '', group: p._g || '', at: Date.now() };
    try { window.localStorage.setItem('bloom.pick.v1', JSON.stringify(payload)); } catch (e) { }
    window.location.href = 'check.html?pick_' + key + '=' + encodeURIComponent(p.n) + '#color-pick-card';
  });

  /* ============================================================
     6. QUOTE BUILDER
     ============================================================ */
  var form = $('#quoteForm');
  var phoneField = $('#phoneField');
  var result = $('#result');

  var KAKAO_ROOM = 'https://open.kakao.com/o/sFq6pM0i';
  var SMS_NO = '01097623000';
  var MAIL_TO = 'cnm3000@naver.com';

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
  function isIOS() {
    var ua = navigator.userAgent || '';
    return /iPad|iPhone|iPod/.test(ua) ||
      (navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1);
  }
  function smsHref(body) {
    return 'sms:' + SMS_NO + (isIOS() ? '&body=' : '?body=') + encodeURIComponent(body);
  }
  function mailHref(body, item) {
    return 'mailto:' + MAIL_TO + '?subject=' +
      encodeURIComponent('[블룸] 견적 문의 — ' + item) + '&body=' + encodeURIComponent(body);
  }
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
    $('#smsBtn').href = smsHref(body);
    result.classList.add('on');
    return { body: body, item: item };
  }
  function revealResult() {
    result.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  }
  function sendQuote(ch) {
    var win = null;
    if (ch === 'kakao') {
      try { win = window.open('about:blank', '_blank'); } catch (err) { win = null; }
    }
    var r = buildBody();
    if (!r) {
      if (win) { try { win.close(); } catch (err) { } }
      return;
    }
    revealResult();
    if (ch === 'kakao') {
      if (win) {
        try { win.location.replace(KAKAO_ROOM); win.opener = null; }
        catch (err) { win = null; }
      }
      copyText(r.body, function (ok) {
        if (ok && win) showToast('문의 내용이 복사됐어요! 카톡방에 붙여넣기 후 전송해 주세요.');
        else if (ok) showToast('문의 내용이 복사됐어요! 아래 「카톡방 열기」를 눌러 붙여넣기 해 주세요.');
        else showToast('문구를 복사하지 못했어요. 아래 보낼 문구를 길게 눌러 복사해 주세요.');
      });
      return;
    }
    if (ch === 'sms') {
      showToast('문자 앱에 문구가 채워졌어요. 그대로 전송해 주세요.');
      window.location.href = smsHref(r.body);
      return;
    }
    showToast('메일 앱에 문구가 채워졌어요. 그대로 전송해 주세요.');
    window.location.href = mailHref(r.body, r.item);
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); sendQuote('kakao'); });
  $('#smsSendBtn').addEventListener('click', function () { sendQuote('sms'); });
  $('#mailSendBtn').addEventListener('click', function () { sendQuote('mail'); });
  $('#fPhone').addEventListener('input', function () { phoneField.classList.remove('bad'); });

  $('#copyBtn').addEventListener('click', function () {
    var btn = this, t = btn.textContent;
    var text = $('#msg').value;
    if (!text) {
      var r = buildBody();
      if (!r) return;
      text = r.body;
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
     7. INIT
     ============================================================ */
  var yr = $('#year');
  if (yr) yr.textContent = new Date().getFullYear();

  $$('[data-old]').forEach(function (im) {
    var src = (window.IMG_OLD || {})[im.getAttribute('data-old')];
    if (src) im.src = src;
  });

  syncMats();
  buildSubs();
  renderBoard(true);

  /* 사양 체크 페이지의 「🎨 컬러 보드 보기」처럼 ?mat=door|himacs|ceramic 로 들어오면
     그 소재의 컬러 보드를 바로 펼쳐 준다. (?sub=시그니처 처럼 세부 종류도 넘길 수 있다) */
  (function () {
    var p, k = '', s = '';
    try {
      p = new URLSearchParams(window.location.search || '');
      k = (p.get('mat') || '').toLowerCase();
      s = p.get('sub') || '';
    } catch (e) { return; }
    if (!k || !MAT_LABEL[k]) return;
    setMat(k);
    var defs = SUBDEF[k] || [];
    var okSub = defs.some(function (d) { return d[0] === s; });
    if (s && okSub) setSub(s);
    window.setTimeout(function () {
      if (!window.location.hash || window.location.hash === '#products') goToProducts();
    }, 80);
  })();
})();
