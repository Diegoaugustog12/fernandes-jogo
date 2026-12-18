// rede primeiro, cache como reserva offline (só mesma origem + three/peerjs)
const C='fnd-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||(u.origin!==location.origin&&!/three\.min\.js|peerjs\.min\.js/.test(u.pathname)))return;
  e.respondWith(fetch(r).then(x=>{if(x.ok||x.type==='opaque'){const c=x.clone();caches.open(C).then(k=>k.put(r,c))}return x}).catch(()=>caches.match(r)));
});
