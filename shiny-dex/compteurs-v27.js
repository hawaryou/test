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
/* Le total de la sortie est monotone entre deux captures. Les essais du journal
   sont les différences entre jalons. Chaque jalon tient sur une ligne Sheets. */
const checkpoint=s=>Math.max(0,Number(s.lastPhase?.total)||0);
const phaseSize=(h,s)=>Math.max(0,+h.count-checkpoint(s));
const phaseNo=s=>(+s.lastPhase?.number||0)+1;
const phaseKey=(id,n)=>'phase29.'+id+'.'+n;
A.phaseOf=id=>{
 const ref=String(id);
 if(!ref.startsWith('SH-'))return null;
 const final=P.get(k(ref.slice(3)))?.finalPhase;
 if(final?.captureId===id)return final;
 const prev=/^SH-(.+)-P(\d+)$/.exec(ref);
 const mark=prev&&P.get(phaseKey(prev[1],prev[2]));
 return mark?.captureId===id?mark:null
};
const unit=s=>s.key==='horde'?'hordes':['egg','masuda'].includes(s.key)?'œufs':s.key==='reset'?'resets':'essais';
const unitTotal=(s,n)=>F(n)+' '+(n===1?unit(s).slice(0,-1):unit(s));
const hasLog=s=>!!(s.lastPhase||s.finalPhase);
function phaseStrip(h,s){
 const prior=s.lastPhase;
 const n=phaseNo(s);
 return `<div class="phase29"><span>Phase ${n} · <b>${unitTotal(s,phaseSize(h,s))}</b></span>${prior?b('Voir les phases','phases',h.id):'<small>Depuis le départ</small>'}</div>`
}
function recap(h,s){
 if(!hasLog(s))return '';
 const n=(+s.lastPhase?.number||0)+(s.finalPhase?1:0);
 return b(n===1?'1 phase':n+' phases','phases',h.id)
}
act('phases',id=>{
 const h=get(id);if(!h)return;
 const s=stats(h),rows=[];
 for(let i=1;i<phaseNo(s);i++){
  const item=i===s.lastPhase?.number?s.lastPhase:P.get(phaseKey(id,i));
  if(item)rows.push(item)
 }
 if(s.finalPhase)rows.push(s.finalPhase);
 const pending=h.status==='En cours'?'En cours':'Sans capture';
 const extra=s.finalPhase?'':`<div class="phaseLine29"><div><b>Phase ${phaseNo(s)} · ${pending}</b><small>${E(label(h))}</small></div><b>${unitTotal(s,phaseSize(h,s))}</b></div>`;
 const items=rows.slice().reverse().map(r=>{
  const c=P.capture(r.captureId),t=c?.dex||r.caught;
  const content=`${img(t)}<div><small>Phase ${r.number} · ${E(P.date(c?.date||r.date))}</small><b>${E(name(t))}</b>${tag(r.off?'Hors cible':'Cible',r.off?'amber':'green')}</div><span><b>${unitTotal(s,r.tries)}</b><small>Cumul ${F(r.total)}</small><small>${duration(r.elapsed)}</small></span>`;
  return c?`<button class="phaseLine29" type="button" data-action="edit-capture" data-id="${E(c.id)}">${content}${P.icon('right',16)}</button>`:`<div class="phaseLine29">${content}</div>`
 }).join('');
 const initial=s.original||s.ids;
 window.ShinyDexUI.modalOpen('Détail des phases',`<div class="log29"><div class="total29"><b>${E(s.location||h.game)}</b><strong>${unitTotal(s,h.count)} au total</strong><small>${E(initial.map(name).join(' · '))}</small></div>${extra}${items}<p class="v27-note">Chaque ligne reprend les essais de la phase au moment de la capture. Touche un shiny pour ouvrir sa fiche.</p></div>`)
});
function continuation(s,d){
 const left=s.ids.filter(x=>x!==d),off=!s.ids.includes(d);
 if(!left.length)return '';
 const radio=(code,title,desc,checked)=>`<label><input type="radio" name="after29" id="v27-${code}" ${checked?'checked':''}><span><b>${title}</b><small>${desc}</small></span></label>`;
 return `<fieldset class="after29"><legend>Après la capture</legend>
 ${radio('keep','Continuer avec le total',off?'Tes cibles restent actives. Seule la phase repart à zéro.':'La phase repart à zéro pour '+left.map(name).join(', ')+'.',off)}
 ${radio('end','Terminer la shasse','Retrouve cette sortie dans ton historique.',!off)}
 ${radio('continue','Relancer à zéro','Nouvelle sortie pour '+(left.length===1?'une cible.':left.length+' cibles.'),false)}
 </fieldset>`
}
function subset(s,ids){
 const total=ids.reduce((sum,d)=>sum+(s.percent?.[d]||0),0);
 return {ids,share:s.share==null?null:Math.min(1,total/100),locked:(s.locked||[]).filter(i=>ids.includes(i))}
}


