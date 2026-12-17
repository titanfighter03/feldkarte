// Speichert die App selbst für schnelles Starten. Karten und Flurstücke kommen immer frisch aus dem Netz.
const CACHE='feldkarte-v7';
const DATEIEN=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png',
 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css','https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js',
 'https://cdn.jsdelivr.net/npm/@geoman-io/leaflet-geoman-free@2.18.3/dist/leaflet-geoman.css','https://cdn.jsdelivr.net/npm/@geoman-io/leaflet-geoman-free@2.18.3/dist/leaflet-geoman.min.js',
 'https://cdn.jsdelivr.net/npm/@turf/turf@7.2.0/turf.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(DATEIEN)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=e.request.url;
  // Datei, die über „Teilen“ an die App geschickt wurde
  if(e.request.method==='POST'&&new URL(u).pathname.endsWith('/teilen')){
    e.respondWith((async()=>{const fd=await e.request.formData();const f=fd.get('datei');
      // Datei (Sicherung) oder geteilter Text (z. B. Antwort aus der Claude-App)
      const inhalt=f&&f.size?await f.text():[fd.get('title'),fd.get('text')].filter(Boolean).join('\n');
      if(inhalt){const c=await caches.open('feldkarte-geteilt');await c.put('geteilt',new Response(inhalt))}
      return Response.redirect(new URL('./?geteilt=1',self.registration.scope).href,303)})());return}
  const liste=new Set(DATEIEN.map(d=>new URL(d,self.registration.scope).href));
  if(e.request.method!=='GET'||!liste.has(u.split('#')[0]))return;
  // Netz zuerst (damit Updates ankommen), sonst Zwischenspeicher
  e.respondWith(fetch(e.request).then(r=>{const k=r.clone();caches.open(CACHE).then(c=>c.put(e.request,k));return r}).catch(()=>caches.match(e.request)))});
