// Permite abrir la app sin internet: guarda una copia y la usa cuando no hay conexión
var CAJA = "notas-v2";
self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CAJA).then(function (c) {
    var librerias = ["app", "auth", "firestore"].map(function (x) { return c.add("https://www.gstatic.com/firebasejs/13.4.0/firebase-" + x + "-compat.js").catch(function () {}); });
    var propios = ["manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png"].map(function (x) { return c.add(x).catch(function () {}); });
    return Promise.all([c.add("./")].concat(librerias, propios));
  }));
});
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  var propio = u.origin === location.origin, libreria = u.hostname === "www.gstatic.com" && u.pathname.indexOf("/firebasejs/") === 0;
  if (e.request.method !== "GET" || (!propio && !libreria)) return;
  e.respondWith(fetch(e.request).then(function (r) {
    if (r.ok || r.type === "opaque") { var copia = r.clone(); caches.open(CAJA).then(function (c) { c.put(e.request, copia); }); }
    return r;
  }).catch(function () { return caches.match(e.request, { ignoreSearch: true }); }));
});
