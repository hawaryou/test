/* ShinyDex 30 · validation locale et correction des exemplaires */
(()=>{
'use strict';
const D=window.DexCore,S=D.state,P=window.ShinyPlus,A=window.SD27;
const {esc:E,fmt:F,speciesName:name}=D,{icon,link,btn,normalize:norm}=P,$=s=>document.querySelector(s);
const flag=(c,k)=>c?' '+k:'',plural=(n,label)=>F(n)+' '+label+(n>1?'s':'');
const tip=(symbol,title,body,cta='')=>`<div class="tip30"><span>${icon(symbol,22)}</span><div><b>${title}</b><p>${body}</p></div>${cta}</div>`;
const cancel='<button class="btn btn-secondary" type="button" data-action="modal-close">Annuler</button>';
Object.assign(P.labels,{pending:'Données en attente',corrections:'Dates et lieux'});
P.datesLabel30=c=>{
 const dates=[...D.dates30(c).keys()].sort().reverse();
 if(dates.length<=1)return P.date(c.date);
 return P.date(dates[0])+' · +'+F(dates.length-1)
};
P.places30=c=>[...new Set([D.getMeta(c.id).location,...Object.values(S.extras['copies30.'+c.id]||{}).map(x=>x.location)].filter(Boolean))].join(' · ');
P.queueCard30=()=>{
 const groups=D.groups30(),n=groups.length;
 return '<div class="queueCard30">'+tip(n?'lock':'check',n?plural(n,'dossier')+' sur ce navigateur':'Données en attente',
 n&&D.waiting30()?'Vérifie les modifications ou retire tes essais. La connexion seule ne les envoie pas.':n&&S.queue.length?'Transmission des modifications en cours.':n?'Tes imports restent sur ce navigateur.':'Consulte ou retire les changements locaux avant tout envoi.',
 btn(n?'Vérifier les données':'Voir la liste','pending','',n?'btn-primary':'btn-secondary'))+
 '<label class="auto30"><input type="checkbox" id="manual30"'+flag(S.reviewAll30,'checked')+flag(D.busy30(),'disabled')+'> Toujours demander mon accord avant l’envoi, même en ligne</label></div>'
};
const kinds={capture:'Capture',local:'Import local',meta:'Détails',hunt:'Shasse',event:'Historique',wish:'Souhait',goal:'Objectif'};
const asText=v=>v==null||v===''?'Non renseigné':String(v);
function info(op){
 const {data:d,type:t,patch30:p}=op,k=d.key||'',v=d.value,fields=p?.fields;
 const c=t==='meta'?P.capture(d.id):null,w=d.dex||c?.dex||p?.dex;
 const parts=[w?name(w):'',d.game||c?.game,d.title,d.category,d.pokemon];
 let title=kinds[t]||'Organisation';
 if(t==='capture'||t==='local'){
  if(fields?.length===1&&fields[0]==='date'){
   title='Date de capture';
   if(op.before30?.date)parts.push(P.date(op.before30.date)+' → '+P.date(d.date))
  }
  parts.push(+d.qty>1?'×'+F(d.qty):'',fields?.length===1&&fields[0]==='date'&&op.before30?.date?'':P.date(d.date),d.method,d.form!=='Standard'?d.form:'',d.attempts!==''&&d.attempts!=null?F(d.attempts)+' essais':'')
 }else if(t==='meta'){
  if(fields?.length===1&&fields[0]==='location')title='Lieu de capture';
  parts.push((fields?.includes('location')&&op.before30?.location?op.before30.location+' → ':'')+(d.location||(fields?.includes('location')?'Lieu effacé':'')),d.nickname,d.ball,d.ownership)
 }else if(t==='hunt')parts.push(d.status,F(d.count)+' rencontres');
 else if(t==='extra'){
  if(k.startsWith('hunt27.')){title='Lieu de shasse';parts.push(v?.location,(v?.ids||[]).map(name).join(', '))}
  else if(k.startsWith('phase29.')){title='Phase '+F(v?.number);parts.push(name(v?.caught),P.date(v?.date))}
  else if(k.startsWith('copies30.')){
   title='Exemplaires';
   for(const [i,x] of Object.entries(p?.edits||v||{}))parts.push('N° '+i+' · '+[x.date&&P.date(x.date),x.location||('location'in x?'Lieu effacé':'')].filter(Boolean).join(' · '))
  }
  else if(k==='smartTargetsV20'){title='Mes cibles';parts.push((v||[]).map(name).join(', ')||'Liste vide')}
  else if(k==='evolutionPlan29'){title='Plan d’évolution';parts.push(plural(v?.length||0,'étape'))}
  else if(k.startsWith('trade27.')){title='Échange';parts.push(k.slice(8),v?'Ouvert':'Fermé')}
  else parts.push(k)
 }else if(d.notes)parts.push(d.notes);
 return {title,detail:parts.filter(Boolean).join(' · ')||d.id||k,dex:w}
}
const marked=new Set();
let confirm30=null;
function folder(group){
 const items=group.ops.map(info),op=group.ops.find(x=>x.type==='capture')||group.ops.find(x=>x.type==='hunt')||group.ops.at(-1),first=info(op);
 const mon=first.dex||items.find(z=>z.dex)?.dex,desc=items.find(z=>z.title==='Lieu de capture'||z.title==='Détails');
 const kind=group.id.startsWith('hunt:')?'Shasse':first.title;
 const text=[first.detail,...(op.type==='capture'&&desc?.detail?desc.detail.split(' · ').filter(y=>!first.detail.includes(y)):[])].join(' · ');
 const problem=group.ops.find(o=>o.block30)?.block30||group.ops.find(o=>o.lastError)?.lastError;
 const attempted=group.ops.some(o=>o.attempted);
 return `<article class="folder30${marked.has(group.id)?' selected30':''}"><div class="line30">
 <label><input type="checkbox" data-mark30="${E(group.id)}" ${flag(marked.has(group.id),'checked')} aria-label="Sélectionner ${E(text)}">
 <span class="mon30">${mon?P.sprite(mon):icon('stack')}</span>
 <span><b>${E(text)}</b><small>${E(kind)}${group.id.startsWith('capture:')?' · '+E(group.id.slice(8)):''} · ${plural(items.length,'opération')}${op.created?' · '+E(new Date(op.created).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})):''}</small></span></label>
 ${btn('Retirer','remove30','data-group="'+E(group.id)+'"'+flag(D.busy30(),'disabled'),'remove30')}</div>
 ${problem?'<p class="problem30">'+E(problem)+'</p>':''}${attempted?'<p class="problem30">Envoi déjà tenté. Vérifie le classeur avant de réessayer.</p>':''}
 <details><summary>Voir le détail</summary>${group.ops.map((o,i)=>'<div><b>'+E(items[i].title)+'</b> · '+E(items[i].detail)+(o.type==='local'?' · Cet import reste local.':'')+'</div>').join('')}</details></article>`
}
function pending(){
 const groups=D.groups30(),n=groups.length,paired=D.hasDevice(),busy=D.busy30(),canSend=paired&&navigator.onLine&&S.connected;
 const blocked=S.queue.some(o=>o.block30),sendable=S.queue.length;
 for(const id of marked)if(!groups.some(g=>g.id===id))marked.delete(id);
 const cta=link('Paramètres','settings','settings');
 let html=P.head('Données en attente','Sur ce navigateur uniquement',cta);
 if(!n)return html+`<section class="panel28 zero30"><span>${icon('check',28)}</span><h2>Aucune donnée en attente</h2><p>${paired?'La file de ce navigateur est vide.':'Tu peux associer ce navigateur sans envoyer de modifications locales.'}</p>${paired?btn('Voir le Living Dex','pokedex'):btn('Associer cet appareil','settings','','btn-primary')}</section>`;
 const intro=busy?'Synchronisation en cours':sendable?'Envoi en attente de ton accord':'Imports conservés localement';
 const subtitle=sendable?'Retire les essais et les erreurs avant l’envoi. Les données liées sont regroupées par capture ou par shasse.':'Ces imports ne sont pas destinés à Google Sheets.';
 const ctl=!paired?btn('Associer cet appareil','settings'):!canSend?btn('Relire le classeur','cloud-sync',flag(busy||!navigator.onLine,'disabled')):'';
 const note=marked.size?'Retire la sélection ou décoche-la pour pouvoir envoyer les données restantes.':!navigator.onLine?'Hors connexion. Tu peux toujours retirer les données locales.':!paired?'La connexion lit ton classeur et laisse cette liste en attente.':!canSend?'Relis le classeur pour vérifier les modifications avant l’envoi.':blocked?'Retire les corrections en conflit pour autoriser l’envoi.':'Seules les opérations restantes seront envoyées après confirmation.';
 return html+`<section class="panel28 review30">
 ${tip('lock',intro,subtitle,ctl)}
 <div class="tools30"><label><input type="checkbox" id="all30" ${flag(marked.size===n,'checked')}> Tout sélectionner</label>
 ${btn('Retirer la sélection','remove30','id="drop30"'+flag(!marked.size||busy,'disabled'),'remove30')}
 ${btn('Tout retirer','remove30','data-all="1"'+flag(busy,'disabled'),'remove30')}</div>
 <div class="folders30">${groups.map(folder).join('')}</div>
 <div class="bottom30"><div><b>${plural(n,'dossier')} · ${F(sendable)} à envoyer</b><small>${E(note)}</small></div>
 ${canSend&&sendable?btn('Envoyer les données restantes','send30',flag(busy||blocked||marked.size,'disabled'),'btn-primary'):''}</div>
 ${S.lastError?'<p class="problem30">'+E(S.lastError)+'</p>':''}</section>`
}
P.register('pending',pending);
function confirmReview(groups,send){
 if(!groups.length||D.busy30())return;
 confirm30={token:D.reviewToken30(),ids:groups.map(g=>g.id),send};
 const n=groups.length,attempted=groups.some(g=>g.ops.some(o=>o.attempted));
 const summary=send?'Ces modifications seront envoyées à ton classeur Google Sheets.':'Ces modifications seront retirées de ce navigateur. Une copie de sécurité sera conservée dans les paramètres. Aucun ordre de suppression ne sera envoyé à Google Sheets.';
 const warning=attempted?'Certaines opérations ont déjà été tentées. Le retrait local n’annule pas ce que Google a pu recevoir.':groups.some(g=>g.ops.some(o=>!('before30'in o)&&o.type!=='local'))?'Pour les anciennes modifications, la valeur d’origine peut rester indisponible jusqu’à la prochaine lecture du classeur.':'';
 window.ShinyDexUI.modalOpen(send?'Confirmer l’envoi à Google Sheets':'Confirmer le retrait local',
 `<div class="confirm30"><p>${summary}</p><ul>${groups.map(g=>'<li>'+g.ops.filter(o=>!send||o.type!=='local').map(o=>{const x=info(o);return '<b>'+E(x.title)+'</b> · '+E(x.detail)}).join('<br>')+'</li>').join('')}</ul>${warning?'<p class="problem30">'+warning+'</p>':''}</div>`,
 cancel+btn(send?'Confirmer l’envoi':'Retirer '+plural(n,'dossier'),'confirm30','',send?'btn-primary':'remove30'))
}
P.actions.remove30=el=>confirmReview(D.groups30().filter(g=>el.dataset.all||(el.dataset.group?el.dataset.group===g.id:marked.has(g.id))),false);
P.actions.send30=()=>confirmReview(D.groups30().filter(g=>g.ops.some(o=>o.type!=='local')),true);
P.actions.confirm30=async()=>{
 if(!confirm30)return;
 const {token,ids,send}=confirm30;
 confirm30=null;P.modalClose();
 try{
  if(send){
   const ok=await D.approve30(token);
   if(!ok||S.queue.length)throw Error(S.lastError||'Certaines données restent en attente.');
   P.toast('Google Sheets a confirmé les envois.')
  }else{
   const affected=D.groups30().filter(g=>ids.includes(g.id)).flatMap(g=>g.ops.map(o=>o.patch30?.id||o.data.id));
   D.discard30(ids,token);marked.clear();
   for(const [key,d] of drafts)if(affected.includes(d.id)||!P.capture(d.id))drafts.delete(key);
   P.toast('Retrait local effectué. Copie disponible dans les paramètres.')
  }
 }catch(e){P.toast(e.message,true)}
 if(document.body.dataset.page==='pending')P.render()
};

// Une ligne par exemplaire. Les brouillons restent disponibles entre pages et filtres.
let query='',version='',mode='all',page=1,species=0;
const drafts=new Map(),length=24;
let visible=new Map();
const keyOf=c=>c.id+':'+c.number;
function matches(c,mode){
 return mode==='date'?!c.date:mode==='location'?!c.location.trim():mode==='incomplete'?!c.date||!c.location.trim():mode==='draft'?drafts.has(keyOf(c)):true
}
function page30(){
 const all=D.exemplars30(),q=norm(query);
 const filtered=all.filter(c=>(!species||+c.dex===species)&&(!version||c.game===version)&&(!q||[name(c.dex),String(c.dex).padStart(4,'0'),c.location,c.game,c.id,c.form,D.getMeta(c.id).nickname].some(v=>norm(v).includes(q))));
 const list=filtered.filter(c=>matches(c,mode)).sort((a,b)=>a.dex-b.dex||String(a.id).localeCompare(String(b.id))||a.number-b.number);
 const games=[...new Set(all.map(c=>c.game).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'fr'));
 const pages=Math.max(1,Math.ceil(list.length/length));page=Math.min(pages,Math.max(1,page));
 visible=new Map(list.slice((page-1)*length,page*length).map(c=>[keyOf(c),c]));
 const tabs=[['all','Tous'],['date','Sans date'],['location','Sans lieu'],['incomplete','À compléter']].map(([key,title])=>`<button type="button" aria-pressed="${mode===key}" data-action="xp-mode30" data-mode="${key}">${title} <b>${F(filtered.filter(c=>matches(c,key)).length)}</b></button>`).join('');
 return P.head('Dates et lieux','Complète tes captures sans changer le nombre de Pokémon.',link('Living Dex','pokedex','grid'))+
 `<section class="panel28 filters30"><div class="fields30">
 <label><span>${icon('search',15)} Rechercher</span><input id="find30" type="search" autocomplete="off" placeholder="Pokémon, numéro, lieu ou surnom…" value="${E(query)}"></label>
 <label><span>${icon('grid',15)} Jeu d’origine</span><select id="game30">${P.opts([['','Tous les jeux'],...games],version)}</select></label></div>
 <div class="tools30"><div class="chips28">${tabs}</div>${species?link(name(species),'clear30','close'):query||version||mode!=='all'?link('Effacer les filtres','clear30','close'):''}</div></section>
 <div id="bar30">${bar()}</div>
 <div class="list30">${visible.size?[...visible.values()].map(row30).join(''):'<section class="panel28 zero30"><h2>Aucun exemplaire pour ces filtres</h2>'+btn('Voir tous les Pokémon','clear30')+'</section>'}</div>
 <datalist id="places30"></datalist>
 ${pages>1?'<div class="pager30">'+btn('Précédent','step30','data-step="-1"'+flag(page===1,'disabled'))+'<b>'+F(page)+' / '+F(pages)+'</b>'+btn('Suivant','step30','data-step="1"'+flag(page===pages,'disabled'))+'</div>':''}`
}
function row30(c){
 const key=keyOf(c),draft=drafts.get(key),v={...c,...draft?.values},m=D.getMeta(c.id),label=name(c.dex);
 const detail=[c.game||'Jeu inconnu',c.form&&c.form!=='Standard'?c.form:c.method,m.nickname].filter(Boolean).join(' · ');
 return `<article class="edit30${draft?' dirty30':''}" data-key30="${E(key)}">
 <div class="identity30"><span class="mon30">${P.sprite(c.dex)}</span><div><b>${E(label)} ${+c.total>1?'<em>'+F(c.number)+' / '+F(c.total)+'</em>':''}</b>
 <small>${E(detail)}</small><small>${E(c.id)}${m.ownership&&m.ownership!=='Possédé'?' · '+E(m.ownership):''}</small></div></div>
 <label><span>${icon('calendar',15)} Date de capture</span><input type="date" aria-label="Date de capture de ${E(label)}" data-part30="date" value="${E(v.date)}" max="${D.today()}"></label>
 <label><span>${icon('pin',15)} Lieu de capture</span><input type="text" list="places30" autocomplete="off" maxlength="240" aria-label="Lieu de capture de ${E(label)}" data-part30="location" value="${E(v.location)}" placeholder="Choisir ou saisir un lieu"></label>
 <button type="button" data-action="xp-undo30" aria-label="Annuler les modifications de ${E(label)}" title="Annuler pour cet exemplaire" ${flag(!draft,'disabled')}>${icon('restore',19)}<span>Annuler</span></button></article>`
}
function bar(){
 const n=drafts.size,auto=S.connected&&navigator.onLine&&D.hasDevice()&&!D.waiting30()&&!S.reviewAll30;
 return `<div class="tools30 save30"><div><b>${n?plural(n,'exemplaire')+' modifié'+(n>1?'s':''):'Une ligne par exemplaire'}</b>
 <small>${n?(auto?'Enregistrement avec envoi à Google Sheets.':'Enregistrement sur ce navigateur, en attente de ton accord.'):'Tu peux renseigner le lieu sans connaître la date.'}</small></div>
 <div class="tools30">${n?link('Annuler tout','cancel30','close'):''}${btn(n?'Enregistrer ('+F(n)+')':'Enregistrer','save30',flag(!n,'disabled'),'btn-primary')}</div></div>`
}
P.register('corrections',page30);
function reset(){page=1;species=0;query='';version='';mode='all'}
P.actions.correct30=el=>{reset();species=Number(el.dataset.id)||0;P.goto('corrections')};
P.actions.corrections=()=>{reset();P.goto('corrections')};
P.actions.clear30=()=>{reset();P.render()};
P.actions.mode30=el=>{mode=el.dataset.mode;page=1;P.render()};
P.actions.step30=el=>{page+=Number(el.dataset.step);P.render();document.querySelector('.filters30')?.scrollIntoView({block:'start'})};
P.actions.undo30=el=>{drafts.delete(el.closest('[data-key30]').dataset.key30);P.render()};
P.actions.cancel30=()=>{if(drafts.size>1&&!confirm('Annuler toutes les modifications non enregistrées de cette liste ?'))return;drafts.clear();P.render()};
P.actions.save30=()=>{
 if(!drafts.size)return;
 try{
  const invalid=[...drafts.values()].find(x=>x.invalid||('date'in x.values&&!x.values.date));
  if(invalid)throw Error('Indique une date valide pour '+name(invalid.dex)+' ou annule la modification de sa date.');
  const n=drafts.size;
  D.saveDetails30([...drafts.values()]);
  drafts.clear();P.render();
  P.toast(plural(n,'exemplaire')+' mis à jour'+(D.waiting30()?' sur ce navigateur. Envoi à valider.':'.'))
 }catch(e){P.toast(e.message,true)}
};
function modify(t){
 const count=drafts.size,el=t.closest('[data-key30]'),key=el.dataset.key30,c=visible.get(key);
 if(!c)return;
 const draft=drafts.get(key)||{id:c.id,n:c.number,dex:c.dex,qty:c.total,original:{date:c.date,location:c.location},values:{}};
 const k=t.dataset.part30,v=t.value.trim();
 if(k==='date')draft.invalid=!t.validity.valid;
 if(v!==draft.original[k])draft.values[k]=v;else delete draft.values[k];
 if(Object.keys(draft.values).length||draft.invalid)drafts.set(key,draft);else drafts.delete(key);
 el.classList.toggle('dirty30',drafts.has(key));el.querySelector('button').disabled=!drafts.has(key);
 if(count!==drafts.size)$('#bar30').innerHTML=bar()
}
P.inputs.manage30=({target:t})=>{
 if(t.id==='find30'){
  const pos=t.selectionStart;query=t.value;page=1;P.render();
  const el=$('#find30');el.focus({preventScroll:true});el.setSelectionRange(pos,pos);return true
 }
 if(t.dataset.part30){modify(t);return true}
 return false
};
P.changes.manage30=({target:t})=>{
 if(t.id==='manual30'){S.reviewAll30=t.checked;D.hold30();D.persist();return true}
 if(t.id==='all30'||t.hasAttribute('data-mark30')){
  const ids=t.id==='all30'?D.groups30().map(g=>g.id):[t.dataset.mark30];
  for(const id of ids)t.checked?marked.add(id):marked.delete(id);
  P.render();return true
 }
 if(t.id==='game30'){version=t.value;page=1;P.render();return true}
 if(t.dataset.part30){modify(t);return true}
 return false
};
document.addEventListener('focusin',async({target:t})=>{
 if(t.dataset?.part30!=='location')return;
 const game=visible.get(t.closest('[data-key30]').dataset.key30)?.game;
 const fill=()=>{
  const el=$('#places30');if(!el||document.activeElement!==t)return;
  const known=S.captures.filter(c=>c.game===game).map(c=>D.getMeta(c.id).location).filter(Boolean);
  const items=[...new Set([...known,...Object.keys(A.atlasIndex()?.[A.idx(game)]||{})])].sort((a,b)=>a.localeCompare(b,'fr'));
  el.innerHTML=items.map(x=>'<option value="'+E(x)+'"></option>').join('')
 };
 fill();if(!A.atlasIndex()){await A.load();fill()}
});
window.addEventListener('beforeunload',e=>{if(drafts.size){e.preventDefault();e.returnValue=''}});
})();

