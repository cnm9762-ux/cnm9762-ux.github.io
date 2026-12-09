/* ============================================================
   (주)블룸 — 폰 홈 화면에 앱으로 저장 (PWA install banner)
   · 안드로이드 크롬: beforeinstallprompt 를 잡아 두었다가 버튼에서 바로 설치 창을 띄운다.
   · 아이폰 사파리·카카오톡/네이버 인앱·삼성 인터넷 등 자동 설치가 없는 환경:
     기종·브라우저에 맞는 두 줄 안내를 보여 준다.
   · 이미 앱(standalone)으로 열려 있으면 배너와 안내를 숨긴다.
   no external requests · no dependencies
   ============================================================ */
(function () {
  'use strict';

  var bar = document.getElementById('pwaBar');
  var guide = document.getElementById('pwaGuide');
  if (!bar) return;

  var KEY_SNOOZE = 'bloom.pwa.snooze.v1';     /* 닫은 날짜(밀리초) */
  var KEY_INSTALLED = 'bloom.pwa.installed.v1';
  var SNOOZE_DAYS = 30;

  var deferred = null;
  var guideOpen = false;
  var histOpen = false;
  var histSkip = false;
  var barShown = false;

  /* ---------- 저장소 (사생활 보호 모드 등에서 실패해도 그대로 동작) ---------- */
  function read(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function write(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { } }

  function installedBefore() { return read(KEY_INSTALLED) === '1'; }
  function snoozed() {
    var t = parseInt(read(KEY_SNOOZE) || '0', 10);
    if (!t) return false;
    return (Date.now() - t) < SNOOZE_DAYS * 86400000;
  }

  /* ---------- 앱 모드 판별 ---------- */
  function isStandalone() {
    try {
      if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return true;
      if (window.matchMedia && window.matchMedia('(display-mode: fullscreen)').matches) return true;
    } catch (e) { }
    return window.navigator.standalone === true;
  }

  /* ---------- 기종·브라우저 판별 ---------- */
  var UA = window.__bloomUA || window.navigator.userAgent || '';

  function isIOS() {
    if (/iPad|iPhone|iPod/.test(UA)) return true;
    /* 아이패드OS 13 이상은 맥으로 보고된다 */
    return /Macintosh/.test(UA) && (window.navigator.maxTouchPoints || 0) > 1;
  }
  function isInApp() {
    return /KAKAOTALK|NAVER\(inapp|Instagram|FBAN|FBAV|FB_IAB|Line\/|Twitter|DaumApps|everytimeApp|WhatsApp|Snapchat/i.test(UA);
  }
  function isSamsung() { return /SamsungBrowser/i.test(UA); }
  function isAndroid() { return /Android/i.test(UA); }
  function isDesktop() { return !isIOS() && !isAndroid(); }

  /* ---------- 안내 문구 고르기 ---------- */
  function steps() {
    if (isInApp()) {
      return {
        ico: '🌐',
        kicker: 'Open in browser',
        title: '지금 쓰시는 앱에서는 바로 저장이 안 돼요',
        steps: '오른쪽 위(또는 아래) 메뉴 → <em>다른 브라우저로 열기</em>',
        sub: '크롬에서 열면 설치 창이 바로 뜹니다.'
      };
    }
    if (isIOS()) {
      return {
        ico: '📤',
        kicker: 'iPhone · Safari',
        title: '아이폰은 공유 버튼으로 저장합니다',
        steps: '아래 <em>공유 버튼(□↑)</em> → <em>홈 화면에 추가</em>를 눌러 주세요',
        sub: '사파리에서 열어야 공유 버튼이 보입니다.'
      };
    }
    if (isAndroid()) {
      return {
        ico: '⋮',
        kicker: isSamsung() ? 'Android · Samsung Internet' : 'Android · Chrome',
        title: '브라우저 메뉴에서 저장합니다',
        steps: '<em>브라우저 메뉴(⋮ 또는 ≡)</em> → <em>앱 설치</em> 또는 <em>홈 화면에 추가</em>를 눌러 주세요',
        sub: '한 번 저장하면 주소창 없이 앱처럼 열립니다.'
      };
    }
    return {
      ico: '💻',
      kicker: 'PC · Browser',
      title: 'PC 브라우저에서도 앱으로 저장됩니다',
      steps: '주소창 오른쪽 <em>설치 아이콘</em> 또는 메뉴(⋮) → <em>앱 설치</em>',
      sub: '크롬·엣지에서 바탕화면과 작업 표시줄에 바로 열 수 있습니다.'
    };
  }

  /* ---------- 배너 ---------- */
  function showBar() {
    if (barShown || isStandalone() || installedBefore() || snoozed()) return;
    barShown = true;
    bar.hidden = false;
    document.body.classList.add('pwa-on');
    /* 다음 프레임에서 켜야 슬라이드 애니메이션이 산다 */
    window.setTimeout(function () { bar.classList.add('on'); }, 120);
  }

  function hideBar(remember) {
    bar.classList.remove('on');
    document.body.classList.remove('pwa-on');
    window.setTimeout(function () { bar.hidden = true; }, 420);
    if (remember) write(KEY_SNOOZE, String(Date.now()));
  }

  function scheduleBar() {
    /* 첫 화면을 잠깐 본 뒤에 뜨게 한다 */
    window.setTimeout(showBar, 1400);
  }

  /* ---------- 안내 팝업 ---------- */
  function openGuide() {
    if (!guide) return;
    var s = steps();
    var $ = function (id) { return document.getElementById(id); };
    var ico = $('pwaGuideIco'), kick = $('pwaGuideKicker'), tt = $('pwaGuideTitle'),
        st = $('pwaGuideSteps'), sb = $('pwaGuideSub');

    if (ico) ico.textContent = s.ico;
    if (kick) kick.textContent = s.kicker;
    if (tt) tt.textContent = s.title;
    if (st) st.innerHTML = s.steps;
    if (sb) sb.textContent = s.sub;

    guide.hidden = false;
    window.setTimeout(function () { guide.classList.add('open'); }, 10);
    document.body.classList.add('lock');
    guideOpen = true;

    if (!histOpen) {
      try { window.history.pushState({ bloomPwa: 1 }, ''); histOpen = true; } catch (e) { histOpen = false; }
    }
    var ok = $('pwaGuideOk');
    if (ok) { try { ok.focus({ preventScroll: true }); } catch (e) { } }
  }

  function closeGuide(silent) {
    if (!guideOpen) return;
    guideOpen = false;
    if (guide) {
      guide.classList.remove('open');
      window.setTimeout(function () { if (!guideOpen) guide.hidden = true; }, 320);
    }
    document.body.classList.remove('lock');

    if (!silent && histOpen) {
      histOpen = false;
      histSkip = true;
      try { window.history.back(); } catch (e) { }
    } else {
      histOpen = false;
    }
  }

  window.addEventListener('popstate', function () {
    if (histSkip) { histSkip = false; return; }
    if (guideOpen) { closeGuide(true); }
  });

  /* ---------- 설치 실행 ---------- */
  function runInstall() {
    if (deferred && typeof deferred.prompt === 'function') {
      var p = deferred;
      deferred = null;
      window.__bloomBIP = null;
      try { p.prompt(); } catch (e) { openGuide(); return; }
      if (p.userChoice && typeof p.userChoice.then === 'function') {
        p.userChoice.then(function (res) {
          if (res && res.outcome === 'accepted') {
            write(KEY_INSTALLED, '1');
            hideBar(false);
          }
        })['catch'](function () { });
      }
      return;
    }
    openGuide();
  }

  /* ---------- 이벤트 연결 ---------- */
  var go = document.getElementById('pwaGo');
  if (go) go.addEventListener('click', runInstall);

  var x = document.getElementById('pwaClose');
  if (x) x.addEventListener('click', function (e) { e.stopPropagation(); hideBar(true); });

  var ok = document.getElementById('pwaGuideOk');
  if (ok) ok.addEventListener('click', function () { closeGuide(false); });

  if (guide) {
    guide.addEventListener('click', function (e) { if (e.target === guide) closeGuide(false); });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && guideOpen) { closeGuide(false); }
  });

  /* 푸터의 상시 설치 링크 */
  var links = document.querySelectorAll('[data-pwa-open]');
  Array.prototype.forEach.call(links, function (el) {
    el.addEventListener('click', function (e) { e.preventDefault(); runInstall(); });
  });

  /* 크롬·엣지가 설치 가능 신호를 보낼 때 */
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    window.__bloomBIP = e;
    showBar();
  });

  /* 이미 설치되어 있거나, 방금 설치를 마쳤을 때 */
  window.addEventListener('appinstalled', function () {
    write(KEY_INSTALLED, '1');
    hideBar(false);
  });

  /* ---------- 시작 ---------- */
  if (window.__bloomBIP) {
    deferred = window.__bloomBIP;
    try { deferred.preventDefault && deferred.preventDefault(); } catch (e) { }
  }
  if (isStandalone()) {
    document.body.classList.add('is-standalone');
    if (bar) { bar.hidden = true; bar.classList.remove('on'); }
    if (guide) guide.hidden = true;
    return;
  }
  scheduleBar();
})();
