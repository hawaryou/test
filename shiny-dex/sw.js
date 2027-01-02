/* ShinyDex: offline app assets plus a bounded cache of public PokéAPI sprites; never cache authenticated API responses. */
const CACHE='hawaryou-shinydex-v33';
const SPRITES='hawaryou-shinydex-sprites-v1';
const SPRITE_MAX=180;
const ASSETS=["./souvenirs-v33.css?v=33","./souvenirs-v33.js?v=33","./annual-v32.css?v=33","./annual-v32.js?v=33","./","./jakarta.woff2","./aube-v28.svg","./interface-v28.js?v=33","./interface-v28.css?v=33","./index.html","./styles.css?v=33","./achievements-v13.css?v=33","./slim-v15.css?v=33","./design-v18.css?v=33","./smart-v20.css?v=33","./odds-v21.css?v=33","./odds-table-v23.css?v=33","./catalog.js?v=33","./snapshot.js?v=33","./core.js?v=33","./plus-core.js?v=33","./plus-achievements.js?v=33","./slim-v15.js?v=33","./smart-v20.js?v=33","./odds-engine-v21.js?v=33","./odds-wizard-v21.js?v=33","./odds-table-v23.js?v=33","./routes-v29.js?v=33","./evolutions-data-v29.js?v=33","./evolutions-v29.js?v=33","./veille-v29.js?v=33","./outils-v29.css?v=33","./gestion-v30.css?v=33","./gestion-v30.js?v=33","./app.js?v=33","./palette-v25.css?v=33","./manifest.webmanifest","./icon.svg","./atlas-v27/base.js?v=33","./terrains-v27.js?v=33","./compteurs-v27.js?v=33","./collection-v27.js?v=33","./shasse-v27.css?v=33","./atlas-v27/index.json","./atlas-v27/p0.json","./atlas-v27/p1.json","./atlas-v27/p10.json","./atlas-v27/p2.json","./atlas-v27/p3.json","./atlas-v27/p4.json","./atlas-v27/p5.json","./atlas-v27/p6.json","./atlas-v27/p7.json","./atlas-v27/p8.json","./atlas-v27/p9.json"];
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
