// opens without signal: answers from the saved copy, then looks for a newer one for next time
const C='s1',FILES=['./','app.bin','manifest.webmanifest','icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k!=C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),root=new URL('./',self.location);if(e.request.method!='GET'||u.origin!=root.origin||!u.pathname.startsWith(root.pathname))return;
  let n=u.pathname.slice(root.pathname.length);if(n=='index.html')n='';if(!FILES.includes(n||'./'))return;
  const fresh=()=>fetch(new Request(root.href+n,{cache:'no-cache'})).then(async r=>{if(r.ok)await(await caches.open(C)).put(n||'./',r.clone());return r});
  e.respondWith(caches.open(C).then(c=>c.match(n||'./')).then(m=>{if(!m)return fresh();e.waitUntil(fresh().catch(()=>{}));return m}))});
