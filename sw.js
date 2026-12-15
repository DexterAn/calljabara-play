/* 콜 잡아라 서비스 워커
   업데이트할 때는 아래 VERSION 숫자만 올리면, 기사들 폰이 다음에 켤 때 새 파일을 받아 옵니다.
   src/game.js 맨 아래 CONFIG.version 과 같은 숫자로 맞춰 주세요. */
const VERSION = '0.69.2';
const CACHE = 'calljabara-' + VERSION;
const STORY = ['shop', 'door', 'hall', 'stairs', 'elev', 'gate', 'road', 'phone'].map(k => './assets/story/' + k + '.webp');
const CHARS = ['norm', 'muscle', 'boxer', 'thin', 'lady', 'glam', 'gran', 'sexy', 'pure', 'alba', 'cafe', 'albam', 'tsun', 'flash', 'mem', 'mef', 'rbike', 'rdoja', 'cust', 'kid', 'guard', 'police'].reduce((a, n) => a.concat(['n', 'a', 's'].map(t => n + '-' + t)), ['rider-none', 'rider-hS', 'rider-hA', 'rider-hK', 'rider-f-none', 'rider-f-hS', 'rider-f-hA', 'rider-f-hK', 'scooter', 'kickboard', 'bicycle', 'car-n', 'car-a', 'copcar-a', 'copcar-b']).map(k => './assets/chars/' + k + '.webp');
const SFX = ['eng_125', 'eng_big', 'eng_idle', 'eng_elec', 'start', 'rev', 'flyby', 'pass', 'horn', 'crash', 'brake', 'skid', 'rain'].map(k => './assets/sfx/' + k + '.mp3');
const FILES = ['./', './index.html', './src/game.js', './src/stores.js', './src/minigames.js', './vendor/three.min.js', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './assets/intro/hero.webp'].concat(STORY, CHARS, SFX);

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* 게임 화면과 게임 코드는 인터넷이 되면 항상 최신을 받고, 안 되면 저장된 것을 씁니다.
   3D 엔진과 그림 같은 큰 파일은 저장된 것을 먼저 씁니다. */
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const fresh = req.mode === 'navigate' || /index\.html$|src\/(game|minigames)\.js$/.test(new URL(req.url).pathname);
  if (fresh) {
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return r; }).catch(() => caches.match(req).then(r => r || caches.match('./index.html'))));
  } else {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return res; })));
  }
});
