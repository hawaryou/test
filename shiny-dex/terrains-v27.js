/* Atlas et préparation d'une shasse. Les données de rencontres sont des tables locales.
   Chaque liste pointe vers une seule méthode et un seul jeu de conditions. */
(()=>{
'use strict';
const D=window.DexCore,S=D.state,P=window.ShinyPlus,O=window.ShinyOddsEngine,G=window.SDGeo;
const E=D.esc,F=D.fmt,name=D.speciesName,img=P.sprite,$=s=>document.querySelector(s),go=P.goto,render=P.render;
const game=i=>D.games[+i]?.name||'',idx=s=>D.games.findIndex(x=>x.name===s);
const norm=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’' .:\-/º°]/g,'');
const find=(s,limit=9)=>s.trim()?D.species.filter(x=>/^\d+$/.test(s)?x.id===+s:norm(x.name).includes(norm(s))).slice(0,limit):[];
const tag=(s,style='')=>`<span class="v27-tag ${style}">${E(s)}</span>`;
const b=(label,id,val='',style='')=>`<button type="button" class="v27-btn ${style}" data-action="xp-v27-${id}" data-k="${E(val)}">${E(label)}</button>`;
const act=(id,fn)=>P.actions['v27-'+id]=el=>fn(el.dataset.k,el);
const sel=(title,key,list,value,cls='')=>`<label class="v27-field ${cls}">${E(title)}<select id="v27-${key}" data-terrain="${key}">${P.opts(list,value)}</select></label>`;
const input=(title,key,value,placeholder='',type='search',attrs='')=>`<label class="v27-field">${E(title)}<input type="${type}" id="v27-${key}" data-place-input="${key}" value="${E(value)}" placeholder="${E(placeholder)}" autocomplete="off" ${attrs}></label>`;
const link=(text,url)=>`<a href="${E(url)}" target="_blank" rel="noopener noreferrer">${E(text)} ↗</a>`;
const pct=v=>F(v,2).replace(',00','')+' %';
const formList=(id,extra='')=>[...new Set(['Standard',...D.forms.filter(f=>f.id===+id).map(x=>x.form),...['Mâle','Femelle','Autre'],...(extra?[extra]:[])])];
const have=(id)=>S.captures.some(x=>x.dex===+id&&!['Échangé','Évolué','Perdu'].includes(D.getMeta(x.id).ownership));
const gloss=(label,heading,detail='',actions='')=>`<section class="v27-banner"><div><div class="v27-over">${E(label)}</div><h2>${E(heading)}</h2>${detail?'<p>'+E(detail)+'</p>':''}</div>${actions}</section>`;
const box=(content,cls='')=>`<section class="v27-box ${cls}">${content}</section>`;
const tabs=items=>`<nav class="v27-tabs">${items.map(([t,key,active,attr])=>`<button type="button" data-action="xp-${key}" data-k="${E(attr||'')}" aria-pressed="${!!active}">${E(t)}</button>`).join('')}</nav>`;
const titles={atlas:'Routes et lieux',where:'Où le shasser ?',locks:'Shiny Lock',families:'Familles',forms:'Formes',duplicates:'Doublons',calendar:'Calendrier',records:'Musée des records'};
Object.assign(P.labels,titles);
const nav=v=>['hunts','radar','archives'].includes(v)
 ?tabs([['Compteurs','hunts',v==='hunts'],['Mes cibles','radar',v==='radar'],['Historique','archives',v==='archives']])
 :tabs([['Par lieu','atlas',v==='atlas'],['Par Pokémon','where',v==='where'],['Meilleurs lieux','best',v==='best'],['Shiny Lock','locks',v==='locks']]);
const A=window.SD27={E,F,name,img,$,go,render,game,idx,norm,find,tag,b,act,sel,input,pct,link,formList,have,gloss,box,tabs,nav};
const src=[
 ['PokéAPI','https://github.com/PokeAPI/pokeapi/tree/master/data/v2/csv'],
 ['Scott’s Thoughts','https://github.com/Scotts-Thoughts/pokemon-data/tree/main/encounters/by_location'],
 ['Altissimo · Kanto','https://github.com/Altissimo1/altissimo1.github.io/tree/main/Main-Series/javascript/LGPE'],
 ['EncounterTableGenerator','https://github.com/Admiral-Fish/EncounterTableGenerator/tree/master/Gen8/bdsp'],
 ['PKHeX · zones','https://github.com/kwsch/PKHeX/tree/master/PKHeX.Core/Resources/legality/wild'],
 ['Altissimo · carte de Hisui','https://altissimo1.github.io/Supplementary-Series/Legends/Legends-Arceus/Pokemon/index.html'],
 ['Safari des Amis','https://bulbapedia.bulbagarden.net/wiki/Friend_Safari']
];
const sourced=(i)=>link(...src[i]);
const glossSource=()=>`<details class="v27-note"><summary>Couverture et sources</summary><p>${F(G.z)} lieux comptés par version et ${F(G.r)} tables avec des taux, sur ${F(G.t)} tables de rencontres. Sur les 53 entrées du catalogue, 46 ont des lieux répertoriés et 39 proposent des taux chiffrés sur au moins une table. Une espèce peut figurer dans plusieurs tables. Les taux décrivent la répartition des espèces pour la méthode et les conditions choisies. Ils ne mesurent ni la fréquence des combats par pas ni la chance de shiny.</p><p>Les données restent partielles pour certaines rencontres spéciales, distributions, zones et formes. « Variable » indique qu’aucun taux fixe fiable n’est disponible dans cette table. L’absence d’une espèce ne prouve aucun verrou.</p><p>${src.map((_,i)=>sourced(i)).join(' · ')} · ${link('Poképédia','https://www.pokepedia.fr/Shiny_Lock')}</p></details>`;
let index=null,dict=null,loadState='',loading;
function group(id){
 const [m,c,source,list]=dict[id];
 return {method:dict[m],condition:dict[c],source,rows:dict[list].map(k=>dict[k])};
}
function load(){
 if(index||loading)return loading;
 const get=async f=>{const r=await fetch('./atlas-v27/'+f+'.json');if(!r.ok)throw Error('Table inaccessible');return r.json()};
 loadState='loading';
 loading=Promise.all(['index',...Array.from({length:11},(_,n)=>'p'+n)].map(get)).then(([versions,...data])=>{
  const all=data.flat();if(!versions[21]?.['Route 2']||all.length<48000)throw Error('Table incomplète');
  dict=all;index=versions;loadState='ok';
 }).catch(()=>{loadState='failed'}).finally(()=>{
  loading=null;if(['#where','#atlas','#best'].includes(location.hash))refresh();
 });
 return loading;
}
function refresh(){
 const el=document.activeElement, key=el?.id, start=el?.selectionStart,end=el?.selectionEnd;
 render();
 const input=key&&document.getElementById(key);
 if(input){input.focus({preventScroll:true});if(typeof start==='number')input.setSelectionRange(start,end)}
}
const loadInfo=()=>loadState==='failed'?box('Atlas indisponible sur cet appareil. Tes compteurs et la saisie libre restent accessibles. '+b('Réessayer','load')):box('Chargement des tables de rencontres…');
act('load',()=>{load();render()});
const noData=g=>({
 44:'Sur Pokémon GO, les apparitions varient selon le biome, la saison et les événements. Renseigne ton lieu et tes cibles.',
 47:'HOME sert à transférer les Pokémon. Il ne propose aucune route sauvage.',
 48:'Les habitats de Pokopia ne suivent pas les tables de rencontres classiques.',
 49:'Aucune table de routes pour ce jeu de combat.',
 50:'Ce jeu ne dispose pas encore de tables vérifiées.',51:'Ce jeu ne dispose pas encore de tables vérifiées.',52:'Renseigne ton événement ou ton lieu et choisis les espèces.'
})[g]||'Aucune table disponible. Tu peux renseigner un lieu librement.';
const games=D.games.map((x,i)=>[i,x.name]);
const locks=[];
function rule(games,ids,where,method='context'){
 for(const g of games)for(const d of ids)locks.push({g,d,where,method});
}
rule([4,5,6],[201],'Seules les lettres I et V peuvent être chromatiques dans ces versions.');
rule([12,13,14,15,16],[490],'Œuf de Manaphy sur le jeu qui le reçoit. Les échanges suivent des règles particulières.');
rule([15,16],[172],'Pichu Troizépi de l’événement.');
rule([17,18,19,20],[643,644],'Rencontre du scénario.','fixed');
rule([17,18],[494],'Victini de l’Île Liberté.','fixed');
rule([17,18],[570,571],'Rencontres événementielles de Volucité et du Bois des Illusions. La reproduction reste distincte.');
rule([19,20],[570],'Zorua offert par un personnage de l’histoire.');
rule([21,22],[716,717,718,150,144,145,146],'Légendaires des rencontres fixes de Kalos.','fixed');
rule([21,22],[143],'Ronflex de la Route 7. La reproduction reste possible.','fixed');
rule([21,22],[448,650,653,656],'Cadeau ou échange interne concerné. Les autres méthodes peuvent différer.');
rule([23,24],[382,383,384,386],'Rencontres du scénario et de l’Épisode Delta.','fixed');
rule([23,24],[25],'Pikachu Cosplayeur offert au concours.');
rule([25,26,27,28],[785,786,787,788,789,790,791,792,800,801],'Gardien ou rencontre scénarisée d’Alola.','fixed');
rule([25,26,27,28],[25,658],'Distribution spéciale avec casquette ou forme particulière.');
rule([25,26],[793,794,795,796,797,798,799],'Ultra-Chimères de Soleil et Lune. Vérifie les Ultra-Brèches des versions Ultra.','fixed');
rule([27,28],[20,105,735,738,743,752,754,758,777,778,784],'Spécimen Dominant donné par Raphaël Chen.');
rule([29],[25],'Pikachu partenaire uniquement.');rule([30],[133],'Évoli partenaire uniquement.');
rule([31,32],[888,889,890],'Rencontre de l’histoire de Galar.','fixed');
rule([31,32],[4,25,133,772,810,813,816,848],'Spécimen offert. Les rencontres sauvages et les œufs sont distincts.','gift');
rule([33,34],[891,647,789,803,896,897,898],'Cadeau ou rencontre de scénario des extensions de Galar.','fixed');
rule([33,34],[144,145,146],'Formes de Galar en itinérance. Les oiseaux de Kanto en expédition suivent une autre règle.');
rule([33,34],[1,7,26,27,37,50,52,79,103,105,137,722,725,728],'Spécimen offert sur Isolarmure.','gift');
rule([35,36],[151,385],'Cadeau de Floraville.','gift');
rule([37],[480,481,482,483,484,485,486,487,488,489,490,491,492,493,641,642,645,905],'Rencontre de légendaire ou de fabuleux à Hisui.','fixed');
rule([37],[155,501,722,37,201,442],'Premier spécimen de mission ou cadeau. Les apparitions ultérieures peuvent être éligibles.');
rule([38,39],[906,909,912],'Partenaire de départ. La reproduction reste possible.','gift');
rule([38,39],[950,962,968,978,984,990],'Dominant ou ancien Dominant uniquement.');
rule([38,39],[999],'Mordudor en coffre hors raid événementiel concerné.');
rule([38,39],[1001,1002,1003,1004,1007,1008],'Trésors du Fléau et légendaires du scénario.','fixed');
rule([38,39],[1009,1010],'Raids événementiels de référence.');
rule([40,41],[901],'Ursaking Lune Vermeille uniquement.');
rule([40,41],[1014,1015,1016,1017,648,1020,1021,1022,1023,1024,1025],'Rencontre fixe de l’extension.','fixed');
rule([40,41],[144,145,146,243,244,245,249,250,380,381,382,383,384,638,639,640,643,644,646,791,792,800,891,896,897],'Rencontre avec une friandise de Jeffry Andise.','fixed');
rule([42],[152,498,158,359,448,670,1,4,7,650,653,656],'Cadeau ou mission du scénario. Les rencontres sauvages sont à distinguer.');
rule([42],[716,717,718,719,150],'Rencontre de mission à Illumis.','fixed');
rule([45],[196,197],'Équipe de départ du protagoniste.');
const globalLock=(g,m)=>g>=0&&g<=3?'Les chromatiques ne sont pas visibles en première génération. Un transfert peut révéler des DV compatibles.':m==='Trouée Cachée'?'Les rencontres des Trouées Cachées de Noir 2 et Blanc 2 sont verrouillées.':g===46&&m?.startsWith('Obscur')?'Les Pokémon Obscurs de XD sont verrouillés.':m==='Échange interne'&&g!==29&&g!==30?'Les échanges avec les personnages ont des règles fixes. Vérifie ce spécimen.':'';
function warnings(g,d,m){
 const z=globalLock(g,m),list=locks.filter(x=>x.g===g&&x.d===d);
 const locked=(g>=0&&g<=3||m==='Trouée Cachée'||g===46&&m?.startsWith('Obscur')||list.some(x=>(x.method==='fixed'&&['Rencontre fixe','Poké Flûte','Itinérant terrestre','Itinérant aquatique','Cadeau'].includes(m))||(x.method==='gift'&&m==='Cadeau')));
 return {locked,text:[z,...list.map(x=>x.where)].filter(Boolean).join(' ')};
}
function warnList(g,dexes,m){
 const warning=dexes.map(d=>[d,warnings(g,d,m)]).filter(x=>x[1].text);
 if(!warning.length)return '';
 return '<div class="v27-warn"><strong>Shiny Lock · selon la rencontre</strong>'+[...new Set(warning.map(([d,w])=>`<div>${globalLock(g,m)?'':E(name(d))+' · '}${E(w.text)}</div>`))].join('')+'</div>';
}
A.warnings=warnings;
let lockG=21,lockQ='';
function lockView(){
 const ls=locks.filter(x=>x.g===lockG&&(!lockQ||norm(name(x.d)).includes(norm(lockQ))||String(x.d)===lockQ));
 const gen=globalLock(lockG,'')||([19,20].includes(lockG)?globalLock(lockG,'Trouée Cachée'):lockG===46?globalLock(46,'Obscur'):'');
 return P.head('Shiny Lock','Vérifie les cas où un Pokémon ne peut pas être shiny.',P.link('Mes compteurs','hunts','hunt'))+nav('locks')+
 box('<div class="v27-grid">'+sel('Version','lockG',games,lockG)+input('Rechercher dans ce jeu','lockQ',lockQ,'Nom ou numéro')+'</div>'+
 (gen?'<p class="v27-warn">'+E(gen)+'</p>':'')+'<p class="v27-note">Un verrou concerne un spécimen, un événement ou une méthode. Une autre rencontre de la même espèce peut être éligible. Ce répertoire est partiel.</p>'+
 (ls.length?'<div class="v27-grid">'+ls.map(x=>`<button class="v27-line" data-action="xp-v27-where" data-k="${x.d}">${img(x.d)}<span><strong>${E(name(x.d))}</strong><small>${E(x.where)}</small></span></button>`).join('')+'</div>':'<p>Aucun cas répertorié dans cette sélection. Disponibilité à vérifier.</p>')+
 '<p class="v27-note">'+link('Détail des verrous par jeu','https://www.pokepedia.fr/Shiny_Lock')+' · '+link('Cas de la 5e génération','https://www.pokebip.com/page/jeux-video/dossier-shasse/informations-5G')+'</p>');
}
P.register('locks',lockView);
let probe='',pick=0,filter=-1,cap=40;
const initial=idx(S.settings.currentGame);
const make=(g=initial>=0?initial:21,mode='route')=>({g,mode,location:'',route:'',list:'',terrain:'',table:0,types:'Normal',slots:[0,0,0],targets:[],query:'',start:'',charm:false,odds:'',custom:'',notes:'',alias:'',chain:'',meal:'0',research:'base',outbreak:'0',combo:'',lure:false,observed:{}});
let state=make(),hits=null;
const searchResults=(q,fn,exclude=[])=>{
 const selected=find(q,18).filter(p=>!exclude.includes(p.id)).slice(0,8);
 return !q?'':selected.length?'<div class="v27-suggest">'+selected.map(p=>`<button data-action="xp-v27-${fn}" data-k="${p.id}">${img(p.id)}<span>${E(p.name)}<small>#${p.id}</small></span></button>`).join('')+'</div>':'<p class="v27-note">Aucune autre espèce trouvée.</p>'
};
A.searchResults=searchResults;
function searchAtlas(id){
 const found=[];
 for(const [g,locations] of Object.entries(index)){
  if([21,22].includes(+g)){
   for(const [type,sets] of Object.entries(G.safari)){
    const slot=sets.findIndex(xs=>xs.includes(id));
    if(slot>=0)found.push({g:+g,a:'Safari des Amis · '+type,type,slot,method:'Safari des Amis',condition:'Emplacement '+(slot+1),rate:null,source:6});
   }
  }
  for(const [a,ids] of Object.entries(locations)){
   for(const key of ids){
    const t=group(key),x=t.rows.find(x=>x[0]===id);if(!x)continue;
    found.push({g:+g,a,key,method:t.method,condition:t.condition,source:t.source,rate:x[1],form:x[4]||'',lvl:x[2]});
   }
  }
 }
 return found.sort((x,y)=>Number(warnings(x.g,id,x.method).locked)-Number(warnings(y.g,id,y.method).locked)||(y.rate||0)-(x.rate||0)||x.g-y.g||x.a.localeCompare(y.a,'fr',{numeric:true}));
}
function whereView(){
 if(!index&&!loadState)load();
 if(index&&pick&&!hits)hits=searchAtlas(pick);
 const results=(hits||[]).map((x,i)=>({...x,i})).filter(x=>filter<0||x.g===filter);
 const other=locks.filter(x=>x.d===pick&&(filter===-1||x.g===filter));
 const ls=other.reduce((s,x)=>{(s[x.where]??=[]).push(game(x.g).replace(/^Pokémon /,''));return s},{});
 return P.head('Où le shasser ?','Choisis une espèce pour comparer ses lieux de rencontre.',P.link('Mes compteurs','hunts','hunt'))+nav('where')+
 box('<div class="v27-grid">'+input('Pokémon','probe',probe,'Nom ou numéro')+sel('Version','filter',[[-1,'Tous les jeux'],...games],filter)+'</div>'+(!pick?searchResults(probe,'where'):'')+
 (!pick&&!probe?'<div class="v27-suggest">'+[...new Set([...(window.ShinySmart?.targets()||[]),133,25,280,6,659])].slice(0,6).map(id=>`<button data-action="xp-v27-where" data-k="${id}">${img(id)}${E(name(id))}</button>`).join('')+'</div>':''))+
 (!index?loadInfo():!pick?'':box(`<div class="v27-flex"><div class="v27-face">${img(pick)}<div><h2>${E(name(pick))}</h2><small>${F(results.length)} possibilités · ${new Set(results.map(x=>x.g)).size} jeux</small></div></div>${b('Shasse libre','manual',pick)}</div>`+
 (other.length?`<details class="v27-warn" ${filter>=0?'open':''}><summary>Verrous selon le jeu · ${other.length}</summary>${Object.entries(ls).map(([m,gs])=>'<p><b>'+E(gs.join(', '))+'</b> · '+E(m)+'</p>').join('')}</details>`:'')+
 (!results.length?'<p>Pas de lieu répertorié dans cette sélection. Vérifie également la famille d’évolution, les œufs ou les événements.</p>'+b('Voir sa famille','family',pick):'<p class="v27-note">Taux d’apparition parmi les rencontres de la table. Sélectionne une ligne pour voir les autres espèces du lieu.</p><div class="v27-results">'+results.slice(0,cap).map(x=>{
 const lock=warnings(x.g,pick,x.method);
 return `<button type="button" class="v27-result" data-action="xp-v27-from" data-k="${x.i}"><span><strong>${E(x.a)}</strong><small>${E(game(x.g))} · ${E(x.method)}${x.form?' · '+E(x.form):''}</small>${x.condition?'<small>'+E(x.condition.split(' · ').slice(0,2).join(' · ').slice(0,78))+'</small>':''}</span>${tag(lock.locked?'Verrouillé':x.type?(x.slot===2?'33,33 %':'50 ou 33,33 %'):x.rate?pct(x.rate):'Variable',lock.locked?'amber':x.rate?'green':'')}<b>›</b></button>`
 }).join('')+'</div>'+(cap<results.length?b('Afficher la suite','more') :''))))+glossSource();
}
P.register('where',whereView);
function where(id,g=-1){probe=name(+id);pick=+id;cap=40;hits=null;filter=g;P.modalClose();go('where')}
A.where=where;
act('where',k=>where(k,location.hash==='#where'?filter:location.hash==='#locks'?lockG:-1));act('more',()=>{cap+=40;render()});
act('from',i=>{
 const r=hits[i];if(!r)return;
 state=make(r.g,r.type?'safari':'route');state.targets=[pick];
 if(r.type){state.types=r.type;state.slots[r.slot]=pick}
 else {state.route=r.a;state.terrain=r.method;state.table=r.key}
 go('atlas');
});
function manual(id=0){
 state=make(filter>=0&&id?filter:initial>=0?initial:21,'free');
 if(+id)state.targets.push(+id);
 P.modalClose();go('atlas');
}
A.withList=(ids,g=-1)=>{state=make(g>=0?g:initial>=0?initial:21,'free');state.targets=[...ids];go('atlas')};
A.manual=manual;act('manual',k=>manual(+k));
act('planner',k=>{state=make(k==='safari'?21:initial>=0?initial:21,k||'route');P.modalClose();go('atlas')});
const safari=()=>[21,22].includes(state.g);
const places=()=>Object.keys(index?.[state.g]||{});
function clearRoute(){
 Object.assign(state,{route:'',terrain:'',table:0,list:'',targets:[],slots:[0,0,0],query:'',odds:'',alias:'',observed:{}})
}
function current(){
 const s=state;
 if(s.mode==='free')return {method:'Saisie libre',rows:[],condition:'',source:null};
 if(s.mode==='safari'){
  const enabled=s.slots.filter(Boolean);
  return {method:'Safari des Amis',condition:s.types,source:6,rows:enabled.map(id=>[id,100/enabled.length,30,30])};
 }
 const ids=index?.[s.g]?.[s.route];if(!ids?.length)return null;
 const choices=ids.map(id=>({id,...group(id)}));
 const t=choices.find(x=>x.id===s.table&&(!s.terrain||s.terrain===x.method))||choices.find(x=>x.method===s.terrain)||choices[0];
 s.table=t.id;s.terrain=t.method;
 return {...t,choices};
}
function gameOdds(){
 const f=O.family(game(state.g)),options=O.methods(f);
 const m=current()?.method||'';
 const guess=({
  'Hordes':'horde','Safari des Amis':'safari','Navidex':'dexnav','Rencontre fixe':'reset','Cadeau':'reset','Poké Flûte':'reset','Apparitions massives':'outbreak','Mégapparitions':'massive','Expéditions Dynamax':'dynamax','Raid Dynamax':'raid'
 })[m]||(m.startsWith('Appel SOS')?'sos':'');
 const picked=state.odds||guess;
 const key=options.includes(picked)?picked:options[0];
 const arg={game:game(state.g),method:key,charm:state.charm,chain:Number(state.chain)||0,combo:Number(state.combo)||0,lure:state.lure,meal:state.meal,research:state.research,outbreak:state.outbreak,power:state.meal,custom:state.custom};
 const rate=O.calculate(arg);
 const label=O.MAP.find(x=>x[0]===key)?.[2]||key;
 const method=({safari:'Safari des Amis',masuda:'Masuda',horde:'Hordes',reset:'Reset',wild:'Rencontres libres',fishing:'Chaîne de pêche',radar:'Poké Radar',egg:'Œufs',sos:'SOS',raid:state.g>=38?'Raids Téracristal':'Raids Dynamax',custom:'Autre',go:'Pokémon GO',overworld:'Rencontres libres'})[key]||label;
 return {f,options,key,arg,rate,label,method}
}
function address(){
 const s=state;return s.mode==='safari'?'Safari des Amis · '+s.types+(s.alias.trim()?' · '+s.alias.trim():''):s.mode==='route'?s.route:s.location.trim();
}
function targets(){
 const s=state;return '<div class="v27-chips">'+s.targets.map(d=>`<button class="v27-picked" data-action="xp-v27-target" data-k="${d}" aria-label="Retirer ${E(name(d))}">${img(d)}${E(name(d))} ×</button>`).join('')+'</div>';
}
const manualTable=t=>!!t&&(state.mode==='free'||(state.mode==='route'&&!t.rows.some(x=>x[1])));
const personalValue=id=>Number(String(state.observed[id]||'').replace(',','.'));
function observations(t){
 if(!state.targets.length||!manualTable(t))return '';
 return `<details><summary>Taux d’apparition personnels · facultatif</summary>
 <p>Indique uniquement les pourcentages que tu connais pour ce lieu. Le total de tes cibles peut être inférieur à 100 %. Laisse vide en cas de doute.</p>
 <div class="v27-observations">${state.targets.map(id=>`<label>${E(name(id))}<span><input type="text" inputmode="decimal" maxlength="9" placeholder="—" data-observed="${id}" value="${E(state.observed[id])}"> %</span></label>`).join('')}</div>
 <p class="v27-note" id="v27-personal" aria-live="polite">${E(personalInfo(t))}</p></details>`;
}
function personalInfo(t){
 const z=chosen(t);
 return z.bad?'Vérifie les pourcentages saisis. Le total ne peut pas dépasser 100 %.':z.share!=null?'Total personnel · '+pct(z.share*100):'Il manque un taux pour calculer la part des cibles.';
}
function chosen(t){
 const s=state,all=s.targets,manual=manualTable(t);
 const selected=all.map(d=>{const row=t?.rows.find(x=>x[0]===d);return manual&&(s.mode==='free'||row)?[d,personalValue(d)]:row});
 const bad=manual&&all.some(d=>s.observed[d]&&(!/^(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(s.observed[d])||!(personalValue(d)>0&&personalValue(d)<=100)));
 const valid=s.mode==='free'||(t&&all.length&&selected.every(Boolean)&&(s.mode!=='safari'||s.slots[0]&&s.slots[1]));
 const sum=selected.reduce((sum,x)=>sum+(x?.[1]||0),0);
 const share=all.length&&valid&&selected.every(x=>x[1]>0)&&sum<=(manual?100.0000001:100.05)?Math.min(1,sum/100):null;
 return {valid:!!(valid&&all.length),share,selected,bad:bad||manual&&sum>100.0000001}
}
function tableView(t){
 const s=state,ids=t.rows.map(x=>x[0]),selIds=ids.filter(d=>s.targets.includes(d));
 const {share}=chosen(t);
 return `<div class="v27-flex"><div><h2 class="steps28"><i class="num28">2</i>Tes cibles</h2><h3>${ids.length} espèces · ${selIds.length} cochée${selIds.length>1?'s':''}${share!=null?' · '+pct(share*100):''}</h3></div><div class="v27-actions">${b('Manquantes','target-set','missing')}${b(selIds.length===ids.length?'Tout retirer':'Tout cocher','target-set',selIds.length===ids.length?'none':'all')}</div></div>
 <div class="v27-picks">${t.rows.map(([d,w,l,h,form])=>{
  const yes=s.targets.includes(d),warn=warnings(s.g,d,t.method);
  return `<button type="button" class="v27-mon" data-action="xp-v27-target" data-k="${d}" aria-pressed="${yes}"><span class="v27-check">${yes?'✓':''}</span>${img(d)}<span class="v27-mon-name"><strong>${E(name(d))}${form?' · '+E(form):''}</strong><small>${warn.locked?'🔒 Verrouillé':(l?'Niv. '+l+(l!==h?'–'+h:'')+' · ':'')+(have(d)?'Obtenu':'Manquant')}</small></span><b>${w?pct(w):'Variable'}</b></button>`
 }).join('')}</div>
 <div class="v27-note">${t.source===6?'Les espèces présentes ont les mêmes chances d’apparaître.':t.rows.some(x=>x[1])?'Taux d’apparition par rencontre dans ces conditions.':'Espèces répertoriées. Aucun pourcentage fixe confirmé pour ces conditions.'} ${sourced(t.source)}</div>`;
}
function safariView(t){
 const s=state,slots=G.safari[s.types];
 return '<div class="v27-grid">'+sel('Type du Safari','types',Object.keys(G.safari).sort((a,b)=>a.localeCompare(b,'fr')),s.types)+input('Nom de l’ami (facultatif)','alias',s.alias,'Mon Safari','text','maxlength="40"')+'</div>'+
 '<div class="v27-grid three">'+slots.map((ids,i)=>sel('Emplacement '+(i+1),'slot'+i,[[0,i===2?'Non débloqué':'Choisir…'],...ids.map(d=>[d,name(d)])],s.slots[i])).join('')+'</div>'+
 (s.slots[0]&&s.slots[1]?tableView(t):'<p class="v27-note">Renseigne au moins les deux premiers emplacements de ce Safari. Ensuite, coche une ou plusieurs cibles. Le troisième reste facultatif.</p>');
}
function routeView(t){
 const s=state,ps=places(),visible=ps.filter(p=>norm(p).includes(norm(s.list)));
 if(!index)return loadInfo();
 if(!ps.length)return '<p class="v27-note">'+E(noData(s.g))+'</p>'+b('Configurer une shasse libre','mode','free');
 let html='<div class="v27-grid route28">'+input('Filtrer les lieux', 'list',s.list,'Route, grotte, ville…')+sel('Route ou lieu · '+visible.length,'route',[['','Choisir un lieu'],...visible],s.route)+'</div>';
 if(!t)return html+(visible.length?'<small class="v27-note">'+(s.list.trim()?'Résultats de ta recherche':'Accès rapide')+'</small><div class="v27-actions">'+visible.slice(0,5).map(p=>b(p,'route',p)).join('')+'</div>':'<p>Aucun résultat pour ce lieu. Utilise la saisie libre si nécessaire.</p>');
 const kinds=[...new Set(t.choices.map(o=>o.method))];
 const choices=t.choices.filter(x=>x.method===t.method);
 return html+'<div class="v27-grid conditions28">'+sel('Type de rencontre','terrain',kinds,t.method)+
 sel('Conditions','table',choices.map((x,i)=>[x.id,(x.condition||'Standard')+(choices.length>1&&!x.condition?' '+(i+1):'')]),s.table)+'</div>'+
 (t.condition.length>24?(t.condition.length>120?'<details><summary>Conditions détaillées</summary><p>'+E(t.condition)+'</p></details>':'<p class="v27-note">'+E(t.condition)+'</p>'):'')+
 (t.source===5?'<p class="v27-note">Les coordonnées indiquent la position horizontale et verticale sur la carte de la région, depuis le coin supérieur gauche.</p>':'')+tableView(t)
}
function freeView(){
 const s=state;
 return '<div class="v27-grid">'+input('Lieu (facultatif)','location',s.location,'Route 5, grotte, événement…','text','maxlength="100"')+input('Ajouter un Pokémon','query',s.query,'Nom ou numéro')+'</div>'+searchResults(s.query,'target',s.targets)+
 (s.targets.length?targets():'<p class="v27-note">Ajoute autant de cibles que tu souhaites. Tu pourras choisir le Pokémon attrapé à la fin.</p>')+
 (window.ShinySmart.targets().length?'<div class="v27-actions">'+b('Ajouter mes cibles suivies','pins')+'</div>':'');
}
function config(t){
 const s=state,{f,key,rate,options}=gameOdds(),{valid,share}=chosen(t);
 const opt=options.filter(k=>k!=='wormhole'&&(s.mode!=='safari'||['safari','custom'].includes(k))).map(k=>[k,O.MAP.find(x=>x[0]===k)?.[2]||k]);
 const check=(k,label)=>`<label class="v27-switch"><input type="checkbox" data-terrain="${k}" ${s[k]?'checked':''}>${label}</label>`;
 const support=['wild','overworld','safari','horde','reset'].includes(key);
 const eligible=s.targets.filter(id=>!warnings(s.g,id,t?.method).locked).length;
 const locked=!eligible&&s.targets.length;
 if(!valid&&!s.targets.length){
  const hint=s.mode==='free'?'Ajoute une ou plusieurs espèces à ta liste.':!t||s.mode==='safari'&&!(s.slots[0]&&s.slots[1])?
    (s.mode==='safari'?'Renseigne ton Safari pour afficher les rencontres.':'Choisis un lieu pour afficher les espèces disponibles et leurs taux.'):'Coche les espèces que tu veux shasser ensemble.';
  return box(`<div class="next28">${P.icon('hunt',26)}<h2>Préparer le compteur</h2><p>${hint}</p><small>À la fin de la shasse, tu choisiras le Pokémon attrapé, même s’il ne faisait pas partie de tes cibles.</small></div>`)
 }
 
 return box(`<div class="v27-flex"><div><div class="steps28"><i class="num28">${s.mode==='free'?2:3}</i>Compteur commun</div><h2>${s.targets.length?F(s.targets.length)+' cible'+(s.targets.length>1?'s':''):'Aucune cible'}</h2></div>${valid&&share!=null&&!manualTable(t)?tag(pct(share*100)+' des rencontres','green'):''}</div>
 ${s.mode!=='free'?targets():''}${warnList(s.g,s.targets,t?.method)}${observations(t)}
 <div class="v27-grid">${sel('Technique de shasse','odds',opt,key)}${input('Total de départ','start',s.start,'0','number','min="0" max="9999999" step="1" inputmode="numeric"')}
 ${key==='custom'?input('Shiny · 1 chance sur','custom',s.custom,'4096','number','min="2"'):''}
 ${['radar','sos','fishing'].includes(key)?input('Palier de chaîne retenu','chain',s.chain,'0','number','min="0"'):''}
 ${key==='combo'?input('Combo retenu','combo',s.combo,'0','number','min="0"'):''}
 ${f==='pla'?sel('Recherche','research',[['base','Standard'],['rank10','Niveau 10'],['perfect','Parfaite']],s.research):''}
 ${f==='sv'&&['overworld','outbreak'].includes(key)||key==='hyperspace'?sel('Puissance Éclatante','meal',['0','1','2','3'],s.meal):''}
 ${key==='outbreak'&&f==='sv'?sel('Spécimens éliminés','outbreak',[['0','0 à 29'],['30','30 à 59'],['60','60 et plus']],s.outbreak):''}</div>
 <div class="v27-actions">${O.canCharm(f)?check('charm','Charme Chroma'):''}${f==='lg'?check('lure','Parfum'):''}</div>
 <div class="v27-summary"><div><small>${locked?'Verrou documenté':rate.p?'Taux shiny · '+E(rate.unit):'Taux shiny'}</small><strong id="v27-preview">${locked?'0 %':rate.p?'1 / '+F(1/rate.p,2):'Non déterminé'}</strong></div><button class="v27-btn main" data-action="xp-v27-launch" ${valid?'':'disabled'}>Démarrer la shasse →</button></div>
 <small class="v27-note">${key==='horde'?'Un clic compte une horde de cinq. ':''}${!valid?'Sélectionne au moins une cible. ':''}${rate.p&&!locked?(support?'Le taux shiny concerne tout spécimen éligible.':'Estimation à paramètres constants.'):locked?'Vérifie la méthode et la version de ce Pokémon.':E(rate.reason||'Taux non renseigné.')}</small>`);
}
function atlas(){
 if(!index&&!loadState)load();
 const s=state,t=current();
 return P.head('Routes et lieux','Consulte les taux d’apparition et coche une ou plusieurs cibles.',P.link('Comparer les lieux','best-game','bar'))+nav('atlas')+
 '<div class="v27-layout"><div>'+box('<h2 class="steps28"><i class="num28">1</i>Ta zone de shasse</h2>'+sel('Jeu ou extension','g',games,s.g)+
 '<div class="v27-actions v27-modes">'+[['route','Rencontres'],...(safari()?[['safari','Safari des Amis']]:[]),['free','Saisie libre']].map(([k,v])=>b(v,'mode',k,s.mode===k?'on':'')).join('')+'</div>'+
 (s.mode==='route'?routeView(t):s.mode==='safari'?safariView(t):freeView())+
 (chosen(t).valid?'<button type="button" class="jump28" data-action="xp-v27-jump">Régler le compteur · '+s.targets.length+' cible'+(s.targets.length>1?'s':'')+' ↓</button>':''))+glossSource()+'</div><div class="v27-side">'+config(t)+'</div></div>'
}
P.register('atlas',atlas);
act('jump',()=>document.querySelector('.v27-side .v27-box')?.scrollIntoView({block:'start'}));
act('mode',k=>{if(state.mode!==k){const g=state.g,start=state.start;state=make(g,k);state.start=start;render()}});
function setRoute(k){state.route=k;state.observed={};state.list='';state.terrain='';state.table=0;state.targets=[];state.odds='';render()}
act('route',setRoute);
act('target',k=>{
 const s=state,d=+k;if(!D.speciesById.has(d))return;
 const list=document.querySelector('.v27-picks'),top=list?.scrollTop||0;
 s.targets=s.targets.includes(d)?s.targets.filter(n=>n!==d):[...s.targets,d];s.query='';render();
 const next=document.querySelector('.v27-picks');if(next)next.scrollTop=top;
 if(s.mode==='free')$('#v27-query')?.focus({preventScroll:true})
});
act('pins',()=>{state.targets=[...new Set([...state.targets,...window.ShinySmart.targets()])];render()});
act('target-set',v=>{const t=current();state.targets=v==='none'?[]:t.rows.map(x=>x[0]).filter(id=>v==='all'||!have(id));render()});
P.changes.terrains=e=>{
 const x=e.target,k=x.dataset.terrain;if(!k)return false;
 if(!['g','route','lockG','filter','types','slot0','slot1','slot2','terrain','table','odds','research','meal','outbreak','charm','lure'].includes(k))return false;
 const s=state,v=x.type==='checkbox'?x.checked:x.value;
 if(k==='g'){
  const mode=s.mode==='safari'&&![21,22].includes(+v)?'route':s.mode;
  const keep=mode==='free'?{targets:s.targets,location:s.location,query:s.query}:mode==='safari'?{targets:s.targets,slots:s.slots,types:s.types,alias:s.alias}:{};
  state={...make(+v,mode),...keep,start:s.start}
 }
 else if(k==='route'){setRoute(v);return true}
 else if(k==='lockG')lockG=+v;
 else if(k==='filter'){filter=+v;cap=40}
 else if(k==='types'){s.types=v;s.slots=[0,0,0];s.targets=[]}
 else if(k.startsWith('slot')){s.slots[+k.slice(-1)]=+v;s.targets=s.targets.filter(id=>s.slots.includes(id))}
 else if(k==='terrain'||k==='table'){
  s.observed={};if(k==='terrain'){s.terrain=v;s.table=0;s.odds=''}else s.table=+v;
  const rows=current()?.rows||[];s.targets=s.targets.filter(id=>rows.some(x=>x[0]===id))
 }else s[k]=v;
 render();return true
};
P.inputs.terrains=e=>{
 const x=e.target,k=x.dataset.placeInput;
 if(x.dataset.observed){
  state.observed[+x.dataset.observed]=x.value.trim();
  const el=$('#v27-personal');if(el)el.textContent=personalInfo(current());return true
 }
 if(!k)return false;
 if(!['probe','lockQ','list','query','location','start','custom','chain','combo','alias'].includes(k))return false;
 if(k==='probe'){probe=x.value;pick=0;hits=null;cap=40}
 else if(k==='lockQ')lockQ=x.value;
 else if(k==='list'){if(state.route){clearRoute()}state.list=x.value}
 else state[k]=x.value;
 if(['probe','lockQ','list','query','custom','chain','combo'].includes(k))refresh();
 return true;
};
act('launch',()=>{
 const s=state,t=current(),{valid,share,selected}=chosen(t),{rate,key,arg,label,method,f}=gameOdds();
 if(!valid)return P.toast('Choisis tes cibles.',true);
 if(chosen(t).bad)return P.toast('Vérifie les taux d’apparition personnels. Le total est limité à 100 %.',true);
 if(!Number.isInteger(+s.start)||+s.start<0||+s.start>9999999)return P.toast('Total de départ invalide.',true);
 if(key==='custom'&&!rate.p)return P.toast('Vérifie ton taux personnalisé.',true);
 if(['combo','chain'].some(k=>!Number.isInteger(+s[k])||+s[k]<0))return P.toast('Vérifie le palier choisi.',true);
 const locked=s.targets.filter(d=>warnings(s.g,d,t.method).locked);
 if(locked.length&&!confirm('Verrou signalé pour '+locked.map(name).join(', ')+'. Démarrer tout de même un compteur de suivi ?'))return;
 const labelPlace=address(),start=Number(s.start);
 const specs={ids:[...s.targets],pool:t.rows.map(x=>x[0]),forms:Object.fromEntries(t.rows.filter(x=>x[4]).map(x=>[x[0],x[4]])),location:labelPlace,
  personal:manualTable(t)&&selected.some(row=>row?.[1]),method:t.method,condition:t.condition.slice(0,300),key,label,arg,unit:rate.unit||'tentative',p:rate.p||null,share,locked,percent:Object.fromEntries(selected.filter(x=>x?.[1]).map(x=>[x[0],x[1]])),
  run:Date.now(),elapsed:0,base:start,sessions:1};
 A.create({game:game(s.g),dex:s.targets[0],method,count:start,rate:rate.p?1/rate.p:'',multiplier:key==='horde'?5:1},specs);
 state=make(s.g);go('hunts');
});
A.group=group;A.searchAtlas=searchAtlas;A.load=load;
Object.assign(A,{games,glossSource,loadInfo,refresh,noData,atlasStarted:()=>!!loadState,atlasIndex:()=>index,atlasGame:()=>state.g,
 prepareSafari(g,types,alias,slots,dexes){
  if(![21,22].includes(g)||!G.safari[types]||![2,3].includes(slots.length)||
     !slots.every((d,i)=>G.safari[types][i]?.includes(d)))return;
  state={...make(g,'safari'),types,alias,slots:[slots[0],slots[1],slots[2]||0],targets:dexes.filter(d=>slots.includes(d))};
  go('atlas')
 },
 prepareTable(g,route,table,dexes){
  if(!index?.[g]?.[route]?.includes(table))return;
  const t=group(table),ids=dexes.filter(d=>t.rows.some(x=>x[0]===d));
  if(!ids.length)return;
  state={...make(g),route,terrain:t.method,table,targets:ids};
  go('atlas');
 }
});
})();
