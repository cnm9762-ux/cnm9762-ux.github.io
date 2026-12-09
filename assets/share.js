/* ============================================================
   (주)블룸 — 홈페이지 주소를 카톡으로 전달 (공유 · 복사)
   · 폰: navigator.share 로 카카오톡·문자 등 기본 공유 창을 연다.
   · PC·공유를 지원하지 않는 브라우저: 주소를 복사하고 안내를 띄운다.
   · 앱(standalone)으로 열었을 때도 그대로 쓸 수 있다.
   no external requests · no dependencies
   ============================================================ */
(function () {
  'use strict';

  var btn = document.getElementById('hdShare');
  if (!btn) return;

  var toastEl = document.getElementById('shareToast');
  var toastTxt = document.getElementById('shareToastTxt');
  var hideTimer = null;

  var SITE_URL = 'https://cnm9762-ux.github.io/';
  var SHARE_TITLE = '(주)블룸 · 주방·맞춤가구';
  var SHARE_TEXT = '(주)블룸 공식 홈페이지입니다. 링크를 열어 폰 바탕화면에 앱으로 저장해 보세요.';
  var COPIED_MSG = '홈페이지 주소가 복사됐어요! 카톡 대화창에 붙여넣기 하세요.';

  /* ---------- 안내 토스트 ---------- */
  function showToast(msg) {
    if (!toastEl || !toastTxt) return;
    toastTxt.textContent = msg;
    toastEl.hidden = false;
    window.requestAnimationFrame(function () {
      window.setTimeout(function () { toastEl.classList.add('on'); }, 10);
    });
    window.clearTimeout(hideTimer);
    hideTimer = window.setTimeout(function () {
      toastEl.classList.remove('on');
      window.setTimeout(function () { toastEl.hidden = true; }, 320);
    }, 6000);
  }

  /* ---------- 클립보드 복사 (구형 브라우저는 execCommand 폴백) ---------- */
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

  function copyLink() {
    var done = function () { showToast(COPIED_MSG); };
    var failed = function () {
      if (legacyCopy(SITE_URL)) done();
      else showToast('주소를 복사하지 못했어요. 주소창의 주소를 길게 눌러 복사해 주세요.');
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(SITE_URL).then(done, failed);
    } else {
      failed();
    }
  }

  /* ---------- 폰에서는 기본 공유 창 ---------- */
  function canNativeShare() {
    if (!navigator.share) return false;
    var ua = navigator.userAgent || '';
    return /Android|iPhone|iPad|iPod|Mobi/i.test(ua) || (navigator.maxTouchPoints || 0) > 1;
  }

  function share() {
    if (!canNativeShare()) { copyLink(); return; }
    var data = { title: SHARE_TITLE, text: SHARE_TEXT, url: SITE_URL };
    try {
      navigator.share(data).then(function () {
        /* 공유 창에서 카톡 등을 골라 전달한 경우 */
      }, function (err) {
        /* 사용자가 공유 창을 닫은 경우는 조용히 넘어간다 */
        if (err && err.name === 'AbortError') return;
        copyLink();
      });
    } catch (e) {
      copyLink();
    }
  }

  btn.addEventListener('click', function (e) {
    e.preventDefault();
    share();
  });
})();
