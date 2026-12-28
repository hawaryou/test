/* ShinyDex: offline app assets plus a bounded cache of public PokéAPI sprites; never cache authenticated API responses. */
const CACHE='hawaryou-shinydex-v20';
const SPRITES='hawaryou-shinydex-sprites-v1';
const SPRITE_MAX=180;
const ASSETS=["./","./index.html","./styles.css?v=20","./achievements-v13.css?v=20","./slim-v15.css?v=20","./design-v18.css?v=20","./smart-v20.css?v=20","./catalog.js?v=20","./snapshot.js?v=20","./core.js?v=20","./plus-core.js?v=20","./plus-achievements.js?v=20","./slim-v15.js?v=20","./smart-v20.js?v=20","./app.js?v=20","./manifest.webmanifest","./icon.svg"];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)));self.skipWaiting()});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE&&k!==SPRITES).map(k=>caches.delete(k)))));self.clients.claim()});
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
  if(url.origin!==self.location.origin)return;
  if(url.pathname.includes('/api/')||url.searchParams.has('token'))return;
  if(req.mode==='navigate'){event.respondWith(fetch(req).then(resp=>{if(resp.ok){const copy=resp.clone();caches.open(CACHE).then(c=>c.put(req,copy))}return resp}).catch(()=>caches.match(req)));return}
  event.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(resp=>{if(resp.ok&&resp.type==='basic'){const copy=resp.clone();caches.open(CACHE).then(cache=>cache.put(req,copy))}return resp})));
});