/* ShinyDex Essentiel v15 : six rubriques et les anciens enregistrements préservés. */
(()=>{'use strict';
const D=window.DexCore,S=D.state,P=window.ShinyPlus,E=D.esc,F=D.fmt,$=s=>document.querySelector(s);
const GAME_KEY='platinumGoals15';
let selectedGame='',selectedDex=0,searchDex='',dexGen=0,dexFilter='all',dexQuery='',dexPage=1,capQuery='',capGame='all',capPage=1;
let searchRenderTimer=null;
function smoothSearchRender(id,value){clearTimeout(searchRenderTimer);searchRenderTimer=setTimeout(()=>{P.render();const field=$('#'+id);if(field){field.focus({preventScroll:true});try{field.setSelectionRange(value.length,value.length)}catch(_){}}},170)}
const img=n=>P.sprite(n);
const stat=(icon,n,label)=>'<div class="sl15-stat"><span>'+icon+'</span><strong>'+n+'</strong><small>'+label+'</small></div>';
const bar=p=>'<div class="sl15-track"><i style="width:'+Math.min(100,Math.max(0,p))+'%"></i></div>';
const section=(title,body)=>'<section class="sl15-panel"><h2>'+title+'</h2>'+body+'</section>';
const unique=x=>[...new Set(x)];
const GEN_COLORS=['','#72caba','#e2b875','#75b8e4','#bf9be5','#8baef1','#e9a1be','#e9af76','#91bcb1','#c4a0ed'];
const STARTERS=[0,1,152,252,387,495,650,722,810,906];
const percent=(owned,total)=>total?Math.min(100,Math.max(0,100*owned/total)):0;
const pct=(owned,total)=>percent(owned,total).toFixed(1).replace('.',',')+' %';
const genInfo=(g,active=false)=>'<button type="button" class="sl18-generation '+(active?'is-active':'')+' '+(g.owned>=g.total?'is-complete':'')+'" style="--region-accent:'+GEN_COLORS[g.gen]+';--region-progress:'+percent(g.owned,g.total).toFixed(2)+'%" data-action="xp-sl15-gen" data-gen="'+g.gen+'" aria-label="Génération '+g.gen+', '+E(g.name)+', '+pct(g.owned,g.total)+' complétée, '+g.owned+' espèces obtenues sur '+g.total+'">'+
 '<span class="sl18-gen-art">'+img(STARTERS[g.gen])+'</span>'+
 '<span class="sl18-gen-copy"><span class="sl18-gen-overline">GÉNÉRATION '+g.gen+'</span><strong>'+E(g.name)+'</strong><span class="sl18-gen-foot">'+F(g.owned)+' / '+F(g.total)+' espèces</span></span>'+
 '<span class="sl18-gen-percent">'+pct(g.owned,g.total)+'</span><span class="sl18-gen-progress"><i></i></span></button>';

const settings=()=>S.extras[GAME_KEY]&&typeof S.extras[GAME_KEY]==='object'?S.extras[GAME_KEY]:{};
function gameStats(){
 const byGame=new Map();
 for(const c of S.captures){if(!c.game||!Number(c.dex))continue;if(!byGame.has(c.game))byGame.set(c.game,new Set());byGame.get(c.game).add(Number(c.dex));}
 const names=new Set(D.games.filter(g=>g.availability!=='À venir'&&!/future|prochaine/i.test(g.category||'')).map(g=>g.name));
 for(const k of byGame.keys())names.add(k);for(const k of Object.keys(settings()))names.add(k);
 return [...names].map(name=>{const target=Number(settings()[name]?.target),goal=Number.isInteger(target)&&target>=1&&target<=1025?target:0;
 const count=byGame.get(name)?.size||0;
 return {name,count,target:goal,done:goal>0&&count>=goal,ratio:goal?Math.min(100,count/goal*100):0};
 }).sort((a,b)=>Number(b.done)-Number(a.done)||Number(!!b.target)-Number(!!a.target)||b.count-a.count||a.name.localeCompare(b.name,'fr'));
}
window.ShinySlim={gameStats,selectedGame:()=>selectedGame};
function home(a){
 const totalBadges=P.achievementData?.().earned.length||0;
 const gs=gameStats(),finished=gs.filter(g=>g.done),progressGames=gs.filter(g=>g.target);
 const latest=[...S.captures].sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))).slice(0,6);
 const gen=a.gen.map(g=>genInfo(g)).join('');
 const rows=latest.map(c=>'<button class="sl15-recent" data-action="edit-capture" data-id="'+E(c.id)+'">'+img(c.dex)+'<strong>'+E(D.speciesName(c.dex))+'</strong><small>'+E(c.game||'Jeu inconnu')+'</small></button>').join('');
 return '<div class="sl15-hero"><div class="sl18-hero-glow" aria-hidden="true"></div><div class="sl18-hero-content"><span class="sl15-kicker"><span class="sl18-live-dot"></span> HAWARYOU · SHINY COLLECTION</span><h1>Ta collection.<br><em>Ton aventure.</em></h1><p>Un Living Dex à compléter, neuf générations à conquérir et des badges à collectionner.</p><div class="sl15-hero-actions">'+P.btn('✨ Ajouter un shiny','quickcapture','','btn-primary')+P.btn('Voir mon Pokédex','pokedex','','btn-secondary')+'</div></div><div class="sl15-round" style="--sl18-progress:'+(a.percentage*100).toFixed(2)+'%" role="img" aria-label="Living Dex national : '+pct(a.obtained,a.total)+' complété"><div><span>PROGRESSION</span><strong>'+pct(a.obtained,a.total)+'</strong><small>du Pokédex national</small></div></div></div>'+
 '<div class="sl15-stats stat-grid">'+stat('💎',F(a.obtained)+' / '+F(a.total),'Espèces obtenues')+stat('✨',F(a.stock),'Exemplaires')+stat('🏆',F(totalBadges),'Badges débloqués')+stat('🥇',F(finished.length),'Jeux platinés')+'</div>'+
 '<section class="sl15-surface sl18-home-generations"><div class="sl15-title-row"><div><span class="sl18-section-kicker">NEUF GÉNÉRATIONS</span><h2>Une aventure, région par région</h2><p class="sl18-section-note">Ouvre une génération pour retrouver ses Pokémon.</p></div>'+P.btn('Tout le Pokédex','pokedex','','btn-small btn-secondary')+'</div><div class="sl15-gens sl18-generations-grid">'+gen+'</div></section>'+
 '<div class="sl15-split">'+section('🥇 Jeux à platiner','<p class="sl15-muted">'+progressGames.length+' objectifs · '+finished.length+' platines</p>'+
 (progressGames.slice(0,3).map(g=>'<button class="sl15-row" data-action="xp-sl15-select-game" data-name="'+E(g.name)+'"><span><strong>'+E(g.name)+'</strong><small>'+g.count+' / '+g.target+' espèces</small></span><b>'+(g.done?'🏆 Platine':Math.round(g.ratio)+' %')+'</b></button>').join('')||'<p class="sl15-muted">Définis un objectif de collection pour un jeu.</p>')+
 P.btn('Mes jeux','platinum','','btn-primary'))+
 section('🎯 Shasses actives',(S.hunts.filter(h=>h.status==='En cours').slice(0,3).map(h=>'<button class="sl15-row" data-action="hunts"><span><strong>'+E(window.SD27?.label(h)||D.speciesName(h.dex))+'</strong><small>'+E(h.method||'Méthode inconnue')+'</small></span><b>'+F(h.count)+'</b></button>').join('')||'<p class="sl15-muted">Aucune chasse en cours.</p>')+
 P.btn('Mes compteurs','hunts','','btn-secondary'))+'</div>'+
 '<section class="sl15-surface"><div class="sl15-title-row"><h2>Derniers shinies</h2>'+P.btn('Journal','captures','','btn-small btn-secondary')+'</div><div class="sl15-recent-grid">'+rows+'</div></section>';
}
function platinum(){
 const all=gameStats(),used=all.filter(g=>g.count||g.target),configured=all.filter(g=>g.target),done=configured.filter(g=>g.done);
 const chosen=all.find(g=>g.name===selectedGame)||used[0]||all[0];if(chosen&&!selectedGame)selectedGame=chosen.name;
 const owned=unique(S.captures.filter(c=>c.game===chosen?.name).map(c=>Number(c.dex))).filter(Number.isInteger).sort((a,b)=>a-b);
 const options=all.filter(g=>!g.count&&!g.target&&g.name!==chosen?.name).sort((a,b)=>a.name.localeCompare(b.name,'fr'));
 const list=used.map(g=>'<button class="sl15-game '+(chosen?.name===g.name?'active':'')+'" data-action="xp-sl15-select-game" data-name="'+E(g.name)+'"><span><strong>'+E(g.name)+'</strong><small>'+g.count+(g.target?' / '+g.target:'')+' espèces shiny</small></span><b>'+(g.done?'🏆':g.target?'◈':'○')+'</b></button>').join('');
 return P.head('Jeux à platiner','Définis un objectif personnel par jeu. Les espèces distinctes enregistrées sont comptées automatiquement.')+
 '<div class="sl15-stats">'+stat('🏆',done.length,'Platinés')+stat('🎯',configured.length,'Objectifs fixés')+stat('🎮',all.filter(g=>g.count).length,'Jeux joués')+'</div>'+
 '<div class="sl15-games-layout"><section class="sl15-surface"><h2>Mes jeux</h2><div class="sl15-game-list">'+list+'</div>'+
 (options.length?'<label>Ajouter un jeu<select id="sl15-game-chooser">'+P.opts([['','Choisir…'],...options.map(g=>[g.name,g.name])],'')+'</select></label>':'')+'</section>'+
 '<section class="sl15-surface sl15-game-detail"><div class="sl15-game-medal">'+(chosen?.done?'🏆':'🎮')+'</div><h2>'+E(chosen?.name||'Choisis un jeu')+'</h2><span class="sl15-label">'+(chosen?.done?'Platine débloqué !':chosen?.target?'En cours':'Objectif à définir')+'</span>'+
 '<div class="sl15-giant">'+F(chosen?.count||0)+(chosen?.target?' <small>/ '+F(chosen.target)+'</small>':'')+'</div>'+
 '<p class="sl15-muted">Espèces shiny distinctes obtenues dans ce jeu</p>'+bar(chosen?.ratio||0)+
 '<label>Objectif personnel d’espèces shiny<input id="sl15-target" type="number" min="1" max="1025" step="1" inputmode="numeric" placeholder="Exemple : 100" value="'+(chosen?.target||'')+'"></label>'+
 '<div class="sl15-actions">'+P.btn('Enregistrer','sl15-save-game','','btn-primary')+(chosen?.target?P.btn('Retirer l’objectif','sl15-delete-game','','btn-secondary'):'')+'</div>'+
 '<p class="sl15-muted">Ce platine récompense ton objectif personnel, pas la complétion officielle des Pokémon disponibles dans le jeu. Les doublons ne comptent pas deux fois.</p>'+
 (owned.length?'<details><summary>Mes '+owned.length+' espèces déjà obtenues</summary><div class="sl15-small-pokes">'+owned.slice(0,100).map(id=>'<span>'+img(id)+'<small>'+E(D.speciesName(id))+'</small></span>').join('')+'</div></details>':'')+
 '</section></div>';
}
function quickcapture(){
 const seenGames=unique([...S.captures.map(c=>c.game),...D.games.filter(g=>g.availability!=='À venir').map(g=>g.name)].filter(Boolean));
 const result=searchDex?D.species.filter(p=>p.name.toLocaleLowerCase('fr').includes(searchDex.toLocaleLowerCase('fr'))||String(p.id)===searchDex).slice(0,12):[];
 const selected=D.speciesById.get(selectedDex);
 return P.head('Ajouter un shiny','Un formulaire court. Les détails restent modifiables depuis ton journal.')+
 '<section class="sl15-surface sl15-form"><label>Pokémon<input id="sl15-search" type="search" value="'+E(searchDex)+'" placeholder="Nom ou numéro du Pokémon" autocomplete="off"></label>'+
 (selected?'<div class="sl15-selected" data-dex="'+selectedDex+'">'+img(selectedDex)+'<strong>'+E(selected.name)+'</strong>'+P.btn('Changer','sl15-reset','','btn-small btn-secondary')+'</div>':
 '<div class="sl15-pick-list">'+result.map(p=>'<button data-action="xp-sl15-pick" data-dex="'+p.id+'">'+img(p.id)+'<strong>#'+p.id+' · '+E(p.name)+'</strong></button>').join('')+'</div>')+
 '<div class="sl15-form-grid"><label>Jeu<select id="sl15-game">'+P.opts([['','Sélectionner un jeu'],...seenGames.map(g=>[g,g])],S.settings.currentGame||S.captures[0]?.game||'')+'</select></label>'+
 '<label>Méthode<select id="sl15-method">'+P.opts(D.METHODS,S.settings.currentMethod||'Rencontres libres')+'</select></label>'+
 (selected?'<label>Forme<select id="sl27-form">'+P.opts(window.SD27.formList(selectedDex),'Standard')+'</select></label>':'')+
 '<label>Tentatives<input id="sl15-attempts" type="number" min="0" inputmode="numeric" placeholder="Facultatif"></label>'+
 '<label>Exemplaires<input id="sl15-quantity" type="number" min="1" max="999" value="1" inputmode="numeric"></label>'+
 '<label>Date<input id="sl15-date" type="date" value="'+D.today()+'"></label>'+
 '<label>Charme Chroma<select id="sl15-charm">'+P.opts(['Inconnu','Oui','Non'],'Inconnu')+'</select></label></div>'+
 '<div class="sl15-actions">'+P.btn('Enregistrer la capture','sl15-save-capture','','btn-primary')+P.btn('Annuler','captures','','btn-secondary')+'</div>'+
 '<p class="sl15-muted">Enregistré localement d’abord, puis synchronisé avec Sheets lorsque l’envoi est confirmé.</p></section>';
}
const sheetURL='https://docs.google.com/spreadsheets/d/1Ikt96ssgDPlfan7PKh3GQI4rjYpldzXJN_t9grx5L3M/edit';
function syncView(){
 const l=D.link, q=S.queue, paired=D.hasDevice(), p=l.pending, disabled=l.busy?'disabled':'';
 const act=(label,id,primary=false)=>P.btn(label,'cloud-'+id,disabled,primary?'btn-primary':'btn-secondary');
 const when=dt=>E(new Date(dt).toLocaleString('fr-FR',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit',second:'2-digit'}));
 const tag=S.connected&&!q.length?'Synchronisé':!navigator.onLine?'Hors ligne':q.length?'À synchroniser':paired?'Appareil associé':p?'Validation en attente':'Mode local';
 const open='<a class="sh26-sheet" href="'+sheetURL+'" target="_blank" rel="noopener noreferrer">Ouvrir mon classeur ↗</a>';
 let info='';
 if(paired){
   info='<p>'+(l.lastRead?'Dernière lecture du journal · <b>'+F(l.lastRead.entries)+' captures</b> et <b>'+F(l.lastRead.stock)+' exemplaires</b>. ':'')+
     (l.remember?'Cet appareil est mémorisé pour 90 jours maximum.':'Connexion temporaire dans cet onglet. Fermer ou recharger la page termine la session.')+'</p>'+
      '<div class="sh26-tools">'+act(q.length?'Reprendre les envois':'Synchroniser maintenant','sync',true)+act('Vérifier l’écriture','check')+open+'</div>'+
      (l.verified?'<p class="sh26-result">✓ Écriture et relecture confirmées le '+when(l.verified)+'.</p>':'<p class="sh26-hint">Le test écrit une ligne de diagnostic dans Opérations. Il ne modifie aucune capture.</p>');
 }else if(p){
   info='<div class="sh26-pair"><div><span>Numéro de cet appareil</span><strong id="pairing-code">'+E(p.id.match(/.{4}/g).join(' '))+'</strong><small>Valable 10 minutes · Garde cet onglet ouvert.</small></div>'+
     '<ol><li>'+open+' sur ordinateur.</li><li>Dans le menu <b>✨ Shiny Dex</b>, choisis <b>Associer un appareil</b>.</li><li>Saisis le numéro et valide dans Google Sheets. Reviens ici pour terminer.</li></ol></div>'+
     '<div class="sh26-tools">'+act('Terminer la connexion','finish',true)+act('Annuler','cancel')+'</div>';
 }else{
   info='<p>Relie ce navigateur à ton classeur pour retrouver tes captures, tes compteurs et tes objectifs sur tes autres appareils.</p>'+
    '<label class="sh26-remember"><input id="remember-device" type="checkbox"> Mémoriser ce navigateur personnel pendant 90 jours</label>'+
    '<div class="sh26-tools">'+act('Associer cet appareil','start',true)+act('Tester l’API','probe')+open+'</div>'+
    '<p class="sh26-hint">La validation se fait depuis le menu Shiny Dex du classeur sur ordinateur. Sans mémorisation, la connexion dure le temps de cet onglet, jusqu’à 12 h.</p>';
 }
 const kinds={capture:'Capture',meta:'Détails',hunt:'Chasse',goal:'Objectif',extra:'Préférences',wish:'Souhait',event:'Événement'};
 const queue=q.length?'<details class="sh26-queue"><summary>'+F(q.length)+' modification'+(q.length>1?'s':'')+' en attente sur cet appareil</summary>'+q.map(op=>'<div><b>'+E(kinds[op.type]||'Envoi')+'</b> '+(op.data.dex?E(D.speciesName(op.data.dex)):'')+' · '+when(op.created)+(op.lastError?'<p class="sl15-error">'+E(op.lastError)+'</p>':'')+'</div>').join('')+'</details>':'';
 const message=l.busy||l.error||S.lastError||l.notice;
 return '<section class="sl15-panel sh26-sync" aria-labelledby="sync-title"><div class="sh26-title"><div><span class="sl18-section-kicker">SYNCHRONISATION</span><h2 id="sync-title">Google Sheets</h2></div><span class="sh26-state '+(S.connected&&!q.length?'ready':'')+'">'+tag+'</span></div>'+
 info+'<div role="status" aria-live="polite" class="sh26-note '+(!l.busy&&(l.error||S.lastError)?'problem':'')+'">'+E(message)+'</div>'+queue+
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
P.actions['cloud-finish']=()=>cloudAction('Lecture du classeur et vérification des envois…',async()=>{
 await D.finishPair();return 'Connexion établie. Les prochains envois sont automatiques.';
});
P.actions['cloud-probe']=()=>cloudAction('Test de Google Apps Script…',async()=>{
 const v=await D.probe();return 'API ShinyDex v'+v.version+' accessible. Associe cet appareil pour accéder au journal.';
});
P.actions['cloud-check']=()=>cloudAction('Écriture puis relecture du diagnostic…',()=>D.diagnose());
P.actions['cloud-sync']=()=>cloudAction('Synchronisation en cours…',async()=>{
 if(!await D.connect())throw Error(S.lastError||'Certaines modifications restent en attente.');
 return 'Collection actualisée. Tous les envois sont confirmés.';
});
P.actions['cloud-disconnect']=()=>cloudAction('Déconnexion…',async()=>{await D.disconnect();return 'Appareil déconnecté. La copie locale reste disponible.'});
function settingsView(){
 const backups=D.listBackups();
 return P.head('Paramètres & sauvegarde','Tout le nécessaire pour protéger et personnaliser ton Living Dex.')+
 syncView()+
 section('🎨 Apparence','<div class="sl15-actions">'+[['dark','🌙 Sombre'],['light','☀️ Clair'],['galaxy','🌌 Galaxie']].map(([id,t])=>'<button class="sl15-chip '+(S.settings.theme===id?'active':'')+'" data-action="xp-sl15-theme" data-theme="'+id+'">'+t+'</button>').join('')+'</div>')+
 section('💾 Sauvegardes','<p class="sl15-muted">Les anciens réglages et données restent conservés. Exporte une copie pour sécuriser ta collection.</p>'+
 '<div class="sl15-actions">'+P.btn('Exporter JSON','sl15-json','','btn-secondary')+P.btn('Exporter CSV','sl15-csv','','btn-secondary')+P.btn('Sauvegarder ici','sl15-backup','','btn-secondary')+'</div>'+ (backups.length?'<details class="sl15-local-restores"><summary>Restaurer une ancienne sauvegarde locale</summary>'+backups.map(x=>'<button data-action="xp-sl15-restore" data-id="'+E(x.id)+'"><strong>'+E(x.label)+'</strong><small>'+E(new Date(x.date).toLocaleString('fr-FR'))+' · '+F(x.captureCount)+' captures</small></button>').join('')+'</details>':'') )+
 '<p class="sl15-muted">Les sauvegardes locales restent dans ce navigateur. Les exports ne contiennent aucune clé de connexion.</p>';
}

/* Three essential views replace the legacy large tables and secondary graphs. */
function dexView(a){
 const owned=new Set(S.captures.map(c=>Number(c.dex))),q=dexQuery.trim().toLocaleLowerCase('fr');
 const selected=a.gen.find(g=>g.gen===dexGen),current=selected||{name:'Pokédex national',owned:a.obtained,total:a.total},progress=percent(current.owned,current.total);
 const list=D.species.filter(p=>(!dexGen||p.gen===dexGen)&&(dexFilter==='all'||(dexFilter==='owned'?owned.has(p.id):!owned.has(p.id)))&&(!q||p.name.toLocaleLowerCase('fr').includes(q)||String(p.id).includes(q)));
 const pages=Math.max(1,Math.ceil(list.length/60));dexPage=Math.max(1,Math.min(pages,dexPage));
 const tiles=list.slice((dexPage-1)*60,dexPage*60).map(p=>'<button class="sl15-pokemon '+(owned.has(p.id)?'sl15-obtained':'sl15-missing')+'" data-action="detail" data-id="'+p.id+'" aria-label="#'+p.id+' '+E(p.name)+(owned.has(p.id)?', shiny obtenu':', shiny manquant')+'"><small>#'+String(p.id).padStart(4,'0')+'</small>'+img(p.id)+'<strong>'+E(p.name)+'</strong><span>'+(owned.has(p.id)?'✦ Obtenu':'À obtenir')+'</span></button>').join('');
 const generations=a.gen.map(g=>genInfo(g,g.gen===dexGen)).join('');
 return P.head('Living Dex national','Retrouve tes Pokémon shiny et suis la complétion de chaque génération.',P.btn('＋ Ajouter un shiny','quickcapture','','btn-primary'))+
 '<section class="sl18-dex-overview" style="--region-accent:'+(dexGen?GEN_COLORS[dexGen]:'var(--accent)')+';--region-progress:'+progress.toFixed(2)+'%">'+
 '<div class="sl18-dex-overview-top"><div><span class="sl18-section-kicker">'+(selected?'GÉNÉRATION '+selected.gen:'LIVING DEX NATIONAL')+'</span><h2>'+E(current.name)+'</h2><p>'+F(current.owned)+' espèces shiny sur '+F(current.total)+' · '+F(current.total-current.owned)+' manquantes</p></div>'+
 '<div class="sl18-dex-overview-right"><span class="sl18-dex-overview-pct">'+pct(current.owned,current.total)+'</span><span class="sl18-dex-overview-label">de complétion</span></div></div>'+
 '<div class="sl18-dex-overview-track" role="progressbar" aria-label="Progression '+E(current.name)+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+progress.toFixed(1)+'"><span></span></div></section>'+
 '<section class="sl18-region-section" aria-label="Progression des neuf générations"><div class="sl18-region-section-head"><div><span class="sl18-section-kicker">PROGRESSION PAR GÉNÉRATION</span><h2>Explorer les régions</h2></div>'+
 '<button type="button" class="sl18-all-gen '+(!dexGen?'is-active':'')+'" data-action="xp-sl15-gen" data-gen="0">Toutes les générations</button></div>'+
 '<div class="sl18-generations-grid">'+generations+'</div></section>'+
 '<section class="sl18-dex-content"><div class="sl18-region-section-head"><div><span class="sl18-section-kicker">MES POKÉMON</span><h2>'+(selected?'G'+selected.gen+' · '+E(selected.name):'Pokédex complet')+'</h2></div><span class="sl18-result-count">'+F(list.length)+' Pokémon</span></div>'+
 '<div class="sl15-dex-tools"><label class="sl15-grow">Rechercher<input id="sl15-dex-search" type="search" value="'+E(dexQuery)+'" autocomplete="off" placeholder="Nom ou numéro..."></label>'+
 '<label>Génération<select id="sl15-dex-gen">'+P.opts([['0','Toutes'],...D.GEN_NAMES.slice(1).map((g,i)=>[String(i+1),'G'+(i+1)+' · '+g])],String(dexGen))+'</select></label></div>'+
 '<div class="sl15-filter-row">'+[['all','Tous'],['owned','Obtenus'],['missing','Manquants']].map(([id,t])=>'<button class="sl15-chip '+(dexFilter===id?'active':'')+'" data-action="xp-sl15-dex-filter" data-filter="'+id+'" aria-pressed="'+(dexFilter===id)+'">'+t+'</button>').join('')+'<span>'+F(list.length)+' résultats</span></div>'+
 '<div class="sl15-pokemon-grid">'+tiles+'</div>'+
 (list.length?'<div class="sl15-pagination">'+P.btn('← Précédent','sl15-dex-prev',(dexPage===1?'disabled':''),'btn-secondary')+'<span>Page '+dexPage+' / '+pages+'</span>'+P.btn('Suivant →','sl15-dex-next',(dexPage===pages?'disabled':''),'btn-secondary')+'</div>':'<div class="sl18-empty-result"><span>⌕</span><h3>Aucun Pokémon trouvé</h3><p>Essaie une autre recherche ou affiche toutes les espèces.</p>'+P.btn('Effacer les filtres','sl18-clear-filters','','btn-secondary')+'</div>')+
 '</section>';
}
function captureView(){
 const games=unique(S.captures.map(c=>c.game).filter(Boolean)).sort((a,b)=>a.localeCompare(b,'fr'));
 const q=capQuery.trim().toLocaleLowerCase('fr');
 const list=S.captures.filter(c=>(capGame==='all'||capGame===c.game)&&(!q||D.speciesName(c.dex).toLocaleLowerCase('fr').includes(q)||String(c.dex).includes(q)||String(c.game).toLocaleLowerCase('fr').includes(q))).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
 const pages=Math.max(1,Math.ceil(list.length/24));capPage=Math.max(1,Math.min(pages,capPage));
 const html=list.slice((capPage-1)*24,capPage*24).map(c=>'<button class="sl15-capture-card" data-action="edit-capture" data-id="'+E(c.id)+'">'+img(c.dex)+'<span><strong>'+E(D.speciesName(c.dex))+' ×'+F(c.qty||1)+'</strong><small>'+E(c.game||'Jeu inconnu')+' · '+E(c.method||'Méthode inconnue')+'</small><small>'+E(c.date||'Date non renseignée')+' · '+(c.attempts===''||c.attempts==null?'Compteur absent':F(c.attempts)+' tentatives')+'</small></span><i>Modifier ›</i></button>').join('');
 return P.head('Mes captures','Consulte ou modifie les shinies de ton journal.',P.btn('＋ Ajouter','quickcapture','','btn-primary'))+
 '<div class="sl15-dex-tools"><label class="sl15-grow">Rechercher<input id="sl15-cap-search" type="search" value="'+E(capQuery)+'" placeholder="Pokémon, numéro ou jeu"></label>'+
 '<label>Jeu<select id="sl15-cap-game">'+P.opts([['all','Tous les jeux'],...games.map(g=>[g,g])],capGame)+'</select></label></div>'+
 '<p class="sl15-muted">'+F(list.length)+' captures dans la sélection</p><div class="sl15-capture-cards">'+html+'</div>'+
 (list.length?'<div class="sl15-pagination">'+P.btn('← Précédent','sl15-cap-prev',capPage===1?'disabled':'','btn-secondary')+'<span>'+capPage+' / '+pages+'</span>'+P.btn('Suivant →','sl15-cap-next',capPage===pages?'disabled':'','btn-secondary')+'</div>':'<p class="sl15-muted">Aucune capture trouvée.</p>');
}
function huntView(){
 const active=S.hunts.filter(h=>h.status==='En cours'),done=S.hunts.filter(h=>h.status!=='En cours');
 const cards=active.map(h=>'<section class="sl15-hunt-card"><div class="sl15-hunt-intro">'+img(h.dex)+'<div><strong>'+E(window.SD27?.label(h)||D.speciesName(h.dex))+'</strong><small>'+E(h.game||'Jeu non renseigné')+' · '+E(h.method||'Méthode non renseignée')+'</small></div></div>'+
 '<div class="sl15-hunt-counter">'+F(h.count)+' <small>tentatives</small></div><div class="sl15-hunt-controls">'+[1,5,10].map(v=>'<button data-action="counter" data-id="'+E(h.id)+'" data-n="'+v+'">+'+v+'</button>').join('')+'</div>'+
 '<div class="sl15-hunt-footer"><button data-action="hunt-finish" data-id="'+E(h.id)+'">✨ Shiny obtenu !</button><button data-action="hunt-fail" data-id="'+E(h.id)+'">Terminer sans shiny</button></div></section>').join('');
 return P.head('Mes chasses','Des compteurs rapides, disponibles même sans connexion.',P.btn('＋ Nouvelle chasse','sl15-new-hunt','','btn-primary'))+
 '<div class="sl15-dex-stats">'+stat('🎯',active.length,'Actives')+stat('◈',F(active.reduce((sum,h)=>sum+(Number(h.count)||0),0)),'Tentatives en cours')+stat('🏁',done.length,'Terminées')+'</div>'+
 (active.length?'<div class="sl15-hunt-grid">'+cards+'</div>':'<div class="sl15-blank">🎯<h2>Aucune chasse active</h2><p>Lance une chasse pour accéder aux compteurs.</p>'+P.btn('Commencer','sl15-new-hunt','','btn-primary')+'</div>')+
 (done.length?'<details class="sl15-past-hunts"><summary>Dernières chasses terminées ('+done.length+')</summary>'+done.slice(-10).reverse().map(h=>'<div class="sl15-row"><b>'+E(window.SD27?.label(h)||D.speciesName(h.dex))+'</b><span>'+F(h.count)+' · '+E(h.status)+'</span></div>').join('')+'</details>':'');
}
Object.assign(P.labels,{dashboard:'Accueil',pokedex:'Living Dex',captures:'Mes captures',hunts:'Shasses',platinum:'Jeux à platiner',achievements:'Succès & badges',quickcapture:'Nouvelle capture',settings:'Paramètres'});
P.register('dashboard',home);P.register('pokedex',dexView);P.register('captures',captureView);P.register('hunts',huntView);
P.register('platinum',platinum);
P.register('quickcapture',quickcapture);
P.register('settings',settingsView);
P.actions['sl15-gen']=el=>{dexGen=Number(el.dataset.gen)||0;dexPage=1;P.goto('pokedex')};
P.actions['sl18-clear-filters']=()=>{dexGen=0;dexFilter='all';dexQuery='';dexPage=1;P.render()};
P.actions['sl15-dex-filter']=el=>{dexFilter=el.dataset.filter||'all';dexPage=1;P.render()};
P.actions['sl15-dex-prev']=()=>{dexPage=Math.max(1,dexPage-1);P.render()};
P.actions['sl15-dex-next']=()=>{dexPage++;P.render()};
P.actions['sl15-cap-prev']=()=>{capPage=Math.max(1,capPage-1);P.render()};
P.actions['sl15-cap-next']=()=>{capPage++;P.render()};
P.actions['sl15-new-hunt']=()=>window.ShinyDexUI?.huntForm();
P.actions['sl15-select-game']=el=>{selectedGame=el.dataset.name||'';P.render()};
P.actions['sl15-save-game']=()=>{
 if(!selectedGame)return P.toast('Choisis un jeu.',true);
 const raw=$('#sl15-target')?.value?.trim()||'',value=Number(raw);
 if(!/^[1-9]\d*$/.test(raw)||value>1025)return P.toast('Indique entre 1 et 1 025 espèces.',true);
 P.save(GAME_KEY,{...settings(),[selectedGame]:{target:value}});P.toast('Objectif Platine enregistré.');
};
P.actions['sl15-delete-game']=()=>{
 if(!selectedGame||!confirm('Retirer seulement cet objectif ? Tes captures restent intactes.'))return;
 const next={...settings()};delete next[selectedGame];P.save(GAME_KEY,next);P.toast('Objectif retiré.');
};
P.actions['sl15-pick']=el=>{const id=Number(el.dataset.dex);if(D.speciesById.has(id)){selectedDex=id;searchDex=D.speciesName(id);P.render()}};
P.actions['sl15-reset']=()=>{selectedDex=0;searchDex='';P.render();$('#sl15-search')?.focus()};
P.actions['sl15-save-capture']=()=>{
 const dex=selectedDex,game=$('#sl15-game')?.value||'',method=$('#sl15-method')?.value||'',attempts=$('#sl15-attempts')?.value??'',
 qty=Number($('#sl15-quantity')?.value||1),date=$('#sl15-date')?.value||D.today(),charm=$('#sl15-charm')?.value||'Inconnu';
 if(!D.speciesById.has(dex)||!game||!method)return P.toast('Choisis le Pokémon, le jeu et la méthode.',true);
 if(attempts!==''&&(!Number.isInteger(Number(attempts))||Number(attempts)<0))return P.toast('Tentatives invalides.',true);
 if(!Number.isInteger(qty)||qty<1||qty>999)return P.toast('Nombre d’exemplaires invalide.',true);
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return P.toast('Date invalide.',true);
 D.saveCapture({dex,game,method,attempts,qty,date,charm,form:$('#sl27-form')?.value||'Standard'});D.settings({currentGame:game,currentMethod:method});
 selectedDex=0;searchDex='';P.toast(D.hasDevice()?'Capture enregistrée. Envoi à Google Sheets en cours.':'Capture enregistrée sur cet appareil.');P.goto('captures');
};
P.actions['sl15-theme']=e=>D.settings({theme:e.dataset.theme||'dark'});
P.actions['sl15-backup']=()=>{try{D.createBackup('Sauvegarde Living Dex '+D.today());P.toast('Sauvegarde locale créée.');P.render()}catch(e){P.toast('Sauvegarde impossible : '+e.message,true)}};
P.actions['sl15-restore']=el=>{const x=D.listBackups().find(b=>b.id===el.dataset.id);if(!x)return P.toast('Sauvegarde introuvable.',true);if(S.queue.length)return P.toast('Restauration refusée : des écritures sont en attente pour Google Sheets.',true);if(!confirm('Restaurer cette sauvegarde ? Une copie de sécurité sera créée avant de remplacer les données locales.'))return;try{D.restoreBackup(x.id);P.toast('Sauvegarde restaurée.')}catch(err){P.toast(err.message,true)}};
P.actions['sl15-json']=()=>D.download('ShinyDex-'+D.today()+'.json',JSON.stringify(D.rawBackup(),null,2),'application/json');
P.actions['sl15-csv']=()=>D.download('ShinyDex-'+D.today()+'.csv',D.exportCaptureCSV(),'text/csv;charset=utf-8');
P.changes['sl15-select']=e=>{
 if(e.target.id==='sl15-dex-gen'){dexGen=Number(e.target.value)||0;dexPage=1;P.render();return true}
 if(e.target.id==='sl15-cap-game'){capGame=e.target.value;capPage=1;P.render();return true}if(e.target.id==='sl15-game-chooser'&&e.target.value){selectedGame=e.target.value;P.render();return true}return false};
P.inputs['sl15-search']=e=>{
 if(e.target.id==='sl15-dex-search'||e.target.id==='sl15-cap-search'){
 const dex=e.target.id==='sl15-dex-search';if(dex){dexQuery=e.target.value;dexPage=1}else{capQuery=e.target.value;capPage=1}
 const id=e.target.id,value=e.target.value;smoothSearchRender(id,value);return true;
 }
 if(e.target.id!=='sl15-search')return false;
 searchDex=e.target.value;selectedDex=0;smoothSearchRender('sl15-search',searchDex);return true;
};
})();

