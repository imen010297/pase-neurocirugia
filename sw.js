/* Permite abrir la app sin señal. Versión f6866d17c6: cambia sola con cada actualización. */
const CACHE = "pase-f6866d17c6";
const BASICOS = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./apple-touch-icon.png", "./logo.png", "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.97.0"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASICOS)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;
  const propio = u.origin === location.origin, cdn = r.url.startsWith("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.97.0"), fuentes = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (!propio && !cdn && !fuentes) return;            /* el servidor de datos nunca pasa por acá */
  if (propio){                                         /* la app: primero la red (para recibir actualizaciones); sin señal, la guardada */
    e.respondWith(Promise.race([fetch(r), new Promise((_, no) => setTimeout(no, 4000))])
      .then(res => { const c = res.clone(); caches.open(CACHE).then(k => k.put(r, c)); return res; })
      .catch(() => caches.match(r, { ignoreSearch:true }).then(x => x || caches.match("./index.html"))));
    return;
  }
  e.respondWith(caches.match(r).then(x => x || fetch(r).then(res => { const c = res.clone(); caches.open(CACHE).then(k => k.put(r, c)); return res; })));
});
