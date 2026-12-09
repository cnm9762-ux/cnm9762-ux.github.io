/* (주)블룸 홈페이지 — PWA 설치용 가벼운 서비스워커
   캐시에 가두지 않는다. 새 제품 업로드나 페이지 수정이 즉시 반영되도록
   모든 요청은 항상 네트워크 기본 동작으로 흘려보낸다. */
self.addEventListener('install', function (event) {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', function (event) {
  // respondWith()를 쓰지 않음 => 브라우저 기본(네트워크) 동작 그대로
});
