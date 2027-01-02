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
 for(const [pool,reason,offset] of [[remaining.filter(p=>p.gen===pursue?.gen),'Proche de ton meilleur taux de génération',1],[remaining.filter(p=>p.gen===neglected?.gen),'Pour diversifier ta collection',2],[remaining,'Découverte surprise',3]]){
  const found=pick(pool.filter(p=>!result.some(r=>r.id===p.id)),offset);if(found)result.push({...found,reason});
 }
 return result;
}
function pokemonCard(p,mode){
 const caught=owned().has(p.id),onList=has(p.id);
 return '<article class="sl20-pokemon">'+
 '<div class="sl20-poke-sprite">'+image(p.id)+'</div><div class="sl20-poke-meta"><small>#'+String(p.id).padStart(4,'0')+' · G'+p.gen+'</small><strong>'+E(p.name)+'</strong><span>'+E(p.reason||(caught?'✓ Déjà capturé':'À rechercher'))+'</span></div>'+
 '<div class="sl20-poke-actions">'+
 (onList?P.btn('Retirer','smart-remove','data-dex="'+p.id+'"','btn-secondary'):P.btn('＋ Ma liste','smart-add','data-dex="'+p.id+'"','btn-secondary'))+
 P.btn('Où le shasser ?','v27-where','data-k="'+p.id+'"','btn-secondary')+P.btn('Commencer','smart-start','data-dex="'+p.id+'"','btn-primary')+
 '</div></article>';
}
function renderRadar(){
 const a=D.aggregate(),have=owned(),list=targets(),found=suggest(),q=norm(search);
 const filtered=q?D.species.filter(p=>norm(p.name).includes(q)||String(p.id)===q).slice(0,8):[];
 const pinned=list.map(id=>D.speciesById.get(id)).filter(Boolean);
 const finished=pinned.filter(p=>have.has(p.id));
 const options=[['0','Toutes les générations'],...a.gen.map(g=>[String(g.gen),'G'+g.gen+' · '+g.name])];
 return P.head('Assistant de chasse','Une mini-application pour choisir tes prochaines cibles, sans encombrer le Pokédex.',P.btn('← Mes chasses','hunts','','btn-secondary'))+
 '<div class="sl20-radar-hero"><div><span class="sl20-overline">RADAR SHINY</span><h2>Et si ta prochaine chasse commençait ici ?</h2><p>Suggestions personnalisées à partir de tes espèces manquantes et de ta progression.</p></div><div class="sl20-radar-bubble"><strong>'+F(list.length)+'</strong><small>cibles suivies</small></div></div>'+
 '<div class="sl20-radar-toolbar"><label>Génération<select id="sl20-gen">'+P.opts(options,String(selectedGen))+'</select></label>'+
 P.btn('↻ Autres idées','smart-refresh','','btn-secondary')+
 '<span>'+F(D.species.length-have.size)+' espèces manquantes</span></div>'+
 '<section class="sl20-section"><div class="sl20-section-title"><div><small>SUGGESTIONS</small><h2>Trois idées pour ta prochaine chasse</h2></div></div>'+
 '<div class="sl20-pokemon-grid">'+(found.length?found.map(p=>pokemonCard(p,'idea')).join(''):'<p class="sl20-fineprint">Aucune suggestion restante pour cette génération. Sélectionne une autre génération ou consulte ta liste de cibles.</p>')+'</div>'+
 '<p class="sl20-fineprint">Ces propositions indiquent seulement les Pokémon absents de ton Living Dex. Elles ne garantissent pas qu’ils sont disponibles en shiny dans un jeu particulier.</p></section>'+
 '<section class="sl20-section"><div class="sl20-section-title"><div><small>MA SÉLECTION</small><h2>Mes Pokémon à chasser <span class="sl20-muted">('+list.length+' / '+limitTargets+')</span></h2></div></div>'+
 '<label class="sl20-search-label">Ajouter une espèce à rechercher<input id="sl20-target-search" type="search" autocomplete="off" placeholder="Nom ou numéro du Pokémon…" value="'+E(search)+'"></label>'+
 (filtered.length?'<div class="sl20-search-results">'+filtered.map(p=>'<button data-action="xp-smart-add" data-dex="'+p.id+'" '+(has(p.id)?'disabled':'')+'>'+image(p.id)+'<span>'+E(p.name)+'</span><small>'+(has(p.id)?'Dans ma liste':'＋ Ajouter')+'</small></button>').join('')+'</div>':'')+
 (pinned.length?'<div class="sl20-pokemon-grid">'+pinned.map(p=>pokemonCard({...p,reason:have.has(p.id)?'Déjà obtenu — cible atteinte':'Cible épinglée'},'pinned')).join('')+'</div>':
 '<div class="sl20-empty"><span>☆</span><strong>Ta liste est vide</strong><p>Ajoute une suggestion ou cherche une espèce pour la garder à portée de main.</p></div>')+
 (finished.length?'<div class="sl20-finished">✨ '+finished.length+' cible(s) de ta liste déjà obtenue(s) ! Tu peux les retirer pour faire de la place.</div>':'')+
 '</section>';
}
P.register('radar',renderRadar);P.labels.radar='Assistant de chasse';
P.actions['smart-refresh']=()=>{shuffle++;P.render()};
P.actions['smart-add']=el=>{
 const id=Number(el.dataset.dex);
 if(!D.speciesById.has(id))return P.toast('Pokémon introuvable.',true);
 if(has(id))return P.toast('Déjà dans ta liste.');
 if(targets().length>=limitTargets)return P.toast('Ta liste est limitée à '+limitTargets+' cibles. Retire-en une pour en ajouter une autre.',true);
 setTargets([...targets(),id]);P.toast(D.speciesName(id)+' ajouté aux cibles.');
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
 searchTimer=setTimeout(()=>{P.render();const input=$('#sl20-target-search');if(input){input.focus({preventScroll:true});try{input.setSelectionRange(value.length,value.length)}catch(_){}}},140);
 return true;
};
// Contextual access, not an extra permanent navigation section.
const oldHunts=P.views.hunts;
P.register('hunts',a=>{
 const html=oldHunts(a);
 const entry='<section class="sl20-entry sl20-hunt-entry"><div class="sl20-entry-icon">✧</div><div><span class="sl20-overline">MINI-APP INTÉGRÉE</span><h3>Assistant de chasse</h3><p>Choisis des Pokémon manquants, prépare tes prochaines chasses et retrouve tes cibles sauvegardées.</p></div><div class="sl20-entry-go">'+P.btn('Ouvrir le radar','radar','','btn-primary')+'</div></section>';
 const anchor='<div class="sl15-dex-stats">';
 return html.includes(anchor)?html.replace(anchor,entry+anchor):html+entry;
});
const oldDex=P.views.pokedex;
P.register('pokedex',a=>{
 const html=oldDex(a);
 const anchor='<section class="sl18-region-section"';
 const strip='<div class="sl20-dex-shortcut"><div><span>☆</span><strong>Une espèce manquante te tente ?</strong><small>Retrouve tes cibles et les suggestions de chasse.</small></div>'+P.btn('Mon radar de chasse','radar','','btn-small btn-secondary')+'</div>';
 return html.includes(anchor)?html.replace(anchor,strip+anchor):html+strip;
});
const oldHome=P.views.dashboard;
P.register('dashboard',a=>{
 const html=oldHome(a);
 const queue=S.queue?.length||0;
 const running=S.hunts.find(x=>x.status==='En cours');
 const goals=window.ShinySlim?.gameStats?.().filter(x=>x.target>0&&!x.done).sort((x,y)=>y.ratio-x.ratio);
 const goal=goals?.[0],pins=targets();
 let title='',desc='',action='',label='',emblem='';
 if(queue){title='Synchronisation à terminer';desc=queue+' modification(s) conservée(s) localement attendent leur confirmation sur Google Sheets.';action='settings';label='Voir la synchronisation';emblem='☁'}
 else if(running){title='Reprendre la shasse · '+(window.SD27?.label(running)||D.speciesName(running.dex));desc=F(running.count)+' tentatives enregistrées pour le moment.';action='hunts';label='Continuer';emblem='🎯'}
 else if(goal){title='Cap sur le platine de '+goal.name;desc='Encore '+F(Math.max(0,goal.target-goal.count))+' espèces shiny distinctes avant ton objectif.';action='platinum';label='Voir le jeu';emblem='🥇'}
 else if(pins.length){title='Tu as '+pins.length+' cibles à retrouver';desc='Ta liste de Pokémon à chasser est prête.';action='radar';label='Voir mes cibles';emblem='☆'}
 else{title='Prêt pour une nouvelle chasse ?';desc='Découvre des espèces manquantes et ajoute-les à ta liste.';action='radar';label='Trouver un Pokémon';emblem='✧'}
 const panel='<section class="sl20-smart-tip"><div class="sl20-tip-symbol">'+emblem+'</div><div><span class="sl20-overline">TON PROCHAIN OBJECTIF</span><h3>'+E(title)+'</h3><p>'+E(desc)+'</p></div>'+P.btn(label,action,'','btn-secondary')+'</section>';
 const mark='<div class="sl15-stats stat-grid">';
 return html.includes(mark)?html.replace(mark,panel+mark):html+panel;
});
const oldPlatinum=P.views.platinum;
P.register('platinum',a=>{
 const html=oldPlatinum(a);
 const game=window.ShinySlim?.gameStats?.().find(g=>g.name===window.ShinySlim?.selectedGame?.());const count=game?.count||0;
 let goals=[25,50,75,100,150,200,300,500,750,1025].filter(x=>x>count).slice(0,5);
 if(!goals.length&&count<1025)goals=[Math.min(1025,Math.ceil((count+1)/25)*25)];
 const body='<div class="sl20-quick-target"><h3>Objectifs rapides</h3><p>Choisis un palier personnel puis enregistre-le. Ces chiffres ne correspondent pas au Pokédex officiel d’un jeu.</p><div>'+goals.map(n=>'<button data-action="xp-smart-goal" data-count="'+n+'">'+n+' espèces</button>').join('')+'</div></div>';
 const mark='</section></div>',idx=html.lastIndexOf(mark);
 return idx<0?html+body:html.slice(0,idx)+body+html.slice(idx);
});
P.actions['smart-goal']=el=>{
 const n=Number(el.dataset.count),input=$('#sl15-target');
 if(!input||!Number.isInteger(n)||n<1||n>1025)return P.toast('Sélectionne un jeu avant de définir le palier.',true);
 input.value=String(n);input.focus();P.toast('Palier de '+n+' espèces sélectionné. Appuie sur Enregistrer pour confirmer.');
};
// A heads-up for intentional duplicate shinies; duplicates remain allowed.
const oldQuick=P.views.quickcapture;
P.register('quickcapture',a=>{
 const html=oldQuick(a);
 const m=html.match(/class="sl15-selected" data-dex="(\d+)"/),id=Number(m?.[1]),matches=S.captures.filter(c=>Number(c.dex)===id);
 if(!id||!matches.length)return html;
 const text='<div class="sl20-duplicate-hint">ℹ️ <span><strong>'+E(D.speciesName(id))+' est déjà dans ton Living Dex.</strong> Tu peux enregistrer une deuxième capture si elle est différente.</span></div>';
 return html.replace('<div class="sl15-form-grid">',text+'<div class="sl15-form-grid">');
});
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
