// Guarda o jogo no aparelho para abrir sem internet.
const C='pense-f2c554b209',F=['/','/manifest.webmanifest','/icon-192.png','/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname==='/api'||u.pathname.startsWith('/baixar/'))return;const nav=e.request.mode==='navigate';
 e.respondWith(nav?Promise.race([fetch(e.request),new Promise((_,r)=>setTimeout(r,3000))]).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put('/',k))}return r}).catch(()=>caches.match('/')):caches.match(e.request).then(r=>r||fetch(e.request)))});