const deltaMem=new Map();
function activeCard(h){
 const s=stats(h),id=h.id;
 const stage=s.location||label(h);
 return box(`<div class="v27-flex"><div class="v27-face"><div class="v27-stack">${s.ids.slice(0,3).map(d=>img(d)).join('')}</div><div><h2>${E(stage)}</h2><small>${E(h.game)} · ${E(s.label||h.method)}</small></div></div>${focusId?'':'<button type="button" class="focus28" data-action="xp-v27-expand" data-k="'+E(id)+'">'+P.icon('expand',16)+' Agrandir</button>'}</div>
 ${s.location||s.personal?'<p class="v27-note">'+E([s.method,s.condition,s.personal?'Taux d’apparition personnels':''].filter(Boolean).join(' • '))+'</p>':''}
 <div class="v27-chips">${s.ids.map(d=>tag(name(d)+(s.percent?.[d]?' · '+pct(s.percent[d]):''))).join('')}</div>
 <div class="v27-count"><div><strong>${F(h.count)}</strong><small>${s.lastPhase?'Total · ':''}${s.key==='horde'?'hordes · '+F(5*h.count)+' Pokémon':['egg','masuda'].includes(s.key)?'œufs':s.key==='reset'?'resets':'rencontres / essais'}</small></div>
 <div data-clock="${E(id)}"><strong>${duration(elapsed(s))}</strong><small>${tempo(s,h.count)} · ${s.run?'En cours':'En pause'}</small></div></div>
 ${phaseStrip(h,s)}
 <div class="v27-controls">${[1,5,10].map(n=>b('+'+n,'count'+n,id,n===1?'main':'')).join('')}${b('−1','minus',id)}</div>
 <div class="v27-flex v27-list-actions">${b(s.run?'Ⅱ  Pause':'▷  Reprendre','clock',id)}${b('Corriger','editcount',id)}${deltaMem.has(id)?b('Annuler le clic','undo',id):''}</div>
 ${s.lastPhase?'<small class="phaseOdds29">Probabilités de la phase en cours</small>':''}${indicator(s,phaseSize(h,s))}
 <div class="v27-actions">${b('✦  Shiny obtenu !','finish',id,'yes')}${b(s.lastPhase?'Arrêter ici':'Terminer sans capture','stop',id,'plain')}</div>`,'v27-hunt')
}
let focusId='';A.expanded=()=>focusId;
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
  return `<div class="largeHunt28"><div class="row28">${b('← Mes shasses','shrink')}${A.awake()}</div><div class="keys29"><small>Espace pour ajouter 1 · Échap pour réduire</small></div>${activeCard(shown)}</div>`
 }
 exitFocus();
 return P.head('Mes shasses','Un compteur commun par sortie. Valide l’espèce attrapée à la fin.',active.length?b('＋ Nouvelle shasse','planner','route','main'):'')+nav('hunts')+
 (active.length?'<div class="wakeBar29">'+A.awake()+'</div><div class="v27-hunt-grid">'+active.map(activeCard).join('')+'</div>':'<div class="emptyHunt28"><h2>Où veux-tu shasser ?</h2><p>Choisis une ou plusieurs cibles pour démarrer ton premier compteur.</p></div>')+
 launchGrid()+
 (!active.length&&S.hunts.length?'<div class="row28 last28">'+P.link('Relancer une sortie passée','archives')+'</div>':'')
}
function past(){
 const done=S.hunts.filter(h=>h.status!=='En cours');
 return P.head('Historique des shasses','Retrouve tes résultats et relance une sortie à zéro.')+nav('archives')+
 (done.length?box(`<div class="v27-flex"><h2>Sorties terminées</h2>${tag(F(done.length))}</div>${done.slice().sort((x,y)=>String(y.updated).localeCompare(String(x.updated))).slice(0,pastLimit).map(h=>{
 const z=stats(h);return `<div class="v27-flex v27-past"><div class="v27-face">${img(z.caught||h.dex)}<span><b>${E(z.caught?name(z.caught):label(h))}</b><small>${E([z.location,h.game,h.status].filter(Boolean).join(' · '))}</small><small>${E(P.date(z.finished||String(h.updated||'').slice(0,10)))}</small></span></div><span>${F(h.count)} ${z.key==='horde'?'hordes':'essais'}<small>${duration(elapsed(z))}</small></span><div class="v27-actions">${recap(h,z)}${z.captureId&&P.capture(z.captureId)?'<button class="v27-btn" data-action="edit-capture" data-id="'+E(z.captureId)+'">Fiche</button>':''}${z.ids?.length?b('Relancer','again',h.id):''}</div></div>`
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
 const s=stats(h);
 if(value<checkpoint(s))return P.toast('La phase précédente est validée à '+F(checkpoint(s))+'. Ce total est conservé.',true);
 if(!undo)deltaMem.set(id,{before:+h.count,after:value});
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
 window.ShinyDexUI.modalOpen('Corriger le compteur',`<label class="v27-field">Nouveau total${stats(h).lastPhase?' · minimum '+F(checkpoint(stats(h))):''}<input type="number" id="v27-edit" min="${checkpoint(stats(h))}" max="9999999" step="1" inputmode="numeric" value="${+h.count}"></label>`,b('Annuler','close')+b('Valider','edit-ok',id,'main'));
});
act('edit-ok',id=>{const x=$('#v27-edit');if(!x.value||!x.checkValidity())return P.toast('Compteur invalide.',true);const v=+x.value;P.modalClose();adjust(id,v)});
act('close',()=>P.modalClose());
function fresh(h,s,ids){
 const {caught,captureId,finished,original,lastPhase,finalPhase,...rest}=s;
 create({game:h.game,method:h.method,rate:h.rate,count:0,dex:ids[0],multiplier:h.multiplier},
  {...rest,...subset(s,ids),run:Date.now(),sessions:1,base:0,elapsed:0});
}
act('again',id=>{const h=get(id);if(h){const s=stats(h);fresh(h,s,s.ids);go('hunts')}});
act('stop',id=>{
 const h=live(id);if(!h||!confirm('Terminer la shasse sans nouvelle capture ? Les rencontres et les phases validées resteront dans ton historique.'))return;
 const s=stats(h);
 D.batch(()=>{remember(id,{...pause(s),finished:D.today()});D.saveHunt({...h,status:s.lastPhase?'Terminée':'Échec',result:s.lastPhase?'Arrêt après '+s.lastPhase.number+' phase'+(s.lastPhase.number>1?'s':''):'Sans capture'})});
 deltaMem.delete(id);P.toast(s.lastPhase?'Sortie terminée. Les captures des phases précédentes sont conservées.':'Sortie enregistrée sans capture.')
});
let finish;
function showFinish(){
 const x=finish,h=live(x.id);if(!h)return;
 const s=stats(h),list=[...new Set([...s.ids,...(s.pool||[])])];
 const cards=ids=>ids.map(id=>`<button class="v27-mon" data-action="xp-v27-obtained" data-k="${id}" aria-pressed="${x.caught===id}">${img(id)}<strong>${E(name(id))}</strong>${id===x.caught?'✓':''}</button>`).join('');
 const other=list.filter(d=>!s.ids.includes(d));
 const details=`<div class="v27-finish"><p>${E(h.game)} · ${F(h.count)} ${s.key==='horde'?'hordes':'essais'} · ${duration(elapsed(s,x.time))}</p>
 <div class="v27-over">Tes cibles</div><div class="v27-picks">${cards(s.ids)}</div>
 ${other.length?'<details><summary>Autres espèces du lieu ('+other.length+')</summary><div class="v27-picks">'+cards(other)+'</div></details>':''}
 <label class="v27-field">Shiny inattendu ou autre espèce<select id="v27-unexpected"><option value="">Choisir parmi toutes les espèces</option>${P.opts(D.species.map(p=>[p.id,'#'+p.id+' · '+p.name]),x.caught&&!s.ids.includes(x.caught)?x.caught:'')}</select></label>
 ${x.caught?`<div class="v27-face v27-confirm">${img(x.caught)}<span><strong>${E(name(x.caught))}</strong><small>${s.ids.includes(x.caught)?'Cible obtenue':'Hors cible'} · Phase ${phaseNo(s)}</small><small>${unitTotal(s,phaseSize(h,s))} au journal · Total ${F(h.count)}</small></span></div>
 <div class="v27-grid"><label class="v27-field">Forme<select id="v27-variant">${P.opts(formList(x.caught,s.forms?.[x.caught]),s.forms?.[x.caught]||'Standard')}</select></label>
 <label class="v27-field">Date de capture<input id="v27-date" type="date" value="${D.today()}"></label></div>
 ${continuation(s,x.caught)}`:'<p class="v27-note">Choisis le Pokémon attrapé avant de confirmer. Annuler laisse la shasse ouverte.</p>'}
 </div>`;
 window.ShinyDexUI.modalOpen('Quel Pokémon as-tu attrapé ?',details,b('Annuler','close')+`<button data-action="xp-v27-confirm" class="v27-btn yes" ${x.caught?'':'disabled'}>Valider la capture</button>`);
}
act('finish',id=>{const h=live(id);if(!h)return;const z=stats(h);finish={id,total:+h.count,number:phaseNo(z),caught:z.ids.length===1?z.ids[0]:0,time:Date.now()};showFinish()});
function caught(d){if(!finish||!D.speciesById.has(+d))return;finish.caught=+d;showFinish();$('.v27-confirm')?.scrollIntoView({block:'nearest'})}
act('obtained',caught);
P.changes.caught=e=>{if(e.target.id!=='v27-unexpected')return false;caught(e.target.value);return true};
act('confirm',()=>{
 if(!finish||!finish.caught)return;
 const {id,caught:d,time}=finish,h=live(id);if(!h)return;
 const s=stats(h),form=$('#v27-variant')?.value||'Standard',date=$('#v27-date')?.value;
 if(!date||!$('#v27-date').checkValidity())return P.toast('Indique une date valide.',true);
 if(+h.count!==finish.total||phaseNo(s)!==finish.number||+h.count<checkpoint(s)){
  finish=null;P.modalClose();return P.toast('Le compteur a changé. Vérifie le total avant de valider.',true)
 }
 const off=!s.ids.includes(d),remaining=s.ids.filter(n=>n!==d),end=pause(s,time);
 const keep=remaining.length>0&&$('#v27-keep')?.checked,again=remaining.length>0&&$('#v27-continue')?.checked;
 const number=phaseNo(s),tries=phaseSize(h,s),cid='SH-'+id+(keep?'-P'+number:'');
 if(S.captures.some(c=>c.id===cid))return P.toast('Cette phase possède déjà une capture.',true);
 const wrong=s.locked?.includes(d)||A.warnings(A.idx(h.game),d,s.method).locked;
 if(wrong&&!confirm('Un verrou est signalé pour cette rencontre. Confirmer tout de même la capture observée ?'))return;
 const mark={number,caught:d,captureId:cid,date,off,total:+h.count,tries,elapsed:Math.max(0,end.elapsed-(s.lastPhase?.atMs||0)),atMs:end.elapsed};
 finish=null;P.modalClose();
 D.batch(()=>{
  const details=[s.method,s.condition,s.personal?'Taux d’apparition personnels':'',s.label,s.key==='horde'?'1 essai = 1 horde':'',duration(mark.elapsed)].filter(Boolean).join(' · ');
  const info='Phase '+number+(off?' · Hors cible':' · Cible')+' · '+unitTotal(s,tries)+' · Total '+F(h.count);
  D.saveCapture({id:cid,dex:d,game:h.game,method:h.method,qty:1,attempts:tries,form,date,charm:s.arg?(s.arg.charm?'Oui':'Non'):'Inconnu',
   meta:{location:s.location,ownership:'Possédé',huntStart:s.lastPhase?.date||D.dateOnly(h.started),huntEnd:date,methodDetail:details.slice(0,230),
   odds:!wrong&&s.p?Number((1/s.p).toFixed(4)):'',oddsConditions:details,details:info+'\nCibles de la phase · '+s.ids.map(name).join(', ')}});
  if(keep){
   D.saveExtra(phaseKey(id,number),mark);
   remember(id,{...end,...subset(s,remaining),lastPhase:mark,original:s.original||s.ids,run:s.run?Date.now():0});
   D.saveHunt({...h,dex:remaining[0],count:+h.count});
  }else{
   remember(id,{...end,caught:d,captureId:cid,finished:date,finalPhase:mark});
   D.saveHunt({...h,dex:d,status:'Réussie',result:name(d)});
   if(again)fresh(h,s,remaining)
  }
 });
 deltaMem.delete(id);
 P.toast(name(d)+' ajouté au journal. '+(keep?'Phase '+(number+1)+' · total conservé à '+F(h.count)+'.':D.hasDevice()&&!D.waiting30()?'Envoi en cours.':'Enregistré sur cet appareil.'));
});
})();
