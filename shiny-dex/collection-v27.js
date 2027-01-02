/* Vues de collection fondées sur le journal et les métadonnées locales. */
(()=>{
'use strict';
const D=window.DexCore,S=D.state,P=window.ShinyPlus,A=window.SD27,O=window.ShinyOddsEngine;
const {b,act,E,F,name,img,go,render,tag,tabs,box,gloss,$,norm,sel,input,pct,formList}=A;
const dexNav=v=>tabs([['Pokémon','pokedex',v==='pokedex'],['Familles','families',v==='families'],['Évolutions','evolutions',v==='evolutions'],['Formes','forms',v==='forms']]);
const logNav=v=>tabs([['Journal','captures',v==='captures'],['Doublons','duplicates',v==='duplicates'],['Calendrier','calendar',v==='calendar'],['Records','records',v==='records'],['Bilan annuel','annual',v==='annual'],['Souvenirs du jour','memories',v==='memories']]);
P.dexNav=dexNav;P.logNav=logNav;
const edit=(c,text)=>`<button data-action="edit-capture" data-id="${E(c.id)}" class="v27-line">${img(c.dex)}<span><strong>${E(name(c.dex))}${c.qty>1?' ×'+F(c.qty):''}</strong><small>${E(text||[c.game,c.method,c.date].filter(Boolean).join(' · '))}</small></span><i>›</i></button>`;
const held=c=>!['Échangé','Évolué','Perdu'].includes(D.getMeta(c.id).ownership);
const total=cs=>cs.reduce((s,c)=>s+(Number(c.qty)||1),0);
const pad=n=>String(n).padStart(2,'0');
const qty=cs=>{const counts=new Map();for(const c of cs)counts.set(c.dex,(counts.get(c.dex)||0)+(+c.qty||1));return counts};
const groups=new Map(),parent=window.SDGeo.parent;
function root(id){let n=+id;while(parent[n])n=parent[n];return n}
function depth(id){return parent[id]?1+depth(parent[id]):0}
for(const {id} of D.species){const k=root(id);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(id)}
for(const set of groups.values())set.sort((a,b)=>depth(a)-depth(b)||a-b);
const families=[...groups].filter(([k,ids])=>ids.length>1);
const sourceName=(d,cap=false)=>(cap?'D':'d')+(/^[aeiouyàâäéèëêîïôöûü]/i.test(name(d))?'’':'e ')+E(name(d));
function familyCard(ids,counts){
 const n=ids.filter(d=>counts.get(d)).length;
 const free=ids.reduce((sum,d)=>sum+Math.max(0,(counts.get(d)||0)-1),0);
 return `<article class="v27-family"><div class="v27-flex"><strong>Famille ${sourceName(ids[0])}</strong>${tag(n+' / '+ids.length,n===ids.length?'green':'')}</div>
 <div class="v27-branch">${ids.map(d=>`<button class="${counts.get(d)?'got':''}" data-action="detail" data-id="${d}" data-k="${d}" title="${E(name(d))}"><small>${parent[d]?sourceName(parent[d],true):'Base'}</small>${img(d)}<strong>${E(name(d))}</strong><small>${counts.get(d)?'✓ ×'+counts.get(d):'À obtenir'}</small></button>`).join('')}</div>
 <small>${n===ids.length?'Famille complète':(ids.length-n)+' espèce'+(ids.length-n>1?'s':'')+' à obtenir'} · ${free?free+' exemplaire'+(free>1?'s':'')+' en plus, toutes formes confondues':'Garde un exemplaire de chaque espèce'}</small></article>`
}
const familyMatch=(d,q)=>!q||norm(name(d)).includes(norm(q))||String(d)===q;
let familyQ='',familyFilter=S.captures.length?'started':'all',familyLimit=18;
function familyView(){
 const counts=qty(S.captures.filter(held));
 const n=ids=>ids.filter(d=>counts.has(d)).length;
 const views=families.filter(([k,ids])=>ids.some(d=>familyMatch(d,familyQ))&&(familyFilter==='all'||(familyFilter==='started'?n(ids)>0&&n(ids)<ids.length:familyFilter==='complete'?n(ids)===ids.length:n(ids)<ids.length)));
 const full=families.filter(([k,ids])=>n(ids)===ids.length).length;
 return P.head('Familles d’évolution','Conserve un shiny de chaque espèce, y compris les évolutions alternatives.',P.link('Que faire évoluer ?','evolutions','family'))+dexNav('families')+
 box('<div class="v27-flex"><h2>'+full+' familles complètes sur '+families.length+'</h2>'+tag(F(views.length)+' résultats')+'</div><div class="v27-grid">'+input('Espèce','familyQ',familyQ,'Évoli, Tarsal, numéro…')+sel('Progression','familyFilter',[['started','Commencées'],['missing','Incomplètes'],['complete','Complètes'],['all','Toutes les familles']],familyFilter)+'</div><small>Les familles couvrent toutes les générations. Les évolutions régionales peuvent nécessiter une forme spécifique.</small>')+
 '<div class="v27-grid">'+(views.slice(0,familyLimit).map(([k,ids])=>familyCard(ids,counts)).join('')||'<p>Aucune famille dans cette sélection.</p>')+'</div>'+(views.length>familyLimit?b('Plus de familles','more-families'):'')
}
P.register('families',familyView);
act('family',v=>{familyQ=name(+v);familyFilter='all';P.modalClose();go('families')});
act('more-families',()=>{familyLimit+=24;render()});
A.detail=d=>{
 const ids=groups.get(root(d)),variants=D.forms.filter(f=>f.id===d);
 return (variants.length?'<div class="v27-actions">'+b('Voir les formes ('+variants.length+')','variants',d)+'</div>':'')+(ids?.length>1?familyCard(ids,qty(S.captures.filter(held))):'')
};
let formQ='',formGroup='',formStatus='',formLimit=36;
const formsFor=(x)=>{
 const a=norm(x.form),list=String(x.form||'').split(/\s*\/\s*/).map(norm);
 return a?list:[]
};
const mixed=c=>formsFor(c).length>1;
const uncertain=()=>S.captures.filter(c=>held(c)&&mixed(c));
const mixedNotes=()=>{const rows=uncertain();return !rows.length?'':`<details><summary>Formes à préciser · ${rows.length} fiche${rows.length>1?'s':''}</summary><p>Plusieurs formes sont indiquées sur la même fiche. Vérifie la répartition des exemplaires avant de les proposer à l’échange. Chaque forme est signalée comme présente uniquement si le nombre d’exemplaires couvre toutes les formes indiquées.</p>${rows.map(c=>edit(c,c.form+' · '+c.game)).join('')}</details>`};
function matched(f){return S.captures.filter(c=>+c.dex===f.id&&held(c)&&formsFor(c).length<=c.qty&&formsFor(c).includes(norm(f.form)))}
function formView(){
 const all=D.forms.map(f=>({...f,caps:matched(f)})),seen=all.filter(f=>f.caps.length).length;
 const filtered=all.filter(f=>(!formGroup||f.family===formGroup)&&(familyMatch(f.id,formQ)||norm(f.form).includes(norm(formQ)))&&(!formStatus||!!f.caps.length===(formStatus==='yes')));
 const groups=[...new Set(all.map(f=>f.family))];
 return P.head('Formes et variantes','Identifie tes formes dans le journal et suis leur progression séparément.')+dexNav('forms')+
 box('<div class="v27-flex"><h2>'+seen+' / '+all.length+' formes renseignées</h2>'+tag(pct(seen*100/all.length),'green')+'</div><div class="v27-grid three">'+input('Espèce ou variante','formQ',formQ,'Zarbi, Hisui…')+sel('Catégorie','formGroup',[['','Toutes'],...groups],formGroup)+sel('Possession','formStatus',[['','Toutes'],['yes','Obtenues'],['no','À obtenir']],formStatus)+'</div><small>'+filtered.length+' résultats · Sont incluses les formes temporaires ou verrouillées. Le visuel représente l’espèce. Une fiche « Standard » ne valide aucune variante.</small>'+mixedNotes())+
 '<div class="v27-forms">'+filtered.slice(0,formLimit).map(f=>`<article class="v27-form-item ${f.caps.length?'got':''}">${img(f.id)}<strong>${E(name(f.id))}</strong><b>${E(f.form)}</b><small>${E(f.family)}</small>${f.caps.length?`<button class="v27-btn yes" data-action="edit-capture" data-id="${E(f.caps[0].id)}">✓ ${f.caps.some(mixed)?'Fiche mixte':F(total(f.caps))+' obtenu(s)'}</button>`:b('Renseigner','mark-form',f.index)}</article>`).join('')+'</div>'+(filtered.length>formLimit?b('Voir les suivantes','more-forms'):'')
}
act('variants',d=>{formQ=String(d);formGroup=formStatus='';P.modalClose();go('forms')});
act('more-forms',()=>{formLimit+=36;render()});
act('mark-form',k=>{
 const f=D.forms[+k];if(!f)return;
 const list=S.captures.filter(c=>c.dex===f.id&&held(c));
 window.ShinyDexUI.modalOpen(E(name(f.id))+' · '+E(f.form),`<p>${E(f.nature)}${f.notes?' · '+E(f.notes):''}</p>${list.length?'<p>Modifie la forme sur la fiche correspondante. Une fiche avec plusieurs exemplaires leur attribue la même forme.</p>'+list.map(c=>edit(c,c.form+' · '+c.game+' · '+(c.date||'sans date'))).join(''):''}`,b('Chercher un lieu','where',f.id)+b('Nouvelle capture','add-form',k,'main'))
});
act('add-form',k=>{const f=D.forms[+k];window.ShinyDexUI.captureForm(f.id);$('#capture-form [name=form]').value=f.form});
P.register('forms',formView);
let dupeSearch='',dupeOnly=false;
const dupes=()=>{
 const groups=new Map();
 for(const c of S.captures.filter(held)){
  if(mixed(c))continue;
  const form=c.form||'Standard',key=c.dex+'-'+encodeURIComponent(norm(form)).replace(/[^A-Za-z0-9._-]/g,v=>'_'+v.charCodeAt(0)).slice(0,82);
  if(!groups.has(key))groups.set(key,{dex:c.dex,form,key,items:[]});
  groups.get(key).items.push(c)
 }
 return [...groups.values()].map(x=>({...x,n:total(x.items),open:!!P.get('trade27.'+x.key,false)})).filter(x=>x.n>1).sort((a,b)=>b.n-a.n||a.dex-b.dex)
};
A.dupes=dupes;A.mixed=mixed;A.held=held;
function dupeView(){
 const all=dupes(),list=all.filter(x=>familyMatch(x.dex,dupeSearch)&&(!dupeOnly||x.open));
 const count=x=>x.reduce((s,k)=>s+k.n-1,0);
 return P.head('Mes doublons','Marque les exemplaires à échanger. Une copie de chaque forme reste réservée.',P.link('Évolutions possibles','evolutions','family'))+logNav('duplicates')+
 gloss('RÉSERVE DE LA COLLECTION',count(all)+' exemplaires en surplus',count(all.filter(x=>x.open))+' proposés à l’échange. Les Pokémon échangés, perdus ou évolués sont exclus.')+
 box('<div class="v27-grid">'+input('Pokémon','dupeSearch',dupeSearch,'Nom ou numéro')+sel('Disponibilité','dupeOnly',[[0,'Tous les doublons'],[1,'À échanger']],Number(dupeOnly))+'</div><small>Seules les captures de même espèce et de même forme sont regroupées. Les fiches avec plusieurs formes sont mises à part. Le stock reste inchangé.</small>'+mixedNotes())+
 '<div class="v27-grid">'+list.map(x=>box(`<div class="v27-flex"><div class="v27-face">${img(x.dex)}<div><strong>${E(name(x.dex))}</strong><small>${E(x.form)} · ${F(x.n)} en stock</small></div></div>${tag('+'+F(x.n-1),'green')}</div>
 <div class="v27-actions">${b(x.open?'✓ À échanger · retirer':'Marquer à échanger','trade',x.key,x.open?'yes':'')}${b('Famille','family',x.dex)+(window.SDGeo.parent.some((p,i)=>p===x.dex&&!A.have(i))?b('Évolutions','evos-from',x.dex):'')}</div><details><summary>Voir les fiches</summary>${x.items.map(c=>edit(c)).join('')}</details>`)).join('')+'</div>'+(!list.length?'<p>Aucun doublon pour cette sélection.</p>':'')
}
P.register('duplicates',dupeView);
act('trade',k=>{const x=dupes().find(y=>y.key===k);if(x)P.save('trade27.'+k,!x.open)});
const valid=c=>/^\d{4}-\d{2}-\d{2}$/.test(c.date);
let month='',pickedDay=0;
function calendar(){
 const dated=D.exemplars30().filter(valid),months=[...new Set(dated.map(c=>c.date.slice(0,7)))].sort().reverse();
 if(!month)month=months[0]||D.today().slice(0,7);
 const [year,m]=month.split('-').map(Number),days=new Date(year,m,0).getDate(),offset=(new Date(year,m-1,1).getDay()+6)%7;
 const hits=dated.filter(c=>c.date.startsWith(month)),perDay=day=>hits.filter(c=>c.date.endsWith('-'+pad(day)));
 const fmt=s=>new Date(s+'-01T12:00:00').toLocaleDateString('fr-FR',{month:'long',year:'numeric'});
 const highlight=months.map(k=>[k,total(dated.filter(c=>c.date.startsWith(k)))]).sort((a,b)=>b[1]-a[1])[0];
 const buttons=Array.from({length:days},(_,i)=>{const a=perDay(i+1),n=total(a);return `<button type="button" class="v27-day d${Math.min(n,3)}" data-action="xp-v27-day" data-k="${i+1}" aria-pressed="${pickedDay===i+1}" aria-label="${i+1} ${fmt(month)} · ${n} exemplaires"><span>${i+1}</span>${n?img(a[0].dex)+'<b>×'+F(n)+'</b>':''}</button>`}).join('');
 const rows=(pickedDay?perDay(pickedDay):hits).sort((a,b)=>b.date.localeCompare(a.date));
 return P.head('Calendrier des captures','Sélectionne un jour pour retrouver les fiches de tes shiny.')+logNav('calendar')+
 box('<div class="v27-flex"><h2>'+fmt(month)+' · '+F(total(hits))+' exemplaires</h2><div class="v27-actions">'+'<button type="button" class="v27-btn" data-action="xp-v27-month" data-k="-1" aria-label="Mois précédent">←</button>'+sel('Mois','month',[...new Set([month,...months])].sort().reverse().map(v=>[v,fmt(v)]),month)+'<button type="button" class="v27-btn" data-action="xp-v27-month" data-k="1" aria-label="Mois suivant">→</button>'+'</div></div>'+
 '<div class="v27-calendar">'+['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'].map(day=>'<small>'+day+'</small>').join('')+'<span></span>'.repeat(offset)+buttons+'</div>'+
 '<p class="v27-note">'+(highlight?'Meilleur mois · '+fmt(highlight[0])+' avec '+F(highlight[1])+' exemplaires. ':'')+F(total(S.captures)-dated.length)+' exemplaires sans date.</p>')+
 box('<div class="v27-flex"><h2>'+(pickedDay?pickedDay+' '+fmt(month):'Tout le mois')+'</h2>'+(pickedDay?b('Voir tout le mois','day',0):'')+'</div><div class="v27-grid">'+(rows.map(c=>c.total>1?P.btn(E(name(c.dex))+' · '+F(c.number)+'/'+F(c.total)+' · '+E(P.date(c.date))+' · '+E(c.location||c.game),'correct30','data-id='+Number(c.dex)):edit(c,[c.game,c.location,P.date(c.date)].filter(Boolean).join(' · '))).join('')||'<p>Aucune capture à cette date.</p>')+'</div>')
}
act('day',d=>{pickedDay=+d===pickedDay?0:+d;render();if(pickedDay&&matchMedia('(max-width:760px)').matches)document.querySelector('#view-root>.v27-box:last-child')?.scrollIntoView({block:'start'})});
act('month',k=>{const [yr,m]=month.split('-').map(Number);const n=new Date(yr,m-1+Number(k),1);pickedDay=0;month=n.getFullYear()+'-'+pad(n.getMonth()+1);render()});
P.register('calendar',calendar);
function knownRate(c){
 const m=D.getMeta(c.id),a=+m.odds;
 if(a>1)return a;
 const f=O.family(c.game),k=({'Rencontres libres':'wild','Masuda':'masuda','Safari des Amis':'safari','Reset':'reset','Expéditions Dynamax':'dynamax'})[c.method];
 if(!k||O.canCharm(f)&&!['Oui','Non'].includes(c.charm))return 0;
 return O.calculate({game:c.game,method:k,charm:c.charm==='Oui'}).denom||0
}
function records(){
 const usable=S.captures.filter(c=>+c.attempts>0).sort((a,b)=>a.attempts-b.attempts);
 const best=usable[0],long=usable.at(-1),byRate=usable.map(c=>({c,rate:knownRate(c)})).filter(x=>x.rate>0).sort((a,b)=>b.rate-a.rate);
 const rare=byRate[0],over=byRate.sort((a,b)=>b.c.attempts/b.rate-a.c.attempts/a.rate)[0];
 const byDay={};for(const c of D.exemplars30().filter(valid))(byDay[c.date]??=[]).push(c);
 const day=Object.entries(byDay).sort((a,b)=>total(b[1])-total(a[1]))[0];
 const timed=S.hunts.map(h=>A.stats(h)).filter(z=>z.caught&&z.elapsed>0).sort((x,y)=>y.elapsed-x.elapsed)[0];
 const trophy=(t,c,value,empty='Pas encore de fiche compatible')=>`<article class="v27-award"><div class="v27-over">${E(t)}</div>${c?`<div class="v27-face">${img(c.dex)}<div><strong>${E(value)}</strong><small>${E(name(c.dex))} · ${E(c.game)}</small></div></div><button class="v27-btn" data-action="edit-capture" data-id="${E(c.id)}">Voir la capture</button>`:'<p>'+E(empty)+'</p>'}</article>`;
 return P.head('Musée des records','Tes meilleurs souvenirs, du premier essai à la shasse la plus longue.')+logNav('records')+
 '<div class="v27-awards">'+trophy('Éclair',best,F(best?.attempts)+' essais')+trophy('Persévérance',long,F(long?.attempts)+' essais')+
 trophy('Taux le plus rare',rare?.c,'1 / '+F(rare?.rate,1),'Renseigne une probabilité sur une fiche.')+
 trophy('Au-delà de la moyenne',over?.c,F((over?.c.attempts||0)/(over?.rate||1),2)+' × la moyenne')+
 trophy('Temps actif le plus long',P.capture(timed?.captureId),timed?A.duration(timed.elapsed):'','Valide une capture chronométrée pour débloquer cette vitrine.')+
 '<article class="v27-award"><div class="v27-over">Journée record</div>'+(day?'<div class="v27-face">'+img(day[1][0].dex)+'<div><strong>'+F(total(day[1]))+' exemplaires</strong><small>'+E(day[0])+'</small></div></div>'+b('Voir cette journée','day-record',day[0]):'<p>Aucune date renseignée.</p>')+'</article></div>'+
 box('<h2>Les 5 plus grands compteurs</h2><p class="v27-note">'+F(usable.length)+' fiches avec un compteur positif, dont '+F(byRate.length)+' avec un taux shiny renseigné ou calculable. Les essais peuvent correspondre à des œufs, des rencontres ou des groupes. Le classement des taux porte sur le shiny, hors fréquence d’apparition de l’espèce.</p>'+usable.slice(-5).reverse().map(c=>edit(c,F(c.attempts)+' essais · '+c.game+' · '+c.method)).join(''))
}
P.register('records',records);
act('day-record',s=>{month=s.slice(0,7);pickedDay=+s.slice(8);go('calendar')});
P.changes.collection=e=>{
 const x=e.target,k=x.dataset.terrain;if(!k)return false;
 const fn=({month:v=>{month=v;pickedDay=0},familyFilter:v=>familyFilter=v,formGroup:v=>formGroup=v,formStatus:v=>formStatus=v,dupeOnly:v=>dupeOnly=!!+v})[k];
 if(!fn)return false;fn(x.value);familyLimit=18;formLimit=36;render();return true
};
P.inputs.collection=e=>{
 const x=e.target,k=x.dataset.placeInput;
 const fn=({familyQ:v=>{familyQ=v;if(v)familyFilter='all'},formQ:v=>formQ=v,dupeSearch:v=>dupeSearch=v})[k];
 if(!fn)return false;fn(x.value);const pos=x.selectionStart;familyLimit=18;formLimit=36;render();const el=document.getElementById(x.id);el?.focus({preventScroll:true});el?.setSelectionRange(pos,pos);return true
};
})();
