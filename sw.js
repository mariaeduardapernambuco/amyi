const CACHE='ritmo-shell-v7',assets=['./','./index.html','./app.js','./circle.js','./plan.js','./cardio.js','./ritmo.css','./style.css','./manrope-400.woff','./manrope-700.woff','./icon192.png','./icon512.png','./apple.png','./manifest.webmanifest'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 await c.addAll(assets.map(p=>new Request(p,{cache:'reload'})));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('ritmo-shell-')&&k!==CACHE)await caches.delete(k);
 await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url);
 if(u.origin!==location.origin||r.method!=='GET'||!assets.some(p=>new URL(p,self.registration.scope).pathname===u.pathname))return;
 event.respondWith((async()=>{
 const c=await caches.open(CACHE);
 return (await c.match(r,{ignoreSearch:true}))||(r.mode==='navigate'&&await c.match('./index.html'))||fetch(r)
 })())
});
self.addEventListener('message',e=>{
 if(e.data==='check')e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 const items=await Promise.all(assets.map(p=>c.match(p)));
 e.ports[0].postMessage(items.every(Boolean))
 })())
})
