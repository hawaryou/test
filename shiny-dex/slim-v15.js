/* ShinyDex · Accueil, collection et sauvegarde. */
(()=>{
'use strict';
const D=window.DexCore,S=D.state,P=window.ShinyPlus,E=D.esc,F=D.fmt,$=s=>document.querySelector(s);
const {icon,link,normalize:norm,date:formatDate}=P;
let selectedDex=0,searchDex='',dexGen=0,dexFilter='all',dexQuery='',dexPage=1,capQuery='',capGame='all',capPage=1,capMethod='all',capSort='new',capStar=false;
let searchRenderTimer=null;
function smoothSearchRender(id,value){
 clearTimeout(searchRenderTimer);
 const original=$('#'+id);
 searchRenderTimer=setTimeout(()=>{
  if(!original?.isConnected||original.value!==value)return;
  const active=document.activeElement,focus=active===original,position=original.selectionStart;
  if(!focus&&active!==document.body)return;
  P.render();
  const f=$('#'+id);if(f&&focus){f.focus({preventScroll:true});f.setSelectionRange(position??value.length,position??value.length)}
 },130)
}
const img=n=>P.sprite(n);
const section=(title,body,symbol='shiny')=>`<section class="panel28"><h2>${icon(symbol)}${title}</h2>${body}</section>`;
const unique=x=>[...new Set(x)];
const GEN_COLORS=['','#0d9878','#df8120','#368acf','#9661d7','#4672db','#d75889','#de6942','#188e93','#7353d3'];
const STARTERS=[0,1,152,252,387,495,650,722,810,906];
const percent=(owned,total)=>total?Math.min(100,Math.max(0,100*owned/total)):0;
const pct=(n,total)=>F(percent(n,total),1)+' %';
const genInfo=g=>`<button type="button" class="region28" data-action="xp-sl15-gen" data-gen="${g.gen}" style="--ink:${GEN_COLORS[g.gen]}">
 <span class="rArt28">${img(STARTERS[g.gen])}</span>
 <span><span class="row28"><strong>${E(g.name)}</strong><small>${pct(g.owned,g.total)}</small></span><i class="track28"><i style="width:${percent(g.owned,g.total)}%"></i></i><small>Génération ${g.gen} · ${g.owned} sur ${g.total}</small></span></button>`;
const newest30=c=>c.qty>1?[...D.dates30(c).keys()].sort().at(-1)||'':c.date||'';
const rowDate=(a,b)=>newest30(b).localeCompare(newest30(a));
const shot=(c,mini=false)=>{
 const meta=D.getMeta(c.id),detail=[c.game||'Jeu inconnu',!mini?c.method:''].filter(Boolean).join(' · ');
 const phase=window.SD27.phaseOf(c.id);
 const phaseInfo=phase&&(phase.number>1||phase.off)?'Phase '+phase.number+(phase.off?' · Hors cible':' · Cible')+' · Cumul '+F(phase.total):'';
 const variant=c.form&&norm(c.form)!=='standard'?c.form:'';
 return `<button type="button" class="shot28 ${mini?'mini28':''}" data-action="edit-capture" data-id="${E(c.id)}">
 <span class="thumb28">${img(c.dex)}</span><span class="who28"><b>${E(D.speciesName(c.dex))}${c.qty>1?' ×'+F(c.qty):''}${meta.favorite?' <i aria-label="Favori">★</i>':''}</b>
 <small>${E(detail)}</small>${!mini?'<small>'+E([variant,P.places30(c),phaseInfo,meta.ownership&&meta.ownership!=='Possédé'?meta.ownership:''].filter(Boolean).join(' · '))+'</small>':''}</span>
 <span class="when28"><small>${E(P.datesLabel30(c))}</small>${!mini?'<b>'+(c.attempts==null||c.attempts===''?'Sans compteur':F(c.attempts)+' essais')+'</b>':''}</span>
 ${icon(mini?'right':'edit',16)}</button>`
};
function home(a){
 const wins=P.achievementData().earned.length,missing=a.total-a.obtained,active=S.hunts.filter(h=>h.status==='En cours').slice().reverse();
 const latest=S.captures.slice().sort(rowDate).slice(0,4);
 const stat=(ic,n,t,key,col)=>`<button type="button" class="metric28 ${col}" data-action="xp-${key}"><span class="tileIcon28">${icon(ic,23)}</span><span><b>${F(n)}</b><small>${t}</small></span>${icon('right',16)}</button>`;
 const hunt=(h)=>{
  const s=window.SD27.stats(h);
  return `<button type="button" class="liveRow28" data-action="xp-v28-open-hunt" data-id="${E(h.id)}"><span class="thumb28">${img(h.dex)}</span><span><b>${E(s.location||window.SD27.label(h))}</b><small>${E(h.game)} · ${s.ids.length} cible${s.ids.length>1?'s':''}${s.lastPhase?' · Phase '+(s.lastPhase.number+1):''}</small></span><strong>${F(h.count)}</strong>${icon('right',16)}</button>`
 };
 const begin=(mode,ic,title,detail,style)=>`<button type="button" class="new28 ${style}" data-action="xp-v27-planner" data-k="${mode}"><span class="tileIcon28">${icon(ic)}</span><span><b>${title}</b><small>${detail}</small></span>${icon('right',17)}</button>`;
 return `<section class="panorama28">
 <div class="copy28"><span class="eyebrow28">${icon('shiny',16)} Collection de Hawaryou</span><h1>Mon Living Dex</h1>
 <div class="heroProgress28"><div class="row28"><span><strong>${F(a.obtained)}</strong> / ${F(a.total)} espèces</span><b>${pct(a.obtained,a.total)}</b></div>
 <div class="track28" role="progressbar" aria-label="Espèces obtenues" aria-valuenow="${a.obtained}" aria-valuemax="${a.total}"><i style="width:${percent(a.obtained,a.total)}%"></i></div></div>
 <button type="button" class="explore28" data-action="xp-sl15-gen" data-gen="0">Explorer le Dex ${icon('next',17)}</button></div></section>
 <div class="metrics28">${stat('stack',a.stock,'Exemplaires','captures','iris28')}${stat('grid',missing,'À obtenir','show-missing','blue28')}${stat('star',window.ShinySmart.targets().length,'Cibles suivies','radar','rose28')}${stat('prize',wins,'Badges','achievements','gold28')}</div>
 ${window.ShinyHistory33?.teaser()||''}
 <section class="memory-teaser33"><div class="memory-icon33">${icon('star',27)}</div><div><small>Défis</small><h2>Bingo Shiny</h2><p>Une grille de neuf défis à compléter.</p></div>${P.btn('Ouvrir le bingo','bingo')}</section>
 <div class="homegrid28">
 <section class="panel28"><div class="row28"><h2>${icon('hunt')}Mes shasses${active.length?'<em>'+active.length+'</em>':''}</h2>${link('Compteurs','hunts')}</div>
 ${active.length?active.slice(0,3).map(hunt).join('')+begin('route','plus','Nouvelle shasse','Choisis un lieu et tes cibles','iris28'):
 '<p>Choisis comment démarrer une shasse.</p>'+begin('route','map','Par route ou lieu','Consulter les taux et choisir les espèces','blue28')+begin('safari','tree','Safari des Amis','Pokémon X et Y · 2 ou 3 emplacements','mint28')+begin('free','plus','Shasse libre','Composer ta propre liste de cibles','iris28')}
 </section>
 <section class="panel28"><div class="row28"><h2>${icon('time')}Dernières captures</h2>${link('Journal','captures')}</div>
 ${latest.map(c=>shot(c,true)).join('')||'<p>Ton journal est prêt à accueillir ton premier shiny.</p>'+P.btn('Ajouter une capture','quickcapture','','btn-primary')}</section>
 </div>
 <section class="panel28 regions28"><div class="row28"><h2>${icon('bar')}Progression par génération</h2>${link('Toutes les espèces','sl15-gen','next','data-gen="0"')}</div>
 <div>${a.gen.map(genInfo).join('')}</div></section>`
}
const entry=(t,name,contents,wide='')=>`<label class="${wide}">${t}<span id="wrap-${name}">${contents}</span></label>`;
const dropdown=(label,id,opts,value)=>entry(label,id,`<select id="${id}">${P.opts(opts,value)}</select>`);
const searchField=(id,value,hint)=>entry('Rechercher',id,`<input type="search" id="${id}" autocomplete="off" value="${E(value)}" placeholder="${hint}">`,'grow28');
const pageNav=(key,page,pages)=>pages<2?'':`<div class="pages28">${P.btn('Précédent','sl15-'+key+'-prev',page===1?'disabled':'')}<span>${page} / ${pages}</span>${P.btn('Suivant','sl15-'+key+'-next',page===pages?'disabled':'')}</div>`;
const noResult=key=>`<div class="empty28">${icon('search',30)}<h3>Aucun résultat</h3>${P.btn('Effacer les filtres',key)}</div>`;
function dexView(a){
 const selected=a.gen.find(g=>g.gen===dexGen),current=selected||{name:'Pokédex national',owned:a.obtained,total:a.total},q=norm(dexQuery);
 const group=D.species.filter(p=>(!dexGen||p.gen===dexGen)&&(!q||norm(p.name).includes(q)||String(p.id).padStart(4,'0').includes(q)));
 const got=group.filter(p=>a.by.has(p.id)).length;
 const list=group.filter(p=>dexFilter==='all'||(dexFilter==='owned')===a.by.has(p.id));
 const pages=Math.max(1,Math.ceil(list.length/60));dexPage=Math.max(1,Math.min(pages,dexPage));
 const tiles=list.slice((dexPage-1)*60,dexPage*60).map(p=>{
 const v=a.by.get(p.id),color=GEN_COLORS[p.gen];
 return `<button style="--ink:${color}" class="species28 ${v?'have28':'missing28'}" data-action="detail" data-id="${p.id}">
 <span class="row28"><small>#${String(p.id).padStart(4,'0')}</small>${v?icon('check',16):''}</span>${img(p.id)}<b>${E(p.name)}</b><small>${v?(v.count>1?F(v.count)+' exemplaires':'Obtenu'):'À obtenir'}</small></button>`}).join('');
 return P.head('Living Dex','Ouvre une fiche pour consulter tes captures ou trouver un lieu de shasse.','<div class=tools30>'+link('Dates et lieux','corrections','calendar')+link('Mes cibles','radar','star')+'</div>')+P.dexNav('pokedex')+
 `<section class="panel28 filters28"><div class="row28"><h2>${E(current.name)}</h2><span class="ratio28">${current.owned} / ${F(current.total)} · ${pct(current.owned,current.total)}</span></div>
 <div class="track28"><i style="width:${percent(current.owned,current.total)}%"></i></div>
 <div class="fields28">${searchField('sl15-dex-search',dexQuery,'Nom ou numéro')+dropdown('Génération','sl15-dex-gen',[[0,'Toutes les générations'],...a.gen.map(g=>[g.gen,'G'+g.gen+' · '+g.name])],dexGen)}</div>
 <div class="chips28">${[['all','Tous',group.length],['owned','Obtenus',got],['missing','À obtenir',group.length-got]].map(([key,title,n])=>`<button aria-pressed="${dexFilter===key}" data-action="xp-sl15-dex-filter" data-filter="${key}">${title} <span>${n}</span></button>`).join('')}
 ${dexGen||dexQuery||dexFilter!=='all'?link('Effacer','sl18-clear-filters','close'):''}</div></section>
 <section class="speciesGrid28">${tiles}</section>${list.length?pageNav('dex',dexPage,pages):noResult('sl18-clear-filters')}`
}
function captureView(){
 const games=unique(S.captures.map(c=>c.game).filter(Boolean)).sort((a,b)=>a.localeCompare(b,'fr'));
 const methods=unique(S.captures.map(c=>c.method).filter(Boolean)).sort((a,b)=>a.localeCompare(b,'fr'));
 const q=norm(capQuery);
 const list=S.captures.filter(c=>{
   const m=D.getMeta(c.id);return (capGame==='all'||capGame===c.game)&&(capMethod==='all'||capMethod===c.method)&&(!capStar||m.favorite)&&(!q||[D.speciesName(c.dex),c.game,c.form,P.places30(c),m.nickname,String(c.dex).padStart(4,'0')].some(s=>norm(s).includes(q)))
 }).sort(({new:rowDate,old:(a,b)=>!newest30(a)-!newest30(b)||rowDate(b,a),dex:(a,b)=>a.dex-b.dex,count:(a,b)=>Number(b.attempts)-Number(a.attempts)})[capSort]);
 const pages=Math.max(1,Math.ceil(list.length/24));capPage=Math.max(1,Math.min(pages,capPage));
 return P.head('Mes captures','Retrouve une capture et ouvre sa fiche pour la modifier.',link('Dates et lieux','corrections','calendar'))+P.logNav('captures')+
 `<section class="panel28 filters28"><div class="fields28 journalFields28">${searchField('sl15-cap-search',capQuery,'Pokémon, lieu, surnom…')+dropdown('Jeu','sl15-cap-game',[['all','Tous les jeux'],...games],capGame)+dropdown('Méthode','cap-method28',[['all','Toutes les méthodes'],...methods],capMethod)+dropdown('Trier par','cap-sort28',[['new','Plus récentes'],['old','Plus anciennes'],['dex','N° de Pokédex'],['count','Plus de tentatives']],capSort)}</div>
 <div class="row28"><div class="chips28"><button aria-pressed="${capStar}" data-action="xp-capstar">${icon('star',16)} Favoris</button>${capStar||capGame!=='all'||capMethod!=='all'||capQuery||capSort!=='new'?link('Effacer','capclear','close'):''}</div>
 <small>${F(list.length)} fiche${list.length!==1?'s':''} · ${F(list.reduce((t,c)=>t+Number(c.qty||1),0))} exemplaire${list.reduce((t,c)=>t+Number(c.qty||1),0)!==1?'s':''}</small></div></section>
 ${list.length?'<div class="journal28">'+list.slice((capPage-1)*24,capPage*24).map(c=>shot(c)).join('')+'</div>'+pageNav('cap',capPage,pages):noResult('capclear')}`
}
P.actions.capstar=()=>{capStar=!capStar;capPage=1;P.render()};
P.actions.capclear=()=>{capQuery='';capGame=capMethod='all';capSort='new';capPage=1;capStar=false;P.render()};
P.actions['show-missing']=()=>{dexFilter='missing';dexPage=1;dexQuery='';dexGen=0;P.goto('pokedex')};
P.changes.journal=e=>{
 if(e.target.id==='cap-method28')capMethod=e.target.value;
 else if(e.target.id==='cap-sort28')capSort=e.target.value;else return false;
 capPage=1;P.render();return true
};
for(const name of ['dex','cap'])for(const delta of [-1,1])P.actions['sl15-'+name+(delta>0?'-next':'-prev')]=()=>{
 if(name==='dex')dexPage+=delta;else capPage+=delta;
 P.render();document.querySelector('.filters28')?.scrollIntoView({block:'start'})
};
let draft={};
function rememberDraft(){
 for(const id of ['game','method','attempts','quantity','date','charm','location','ball']){
  const field=$('#sl15-'+id);if(field)draft[id]=field.value
 }
 if($('#sl27-form'))draft.form=$('#sl27-form').value
}
function quickcapture(){
 const games=unique([...S.captures.map(c=>c.game),...D.games.filter(g=>g.availability!=='À venir').map(g=>g.name)].filter(Boolean));
 const allMethods=unique([...D.METHODS,S.settings.currentMethod].filter(Boolean));
 const q=norm(searchDex),matches=q?D.species.filter(p=>norm(p.name).includes(q)||p.id===Number(q)).slice(0,12):[];
 const selected=D.speciesById.get(selectedDex),count=S.captures.filter(c=>+c.dex===selectedDex).reduce((n,c)=>n+Number(c.qty||1),0);
 const field=(title,key,value,params='')=>entry(title,key,`<input id="sl15-${key}" ${params} value="${E(draft[key]??value)}">`);
 return P.head('Ajouter une capture','Choisis ton shiny et précise les conditions de la rencontre.',link('Mon journal','captures','log'))+
 `<div class="addGrid28"><section class="panel28 addStep28"><h2><i class="num28">1</i>Quel Pokémon ?</h2>
 ${selected?`<div class="sl15-selected" data-dex="${selectedDex}">${img(selectedDex)}<div><small>#${String(selectedDex).padStart(4,'0')}</small><strong>${E(selected.name)}</strong></div>${P.btn('Changer','sl15-reset')}</div>
 ${count?'<p class="notice28">'+F(count)+' exemplaire'+(count>1?'s':'')+' déjà dans ton journal. Cette saisie ajoutera une nouvelle fiche.</p>':''}
 ${dropdown('Forme ou variante','sl27-form',window.SD27.formList(selectedDex),draft.form||'Standard')}`:
 `${searchField('sl15-search',searchDex,'Nom ou numéro du Pokédex')}<div class="choose28">${matches.map(p=>`<button data-action="xp-sl15-pick" data-dex="${p.id}">${img(p.id)}<span><small>#${String(p.id).padStart(4,'0')}</small><b>${E(p.name)}</b></span>${icon('plus',17)}</button>`).join('')||(q?'<p>Aucune espèce ne correspond.</p>':'<p>Tu peux saisir le nom sans accents ou le numéro national.</p>')}</div>`}</section>
 <section class="panel28 addStep28"><h2><i class="num28">2</i>Ta rencontre</h2>
 <div class="two28">
 ${dropdown('Jeu','sl15-game',[['','Choisir le jeu'],...games],draft.game??(S.settings.currentGame||S.captures[0]?.game||''))}
 ${dropdown('Méthode','sl15-method',allMethods,draft.method||S.settings.currentMethod||'Rencontres libres')}
 ${field('Date de capture','date',D.today(),'type="date"')}
 ${field('Tentatives','attempts','','type="number" min="0" inputmode="numeric" placeholder="Facultatif"')}
 ${field('Exemplaires','quantity',1,'type="number" min="1" max="999" inputmode="numeric"')}
 ${dropdown('Charme Chroma','sl15-charm',['Inconnu','Oui','Non'],draft.charm||'Inconnu')}
 ${field('Lieu de rencontre','location','','maxlength="100" placeholder="Facultatif"')}
 ${dropdown('Poké Ball','sl15-ball',[['','Non précisée'],...D.POKEBALLS],draft.ball||'')}
 </div><p>Tu pourras compléter cette fiche depuis le journal.</p>
 <div class="submit28">${P.btn('Annuler','sl15-cancel')}${P.btn('Enregistrer la capture','sl15-save-capture',selected?'':'disabled','btn-primary')}</div>
 </section></div>`
}
function leaveCapture(){selectedDex=0;searchDex='';P.goto('captures');draft={}}
P.actions['sl15-cancel']=leaveCapture;
P.changes.captureDraft=e=>{
 if(!e.target.closest('.addGrid28'))return false;
 rememberDraft();return true
};
P.keepDraft=rememberDraft;
const sheetURL='https://docs.google.com/spreadsheets/d/1Ikt96ssgDPlfan7PKh3GQI4rjYpldzXJN_t9grx5L3M/edit';
function syncView(){
 const l=D.link, q=S.queue, paired=D.hasDevice(), p=l.pending, disabled=l.busy?'disabled':'';
 const act=(label,id,primary=false)=>P.btn(label,'cloud-'+id,disabled,primary?'btn-primary':'btn-secondary');
 const when=dt=>E(new Date(dt).toLocaleString('fr-FR',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit',second:'2-digit'}));
 const tag=S.connected&&!q.length?'Synchronisé':!navigator.onLine?'Hors ligne':q.length?(D.waiting30()?'À vérifier':'Envoi en cours'):paired?'Appareil associé':p?'Validation en attente':'Mode local';
 const open='<a class="sh26-sheet" href="'+sheetURL+'" target="_blank" rel="noopener noreferrer">Ouvrir mon classeur ↗</a>';
 let info='';
 if(paired){
   info='<p>'+(l.checked?'Dernière lecture du classeur le '+when(l.checked)+'. ':'')+(l.lastRead?'Dernière lecture du journal · <b>'+F(l.lastRead.entries)+' captures</b> et <b>'+F(l.lastRead.stock)+' exemplaires</b>. ':'')+
     (l.remember?'Cet appareil est mémorisé pour 90 jours maximum.':'Connexion temporaire dans cet onglet. Fermer ou recharger la page termine la session.')+'</p>'+
      '<div class="sh26-tools">'+act('Relire le classeur','sync',true)+act('Vérifier l’écriture','check')+open+'</div>'+
      (l.verified?'<p class="sh26-result">✓ Écriture et relecture confirmées le '+when(l.verified)+'.</p>':'<p class="sh26-hint">Le test écrit une ligne de diagnostic dans Opérations. Il ne modifie aucune capture.</p>');
 }else if(p){
   info='<div class="sh26-pair"><div><span>Numéro de cet appareil</span><strong id="pairing-code">'+E(p.id.match(/.{4}/g).join(' '))+'</strong><small>Valable 10 minutes · Garde cet onglet ouvert.</small></div>'+
     '<ol><li>'+open+' sur ordinateur.</li><li>Dans le menu <b>✨ Shiny Dex</b>, choisis <b>Associer un appareil</b>.</li><li>Saisis le numéro et valide dans Google Sheets. Reviens ici pour terminer.</li></ol></div>'+
     '<div class="sh26-tools">'+act('Terminer la connexion','finish',true)+act('Annuler','cancel')+'</div>';
 }else{
   info='<p>Relie ce navigateur à ton classeur pour retrouver tes captures, tes compteurs et tes cibles sur tes autres appareils.</p>'+
    '<label class="sh26-remember"><input id="remember-device" type="checkbox"> Mémoriser ce navigateur personnel pendant 90 jours</label>'+
    '<div class="sh26-tools">'+act('Associer cet appareil','start',true)+act('Tester l’API','probe')+open+'</div>'+
    '<p class="sh26-hint">La validation se fait depuis le menu Shiny Dex du classeur sur ordinateur. Sans mémorisation, la connexion dure le temps de cet onglet, jusqu’à 12 h.</p>';
 }
 const queue=P.queueCard30();
 const message=l.busy||l.error||S.lastError||l.notice;
 return '<section class="panel28 sh26-sync" aria-labelledby="sync-title"><div class="sh26-title"><div><h2 id="sync-title">'+icon('cloud')+'Google Sheets</h2></div><span class="sh26-state '+(S.connected&&!q.length?'ready':'')+'">'+tag+'</span></div>'+
 queue+info+'<div role="status" aria-live="polite" class="sh26-note '+(!l.busy&&(l.error||S.lastError)?'problem':'')+'">'+E(message)+'</div>'+
 '<div class="sh26-foot"><span>'+(S.lastSync?'Dernier échange confirmé le '+when(S.lastSync):'Aucune synchronisation confirmée')+'</span>'+
 (paired?'<button type="button" data-action="xp-cloud-disconnect" '+disabled+'>Déconnecter cet appareil</button>':'')+'</div></section>';
}
async function cloudAction(title,fn){
 const l=D.link;if(l.busy)return;
 l.busy=title;l.error='';l.notice='';P.render();
 try{l.notice=await fn()||''}catch(e){l.error=e.message||'La connexion a échoué.'}
 finally{l.busy='';P.render()}
}
P.actions['cloud-start']=()=>{
 const keep=!!$('#remember-device')?.checked;
 cloudAction('Création de la demande…',()=>D.beginPair(keep));
};
P.actions['cloud-cancel']=()=>{D.cancelPair();D.link.error='';D.link.notice='';P.render()};
P.actions['cloud-finish']=()=>cloudAction('Lecture du classeur…',async()=>{
 await D.finishPair();return S.queue.length?'Appareil associé. Vérifie les données en attente avant tout envoi.':'Connexion établie. Collection actualisée.';
});
P.actions['cloud-probe']=()=>cloudAction('Test de Google Apps Script…',async()=>{
 const v=await D.probe();return 'API ShinyDex v'+v.version+' accessible. Associe cet appareil pour accéder au journal.';
});
P.actions['cloud-check']=()=>cloudAction('Écriture puis relecture du diagnostic…',()=>D.diagnose());
P.actions['cloud-sync']=()=>cloudAction('Synchronisation en cours…',async()=>{
 if(!await D.connect())throw Error(S.lastError||'Certaines modifications restent en attente.');
 return S.queue.length?'Classeur relu. Les modifications locales restent en attente.':'Collection actualisée.';
});
P.actions['cloud-disconnect']=()=>cloudAction('Déconnexion…',async()=>{await D.disconnect();return 'Appareil déconnecté. La copie locale reste disponible.'});
function settingsView(){
 const backups=D.listBackups();
 return P.head('Paramètres','Gère la connexion de cet appareil, l’affichage et les copies de ta collection.')+
 syncView()+
 '<div class="settings28">'+section('Apparence',
 '<p>Thème du site</p><div class="theme28">'+[['light','Clair','sun'],['dark','Sombre','moon'],['galaxy','Galaxie','shiny']].map(([key,title,symbol])=>`<button aria-pressed="${S.settings.theme===key}" data-action="xp-sl15-theme" data-theme="${key}"><span>${icon(symbol,20)}</span>${title}</button>`).join('')+'</div>'+
 '<p>Illustrations du Dex</p><div class="chips28">'+[['official','Classiques'],['pixel','Pixel art']].map(([id,t])=>`<button data-action="xp-sprite28" data-style="${id}" aria-pressed="${(S.settings.spriteStyle==='pixel'?'pixel':'official')===id}">${t}</button>`).join('')+'</div>','eye')+
 section('Sauvegardes et exports','<p>Les copies locales restent dans ce navigateur. Télécharge un fichier pour le conserver sur un autre appareil.</p>'+
 '<div class="sh26-tools">'+P.btn('Créer une copie locale','sl15-backup','','btn-primary')+P.btn('Exporter JSON','sl15-json')+P.btn('Exporter CSV','sl15-csv')+'</div>'+ (backups.length?'<details class="sl15-local-restores"><summary>Copies disponibles · '+backups.length+'</summary>'+backups.map(x=>'<button data-action="xp-sl15-restore" data-id="'+E(x.id)+'"><strong>'+E(x.label)+'</strong><small>'+E(new Date(x.date).toLocaleString('fr-FR'))+' · '+F(x.captureCount)+' captures</small><span>Restaurer</span></button>').join('')+'</details>':'')+'<p>Le JSON contient la collection et les shasses. Le CSV reprend le journal des captures.</p>','restore')+'</div>'
}
P.actions.sprite28=el=>D.settings({spriteStyle:el.dataset.style});
Object.assign(P.labels,{dashboard:'Accueil',pokedex:'Living Dex',captures:'Mes captures',hunts:'Mes shasses',achievements:'Succès',quickcapture:'Nouvelle capture',settings:'Paramètres'});
P.register('dashboard',home);P.register('pokedex',dexView);P.register('captures',captureView);
P.register('quickcapture',quickcapture);P.register('settings',settingsView);
P.actions['sl15-gen']=el=>{dexGen=Number(el.dataset.gen)||0;dexPage=1;dexQuery='';dexFilter='all';P.goto('pokedex')};
P.actions['sl18-clear-filters']=()=>{dexGen=0;dexFilter='all';dexQuery='';dexPage=1;P.render()};
P.actions['sl15-dex-filter']=el=>{dexFilter=el.dataset.filter||'all';dexPage=1;P.render()};
P.actions['sl15-pick']=el=>{const id=Number(el.dataset.dex);if(D.speciesById.has(id)){rememberDraft();selectedDex=id;searchDex=D.speciesName(id);P.render()}};
P.actions['sl15-reset']=()=>{rememberDraft();delete draft.form;selectedDex=0;searchDex='';P.render();$('#sl15-search')?.focus()};
P.actions['sl15-save-capture']=()=>{
 const dex=selectedDex,game=$('#sl15-game')?.value||'',method=$('#sl15-method')?.value||'',attempts=$('#sl15-attempts')?.value??'',
 qty=Number($('#sl15-quantity')?.value||1),date=$('#sl15-date')?.value||D.today(),charm=$('#sl15-charm')?.value||'Inconnu';
 if(!D.speciesById.has(dex)||!game||!method)return P.toast('Choisis le Pokémon, le jeu et la méthode.',true);
 if(attempts!==''&&(!Number.isInteger(Number(attempts))||Number(attempts)<0))return P.toast('Tentatives invalides.',true);
 if(!Number.isInteger(qty)||qty<1||qty>999)return P.toast('Nombre d’exemplaires invalide.',true);
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return P.toast('Date invalide.',true);
 const location=$('#sl15-location').value.trim(),ball=$('#sl15-ball').value;
 D.saveCapture({dex,game,method,attempts,qty,date,charm,form:$('#sl27-form')?.value||'Standard',meta:location||ball?{location,ball}:undefined});D.settings({currentGame:game,currentMethod:method});
 P.toast(D.hasDevice()&&!D.waiting30()?'Capture enregistrée. Envoi à Google Sheets en cours.':'Capture enregistrée sur cet appareil.');capQuery='';capGame=capMethod='all';capStar=false;capSort='new';capPage=1;leaveCapture();
};
P.actions['sl15-theme']=e=>D.settings({theme:e.dataset.theme||'dark'});
P.actions['sl15-backup']=()=>{try{D.createBackup('Sauvegarde Living Dex '+D.today());P.toast('Sauvegarde locale créée.');P.render()}catch(e){P.toast('Sauvegarde impossible : '+e.message,true)}};
P.actions['sl15-restore']=el=>{const x=D.listBackups().find(b=>b.id===el.dataset.id);if(!x)return P.toast('Sauvegarde introuvable.',true);if(S.queue.length)return P.toast('Restauration refusée : des écritures sont en attente pour Google Sheets.',true);if(!confirm('Restaurer cette sauvegarde ? Une copie de sécurité sera créée avant de remplacer les données locales.'))return;try{D.restoreBackup(x.id);P.toast('Sauvegarde restaurée.')}catch(err){P.toast(err.message,true)}};
P.actions['sl15-json']=()=>D.download('ShinyDex-'+D.today()+'.json',JSON.stringify(D.rawBackup(),null,2),'application/json');
P.actions['sl15-csv']=()=>D.download('ShinyDex-'+D.today()+'.csv',D.exportCaptureCSV(),'text/csv;charset=utf-8');
P.changes['sl15-select']=e=>{
 if(e.target.id==='sl15-dex-gen'){dexGen=Number(e.target.value)||0;dexPage=1;P.render();return true}
 if(e.target.id==='sl15-cap-game'){capGame=e.target.value;capPage=1;P.render();return true}return false};
P.inputs['sl15-search']=e=>{
 if(e.target.id==='sl15-dex-search'||e.target.id==='sl15-cap-search'){
 const dex=e.target.id==='sl15-dex-search';if(dex){dexQuery=e.target.value;dexPage=1}else{capQuery=e.target.value;capPage=1}
 const id=e.target.id,value=e.target.value;smoothSearchRender(id,value);return true;
 }
 if(e.target.id!=='sl15-search')return false;
 searchDex=e.target.value;selectedDex=0;smoothSearchRender('sl15-search',searchDex);return true;
};
})();
