/* ShinyDex: offline app assets plus a bounded cache of public PokéAPI sprites; never cache authenticated API responses. */
const CACHE='hawaryou-shinydex-v30';
const SPRITES='hawaryou-shinydex-sprites-v1';
const SPRITE_MAX=180;
const ASSETS=["./","./jakarta.woff2","./aube-v28.svg","./interface-v28.js?v=30","./interface-v28.css?v=30","./index.html","./styles.css?v=30","./achievements-v13.css?v=30","./slim-v15.css?v=30","./design-v18.css?v=30","./smart-v20.css?v=30","./odds-v21.css?v=30","./odds-table-v23.css?v=30","./catalog.js?v=30","./snapshot.js?v=30","./core.js?v=30","./plus-core.js?v=30","./plus-achievements.js?v=30","./slim-v15.js?v=30","./smart-v20.js?v=30","./odds-engine-v21.js?v=30","./odds-wizard-v21.js?v=30","./odds-table-v23.js?v=30","./routes-v29.js?v=30","./evolutions-data-v29.js?v=30","./evolutions-v29.js?v=30","./veille-v29.js?v=30","./outils-v29.css?v=30","./gestion-v30.css?v=30","./gestion-v30.js?v=30","./app.js?v=30","./palette-v25.css?v=30","./manifest.webmanifest","./icon.svg","./atlas-v27/base.js?v=30","./terrains-v27.js?v=30","./compteurs-v27.js?v=30","./collection-v27.js?v=30","./shasse-v27.css?v=30","./atlas-v27/index.json","./atlas-v27/p0.json","./atlas-v27/p1.json","./atlas-v27/p10.json","./atlas-v27/p2.json","./atlas-v27/p3.json","./atlas-v27/p4.json","./atlas-v27/p5.json","./atlas-v27/p6.json","./atlas-v27/p7.json","./atlas-v27/p8.json","./atlas-v27/p9.json"];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)));self.skipWaiting()});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("hawaryou-shinydex-v")&&k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=='GET')return;
  if(url.hostname==='raw.githubusercontent.com'&&url.pathname.startsWith('/PokeAPI/sprites/master/sprites/pokemon/')){
    event.respondWith(caches.open(SPRITES).then(async cache=>{
      const hit=await cache.match(req);if(hit)return hit;
      try{const response=await fetch(req);
        if(response.ok||response.type==='opaque'){
          const copy=response.clone();cache.put(req,copy).then(async()=>{
            const keys=await cache.keys();for(const old of keys.slice(0,Math.max(0,keys.length-SPRITE_MAX)))await cache.delete(old);
          }).catch(()=>{});
        }
        return response;
      }catch(e){return Response.error()}
    }));return;
  }
  if(url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
  if(url.pathname.includes('/api/')||url.searchParams.has('token'))return;
  if(req.mode==='navigate'){event.respondWith(fetch(req).then(resp=>{if(resp.ok){const copy=resp.clone();caches.open(CACHE).then(c=>c.put(req,copy))}return resp}).catch(async()=>await caches.match(req)||await caches.match('./index.html')));return}
  event.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(resp=>{if(resp.ok&&resp.type==='basic'){const copy=resp.clone();caches.open(CACHE).then(cache=>cache.put(req,copy))}return resp})));
});
