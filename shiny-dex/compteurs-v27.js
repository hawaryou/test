/* Un compteur par sortie, même avec plusieurs espèces ciblées.
   Les réglages annexes suivent la file historique, avec une clé par shasse. */
(()=>{
'use strict';
const D=window.DexCore,S=D.state,P=window.ShinyPlus,A=window.SD27,O=window.ShinyOddsEngine;
const {b,act,E,F,game,img,name,go,render,tag,nav,box,gloss,$,pct,formList}=A;
const get=id=>S.hunts.find(x=>x.id===id);
const live=id=>S.hunts.find(x=>x.id===id&&x.status==='En cours');
const k=id=>'hunt27.'+id;
const stats=h=>P.get(k(h.id),null)||{ids:[h.dex],pool:[h.dex],forms:{},locked:[],location:'',p:+h.rate>1?1/+h.rate:null,unit:'tentative',share:null,elapsed:0,run:0,base:h.count,sessions:0};
const remember=(id,v)=>D.saveExtra(k(id),v);
const label=h=>{const t=stats(h);return t.ids.length<=2?t.ids.map(name).join(' et '):name(t.ids[0])+' et '+(t.ids.length-1)+' autres'};
const elapsed=(s,now=Date.now())=>Math.max(0,Number(s.elapsed)||0)+(s.run?Math.max(0,now-s.run):0);
const duration=ms=>{const sec=Math.floor(ms/1000);return [Math.floor(sec/3600),Math.floor(sec/60)%60,sec%60].map(x=>String(x).padStart(2,'0')).join(':')};
const tempo=(s,n)=>{const ms=elapsed(s);return ms>=1000?F(Math.max(0,n-s.base)*3600000/ms,1)+'/h':'—'};
const pause=(s,ts=Date.now())=>({...s,elapsed:elapsed(s,ts),run:0});
function create(data,config){
 const id=D.uid('hunt');D.batch(()=>{remember(id,config);D.saveHunt({...data,id,notes:data.notes||'',started:new Date().toISOString()})});
 return id;
}
Object.assign(A,{create,stats,duration,label,elapsed});
let pastLimit=20;
act('past-more',()=>{pastLimit+=20;render()});
const oddsValue=(p,n)=>!n?'0 %':O.cumulative(p,n)>=.99995?'> 99,99 %':O.cumulative(p,n)<.0001?'< 0,01 %':pct(100*O.cumulative(p,n));
function indicator(s,n){
 const allLocked=s.locked?.length===s.ids.length;
 if(!s.p||allLocked)return '<p class="v27-note">'+(allLocked?'Verrou signalé pour cette rencontre.':'Le taux shiny de cette technique n’est pas renseigné.')+'</p>';
 const p=s.p, target=(!s.locked?.length&&s.share!==null&&['safari','wild','overworld','horde'].includes(s.key))?p*s.share:null;
 const meter=(v,desc)=>`<div class="v27-meter"><div class="v27-flex"><span>${E(desc)}</span><b>${oddsValue(v,n)}</b></div><div class="v27-track"><i style="width:${100*O.cumulative(v,n)}%"></i></div></div>`;
 return `<div class="v27-chance">${meter(p,'Au moins un shiny') }${target&&target<p-1e-10?meter(target,'Au moins un shiny ciblé'):''}
 <details><summary>Indice de chance · ${F(n*p,2)} × la moyenne</summary>
 <p>Un shiny sur ${F(1/p,2)} en moyenne par ${E(s.unit)}. ${target?'Pour tes cibles, la part des rencontres est de '+pct(s.share*100)+'. ':''}À taux constant, ${F(O.threshold(target||p,.5))} essais donnent 50 % de chances et ${F(O.threshold(target||p,.9))} en donnent 90 %${target?' pour tes cibles':''}.</p>
 <p>Estimation sur des essais indépendants, pour le palier et les conditions choisis au départ. Le cumul ne garantit aucun résultat. La probabilité du prochain essai reste inchangée.</p></details></div>`
}
const deltaMem=new Map();
function activeCard(h){
 const s=stats(h),id=h.id;
 const stage=s.location||label(h);
 return box(`<div class="v27-flex"><div class="v27-face"><div class="v27-stack">${s.ids.slice(0,3).map(d=>img(d)).join('')}</div><div><h2>${E(stage)}</h2><small>${E(h.game)} · ${E(s.label||h.method)}</small></div></div>${focusId?'':'<button type="button" class="focus28" data-action="xp-v27-expand" data-k="'+E(id)+'">'+P.icon('expand',16)+' Agrandir</button>'}</div>
 ${s.location||s.personal?'<p class="v27-note">'+E([s.method,s.condition,s.personal?'Taux d’apparition personnels':''].filter(Boolean).join(' • '))+'</p>':''}
 <div class="v27-chips">${s.ids.map(d=>tag(name(d)+(s.percent?.[d]?' · '+pct(s.percent[d]):''))).join('')}</div>
 <div class="v27-count"><div><strong>${F(h.count)}</strong><small>${s.key==='horde'?'hordes · '+F(5*h.count)+' Pokémon':['egg','masuda'].includes(s.key)?'œufs':s.key==='reset'?'resets':'rencontres / essais'}</small></div>
 <div data-clock="${E(id)}"><strong>${duration(elapsed(s))}</strong><small>${tempo(s,h.count)} · ${s.run?'En cours':'En pause'}</small></div></div>
 <div class="v27-controls">${[1,5,10].map(n=>b('+'+n,'count'+n,id,n===1?'main':'')).join('')}${b('−1','minus',id)}</div>
 <div class="v27-flex v27-list-actions">${b(s.run?'Ⅱ  Pause':'▷  Reprendre','clock',id)}${b('Corriger','editcount',id)}${deltaMem.has(id)?b('Annuler le clic','undo',id):''}</div>
 ${indicator(s,+h.count)}
 <div class="v27-actions">${b('✦  Shiny obtenu !','finish',id,'yes')}${b('Terminer sans capture','stop',id,'plain')}</div>`,'v27-hunt')
}
let focusId='';
function exitFocus(){focusId='';delete document.body.dataset.focus}
P.endFocus=exitFocus;
P.actions['v28-open-hunt']=el=>{go('hunts');focus(el.dataset.id)};
function focus(id){
 if(!live(id))return;
 document.querySelectorAll('#toast-host .toast:not(.bad)').forEach(e=>e.remove());
 focusId=id;render();window.scrollTo({top:0,behavior:'instant'})
}
act('expand',focus);
act('shrink',()=>{exitFocus();render();window.scrollTo({top:0,behavior:'instant'})});
document.addEventListener('keydown',e=>{
 if(!focusId||location.hash!=='#hunts'||document.querySelector('.modal-holder.show,.rail28.open')||e.target.matches('input,textarea,select')||e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.key==='Escape'){e.preventDefault();exitFocus();render();return}
 if(e.code==='Space'&&!e.target.closest('button,a,summary')){
  e.preventDefault();const h=live(focusId);if(h&&!e.repeat)adjust(h.id,+h.count+1)
 }
});
const launchGrid=()=>`<div class="v27-start">${[
 ['route','Par route ou lieu','Choisis un jeu et consulte ses rencontres.','map','blue28'],
 ['safari','Safari des Amis','Configure 2 ou 3 emplacements sur X ou Y.','tree','mint28'],
 ['free','Shasse libre','Ajoute les espèces de ton choix.','plus','iris28']
 ].map(([key,title,desc,symbol,col])=>`<button class="${col}" data-action="xp-v27-planner" data-k="${key}"><span class="tileIcon28">${P.icon(symbol,25)}</span><span><strong>${title}</strong><small>${desc}</small></span>${P.icon('right',18)}</button>`).join('')}</div>`;
function hunts(){
 const active=S.hunts.filter(h=>h.status==='En cours').slice().reverse();
 const shown=focusId&&live(focusId);
 if(shown){
  document.body.dataset.focus='on';
  return `<div class="largeHunt28"><div class="row28">${b('← Mes shasses','shrink')}<small>Espace pour ajouter 1 · Échap pour réduire</small></div>${activeCard(shown)}</div>`
 }
 exitFocus();
 return P.head('Mes shasses','Un compteur commun par sortie. Valide l’espèce attrapée à la fin.',active.length?b('＋ Nouvelle shasse','planner','route','main'):'')+nav('hunts')+
 (active.length?'<div class="v27-hunt-grid">'+active.map(activeCard).join('')+'</div>':'<div class="emptyHunt28"><h2>Où veux-tu shasser ?</h2><p>Choisis une ou plusieurs cibles pour démarrer ton premier compteur.</p></div>')+
 launchGrid()+
 (!active.length&&S.hunts.length?'<div class="row28 last28">'+P.link('Relancer une sortie passée','archives')+'</div>':'')
}
function past(){
 const done=S.hunts.filter(h=>h.status!=='En cours');
 return P.head('Historique des shasses','Retrouve tes résultats et relance une sortie à zéro.')+nav('archives')+
 (done.length?box(`<div class="v27-flex"><h2>Sorties terminées</h2>${tag(F(done.length))}</div>${done.slice().sort((x,y)=>String(y.updated).localeCompare(String(x.updated))).slice(0,pastLimit).map(h=>{
 const z=stats(h);return `<div class="v27-flex v27-past"><div class="v27-face">${img(z.caught||h.dex)}<span><b>${E(z.caught?name(z.caught):label(h))}</b><small>${E([z.location,h.game,h.status].filter(Boolean).join(' · '))}</small><small>${E(P.date(z.finished||String(h.updated||'').slice(0,10)))}</small></span></div><span>${F(h.count)} ${z.key==='horde'?'hordes':'essais'}<small>${duration(elapsed(z))}</small></span><div class="v27-actions">${z.captureId&&P.capture(z.captureId)?'<button class="v27-btn" data-action="edit-capture" data-id="'+E(z.captureId)+'">Fiche</button>':''}${z.ids?.length?b('Relancer','again',h.id):''}</div></div>`
 }).join('')}${done.length>pastLimit?b('Sorties précédentes','past-more'):''}`):
 box('<h2>Aucune sortie terminée</h2><p>Tes compteurs actifs restent dans Mes shasses.</p>'+b('Préparer une shasse','planner','route','main')))
}
P.labels.archives='Historique des shasses';
P.register('archives',past);
P.register('hunts',hunts);
setInterval(()=>{
 for(const el of document.querySelectorAll('[data-clock]')){
  const h=live(el.dataset.clock);if(!h)continue;const s=stats(h);
  if(s.run){el.firstElementChild.textContent=duration(elapsed(s));el.lastElementChild.textContent=tempo(s,h.count)+' · En cours'}
 }
},1000);
function adjust(id,value,undo=false){
 const h=live(id);if(!h)return;
 if(!Number.isSafeInteger(value)||value<0||value>9999999)return P.toast('Choisis un nombre entier entre 0 et 9 999 999.',true);
 if(value===+h.count)return;
 if(!undo)deltaMem.set(id,{before:+h.count,after:value});
 const s=stats(h);
 if(!s.run&&s.elapsed>=0){
  D.batch(()=>{remember(id,{...s,base:(+s.base||0)+value-(+h.count)});D.saveHunt({...h,count:value})});
 }else D.saveHunt({...h,count:value});
}
for(const n of [1,5,10,-1])act(n===-1?'minus':'count'+n,id=>{const h=live(id);if(h)adjust(id,Math.max(0,+h.count+n))});
act('undo',id=>{const h=live(id),d=deltaMem.get(id);deltaMem.delete(id);if(d&&h&&+h.count===d.after)adjust(id,d.before,true);else render()});
act('clock',id=>{
 const h=live(id);if(!h)return;const s=stats(h);remember(id,s.run?pause(s):{...s,run:Date.now(),sessions:(s.sessions||0)+1})
});
act('editcount',id=>{
 const h=live(id);if(!h)return;
 window.ShinyDexUI.modalOpen('Corriger le compteur',`<label class="v27-field">Nouveau total<input type="number" id="v27-edit" min="0" max="9999999" step="1" inputmode="numeric" value="${+h.count}"></label>`,b('Annuler','close')+b('Valider','edit-ok',id,'main'));
});
act('edit-ok',id=>{const x=$('#v27-edit');if(!x.value||!x.checkValidity())return P.toast('Compteur invalide.',true);const v=+x.value;P.modalClose();adjust(id,v)});
act('close',()=>P.modalClose());
function fresh(h,s,ids){
 const {caught,captureId,finished,...rest}=s;
 const p=ids.reduce((sum,d)=>sum+(s.percent?.[d]||0),0);
 create({game:h.game,method:h.method,rate:h.rate,count:0,dex:ids[0],multiplier:h.multiplier},
  {...rest,ids,share:s.share==null?null:Math.min(1,p/100),locked:(s.locked||[]).filter(i=>ids.includes(i)),run:Date.now(),sessions:1,base:0,elapsed:0});
}
act('again',id=>{const h=get(id);if(h){const s=stats(h);fresh(h,s,s.ids);go('hunts')}});
act('stop',id=>{
 const h=live(id);if(!h||!confirm('Terminer cette shasse sans ajouter de capture ? Les rencontres resteront dans ton historique.'))return;
 const s=stats(h);
 D.batch(()=>{remember(id,{...pause(s),finished:D.today()});D.saveHunt({...h,status:'Échec',result:'Sans capture'})});
 deltaMem.delete(id);P.toast('Sortie enregistrée sans capture.')
});
let finish;
function showFinish(){
 const x=finish,h=live(x.id);if(!h)return;
 const s=stats(h),list=[...new Set([...s.ids,...(s.pool||[])])];
 const cards=ids=>ids.map(id=>`<button class="v27-mon" data-action="xp-v27-obtained" data-k="${id}" aria-pressed="${x.caught===id}">${img(id)}<strong>${E(name(id))}</strong>${id===x.caught?'✓':''}</button>`).join('');
 const remaining=s.ids.filter(d=>d!==x.caught);
 const other=list.filter(d=>!s.ids.includes(d));
 const details=`<div class="v27-finish"><p>${E(h.game)} · ${F(h.count)} ${s.key==='horde'?'hordes':'essais'} · ${duration(elapsed(s,x.time))}</p>
 <div class="v27-over">Tes cibles</div><div class="v27-picks">${cards(s.ids)}</div>
 ${other.length?'<details><summary>Autres espèces du lieu ('+other.length+')</summary><div class="v27-picks">'+cards(other)+'</div></details>':''}
 <label class="v27-field">Shiny inattendu ou autre espèce<select id="v27-unexpected"><option value="">Choisir parmi toutes les espèces</option>${P.opts(D.species.map(p=>[p.id,'#'+p.id+' · '+p.name]),x.caught&&!s.ids.includes(x.caught)?x.caught:'')}</select></label>
 ${x.caught?`<div class="v27-face v27-confirm">${img(x.caught)}<span><strong>${E(name(x.caught))}</strong><small>Une seule capture sera ajoutée au journal.</small></span></div>
 <div class="v27-grid"><label class="v27-field">Forme<select id="v27-variant">${P.opts(formList(x.caught,s.forms?.[x.caught]),s.forms?.[x.caught]||'Standard')}</select></label>
 <label class="v27-field">Date de capture<input id="v27-date" type="date" value="${D.today()}"></label></div>
 ${remaining.length?`<label class="v27-switch"><input type="checkbox" id="v27-continue">Relancer à zéro pour ${remaining.length===1?'la cible restante':'les '+remaining.length+' cibles restantes'}</label>`:''}`:'<p class="v27-note">Choisis le Pokémon attrapé avant de confirmer. Annuler laisse la shasse ouverte.</p>'}
 </div>`;
 window.ShinyDexUI.modalOpen('Quel Pokémon as-tu attrapé ?',details,b('Annuler','close')+`<button data-action="xp-v27-confirm" class="v27-btn yes" ${x.caught?'':'disabled'}>Valider la capture</button>`);
}
act('finish',id=>{const h=live(id);if(!h)return;const z=stats(h);finish={id,caught:z.ids.length===1?z.ids[0]:0,time:Date.now()};showFinish()});
function caught(d){if(!finish||!D.speciesById.has(+d))return;finish.caught=+d;showFinish();$('.v27-confirm')?.scrollIntoView({block:'nearest'})}
act('obtained',caught);
P.changes.caught=e=>{if(e.target.id!=='v27-unexpected')return false;caught(e.target.value);return true};
act('confirm',()=>{
 if(!finish||!finish.caught)return;
 const {id,caught:d,time}=finish,h=live(id);if(!h)return;
 const s=stats(h),form=$('#v27-variant')?.value||'Standard',date=$('#v27-date')?.value;
 if(!date||!$('#v27-date').checkValidity())return P.toast('Indique une date valide.',true);
 const extra=$('#v27-continue')?.checked,remaining=s.ids.filter(n=>n!==d),end=pause(s,time);
 const cid='SH-'+id;
 if(S.captures.some(c=>c.id===cid))return P.toast('Cette sortie possède déjà une capture.',true);
 const wrong=s.locked?.includes(d)||A.warnings(A.idx(h.game),d,s.method).locked;
 if(wrong&&!confirm('Un verrou est signalé pour cette rencontre. Confirmer tout de même la capture observée ?'))return;
 finish=null;P.modalClose();
 D.batch(()=>{
  const details=[s.method,s.condition,s.personal?'Taux d’apparition personnels':'',s.label,s.key==='horde'?'1 essai = 1 horde':'',duration(end.elapsed)].filter(Boolean).join(' · ');
  D.saveCapture({id:cid,dex:d,game:h.game,method:h.method,qty:1,attempts:+h.count,form,date,charm:s.arg?(s.arg.charm?'Oui':'Non'):'Inconnu',
   meta:{location:s.location,ownership:'Possédé',huntStart:D.dateOnly(h.started),huntEnd:date,methodDetail:details.slice(0,230),
   odds:!wrong&&s.p?Number((1/s.p).toFixed(4)):'',oddsConditions:details,details:'Cibles de la sortie · '+s.ids.map(name).join(', ')}});
  remember(id,{...end,caught:d,captureId:cid,finished:date});
  D.saveHunt({...h,dex:d,status:'Réussie',result:name(d)});
  if(extra&&remaining.length)fresh(h,s,remaining);
 });
 deltaMem.delete(id);P.toast(name(d)+' ajouté au journal. '+(D.hasDevice()?'Envoi en cours.':'Enregistré sur cet appareil.'));
});
})();
