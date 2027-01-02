/* Souvenirs des années précédentes et Bingo Shiny. */
(()=>{
'use strict';
const D=window.DexCore,S=D.state,P=window.ShinyPlus,E=D.esc,F=D.fmt;
const valid=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&!isNaN(Date.parse(s+'T12:00:00Z'))&&new Date(s+'T12:00:00Z').toISOString().slice(0,10)===s;
let day=D.today(),difficulty='variete';
function memories(date){
 const result=[];
 if(!valid(date))return result;
 for(const c of S.captures){
  for(const [d,qty] of D.dates30(c)){
   if(valid(d)&&d.slice(5)===date.slice(5)&&d.slice(0,4)<date.slice(0,4)&&qty>0)result.push({...c,date:d,qty})
  }
 }
 return result.sort((a,b)=>b.date.localeCompare(a.date)||Number(a.dex)-Number(b.dex))
}
function memoryRow(c){
 return '<button type="button" class="memory-row33" data-action="edit-capture" data-id="'+E(c.id)+'">'+P.sprite(c.dex)+
 '<span><b>'+E(D.speciesName(c.dex))+(c.qty>1?' ×'+F(c.qty):'')+'</b><small>'+E([P.date(c.date),c.game,c.method].filter(Boolean).join(' · '))+'</small></span>'+P.icon('right',17)+'</button>'
}
function teaser(){
 const list=memories(D.today());if(!list.length)return '';
 const n=list.reduce((a,c)=>a+c.qty,0);
 return '<section class="memory-teaser33"><div class="memory-icon33">'+P.icon('calendar',27)+'</div><div><small>À cette date</small><h2>Souvenirs du jour</h2><p>'+F(n)+' shiny'+(n>1?'s':'')+' capturé'+(n>1?'s':'')+' les années précédentes.</p></div>'+P.btn('Voir les souvenirs','memories','','btn-secondary')+'</section>'
}
window.ShinyHistory33={teaser};
function shift(delta){
 const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+delta);
 const next=d.toISOString().slice(0,10);if(valid(next)&&next<=D.today())day=next;P.render()
}
function memoryView(){
 const list=memories(day),n=list.reduce((a,c)=>a+c.qty,0),years=[...new Set(list.map(c=>c.date.slice(0,4)))];
 return P.head('Souvenirs du jour','Retrouve tes captures du même jour et du même mois les années précédentes.',P.link('Journal','captures','log'))+
 P.logNav('memories')+
 '<section class="panel33"><div class="toolbar33"><label>Date de référence <input type="date" id="memory-day33" value="'+E(day)+'" max="'+D.today()+'"></label>'+
 P.btn('Jour précédent','memory-prev')+P.btn('Jour suivant','memory-next',day>=D.today()?'disabled':'')+
 P.btn('Aujourd’hui','memory-today')+'</div><p>'+F(n)+' exemplaire(s) · '+F(years.length)+' année(s)</p></section>'+
 (years.length?years.map(y=>'<section class="panel33"><h2>'+E(y)+'</h2><div class="memory-list33">'+list.filter(c=>c.date.startsWith(y)).map(memoryRow).join('')+'</div></section>').join(''):
 '<section class="panel33"><h2>Aucun souvenir pour cette date</h2><p>Essaie une autre date ou complète les dates de ton journal.</p></section>')
}
P.register('memories',memoryView);
P.actions['memory-prev']=()=>shift(-1);
P.actions['memory-next']=()=>shift(1);
P.actions['memory-today']=()=>{day=D.today();P.render()};
P.changes.memories=e=>{
 if(e.target.id!=='memory-day33')return false;
 if(valid(e.target.value)&&e.target.value<=D.today()){day=e.target.value;P.render()}return true
};

// Les objectifs automatiques portent sur les fiches ajoutées après la création.
const definitions=[
 ['qty',1,'Enregistrer un shiny'],['qty',3,'Enregistrer 3 shinies'],['qty',5,'Enregistrer 5 shinies'],
 ['species',3,'Capturer 3 espèces différentes'],['games',2,'Capturer dans 2 jeux différents'],
 ['methods',2,'Utiliser 2 méthodes différentes'],['gens',2,'Capturer dans 2 générations'],
 ['new',2,'Ajouter 2 espèces inédites au Dex'],['new',3,'Ajouter 3 espèces inédites au Dex'],
 ['short',1,'Réussir une shasse en 10 tentatives ou moins'],
 ['long',1,'Réussir une shasse en 1 000 tentatives ou plus'],
 ['repeat',2,'Capturer 2 exemplaires d’une même espèce'],
 ['first',1,'Réussir une shasse du premier coup'],
 ['manual',1,'Prendre une photo d’un shiny'],['manual',1,'Écrire une anecdote de shasse']
];
const hash=s=>{
 let a=2166136261,b=5381;for(let i=0;i<s.length;i++){a=Math.imul(a^s.charCodeAt(i),16777619);b=Math.imul(b,33)^s.charCodeAt(i)}
 return (a>>>0).toString(16).padStart(8,'0')+(b>>>0).toString(16).padStart(8,'0')
};
const key='bingo33';
const board=()=>S.extras[key]||null;
const shuffle=a=>{
 const out=a.slice();for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out
};
function progress(b){
 if(!b)return [];
 const baseline=new Set(b.baseline||[]),known=new Set(b.known||[]);
 const fresh=S.captures.filter(c=>!baseline.has(hash(String(c.id))));
 const count=fresh.reduce((n,c)=>n+Math.max(1,Number(c.qty)||1),0);
 const distinct=fn=>new Set(fresh.map(fn).filter(v=>v!==''&&v!=null)).size;
 const tries=c=>c.attempts!==''&&c.attempts!=null&&Number.isFinite(+c.attempts)?+c.attempts:0;
 const amounts={};
 for(const c of fresh)amounts[c.dex]=(amounts[c.dex]||0)+Math.max(1,Number(c.qty)||1);
 const values={
  qty:count,species:distinct(c=>Number(c.dex)),games:distinct(c=>(c.game||'').trim().toLowerCase()),
  methods:distinct(c=>(c.method||'').trim().toLowerCase()),gens:distinct(c=>D.generation(c.dex)||null),
  new:new Set(fresh.map(c=>Number(c.dex)).filter(d=>!known.has(d))).size,
  short:fresh.filter(c=>tries(c)>0&&tries(c)<=10).length,
  long:fresh.filter(c=>tries(c)>=1000).length,
  first:fresh.filter(c=>tries(c)===1).length,
  repeat:Math.max(0,...Object.values(amounts))
 };
 return b.cells.map((c,i)=>Math.min(c.target,c.type==='manual'?(b.checked?.[i]?1:0):(values[c.type]||0)))
}
function lines(done){
 const combos=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
 return combos.filter(line=>line.every(i=>done[i]))
}
function save(b){D.saveExtra(key,b)}
function create(){
 const old=board(),history=(old?.history||[]).slice();
 if(old?.cells){
  const done=progress(old).map((v,i)=>v>=old.cells[i].target);
  history.unshift({id:old.id,started:old.started,ended:D.today(),difficulty:old.difficulty,completed:done.filter(Boolean).length,lines:lines(done).length})
 }
 const pool=shuffle(definitions.filter(x=>x[0]!=='manual')),picked=[],types=new Set();
 for(const item of pool){if(!types.has(item[0])){picked.push(item);types.add(item[0])}if(picked.length===8)break}
 picked.push(shuffle(definitions.filter(x=>x[0]==='manual'))[0]);
 const cells=shuffle(picked).map(([type,target,label])=>{
  if(difficulty==='detente'&&target>1){target=({qty:2,species:2,new:1}[type]||target);label=({
   qty:'Enregistrer 2 shinies',species:'Capturer 2 espèces différentes',
   new:'Ajouter une espèce inédite au Dex'
  })[type]||label}
  if(difficulty==='expert'&&target>1){
   target=type==='species'?5:type==='repeat'?3:target+2;
   label=({
    qty:'Enregistrer '+target+' shinies',species:'Capturer '+target+' espèces différentes',
    games:'Capturer dans '+target+' jeux différents',methods:'Utiliser '+target+' méthodes différentes',
    gens:'Capturer dans '+target+' générations',new:'Ajouter '+target+' espèces inédites au Dex',
    repeat:'Capturer '+target+' exemplaires d’une même espèce'
   })[type]||label
  }
  return {type,target,label}
 });
 const b={id:D.uid('bingo'),started:D.today(),difficulty,cells,checked:{},
  baseline:S.captures.map(c=>hash(String(c.id))),known:[...new Set(S.captures.map(c=>Number(c.dex)))],history:history.slice(0,12)};
 if(JSON.stringify(b).length>44000){P.toast('Collection trop volumineuse pour enregistrer cette grille dans Sheets.',true);return}
 save(b);P.toast('Nouvelle grille Bingo créée');P.render()
}
function bingoView(){
 const b=board(),opts=[['detente','Détente'],['variete','Variété'],['expert','Expert']];
 const choose='<label>Style de grille <select id="bingo-style33">'+P.opts(opts,difficulty)+'</select></label>';
 let html=P.head('Bingo Shiny','Complète des défis de capture et aligne trois cases pour réussir un bingo.')+
 '<section class="panel33"><div class="toolbar33">'+choose+P.btn(b?'Nouvelle grille':'Créer ma grille','bingo-new','','btn-primary')+'</div>'+
 '<p>La grille suit les nouvelles fiches de capture ajoutées après sa création. Les cases personnelles se cochent à la main.</p></section>';
 if(b?.cells){
  const values=progress(b),done=values.map((v,i)=>v>=b.cells[i].target),wins=lines(done),n=done.filter(Boolean).length;
  html+='<section class="panel33"><div class="bingo-heading33"><div><small>Depuis le '+E(P.date(b.started))+'</small><h2>Ma grille · '+E(opts.find(x=>x[0]===b.difficulty)?.[1]||'Variété')+'</h2></div>'+
  '<strong>'+n+' / 9</strong></div><p>'+F(wins.length)+' ligne(s) ou diagonale(s) complétée(s)'+(n===9?' · Grille complète !':'')+'</p>'+
  '<div class="bingo-grid33">'+b.cells.map((c,i)=>{
   const manual=c.type==='manual',won=done[i],content='<small>'+(won?'✓ Terminé':manual?'Manuel':'Automatique')+'</small><b>'+E(c.label)+'</b><span>'+values[i]+' / '+c.target+'</span>';
   return '<div class="bingo-cell33 '+(won?'won33':'')+'">'+
    (manual?'<button type="button" data-action="xp-bingo-check" data-i="'+i+'" aria-pressed="'+won+'">'+content+'</button>'+
     '<button type="button" class="bingo-edit33" data-action="xp-bingo-edit" data-i="'+i+'">Modifier le défi</button>':'<div>'+content+'</div>')+'</div>'
  }).join('')+'</div></section>';
  if(b.history?.length)html+='<section class="panel33"><h2>Anciennes grilles</h2>'+b.history.map(h=>'<p>'+E(P.date(h.started))+' · '+F(h.completed)+'/9 cases · '+F(h.lines)+' bingo(s)</p>').join('')+'</section>'
 }else html+='<section class="panel33"><h2>Prêt pour le bingo ?</h2><p>Choisis un style et crée ta grille de neuf défis.</p></section>';
 return html
}
P.register('bingo',bingoView);
P.changes.bingo=e=>{if(e.target.id!=='bingo-style33')return false;difficulty=e.target.value;return true};
P.actions['bingo-new']=()=>{
 if(!board()){create();return}
 ShinyDexUI.modalOpen('Créer une nouvelle grille','<p>La grille actuelle sera archivée avec son résultat.</p>',P.btn('Annuler','bingo-cancel')+P.btn('Créer la grille','bingo-confirm','','btn-primary'))
};
P.actions['bingo-cancel']=()=>ShinyDexUI.modalClose();
P.actions['bingo-confirm']=()=>{ShinyDexUI.modalClose();create()};
P.actions['bingo-check']=el=>{
 const b=board(),i=Number(el.dataset.i);if(b?.cells[i]?.type!=='manual')return;
 const next=JSON.parse(JSON.stringify(b));next.checked=next.checked||{};next.checked[i]=!next.checked[i];save(next);P.render()
};
let editing=-1;
P.actions['bingo-edit']=el=>{
 const b=board(),i=Number(el.dataset.i);if(b?.cells[i]?.type!=='manual')return;editing=i;
 ShinyDexUI.modalOpen('Modifier le défi personnel','<form id="bingo-edit-form33"><label>Intitulé du défi <input name="label" required maxlength="100" value="'+E(b.cells[i].label)+'"></label><div class="modal-footer"><button type="submit" class="btn btn-primary">Enregistrer</button></div></form>')
};
document.addEventListener('submit',e=>{
 if(e.target.id!=='bingo-edit-form33')return;e.preventDefault();e.stopPropagation();
 const label=String(new FormData(e.target).get('label')||'').trim(),b=board();
 if(!label||b?.cells[editing]?.type!=='manual')return;
 const next=JSON.parse(JSON.stringify(b));next.cells[editing].label=label;next.checked=next.checked||{};delete next.checked[editing];
 ShinyDexUI.modalClose();save(next);P.render()
},true);
})();
