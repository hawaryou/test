/* Le choix de veille reste sur cet appareil. Le verrou dépend de la vue et du chrono. */
(()=>{
'use strict';
const A=window.SD27,P=window.ShinyPlus,S=window.DexCore.state;
const key='hawaryou.shinydex.keepAwake';
const available=window.isSecureContext&&typeof navigator.wakeLock?.request==='function';
let enabled=false,failed=false,requesting=false,lock=null,hidden=false;
try{enabled=localStorage.getItem(key)==='yes'}catch(_){}
const running=()=>document.body.dataset.page==='hunts'&&S.hunts.some(h=>h.status==='En cours'&&(!A.expanded()||A.expanded()===h.id)&&A.stats(h).run);
const wanted=()=>available&&enabled&&!hidden&&document.visibilityState==='visible'&&running();
A.awake=()=>'<div class="wake29"><button type="button" data-action="xp-awake" aria-label="Garder l’écran allumé" aria-pressed="false">'+P.icon('sun',17)+'<span>Écran allumé</span><i></i></button><small role="status"></small></div>';
function paint(){
 const box=document.querySelector('.wake29');if(!box)return;
 const btn=box.querySelector('button'),active=!!lock&&!lock.released&&wanted();
 btn.disabled=!available;btn.setAttribute('aria-pressed',String(available&&enabled));
 box.dataset.live=String(active);
 box.querySelector('small').textContent=!available?'Indisponible sur ce navigateur':!enabled?'Pendant la shasse':!running()?'En attente du chrono':active?'Veille désactivée':requesting?'Activation…':failed?'Refusé par l’appareil. Réessaie sans l’économie d’énergie.':'En attente';
}
function release(){
 if(lock){const old=lock;lock=null;old.release().catch(()=>{})}
}
async function check(){
 if(!wanted()){failed=false;release();paint();return}
 if(lock||requesting||failed){paint();return}
 requesting=true;paint();
 try{
  const fresh=await navigator.wakeLock.request('screen');
  if(!wanted()){await fresh.release();return}
  lock=fresh;
  fresh.addEventListener('release',()=>{
   if(lock!==fresh)return;
   lock=null;failed=wanted();paint()
  });
  if(fresh.released){lock=null;failed=true}
 }catch(_){failed=wanted()}
 finally{requesting=false;paint()}
}
P.actions.awake=()=>{
 if(!available)return;
 enabled=!enabled;failed=false;
 try{localStorage.setItem(key,enabled?'yes':'no')}catch(_){}
 check()
};
P.decorators.push(check);
document.addEventListener('visibilitychange',()=>{failed=false;check()});
window.addEventListener('pagehide',()=>{hidden=true;check()});
window.addEventListener('pageshow',()=>{hidden=false;failed=false;check()});
})();

