const VERSION='053cd21528296c5f', PREFIX='wr-reader-', CACHE=PREFIX+VERSION;
const FILES=["index.html","cartography.js","cartography.css","reader.js","inventory.json","trade.json","atlas.js","app.js","style.css","world-tree.js","manifest.webmanifest","catalog.html","assets/catalog.webp","assets/guide-cooking.webp","assets/guide-mining.webp","assets/guide-selling.webp","assets/icon192.png","assets/icon512.png","assets/map.jpg","assets/wr-baner.jpg","assets/wr-logo.png","fonts/body-cyr.woff2","fonts/body-lat.woff2","fonts/title-cyr.woff2","fonts/title-lat.woff2"];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(FILES.map(url=>new Request(new URL(url,self.registration.scope),{cache:'reload'})));
})()));
self.addEventListener('message',e=>{if(e.data==='activate')self.skipWaiting()});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 const rel=u.pathname.slice(new URL(self.registration.scope).pathname.length)||'index.html';
 if(!FILES.includes(rel))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const local=await cache.match(new URL(rel,self.registration.scope).href);
  return local||fetch(req);
 })());
});
