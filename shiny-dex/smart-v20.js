/* ShinyDex Smart v20 — Practical mini-apps, zero new top-level menus.
   Radar suggestions are based on owned/missing species, not availability in a particular game. */
(()=>{'use strict';
const D=window.DexCore,S=D.state,P=window.ShinyPlus,E=D.esc,F=D.fmt;
const KEY='smartTargetsV20';let selectedGen=0,shuffle=0,search='',limitTargets=16;
const $=q=>document.querySelector(q);
const owned=()=>new Set(S.captures.map(c=>Number(c.dex)).filter(Number.isInteger));
const targets=()=>[...new Set((Array.isArray(S.extras[KEY])?S.extras[KEY]:[]).map(Number))].filter(id=>D.speciesById.has(id));
const norm=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const validGen=n=>Number.isInteger(n)&&n>=0&&n<=9;
const genPct=g=>g.total?Math.round(g.owned/g.total*1000)/10:0;
const genLabel=g=>g?.name||'Toutes les générations';
const has=id=>targets().includes(Number(id));
const image=id=>P.sprite(Number(id));
function setTargets(next){
 const ids=[...new Set(next.map(Number))].filter(id=>D.speciesById.has(id)).slice(0,limitTargets);
 P.save(KEY,ids);return ids;
}
function suggest(){
 const have=owned(),pins=new Set(targets()),remaining=D.species.filter(x=>!have.has(x.id)&&!pins.has(x.id));
 const gen=selectedGen,all=gen?remaining.filter(x=>x.gen===gen):remaining;
 const seed=Number(new Date().toISOString().slice(0,10).replace(/-/g,''))+shuffle*31;
 const mix=(id,s)=>((Math.imul(id+17,2654435761)^Math.imul(seed+s,1597334677))>>>0);
 const pick=(array,s)=>array.slice().sort((x,y)=>mix(x.id,s)-mix(y.id,s))[0];
 if(gen)return all.slice().sort((x,y)=>mix(x.id,7)-mix(y.id,7)).slice(0,3).map((p,i)=>({...p,reason:['Cible du moment','Nouvelle découverte','À tenter ensuite'][i]}));
 const gens=D.aggregate().gen.filter(x=>x.total>0),pursue=gens.filter(g=>g.owned>0&&g.owned<g.total).sort((a,b)=>b.owned/b.total-a.owned/a.total)[0];
 const neglected=gens.filter(g=>g.owned<g.total).sort((a,b)=>a.owned/a.total-b.owned/b.total)[0];
 const result=[];
 for(const [pool,reason,offset] of [[remaining.filter(p=>p.gen===pursue?.gen),'Pour compléter ta génération la plus avancée',1],[remaining.filter(p=>p.gen===neglected?.gen),'Pour diversifier ta collection',2],[remaining,'Découverte surprise',3]]){
  const found=pick(pool.filter(p=>!result.some(r=>r.id===p.id)),offset);if(found)result.push({...found,reason});
 }
 return result;
}
function pokemonCard(p,mode){
 const caught=owned().has(p.id),onList=has(p.id);
 return '<article class="sl20-pokemon">'+
 '<div class="sl20-poke-sprite">'+image(p.id)+'</div><div class="sl20-poke-meta"><small>#'+String(p.id).padStart(4,'0')+' · G'+p.gen+'</small><strong>'+E(p.name)+'</strong><span>'+E(p.reason||(caught?'✓ Déjà capturé':'À rechercher'))+'</span></div>'+
 '<div class="sl20-poke-actions">'+
 (onList?P.btn('Retirer','smart-remove','data-dex="'+p.id+'"','btn-secondary'):P.btn('＋ Mes cibles','smart-add','data-dex="'+p.id+'"','btn-secondary'))+
 P.btn('Où le shasser ?','v27-where','data-k="'+p.id+'"','btn-secondary')+P.btn('Shasse libre','smart-start','data-dex="'+p.id+'"','btn-primary')+
 '</div></article>';
}
function renderRadar(){
 const a=D.aggregate(),have=owned(),list=targets(),found=suggest(),q=norm(search);
 const filtered=q?D.species.filter(p=>norm(p.name).includes(q)||String(p.id)===q).slice(0,8):[];
 const pinned=list.map(id=>D.speciesById.get(id)).filter(Boolean);
 const finished=pinned.filter(p=>have.has(p.id));
 const options=[['0','Toutes'],...a.gen.map(g=>[String(g.gen),'G'+g.gen+' · '+g.name])];
 return P.head('Mes cibles','Prépare ta liste et retrouve les lieux de rencontre par espèce.',pinned.length?P.btn('Shasser ma liste','all-targets','','btn-primary'):'')+window.SD27.nav('radar')+
 `<section class="sl20-section">
 <div class="row28"><h2>Ma sélection</h2><span class="ratio28">${list.length} / ${limitTargets}</span></div>
 ${pinned.length?P.link('Trouver le meilleur lieu pour ma liste','best-pins','map'):''}
 <label class="sl20-search-label">Ajouter une espèce<input type="search" autocomplete="off" id="sl20-target-search" placeholder="Nom ou numéro du Pokémon…" value="${E(search)}"></label>
 ${q?'<div class="sl20-search-results">'+(filtered.map(p=>'<button data-action="xp-smart-add" data-dex="'+p.id+'" '+(has(p.id)?'disabled':'')+'>'+image(p.id)+'<span>'+E(p.name)+'</span><small>'+(has(p.id)?'Déjà dans la liste':'Ajouter')+'</small></button>').join('')||'<p>Aucun résultat</p>')+'</div>':''}
 ${pinned.length?'<div class="sl20-pokemon-grid">'+pinned.map(p=>pokemonCard({...p,reason:have.has(p.id)?'Déjà obtenu':'À rechercher'},'pinned')).join('')+'</div>':'<p>Recherche une espèce ci-dessus ou ajoute une suggestion.</p>'}
 ${finished.length?'<p>'+F(finished.length)+' déjà dans ton Dex. Tu peux conserver ces cibles pour une autre forme.</p>':''}</section>
 <section class="sl20-section"><div class="row28"><h2>Suggestions de shasse</h2>${P.link('Autres idées','smart-refresh','restore')}</div>
 <div class="sl20-radar-toolbar"><label>Génération<select id="sl20-gen">${P.opts(options,String(selectedGen))}</select></label><span>${F(D.species.length-have.size)} espèces manquantes</span></div>
 <div class="sl20-pokemon-grid">${found.length?found.map(p=>pokemonCard(p,'idea')).join(''):'<p>Aucune suggestion dans cette génération.</p>'}</div>
 <small>Ces espèces manquent à ton Dex. Vérifie leur disponibilité dans le jeu choisi.</small></section>`
}
P.actions['all-targets']=()=>window.SD27.withList(targets());
P.actions['toggle-target']=el=>{
 const d=+el.dataset.dex;
 P.actions[has(d)?'smart-remove':'smart-add'](el);
 el.textContent=has(d)?'Retirer des cibles':'Ajouter aux cibles'
};
P.register('radar',renderRadar);P.labels.radar='Mes cibles';
P.actions['smart-refresh']=()=>{shuffle++;P.render()};
P.actions['smart-add']=el=>{
 const id=Number(el.dataset.dex);
 if(!D.speciesById.has(id))return P.toast('Pokémon introuvable.',true);
 if(has(id))return P.toast('Déjà dans ta liste.');
 if(targets().length>=limitTargets)return P.toast('Ta liste est limitée à '+limitTargets+' cibles. Retire-en une pour en ajouter une autre.',true);
 search='';setTargets([...targets(),id]);P.toast(D.speciesName(id)+' ajouté aux cibles.');
};
P.actions['smart-remove']=el=>{
 const id=Number(el.dataset.dex);setTargets(targets().filter(x=>x!==id));P.toast('Cible retirée.');
};
P.actions['smart-start']=el=>{
 const id=Number(el.dataset.dex);if(!D.speciesById.has(id))return;
 window.ShinyDexUI?.huntForm(id);
};
P.changes['smart-generation']=e=>{if(e.target.id!=='sl20-gen')return false;const n=Number(e.target.value);if(!validGen(n))return true;selectedGen=n;P.render();return true};
let searchTimer=null;
P.inputs['smart-search']=e=>{
 if(e.target.id!=='sl20-target-search')return false;
 search=e.target.value;const value=search;clearTimeout(searchTimer);
 const field=e.target;searchTimer=setTimeout(()=>{if(!field.isConnected)return;P.render();const input=$('#sl20-target-search');if(input){input.focus({preventScroll:true});try{input.setSelectionRange(value.length,value.length)}catch(_){}}},140);
 return true;
};

const saveQuick=P.actions['sl15-save-capture'];
P.actions['sl15-save-capture']=()=>{
 const id=Number($('.sl15-selected')?.dataset.dex),game=$('#sl15-game')?.value;
 if(id&&game){
   const copies=S.captures.filter(c=>Number(c.dex)===id&&c.game===game);
   if(copies.length&&!confirm('Tu possèdes déjà '+D.speciesName(id)+' dans '+game+' ('+copies.length+' capture(s)). Ajouter un exemplaire distinct ?'))return;
 }
 return saveQuick();
};
window.ShinySmart={targets,suggest,renderRadar,key:KEY};
})();
