/* Navigation, recherche et composants partagés de ShinyDex. */
(()=>{
'use strict';
const P=window.ShinyPlus,D=window.DexCore,S=D.state,E=D.esc,F=D.fmt,$=s=>document.querySelector(s);
const paths={
 home:'M3 10 12 3l9 7v9a2 2 0 0 1-2 2h-4v-7H9v7H5a2 2 0 0 1-2-2z',
 grid:'M4 3h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM15 3h5q1 0 1 1v5q0 1-1 1h-5q-1 0-1-1V4q0-1 1-1ZM4 14h5q1 0 1 1v5q0 1-1 1H4q-1 0-1-1v-5q0-1 1-1ZM15 14h5q1 0 1 1v5q0 1-1 1h-5q-1 0-1-1v-5q0-1 1-1Z',
 log:'M19 3H7a3 3 0 0 0-3 3v13a2.5 2.5 0 0 1 2.5-2.5H19ZM7 21h13M4 18.5A2.5 2.5 0 0 0 6.5 21M18 17v4M8 8h7M8 12h4',
 hunt:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM12 1v5m0 12v5M1 12h5m12 0h5M14.4 12a2.4 2.4 0 1 1-4.8 0 2.4 2.4 0 0 1 4.8 0',
 map:'M2 5l6-3 8 3 6-3v17l-6 3-8-3-6 3zM8 2v17M16 5v17',
 bar:'M3 3v16a2 2 0 0 0 2 2h16M8 16v-6m5 6V5m5 11v-4',
 prize:'M7 3h10v5q0 7-5 7T7 8ZM7 5H3v2q0 5 5 5M17 5h4v2q0 5-5 5M12 15v5M8 21h8',
 settings:'M9.6 3l.6-1h3.6l.9 2.5 2.1.9 2.3-1 2.3 2.8-1.3 2 .3 2.1 2 1.5-.8 3.4-2.6.2-1.6 1.8v2.6L14 22l-1.7-1.9-2.4-.2-1.6 1.6-3.1-1.7.4-2.6-1.2-1.9-2.6-.6-.2-3.5L4 10l.8-2.1L3.7 5.7l2.8-2.3L8.7 4.6ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
 plus:'M12 5v14M5 12h14',right:'m9 6 6 6-6 6',next:'M4 12h16M14 6l6 6-6 6',
 close:'m6 6 12 12M6 18 18 6',menu:'M3 6h18M3 12h18M3 18h18',
 cloud:'M6 18a5 5 0 1 1 0-10 6.4 6.4 0 0 1 12 2 4 4 0 0 1 0 8M9 15l3-3 3 3M12 12v9',
 moon:'M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42',
 shiny:'M10 4q.8 7.2 8 8-7.2.8-8 9-.8-8.2-8-9 7.2-.8 8-8ZM19 2v6m-3-3h6m-2 11v4m-2-2h4',
 stack:'m2 7 10-5 10 5-10 5-10-5Zm0 5 10 5 10-5M2 17l10 5 10-5',
 star:'m12 3 3 6 6.5.8-4.8 4.8 1.1 6.4-5.8-3-5.8 3 1.1-6.4-4.8-4.8L9 9Z',
 time:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2',
 bag:'M5 9a7 7 0 0 1 14 0v11q0 1-1 1H6q-1 0-1-1ZM9 21v-7h6v7M8 9h8',
 tree:'M12 2l6 8h-2l5 7H3l5-7H6zM12 17v5',
 flag:'M5 22V4q4-3 8 0t7 0v10q-3 3-7 0t-8 0',
 expand:'M3 9V3h6M15 3h6v6M3 15v6h6m6 0h6v-6',
 shrink:'M9 3v6H3m12-6v6h6M9 21v-6H3m12 6v-6h6',
 check:'m4 12 5.5 5.5L20 6',restore:'M3 5v6h6M3 11a9 9 0 1 1 1.5 6M12 7v5l3 2',
 eye:'M2 12q10-16 20 0-10 16-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 calendar:'M6 5h12q3 0 3 3v11q0 2-2 2H5q-2 0-2-2V8q0-3 3-3M7 3v4m10-4v4M3 10h18m-13 5h2m4 0h2',
 family:'M9 2h6v5H9zM3 16h6v6H3zm12 0h6v6h-6zM12 7v5M6 16v-4h12v4',
 lock:'M7 10V7a5 5 0 1 1 10 0v3M5 10h14v11H5zM12 14v3',
 pin:'M12 22S4 14.5 4 10a8 8 0 0 1 16 0c0 4.5-8 12-8 12ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 edit:'m4 15 12-12 5 5-12 12-6 1zM13 6l5 5'
};
const icon=P.icon=(n,size=21)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[n]||paths.shiny}"/></svg>`;
const routes={
 pending:['Données en attente','cloud'],corrections:['Dates et lieux','calendar'],
 memories:['Souvenirs du jour','calendar'],bingo:['Bingo Shiny','star'],annual:['Bilan annuel','calendar'],dashboard:['Accueil','home'],pokedex:['Living Dex','grid'],captures:['Mes captures','log'],achievements:['Succès','prize'],hunts:['Mes shasses','hunt'],atlas:['Routes et lieux','map'],probabilities:['Probabilités','bar'],
 best:['Meilleurs lieux','map'],evolutions:['Assistant d’évolution','family'],quickcapture:['Ajouter une capture','plus'],families:['Familles d’évolution','family'],forms:['Formes et variantes','stack'],where:['Où le shasser ?','pin'],locks:['Shiny Lock','lock'],radar:['Mes cibles','star'],archives:['Historique des shasses','restore'],duplicates:['Doublons','stack'],records:['Musée des records','prize'],calendar:['Calendrier','calendar'],settings:['Paramètres','settings'],'odds-guide':['Calculateur de chances','bar']
};
const parent={memories:'captures',annual:'captures',pending:'settings',corrections:'pokedex',best:'atlas',evolutions:'pokedex',where:'atlas',locks:'atlas',radar:'hunts',archives:'hunts',forms:'pokedex',families:'pokedex',calendar:'captures',duplicates:'captures',records:'captures',quickcapture:'captures','odds-guide':'probabilities'};
const item=(id,t='',cls='link28')=>`<button class="${cls}" data-view="${id}">${icon(routes[id][1])}<span>${t||routes[id][0]}</span>${id==='hunts'&&cls==='link28'?'<b id="active28" hidden></b>':''}</button>`;
document.querySelectorAll('[data-glyph]').forEach(x=>x.innerHTML=icon(x.dataset.glyph));
$('#side-nav').innerHTML=item('dashboard')+'<p>Ma collection</p>'+item('pokedex')+item('captures')+item('achievements')+'<p>Shasse</p>'+item('hunts')+item('atlas')+item('probabilities')+item('bingo');
$('.tabs28').innerHTML=[['dashboard','Accueil'],['pokedex','Dex'],['hunts','Shasses'],['atlas','Lieux'],['captures','Journal']].map(x=>item(x[0],x[1],'shortcut28')).join('');
const norm=P.normalize=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9♂♀]/g,'');
P.head=(title,sub='',cta='')=>`<div class="heading28"><div><h1>${title}</h1>${sub?'<p>'+sub+'</p>':''}</div>${cta}</div>`;
P.link=(txt,id,g='next',attrs='')=>`<button type="button" class="text28" data-action="xp-${id}" ${attrs}>${E(txt)}${icon(g,16)}</button>`;
P.date=v=>/^\d{4}-\d\d-\d\d$/.test(String(v||''))?new Date(v+'T12:00:00').toLocaleDateString('fr-FR',{year:'numeric',month:'short',day:'numeric'}):'Sans date';
P.parentView=v=>parent[v]||v;
P.shell=(v)=>{
 const b=document.body,light=S.settings.theme==='light';
 b.dataset.page=v;b.dataset.section=parent[v]||v;
 document.title=(routes[v]?.[0]||'Collection')+' · ShinyDex';
 document.querySelectorAll('[data-view]').forEach(x=>{
  const active=x.dataset.view===b.dataset.section;
  x.classList.toggle('is-current',active);
  if(active)x.setAttribute('aria-current','page');else x.removeAttribute('aria-current')
 });
 const count=S.hunts.filter(h=>h.status==='En cours').length;
 $('#active28').hidden=!count;$('#active28').textContent=F(count);
 const theme=$('#theme-toggle');
 theme.innerHTML=icon(light?'moon':S.settings.theme==='galaxy'?'shiny':'sun');
 theme.title='Passer au thème '+(light?'sombre':'clair');theme.setAttribute('aria-label',theme.title);
 document.querySelector('meta[name=theme-color]').content=light?'#f6f7fc':S.settings.theme==='galaxy'?'#161631':'#101a2d';
 if(v!=='hunts')delete b.dataset.focus;
};
P.drawer=on=>{
 $('#sidebar').classList.toggle('open',on);$('#overlay').hidden=!on;
 $('#menu-toggle').setAttribute('aria-expanded',String(on));
 document.body.classList.toggle('drawer-open28',on);
 $('.workspace28').inert=on;$('.tabs28').inert=on;
 if(on)$('#close-rail').focus()
};
const result=(label,action,attrs,visual,info)=>`<button type="button" data-action="${action}" ${attrs}>${visual}<span><b>${E(label)}</b><small>${E(info)}</small></span>${icon('right',17)}</button>`;
function search(value){
 const q=norm(value),n=/^\d+$/.test(q)?Number(q):null;
 const exact=n?D.speciesById.get(n):null;
 const pages=q?Object.keys(routes).filter(k=>norm(routes[k][0]+' '+({memories:'anniversaire souvenirs date passé',bingo:'défis grille challenge',annual:'bilan année statistiques rétrospective célébration confettis',pending:'synchronisation retirer effacer hors ligne',corrections:'modifier date lieu capture living dex',best:'top comparer routes taux cumulés meilleures zones',evolutions:'évoluer évolution doublons plan',hunts:'compteurs chasse',radar:'favoris liste',settings:'google sauvegarde theme',where:'localisation',captures:'journal',atlas:'safari amis lieux',duplicates:'échanges'}[k]||'')).includes(q)):['hunts','atlas','where','quickcapture','calendar','duplicates'];
 const mon=q?(exact?[exact]:D.species.filter(x=>norm(x.name).includes(q)).sort((a,b)=>Number(norm(b.name).startsWith(q))-Number(norm(a.name).startsWith(q))).slice(0,8)):[];
 const registered=new Set(S.captures.map(c=>+c.dex));
 const html=mon.map(x=>result(x.name,'detail','data-id="'+x.id+'"',P.sprite(x.id),'#'+String(x.id).padStart(4,'0')+' · '+(registered.has(x.id)?'Déjà obtenu':'À obtenir'))).join('')+
 pages.slice(0,7).map(id=>result(routes[id][0],'xp-'+id,'',icon(routes[id][1]),['hunts','atlas','probabilities'].includes(parent[id]||id)?'Shasse':id==='settings'?'Apparence et sauvegarde':'Collection')).join('');
 $('#results28').innerHTML=html||'<p>Aucun résultat. Essaie un nom ou un numéro du Pokédex.</p>';
}
P.find=()=>{
 if($('.modal-holder.show'))return;
 window.ShinyDexUI.modalOpen('Recherche',`<div class="find28"><label>${icon('search')}<input type="search" aria-label="Nom, numéro ou rubrique" autocomplete="off" placeholder="Nom, numéro ou rubrique…" id="query28"></label><div id="results28"></div></div>`);
 const el=$('#query28');el.addEventListener('input',()=>search(el.value));search('');el.focus()
};
document.addEventListener('keydown',e=>{
 const target=e.target;
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();P.find();return}
 if($('#query28')&&['ArrowDown','ArrowUp','Enter'].includes(e.key)){
  const items=[$('#query28'),...document.querySelectorAll('#results28 button')];
  let at=items.indexOf(target);
  if(at<0)return;
  if(e.key==='Enter'){if(!at){e.preventDefault();items[1]?.click()}return}
  e.preventDefault();items[(at+(e.key==='ArrowDown'?1:-1)+items.length)%items.length].focus()
 }
 if(e.key==='Tab'){
  const group=$('.modal-holder.show .modal')||$('#sidebar.open');if(!group)return;
  const nodes=Array.from(group.querySelectorAll('button:not(:disabled),[href],input:not(:disabled),select,textarea,summary')).filter(el=>el.getClientRects().length);
  if(nodes.length&&(e.shiftKey&&target===nodes[0]||!e.shiftKey&&target===nodes.at(-1))){e.preventDefault();nodes[e.shiftKey?nodes.length-1:0].focus()}
 }
});
$('.skip28').addEventListener('click',e=>{e.preventDefault();$('#main-content').focus()});
$('#close-rail').addEventListener('click',()=>{P.drawer(false);$('#menu-toggle').focus()});
matchMedia('(min-width: 981px)').addEventListener?.('change',()=>P.drawer(false));
})();
