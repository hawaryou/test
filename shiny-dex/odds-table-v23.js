/* ShinyDex v23 · Spreadsheet-inspired odds comparison, with a secondary guided wizard. */
(()=>{'use strict';
const D=window.DexCore,S=D.state,P=window.ShinyPlus,X=window.ShinyOddsEngine,W=window.ShinyOddsWizard,E=D.esc,F=D.fmt;
const savedWizard=P.views.probabilities;
P.register('odds-guide',a=>'<div class="ot23-guide-return">'+P.btn('← Retour au tableau','ot23-back-to-table','','btn-secondary')+'<span>Assistant détaillé · 4 étapes</span></div>'+savedWizard(a));P.labels['odds-guide']='Assistant pas à pas';
const GENS={g1:1,g2:2,g3:3,g4:4,hgss:4,g5:5,g5b:5,xy:6,oras:6,sm:7,usum:7,lg:7,swsh:8,bdsp:8,pla:8,sv:9,za:9,zaDlc:9,go:7};
const FAMILY_LABELS={1:'Kanto · 1re génération',2:'Johto · 2e génération',3:'Hoenn · 3e génération',4:'Sinnoh · 4e génération',5:'Unys · 5e génération',6:'Kalos · 6e génération',7:'Alola · 7e génération',8:'Galar & Hisui · 8e génération',9:'Paldea · 9e génération',0:'Jeux annexes'};
const LABELS=Object.fromEntries(X.MAP.map(r=>[r[0],r]));
const DEFAULT={chain:0,combo:0,meal:0,outbreak:'none',research:'base',power:0,lure:false,distance:1000,ring:1,custom:0};
const BEST={chain:40,combo:31,meal:3,outbreak:'60',research:'perfect',power:3,lure:true,distance:5000,ring:4,custom:0};
const validGames=D.games.filter(g=>g.availability!=='À venir'&&X.family(g.name)!=='future');
const data=validGames.flatMap((g,index)=>{
 const family=X.family(g.name),gen=GENS[family]||0;
 return X.methods(family).filter(method=>method!=='custom').map((method,ordinal)=>{
  const base=X.calculate({game:g.name,method,charm:false,...DEFAULT});
  const charm=X.canCharm(family)&&method!=='radar'&&method!=='wormhole'&&method!=='go'&&method!=='transfer'
    ?X.calculate({game:g.name,method,charm:true,...DEFAULT}):null;
  const max=X.calculate({game:g.name,method,charm:true,...BEST});
  return {game:g.name,method,gen,base,charm,max,sort:index*40+ordinal,id:index+'_'+method,conditional:['radar','sos','fishing','combo','outbreak','massive','overworld','wormhole','hyperspace','underground'].includes(method)};
 });
});
const ui={gen:'all',game:'all',method:'all',search:'',shown:48,sort:'catalog',savedScroll:0};
const nfmt=(v,places=2)=>Number(v).toLocaleString('fr-FR',{maximumFractionDigits:places});
function renderRate(x,kind='base'){
 if(!x||x.p==null)return'<span class="ot23-none" title="Taux non universel ou bonus non applicable">'+(!x?'Sans effet / —':'Variable')+'</span>';
 const d=1/x.p,rate=x.p>=.1?nfmt(x.p*100,1)+' %':'≈ 1 / '+F(Math.round(d));
 const caption=kind==='best'?'palier optimisé':kind==='charm'?'Charme seulement':'sans bonus';
 return'<span class="ot23-rate '+(kind==='best'?'ot23-best':kind==='charm'?'ot23-charm':'')+'"><strong>'+rate+'</strong><small>'+caption+'</small></span>';
}
const notes={
 wild:'Pokémon sauvage individuel',reset:'Rencontre éligible · shiny-lock à vérifier',egg:'Œufs sans Masuda',
 masuda:'Deux parents de langues différentes',horde:'Cinq contrôles par horde',safari:'Safari des Amis',
 fishing:'Longueur de chaîne 0 à 20',radar:'Longueur de chaîne 0 à 40 (par case)',
 dexnav:'Recherche, chaîne et bonus variables',sos:'Palier 11 / 21 / 31+',
 combo:'Combo et prochain spawn seulement',overworld:'Rencontre sauvage visible',
 dynamax:'Par Pokémon contrôlé en fin d’expédition',raid:'Type de raid et événement',
 outbreak:'Apparition de 30 / 60 Pokémon',massive:'Apparitions multiples et recherche',underground:'Bonus Taupiqueur 40 points',
 hyperspace:'Beignet Éclatant et Hyperespace',wormhole:'Distance et anneaux lumineux',
 go:'Espèce, événement et contexte',transfer:'Dépend du jeu d’origine'
};
function filtered(){
 const q=ui.search.trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 let rows=data.filter(row=>(ui.gen==='all'||String(row.gen)===ui.gen)
  &&(ui.game==='all'||row.game===ui.game)
  &&(ui.method==='all'||row.method===ui.method)
  &&(!q||(row.game+' '+LABELS[row.method]?.[2]+' '+notes[row.method]).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes(q)));
 if(ui.sort==='method')rows=rows.sort((a,b)=>a.method.localeCompare(b.method,'fr')||a.sort-b.sort);
 if(ui.sort==='odds')rows=rows.sort((a,b)=>(b.max.p||0)-(a.max.p||0));
 return rows;
}
const options=(list,selected)=>P.opts(list,selected);
const sel=(title,id,list,val)=>'<label class="ot23-filter-label">'+title+'<select id="'+id+'">'+options(list,val)+'</select></label>';
function tableRow(r,i){
 const charmCell=r.charm&&r.base.p!=null&&r.charm.p!=null&&Math.abs(r.base.p-r.charm.p)<1e-14?'<span class="ot23-none" title="Le Charme Chroma n’améliore pas ce taux">Sans effet</span>':renderRate(r.charm,'charm');
 return'<tr class="ot23-row" style="--row-accent:var(--ot23-gen-'+r.gen+')" data-game="'+E(r.game)+'">'+
 '<td class="ot23-cell-game"><span class="ot23-gen-pill">G'+(r.gen||'—')+'</span><span class="ot23-game-name">'+E(r.game)+'</span></td>'+
 '<td class="ot23-cell-method"><span class="ot23-method-title">'+LABELS[r.method][1]+' '+E(LABELS[r.method][2])+'</span></td>'+
 '<td>'+renderRate(r.base)+'</td><td>'+charmCell+'</td><td>'+renderRate(r.max,'best')+'</td>'+
 '<td class="ot23-conditions">'+E(notes[r.method]||LABELS[r.method][3])+'</td>'+
 '<td class="ot23-cell-details">'+P.btn('Détails','ot23-detail','data-id="'+E(r.id)+'"','btn-small btn-secondary')+'</td></tr>';
}
function tableMarkup(rows){
 if(!rows.length)return'<div class="ot23-empty"><span>⌕</span><strong>Aucune méthode trouvée</strong><p>Modifie les filtres pour afficher les autres probabilités.</p>'+P.btn('Effacer les filtres','ot23-reset','','btn-secondary')+'</div>';
 const visible=rows.slice(0,ui.shown),n=rows.length;
 const head='<thead><tr><th>Jeu</th><th>Méthode de shasse</th><th>Taux de base</th><th>Avec Charme</th><th>Bonus maximal*</th><th>Conditions</th><th>Explications</th></tr></thead>';
 let prev=null;
 const body=visible.map(r=>{
  let group='';
  if(ui.sort==='catalog'&&ui.game==='all'&&ui.gen==='all'&&r.gen!==prev)group='<tr class="ot23-group"><td colspan="7">'+E(FAMILY_LABELS[r.gen]||FAMILY_LABELS[0])+'</td></tr>';
  prev=r.gen;return group+tableRow(r);
 }).join('');
 return'<div class="ot23-table-scroll" tabindex="0" role="region" aria-label="Tableau comparatif des taux shiny, défilement horizontal possible"><table class="ot23-table">'+head+'<tbody>'+body+'</tbody></table></div>'+
 '<div class="ot23-table-footer"><span><strong>'+F(visible.length)+'</strong> sur '+F(n)+' méthodes affichées</span>'+
 (visible.length<n?P.btn('Afficher '+F(Math.min(48,n-visible.length))+' lignes supplémentaires','ot23-more','','btn-secondary'):'<span class="ot23-last">Toutes les lignes affichées ✓</span>')+'</div>';
}
function methodsList(){
 return [['all','Toutes les techniques'],...X.MAP.filter(m=>m[0]!=='custom').map(m=>[m[0],m[2]])];
}
function personalStats(){
 const by=new Map();
 for(const c of S.captures){
  const key=String(c.method||'Méthode non renseignée').trim();
  if(!by.has(key))by.set(key,{method:key,count:0,known:0,attempts:0});
  const t=by.get(key);t.count++;
  const attempts=c.attempts;
  if(attempts!==''&&attempts!==null&&attempts!==undefined&&Number.isFinite(Number(attempts))&&Number(attempts)>=0){t.known++;t.attempts+=Number(attempts)}
 }
 return [...by.values()].sort((a,b)=>b.count-a.count).slice(0,14);
}
function statsMarkup(){
 const rows=personalStats();
 return'<details class="ot23-personal"><summary><span>📒</span><strong>Mes statistiques de shasse</strong><small>Reprend l’esprit de ton Excel : shinies par méthode et moyenne des tentatives</small></summary>'+
 '<div class="ot23-personal-inner"><p>Ces chiffres décrivent <strong>tes captures réelles</strong>, pas la probabilité théorique. Les captures sans compteur sont exclues de la moyenne.</p>'+
 '<div class="ot23-personal-scroll"><table><thead><tr><th>Méthode</th><th>Captures</th><th>Avec compteur</th><th>Moyenne de tentatives</th></tr></thead><tbody>'+
 rows.map(x=>'<tr><td>'+E(x.method)+'</td><td>'+F(x.count)+'</td><td>'+F(x.known)+'</td><td>'+ (x.known?F(Math.round(x.attempts/x.known)):'Non renseignée')+'</td></tr>').join('')+
 '</tbody></table></div></div></details>';
}
function detail(r){
 const x=r.base,y=r.charm,z=r.max;const title=LABELS[r.method][1]+' '+LABELS[r.method][2];
 const sourceIds=[...(x.sources||[]),...(y?.sources||[]),...(z.sources||[])];
 const sources=[...new Set(sourceIds)].map(key=>X.SOURCES[key]).filter(Boolean);
 const lines=[...(x.notes||[]),...(y?.notes||[]),...(z.notes||[])];
 const uniqueNotes=[...new Set(lines)];
 const units=z.unit||x.unit||'vérification éligible';
 const content='<div class="ot23-detail-head"><span class="ot23-gen-pill">G'+(r.gen||'—')+'</span><span>'+E(r.game)+'</span></div>'+
 '<h3 class="ot23-detail-method">'+E(title)+'</h3>'+
 '<div class="ot23-detail-rates"><div><small>Sans bonus</small>'+renderRate(x)+'</div><div><small>Charme Chroma seul</small>'+renderRate(y,'charm')+'</div><div><small>Bonus optimisés</small>'+renderRate(z,'best')+'</div></div>'+
 '<div class="ot23-detail-desc"><strong>Conditions à connaître</strong><p>'+E(notes[r.method]||LABELS[r.method][3])+'</p>'+
 '<p><strong>Une vérification =</strong> '+E(units)+'. Le bonus maximal dépend des paliers et conditions expliqués ci-dessous : il ne s’applique pas automatiquement à chaque shasse.</p>'+
 (uniqueNotes.length?'<ul>'+uniqueNotes.map(t=>'<li>'+E(t)+'</li>').join('')+'</ul>':'')+
 ((!x.p&&!z.p)?'<p><strong>Pas de valeur universelle :</strong> les conditions exactes varient. Tu peux consulter les sources et, si nécessaire, utiliser un taux personnalisé dans le calculateur guidé.</p>':'')+
 '</div><div class="ot23-detail-sources"><strong>Références :</strong>'+sources.map(([lab,url])=>'<a href="'+url+'" rel="noopener noreferrer" target="_blank">'+E(lab)+' ↗</a>').join('')+'</div>';
 const buttons=P.btn('Calculer mes chances','ot23-wizard','data-id="'+E(r.id)+'"','btn-primary')+
 '<button type="button" class="btn btn-secondary" data-action="modal-close">Fermer</button>';
 window.ShinyDexUI?.modalOpen('Détail des probabilités',content,buttons);
}
function tablePage(){
 const rows=filtered(),all=data.length,valid=new Set(validGames.map(g=>g.name));
 const gameList=[['all','Tous les jeux'],...validGames.filter(g=>ui.gen==='all'||String(GENS[X.family(g.name)]||0)===ui.gen).map(g=>[g.name,g.name])];
 if(ui.game!=='all'&&!gameList.some(x=>x[0]===ui.game))ui.game='all';
 const computed=rows.filter(x=>x.base.p!=null).length,notComputed=rows.length-computed;
 return P.head('Tableau des probabilités Shiny','Compare les taux de shasse en un coup d’œil, comme dans un tableau Excel. Appuie sur une ligne pour comprendre les calculs.',
 P.btn('🧭 Assistant guidé','od23-open-guide','','btn-secondary'))+
 '<div class="ot23-hero"><div><div class="ot23-kicker">✧ SHINYDEX · TABLEAU COMPARATIF</div><h2>Toutes les chances.<br><em>Un seul tableau.</em></h2><p>Compare les jeux et les méthodes, puis ouvre les explications uniquement quand tu en as besoin.</p></div><div class="ot23-hero-symbol">1<span>/</span>4096</div></div>'+
 '<div class="ot23-kpis"><div><b>'+F(all)+'</b><small>Jeux × méthodes</small></div><div><b>'+F(validGames.length)+'</b><small>Jeux comparables</small></div><div><b>'+F(computed)+'</b><small>Taux de base calculables avec ces filtres</small></div><div><b>'+F(notComputed)+'</b><small>Cas variables parmi les lignes filtrées</small></div></div>'+
 '<section class="ot23-shell"><div class="ot23-shell-title"><div><span class="ot23-overline">TABLEAU DES MÉTHODES</span><h2>Comparer les probabilités</h2><p>Choisis un jeu ou une génération, ou consulte directement toutes les techniques.</p></div>'+P.btn('⬇ Export CSV / Excel','ot23-csv','','btn-secondary')+'</div>'+
 '<div class="ot23-filters">'+sel('Génération','ot23-gen',[['all','Toutes générations'],...Object.entries(FAMILY_LABELS).filter(x=>Number(x[0])>0).map(([id,t])=>[id,'G'+id+' · '+t.split(' · ')[0]])],ui.gen)+
 sel('Jeu','ot23-game',gameList,ui.game)+sel('Technique','ot23-method',methodsList(),ui.method)+
 '<label class="ot23-filter-label ot23-search">Rechercher<input id="ot23-search" type="search" placeholder="Nom du jeu ou technique" value="'+E(ui.search)+'" autocomplete="off"></label></div>'+
 '<div class="ot23-table-meta"><span><span class="ot23-live-dot"></span>'+F(rows.length)+' lignes trouvées</span><small>Sur téléphone, fais défiler le tableau horizontalement ↔</small></div>'+
 tableMarkup(rows)+
 '<div class="ot23-legend"><span>🔹 <b>Base :</b> sans bonus.</span><span>✨ <b>Avec Charme :</b> Charme uniquement, quand il est applicable.</span><span>🏆 <b>Maximal :</b> scénario de bonus optimisé, non permanent.</span></div>'+
 '</section>'+statsMarkup()+
 '<details class="ot23-learn"><summary>💡 Comment lire ce tableau ?</summary><div><p>Un taux <strong>≈ 1 / 512</strong> veut dire qu’une vérification éligible possède environ 0,195 % de chance d’être shiny. Ce n’est pas une garantie après 512 essais.</p><p>La colonne « maximal » applique des bonus de fin de chaîne ou de recherche idéale : ces bonus peuvent demander un temps de préparation, ne pas s’appliquer à toutes les rencontres, et ne concernent pas forcément l’espèce recherchée.</p><p>Pour les raids événementiels, le Navidex, Pokémon GO ou les jeux sans shasse standard, les taux restent indiqués « Variable » plutôt qu’inventés. Clique sur « Détails » puis consulte les sources.</p></div></details>';
}
P.register('probabilities',tablePage);
P.labels.probabilities='Tableau des probabilités';
P.actions['ot23-detail']=el=>{const r=data.find(x=>x.id===el.dataset.id);if(r)detail(r)};
P.actions['ot23-more']=()=>{ui.shown+=48;P.render()};
P.actions['ot23-reset']=()=>{Object.assign(ui,{gen:'all',game:'all',method:'all',search:'',shown:48,sort:'catalog'});P.render()};
P.actions['ot23-back-to-table']=()=>P.goto('probabilities');
P.actions['ot23-open-guide']=()=>{P.goto('odds-guide')};
P.actions['ot23-wizard']=el=>{
 const r=data.find(x=>x.id===el.dataset.id);if(!r)return;
 W.state.step=3;W.state.game=r.game;W.state.method=r.method;W.state.charm=false;W.state.chain=0;W.state.outbreak='none';W.state.research='base';W.state.meal=0;W.state.power=0;
 P.modalClose();P.goto('odds-guide');
};
P.actions['ot23-csv']=()=>{
 const rows=filtered();
 const head=['Génération','Jeu','Méthode','Probabilité sans bonus','Avec Charme seul','Bonus maximal (illustratif)','Conditions'];
 const rate=x=>!x?'Non applicable':x.p==null?'Variable':Number((x.p*100).toPrecision(8)).toString().replace('.',',')+' %';
 const safer=s=>{let v=String(s??'');if(/^[=+\-@\t\r]/.test(v))v="'"+v;return'"'+v.replace(/"/g,'""')+'"';};
 const lines=[head,...rows.map(x=>['G'+x.gen,x.game,LABELS[x.method][2],rate(x.base),rate(x.charm),rate(x.max),notes[x.method]||''])].map(row=>row.map(safer).join(';'));
 D.download('ShinyDex-tableau-probabilites.csv','\ufeff'+lines.join('\r\n'),'text/csv;charset=utf-8');
 P.toast('Tableau de '+F(rows.length)+' lignes exporté au format CSV.');
};
P.changes['ot23']=e=>{
 const id=e.target.id;if(!['ot23-gen','ot23-game','ot23-method'].includes(id))return false;
 const k={'ot23-gen':'gen','ot23-game':'game','ot23-method':'method'}[id];
 ui[k]=e.target.value;ui.shown=48;
 if(k==='gen')ui.game='all';
 P.render();return true;
};
let debouncer=null;
P.inputs['ot23']=e=>{
 if(e.target.id!=='ot23-search')return false;
 const v=e.target.value;ui.search=v;ui.shown=48;
 clearTimeout(debouncer);debouncer=setTimeout(()=>{P.render();const input=document.querySelector('#ot23-search');if(input){input.focus({preventScroll:true});try{input.setSelectionRange(v.length,v.length)}catch(_){}}},160);
 return true;
};
window.ShinyOddsTable={data,filtered,tablePage,detail,personalStats,ui};
})();