// páginas: rede primeiro com limite de 3 s, depois cache. Estáticos (modelos, sons, libs): cache primeiro + atualização em segundo plano.
// Pré-cache no install: depois da 1ª visita o jogo abre offline e rápido em rede ruim. Suba C (fnd-vN) quando mudar a lista.
const C='fnd-v2',PRE=['./','qr.js','models.json','mao.glb','manifest.json','lib/three.min.js','lib/peerjs.min.js','lib/GLTFLoader.js'];
const key=r=>{const u=new URL(r.url);if(u.origin===location.origin){u.search='';u.hash=''}return u.href};
const get=(r,k)=>fetch(r).then(x=>{if(x.status===200){const c=x.clone();caches.open(C).then(h=>h.put(k,c))}return x});
const lim=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(no,ms))]);
const net=(r,k,ms)=>lim(get(r,k),ms);
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(PRE.map(u=>c.add(u).catch(()=>{})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||(u.origin!==location.origin&&!/three\.min\.js|peerjs\.min\.js/.test(u.pathname)))return;
  const k=key(r),page=r.mode==='navigate'||/\/$|\.html$/.test(u.pathname);
  if(page){const f=get(r,k);e.waitUntil(f.catch(()=>{}));e.respondWith(lim(f,3000).catch(()=>caches.match(k)).then(h=>h||f))} /* rede > 3 s: usa a cópia; sem cópia, espera ESTA mesma requisição (antes: respondWith(undefined) = erro de rede) */
  else e.respondWith(caches.match(k).then(h=>{const f=net(r,k,20000).catch(()=>h);if(h){e.waitUntil(f);return h}return f}));
});
