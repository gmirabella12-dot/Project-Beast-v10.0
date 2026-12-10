const C="coach-v10",F=["./","index.html","app.js","i18n.js","ill.js","recipes.js","manifest.webmanifest","icon-192.png","icon-512.png","icon-maskable-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;const u=e.request.url;if(u.includes("open-meteo.com")||(!u.startsWith(self.location.origin)&&!u.includes("fonts.")))return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok&&(u.startsWith(self.location.origin)||u.includes("fonts."))){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match("index.html"))))});
