const CACHE="lottery-shell-v2";
const SHELL=["./","./index.html","./result.html","./search.html","./downloads.html","./live.html","./stats.html","./style.css","./app.js","./manifest.json","./icon-192.png","./icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  // Data files: always network first so results are never stale
  if(/\.(json)$/.test(u.pathname)&&!u.pathname.endsWith("manifest.json")){
    e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)));return;}
  if(e.request.method!=="GET")return;
  e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));return r;}).catch(()=>caches.match(e.request)));
});
