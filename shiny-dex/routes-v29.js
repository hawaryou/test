/* Comparaison par table, avec une seule proposition par version et lieu. */
(()=>{
'use strict';
const A=window.SD27,D=window.DexCore,S=D.state,P=window.ShinyPlus;
const {b,act,sel,box,E,F,pct,tag,nav,img,name,game,go,render,$}=A;
const current=()=>A.atlasGame();
let version=current(),mode='missing',method='',multi=false,limit=9,query='',chosen=[],last,cache,visible=[];
const fixed=new Set(['Cadeau','Rencontre fixe','Trouée Cachée','Échange interne','Œuf offert','Itinérant terrestre','Itinérant aquatique','Poké Flûte','Obscur','Obscur • revanche','Carapuce à O','Wailmerrosoir','Devon Scope']);
const cmp=new Intl.Collator('fr',{numeric:true});
const order=(a,b)=>b.rate-a.rate||b.rows.length-a.rows.length||cmp.compare(a.place,b.place)||a.g-b.g||cmp.compare(a.method,b.method)||a.key-b.key;
const unique=xs=>[...new Set(xs)];
function safaris(){
 const known=new Map();
 for(const h of S.hunts){
  const g=A.idx(h.game);if(![21,22].includes(g)||version>=0&&g!==version)continue;
  const s=A.stats(h),type=s.condition,slots=Array.isArray(s.pool)?s.pool.map(Number):[];
  if(s.method!=='Safari des Amis'||![2,3].includes(slots?.length)||!slots.every((d,i)=>window.SDGeo.safari[type]?.[i]?.includes(d)))continue;
  const alias=(s.location||'').split(' · ').slice(2).join(' · ');
  const stamp=String(h.started||h.updated||'');
  const id=JSON.stringify([g,type,alias||slots]);
  if(!known.has(id)||known.get(id).stamp<stamp)known.set(id,{g,type,alias,slots,stamp})
 }
 return [...known.values()]
}
function rank(index,ids){
 const saved=safaris();
 const key=[version,method,+multi,ids.join('.'),JSON.stringify(saved)].join(':');
 if(key===last)return cache;
 const wanted=new Set(ids),methods=new Set(),scores=[],unknown=[],memo=new Map();
 for(const [v,places] of Object.entries(index)){
  const g=Number(v);
  if(g<=3||version>=0&&version!==g)continue;
  for(const [place,tables] of Object.entries(places)){
   let winner=null,other=null;
   for(const k of tables){
    const t=A.group(k);
    if(fixed.has(t.method))continue;
    methods.add(t.method);
    if(method&&method!==t.method||!wanted.size)continue;
    const rows=t.rows.filter(([d])=>{
     if(!wanted.has(d))return false;
     const key=g+'|'+t.method+'|'+d;
     if(!memo.has(key))memo.set(key,!A.warnings(g,d,t.method).locked);
     return memo.get(key)
    });
    if(!rows.length||multi&&rows.length<2)continue;
    const score=rows.reduce((n,x)=>n+x[1],0);
    const valid=rows.every(r=>Number.isFinite(r[1])&&r[1]>0)&&score<=100.05;
    const entry={g,place,key:k,method:t.method,condition:t.condition,rows,rate:valid?Math.min(100,Math.round(score*10000)/10000):0};
    if(valid){if(!winner||order(entry,winner)<0)winner=entry}
    else if(!other||order(entry,other)<0)other=entry
   }
   if(winner)scores.push(winner);
   else if(other)unknown.push(other);
  }
 }
 if(saved.length)methods.add('Safari des Amis');
 if(!method||method==='Safari des Amis')for(const s of saved){
  const rows=s.slots.filter(d=>wanted.has(d)).map(d=>[d,100/s.slots.length,30,30]);
  if(!rows.length||multi&&rows.length<2)continue;
  scores.push({g:s.g,place:'Safari '+s.type+(s.alias?' · '+s.alias:''),method:'Safari des Amis',
   condition:s.slots.length+' emplacements déjà renseignés · vérifie la configuration',rows,
   rate:100*rows.length/s.slots.length,safari:s,key:-1});
 }
 last=key;
 cache={scores:scores.sort(order),unknown:unknown.sort(order),methods:[...methods].sort(cmp.compare)};
 return cache
}
function card(x,rankNo){
 const index=visible.push(x)-1;
 const top=rankNo===1,entries=x.rows.slice().sort((a,b)=>b[1]-a[1]);
 const row=([d,w,l,h,f])=>`<div>${img(d)}<span>${E(name(d))}${f?' · '+E(f):''}</span><b>${w?pct(w):'Variable'}</b></div>`;
 return `<article class="v27-box zone29${top?' lead29':''}" data-score="${x.rate}" data-g="${x.g}" data-key="${x.key}">
 <div class="v27-flex"><span class="rank29">${top?P.icon('prize',17)+' Premier choix':rankNo?'N° '+rankNo:'Non classé'}</span><strong>${x.rate?pct(x.rate):'Taux variable'}</strong></div>
 <div><h2>${E(x.place)}</h2><small>${E(game(x.g))} · ${E(x.method)}</small></div>
 ${x.condition?.length>78?'<details class="conditions29"><summary>'+E(x.condition.slice(0,55))+'…</summary><p>'+E(x.condition)+'</p></details>':'<small>'+E(x.condition||'Conditions standard')+'</small>'}
 ${x.rate?'<div class="meter29" aria-hidden="true"><i style="width:'+x.rate+'%"></i></div>':''}
 <div class="found29">${entries.slice(0,4).map(row).join('')}${entries.length>4?'<details><summary>Voir les '+(entries.length-4)+' autres</summary>'+entries.slice(4).map(row).join('')+'</details>':''}</div>
 ${b('Préparer · '+entries.length+' cible'+(entries.length>1?'s':''),'best-pick',index,top?'main':'')}
 </article>`
}
const buttons=(list,current,fn)=>'<div class="chips28">'+list.map(([k,t])=>`<button type="button" aria-pressed="${current===k}" data-action="xp-v27-${fn}" data-k="${k}">${E(t)}</button>`).join('')+'</div>';
function view(){
 const head=P.head('Meilleurs lieux','Repère les zones où tu as le plus de chances de rencontrer une espèce recherchée.',P.link('Mes cibles','radar','star'))+nav('best');
 const index=A.atlasIndex();
 if(!index){if(!A.atlasStarted())A.load();return head+A.loadInfo()}
 const pins=window.ShinySmart.targets(),held=new Set(S.captures.filter(A.held).map(c=>+c.dex)),missing=D.species.filter(x=>!held.has(x.id)).map(x=>x.id);
 const ids=mode==='missing'?missing:mode==='pins'?pins:chosen;
 const {scores,unknown,methods}=rank(index,ids);
 visible=[];
 const versions=[[-1,'Tous les jeux'],...A.games];
 const missingData=version>=0&&(!index[version]||!Object.keys(index[version]).length);
 const gameInfo=missingData?A.noData(version):version>=0&&version<=3?'Les chromatiques ne sont pas visibles directement dans ce jeu. Essaie une autre version.':'';
 const prompt=!ids.length?(mode==='pins'?'Épingle des Pokémon dans Mes cibles ou passe en sélection libre.':mode==='manual'?'Ajoute au moins une espèce pour lancer la comparaison.':'Toutes les espèces sont présentes dans ton stock.'):'';
 const custom=mode!=='manual'?'':A.input('Ajouter une espèce','best-query',query,'Nom ou numéro')+A.searchResults(query,'best-add',chosen);
 const filters=box(`<div class="v27-flex"><h2>Espèces recherchées</h2>${tag(F(ids.length)+' sélectionnée'+(ids.length>1?'s':''))}</div>
 ${buttons([['missing','Manquantes'],['pins','Mes cibles'],['manual','Au choix']],mode,'best-mode')}
 ${custom}
 ${mode!=='missing'&&ids.length?'<div class="v27-chips">'+ids.map(d=>`<button class="v27-picked" data-action="xp-v27-best-drop" data-k="${d}" aria-label="Retirer ${E(name(d))} de cette comparaison">${img(d)}${E(name(d))} ×</button>`).join('')+'</div>':''}
 <div class="v27-grid">${sel('Version','best-game',versions,version)}${sel('Rencontre','best-method',[['','Toutes'],...methods],method)}</div>
 <label class="v27-switch"><input type="checkbox" id="best-multi" ${multi?'checked':''}>Au moins deux espèces recherchées ensemble</label>
 <small>${mode==='missing'?'D’après ton stock actuel. ':''}Le pourcentage indique la part des rencontres correspondant à tes cibles. La probabilité shiny se calcule dans le compteur.</small>`,'choose29');
 const intro=gameInfo||prompt;
 if(intro)return head+filters+box('<p>'+E(intro)+'</p>'+(gameInfo?'<div class="v27-actions">'+b('Comparer tous les jeux','best-all')+b('Saisie libre','best-free')+'</div>':mode==='pins'?P.link('Choisir mes cibles','radar'):''))+A.glossSource();
 const more=(n)=>n>limit?b('Afficher les lieux suivants','best-more'):'';
 const title=(n,t)=>`<h2 class="group29">${F(n)} ${t}</h2>`;
 const grid=(arr,ranked,size)=>`<div class="zones29">${arr.slice(0,size).map((x,i)=>card(x,ranked?i+1:0)).join('')}</div>`;
 const summary=`<details class="why29"><summary>Comment les lieux sont-ils classés ?</summary><p>Pour chaque lieu et version, on garde la méthode et les conditions qui donnent la plus grande somme de taux pour les espèces choisies. À égalité, plus d’espèces passent devant. Les taux de deux horaires ou méthodes différents ne s’additionnent jamais.</p><p>Les cadeaux, les rencontres fixes et les verrous identifiés sont exclus. Les Safaris des Amis déjà configurés sont repris depuis tes sorties sur X et Y. Les taux manquants restent à part. La durée d’une rencontre varie d’un jeu et d’une technique à l’autre.</p></details>`;
 const first=scores[0];
 const shortcut=first?`<button class="shortcut29" type="button" data-action="xp-v27-best-view">
 <i>${P.icon('map',24)}</i><span><small>Premier choix · ${E(game(first.g))}</small><b>${E(first.place)}</b><small>${E(first.method)} · ${first.rows.length} cible${first.rows.length>1?'s':''}</small></span><strong>${pct(first.rate)}<small>apparition</small></strong>${P.icon('right',18)}</button>`:'';
 return head+shortcut+filters+summary+
 (scores.length?title(scores.length,scores.length===1?'lieu classé':'lieux classés')+grid(scores,true,limit)+more(scores.length):unknown.length?box('<h2>Rencontres à taux variable</h2><p>Aucun taux fixe comparable ici. Les lieux suivants sont triés par nombre d’espèces recherchées.</p>'):box('<h2>Aucun lieu compatible</h2><p>Change de version ou élargis tes critères. Certaines rencontres ne sont pas documentées.</p>'+b('Élargir à tous les jeux','best-all')+P.link('Saisie libre','v27-best-free','plus')))+
 (unknown.length?(scores.length?'<details class="why29"><summary>'+F(unknown.length)+' autres lieux sans taux fixe</summary>'+grid(unknown,false,unknownLimit)+(unknown.length>unknownLimit?b('Voir les suivants','best-more-variable'):'')+'</details>':grid(unknown,false,limit)+more(unknown.length)):'')+A.glossSource()
}
let unknownLimit=6;
const reset=()=>{limit=9;unknownLimit=6;query=''};
function open(what,g){version=g;mode=what;multi=false;method='';reset();go('best')}
P.actions['best-game']=()=>open('missing',current());
P.actions['best-pins']=()=>open('pins',current());
P.actions.best=()=>{
 if(document.body.dataset.page==='atlas'&&current()!==version){version=current();method='';reset()}
 go('best')
};
P.register('best',view);P.labels.best='Meilleurs lieux';
act('best-view',()=>$('.lead29')?.scrollIntoView({block:'start'}));
act('best-mode',m=>{mode=m;reset();render()});
act('best-all',()=>{version=-1;method='';multi=false;reset();render()});
act('best-more',()=>{limit+=9;render()});
act('best-more-variable',()=>{unknownLimit+=6;render();const e=$('.why29:has(.zones29)');if(e)e.open=true});
act('best-add',d=>{chosen=unique([...chosen,+d]);reset();render();$('#v27-best-query')?.focus({preventScroll:true})});
act('best-drop',d=>{chosen=(mode==='pins'?window.ShinySmart.targets():chosen).filter(x=>x!==+d);mode='manual';reset();render()});
act('best-pick',k=>{
 const x=visible[k];if(!x)return;
 const ids=x.rows.map(r=>r[0]),s=x.safari;
 if(s)A.prepareSafari(s.g,s.type,s.alias,s.slots,ids);
 else A.prepareTable(x.g,x.place,x.key,ids)
});
act('best-free',()=>A.withList(mode==='pins'?window.ShinySmart.targets():mode==='manual'?chosen:[],version));
P.changes.best=e=>{
 const x=e.target;
 if(x.id==='v27-best-game'){version=+x.value;method=''}
 else if(x.id==='v27-best-method')method=x.value;
 else if(x.id==='best-multi')multi=x.checked;
 else return false;
 reset();render();return true
};
P.inputs.best=e=>{if(e.target.id!=='v27-best-query')return false;query=e.target.value;A.refresh();return true};
})();
