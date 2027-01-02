/* ShinyDex UI v1 — Progressive web application */
(()=>{'use strict';
const D=window.DexCore,S=D.state,$=s=>document.querySelector(s),E=D.esc,F=D.fmt;
const root=$('#view-root'),modal=$('#modal-holder'),banner=$('#status-banner');
const ui={view:'dashboard',gen:0,filter:'all',search:'',layout:'grid',page:1,method:'all',game:'all',type:'',typeIds:null,forms:'all',year:'all',capturePage:1,showAchievements:false};
const typeNames=[['','Tous les types'],['normal','Normal'],['fire','Feu'],['water','Eau'],['electric','Électrik'],['grass','Plante'],['ice','Glace'],['fighting','Combat'],['poison','Poison'],['ground','Sol'],['flying','Vol'],['psychic','Psy'],['bug','Insecte'],['rock','Roche'],['ghost','Spectre'],['dragon','Dragon'],['dark','Ténèbres'],['steel','Acier'],['fairy','Fée']];
const genColors=['','#bc894c','#c9a63f','#53af99','#9a7de2','#4488df','#e27db6','#ad70a7','#839cc0','#c77762'];
const specialDex=new Set([144,145,146,150,151,243,244,245,249,250,251,377,378,379,380,381,382,383,384,385,386,480,481,482,483,484,485,486,487,488,489,490,491,492,493,638,639,640,641,642,643,644,645,646,647,648,649,716,717,718,719,720,721,772,773,785,786,787,788,789,790,791,792,800,801,802,807,808,809,888,889,890,891,892,893,894,895,896,897,898,905,1001,1002,1003,1004,1007,1008,1009,1010,1014,1015,1016,1017,1024,1025]);
function esc(v){return E(v)}
function num(v){return Number(v)||0}
let focusReturn=null;
function validView(v){return Object.prototype.hasOwnProperty.call(window.ShinyPlus.views,v)||['analytics','goals','share'].includes(v)}
function go(view,back=false){
 const v=validView(view)?view:'dashboard',x=window.ShinyPlus;
 if(ui.view==='quickcapture')x.keepDraft?.();
 if(!back&&location.hash!=='#'+v){
  history.replaceState({...(history.state||{}),y:scrollY},'',location.href);
  history.pushState({y:0},'','#'+v)
 }
 if(v!=='hunts'||!back)x.endFocus?.();
 if(modal.classList.contains('show'))modalClose();
 ui.view=v;ui.page=1;ui.capturePage=1;ui.search='';
 x.drawer(false);render();
 const top=back?Number(history.state?.y)||0:0;
 window.scrollTo({top,behavior:'instant'});
 if(!back)$('#main-content').focus({preventScroll:true});
 scheduleRefresh31();
}
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('popstate',()=>go(location.hash.slice(1),true));
function title(n){return'<div class="eyebrow">✦ HAWARYOU / SHINY DEX</div><h1>'+n+'</h1>'}
function heading(h,sub,action){return'<div class="page-heading"><div>'+title(h)+(sub?'<p>'+sub+'</p>':'')+'</div>'+(action||'')+'</div>'}
function btn(label,action,css='btn-secondary',extra=''){return'<button class="btn '+css+'" data-action="'+action+'" '+extra+'>'+label+'</button>'}
function panel(content,cls=''){return'<section class="panel '+cls+'">'+content+'</section>'}
function ptitle(text,right=''){return'<div class="panel-title"><h3>'+text+'</h3>'+right+'</div>'}
function statsCard(label,value,icon,foot){return'<div class="stat-card"><div class="stat-top"><span>'+label+'</span><span class="stat-ico">'+icon+'</span></div><div class="stat-value">'+value+'</div><div class="stat-foot">'+(foot||'')+'</div></div>'}
function svgRing(percent,label){let n=Math.max(0,Math.min(100,percent));return'<div class="ring-box"><div class="ring" style="--percent:'+n+'%"><strong>'+n.toFixed(1).replace('.',',')+'%</strong></div><small>'+label+'</small></div>'}
function genProgress(g){return'<div class="mini-generation"><span class="mini-gen-badge" style="box-shadow:inset 3px 0 '+genColors[g.gen]+'">G'+g.gen+'</span><div class="mini-gen-body"><div class="mini-gen-title"><span>'+esc(g.name)+'</span><span>'+g.owned+' / '+g.total+'</span></div><div class="progress"><span style="width:'+(100*g.owned/g.total||0)+'%;background:'+genColors[g.gen]+'"></span></div></div><span class="mini-ring" style="--percent:'+(100*g.owned/g.total||0).toFixed(1)+'%;--ring-color:'+genColors[g.gen]+'"><b>'+(100*g.owned/g.total||0).toFixed(0)+'%</b></span></div>'}
function bars(items,key,maxRows=8,mode='bar'){let vals=items.slice(0,maxRows),m=Math.max(1,...vals.map(x=>num(x[key])));return'<div class="chart-bars">'+vals.map(x=>'<div class="bar-row"><span title="'+esc(x.label||x.name||x.year)+'">'+esc((x.label||x.name||x.year||'').slice(0,23))+'</span><div class="bar-track"><i style="width:'+(num(x[key])/m*100)+'%"></i></div><b>'+F(x[key])+'</b></div>').join('')+'</div>'}
function imageTag(id,shiny,css=''){return'<img class="'+css+'" src="'+D.sprite(id,shiny,S.settings.animated)+'" loading="lazy" decoding="async" alt="'+esc(D.speciesName(id))+'" onerror="DexCore.imageFallback(this,'+Number(id)+','+(shiny?'true':'false')+')" />'}
function speciesCard(p,a){const v=a.by.get(p.id),own=v&&v.count>0;const meta=v&&v.list.some(x=>D.getMeta(x.id).favorite);return'<button style="--gen-color:'+genColors[p.gen]+'" class="pokemon-card '+(own?'owned':'')+(specialDex.has(p.id)?' special':'')+'" data-action="detail" data-id="'+p.id+'" aria-label="'+esc(p.name)+' '+(own?'obtenu':'manquant')+'"><span class="id">#'+String(p.id).padStart(4,'0')+'</span><span class="mark">'+(specialDex.has(p.id)?'♛':(own?'✦':'○'))+'</span><div class="sprite-wrap">'+imageTag(p.id,own)+'</div><strong>'+esc(p.name)+'</strong><div class="foot">'+(own?('✓ '+v.count+' shiny'+(v.count>1?'s':'')):'À chasser')+'</div>'+(meta?'<span class="fav">★</span>':'')+'</button>'}
function empty(emoji,msg,detail,action){return'<div class="empty"><span class="icon">'+emoji+'</span><strong>'+msg+'</strong><p>'+detail+'</p>'+(action||'')+'</div>'}
function syncUI(){
 const queued=S.queue.length,online=navigator.onLine,paired=D.hasDevice(),ok=online&&paired&&S.connected&&!queued&&!S.lastError;
 const label=!online?'Hors ligne':S.lastError?'À vérifier':queued?F(queued)+' en attente':ok?'Synchronisé':paired?'Connexion…':'Mode local';
 const pill=$('#connection-pill');pill.classList.toggle('ready',ok);pill.classList.toggle('warn',!!S.lastError||!!queued);
 pill.title=label+' · Paramètres Google Sheets';pill.setAttribute('aria-label',pill.title);
 $('#conn-text').textContent=label;
 $('#sync-label').textContent=ok?'Google Sheets connecté':!paired&&!queued?'Sur cet appareil':label;
 const refreshButton=$('#refresh-collection');
 refreshButton.title=paired?(D.link.checked?'Dernière lecture du classeur · '+new Date(D.link.checked).toLocaleString('fr-FR'):'Actualiser depuis Google Sheets'):'Associer ce navigateur à Google Sheets';
 const review=queued&&D.waiting30();
 const warn=S.lastError||(review?'Modifications en attente sur ce navigateur. Aucun envoi sans ta validation.':!online?'Hors connexion. Tes modifications restent sur cet appareil.':'');
 if(warn&&!['settings','pending'].includes(ui.view)&&!document.body.dataset.focus){
   banner.className='notice28 status28'+(S.lastError?' error28':'');
   banner.innerHTML='<span>'+E(warn)+'</span>'+(review?window.ShinyPlus.link('Vérifier','pending'):window.ShinyPlus.link('Paramètres','settings'))
 }else{banner.className='';banner.innerHTML=''}
}
const views={dashboard:'Tableau de bord',pokedex:'Pokédex national',captures:'Mes shinies',forms:'Formes et variantes',hunts:'Mes shasses',analytics:'Statistiques',goals:'Objectifs et souhaits',achievements:'Succès et records',share:'Partager et exporter',settings:'Paramètres',...window.ShinyPlus.labels};
function render(){const a=D.aggregate();document.body.dataset.theme=S.settings.theme||'light';window.ShinyPlus.shell(ui.view);
const funcs={dashboard:dashboard,pokedex:pokedex,captures:captures,forms:forms,hunts:hunts,analytics:analytics,goals:goals,achievements:achievements,share:share,settings:settings,...window.ShinyPlus.views};
root.innerHTML=(funcs[ui.view]||dashboard)(a);window.ShinyPlus.enhance(ui.view,root);syncUI();
}
function dashboard(a){const recent=[...S.captures].sort((x,y)=>String(y.date||'').localeCompare(String(x.date||''))).slice(0,5);
const active=S.hunts.filter(h=>h.status==='En cours');
let monthly=D.aggregate().year.slice(-1)[0];
const showcase=recent.filter((c,i,arr)=>arr.findIndex(other=>other.dex===c.dex)===i).slice(0,3);
const percent=(a.percentage*100).toFixed(1).replace('.',',');
const shortcuts=[['◈','Explorer le Dex','Mes Pokémon et formes','pokedex'],['◎','Reprendre une chasse','Mes compteurs actifs','hunts'],['▦','Boîtes HOME','Ranger mes exemplaires','boxes'],['✦','Tous les outils','Collection, défis, studio','plus']];
return '<section class="hero hero-v9"><div class="hero-copy"><div class="eyebrow">✦ OBSERVATOIRE CHROMATIQUE · HAWARYOU</div><h1>Ton Living Dex.<br><span class="shine-word">Une collection qui brille.</span></h1><p class="hero-description">Bienvenue '+esc(S.settings.username||'Hawaryou')+' ! Retrouve tes captures, reprends une chasse et avance vers le prochain shiny.</p><div class="v9-hero-progress"><strong>'+percent+' %</strong><div class="progress"><span style="width:'+(100*a.percentage)+'%"></span></div><small>'+F(a.obtained)+' / '+F(a.total)+' espèces</small></div><div class="hero-actions">'+btn('✦ Ajouter une capture','add','btn-primary')+btn('◎ Mes chasses','hunts','btn-secondary')+'</div></div><div class="v9-showcase" aria-label="Trois de tes captures récentes">'+showcase.map((c,i)=>'<div class="v9-sprite" style="--tilt:'+(i===0?-4:i===2?4:0)+'deg">'+imageTag(c.dex,true)+'<small>'+esc(D.speciesName(c.dex))+'</small></div>').join('')+'</div></section>'+
'<div class="v9-shortcuts">'+shortcuts.map(([icon,label,info,to])=>'<button class="v9-shortcut" data-action="'+to+'"><span class="v9-shortcut-icon">'+icon+'</span><span class="v9-shortcut-copy"><b>'+label+'</b><small>'+info+'</small></span></button>').join('')+'</div>'+
'<div class="stat-grid">'+statsCard('Espèces obtenues',F(a.obtained)+' <span class="tiny">/ '+F(a.total)+'</span>','✦',F(a.missing)+' Pokémon restants')+statsCard('Shinies en collection',F(a.stock),'💎',F(a.duplicated)+' doublons')+statsCard('Tentatives comptées',F(a.attempts),'🎯',F(a.hasAttempts)+' chasses documentées')+statsCard('Progression',a.percentage*100>=100?'100 %':(a.percentage*100).toFixed(1).replace('.',',')+' %','🏆','9 générations suivies')+'</div>'+
'<div class="split">'+panel(ptitle('✦ Progression par génération','<span class="pill">G1 à G9</span>')+a.gen.map(genProgress).join(''))+
panel(ptitle('◉ Living Dex national')+'<div class="summary-banner">'+svgRing(a.percentage*100,'Progression')+'<div><h2>'+F(a.obtained)+' / '+F(a.total)+'</h2><p>'+F(a.possessed)+' espèces encore possédées<br/>'+F(a.duplicated)+' doublons disponibles</p></div></div><div class="mt-24">'+btn('Explorer le Pokédex','pokedex','btn-primary btn-block')+'</div><div class="mt-18 helper">Un même numéro national est compté une fois. Les formes et les exemplaires supplémentaires ont un suivi séparé.</div>')+'</div>'+
'<div class="split mt-18">'+panel(ptitle('🎯 Méthodes favorites',btn('Statistiques complètes','analytics','btn-small btn-secondary'))+bars(a.method,'catches',6))+panel(ptitle('◎ Chasses en cours','<span class="pill">'+active.length+' active(s)</span>')+(active.length?active.slice(0,3).map(h=>'<div class="mini-card mt-12 flex-between">'+imageTag(h.dex,true,'')+'<div style="flex:1"><b>'+esc(D.speciesName(h.dex))+'</b><div class="tiny">'+esc(h.method)+'</div></div><strong class="accent">'+F(h.count)+'</strong></div>').join(''):empty('◎','Aucune chasse en cours','Démarre un compteur pour suivre ta prochaine cible.',btn('Nouvelle chasse','new-hunt','btn-primary'))))+'</div>'+
'<div class="subheading"><h2>Derniers shinies obtenus</h2>'+btn('Voir tout le journal','captures','btn-small btn-secondary')+'</div>'+
(recent.length?'<div class="pokemon-grid">'+recent.map(c=>speciesCard(D.speciesById.get(Number(c.dex))||{id:Number(c.dex),name:D.speciesName(c.dex)},a)).join('')+'</div>':empty('✨','Le voyage commence ici','Connecte Google Sheets pour retrouver tes 285 entrées, ou ajoute ton premier shiny.',btn('Configurer Google Sheets','settings','btn-primary')))+
'<div class="subheading"><h2>Raccourcis de chasse</h2></div><div class="mini-card-list">'+[
['🎲','Pokémon surprise','Tire au hasard un Pokémon encore manquant.','random'],
['🧬','Formes spéciales','Alola, Galar, Hisui, motifs et autres variantes.','forms'],
['📊','Records personnels','Moyennes, médianes, jeux et longues chasses.','analytics'],
['🎖️','Succès et badges','Découvre les étapes déjà débloquées.','achievements']].map(x=>'<div class="mini-card"><h3>'+x[0]+' '+x[1]+'</h3><p class="muted" style="font-size:12px;line-height:1.5">'+x[2]+'</p>'+btn('Explorer',x[3],'btn-small btn-secondary')+'</div>').join('')+'</div>';}
function filteredSpecies(a){const q=norm(ui.search),ids=ui.typeIds;return D.species.filter(p=>{const has=(a.by.get(p.id)?.count||0)>0;return(!ui.gen||p.gen===Number(ui.gen))&&(ui.filter==='all'||(ui.filter==='owned'&&has)||(ui.filter==='missing'&&!has)||(ui.filter==='duplicates'&&(a.by.get(p.id)?.count||0)>1)||(ui.filter==='favorites'&&(a.by.get(p.id)?.list||[]).some(c=>D.getMeta(c.id).favorite)))&&(!q||norm(p.name).includes(q)||String(p.id).includes(q))&&(!ui.type||!ids||ids.has(p.id))})}
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function selectOption(value,label,selected){return'<option value="'+esc(value)+'"'+(String(value)===String(selected)?' selected':'')+'>'+esc(label)+'</option>'}
function pokedex(a){const filtered=filteredSpecies(a),size=Number(S.settings.pageSize)||72,pages=Math.max(1,Math.ceil(filtered.length/size));if(ui.page>pages)ui.page=pages;
const slice=filtered.slice((ui.page-1)*size,ui.page*size);
const chips=['all','owned','missing','duplicates','favorites'].map((v,i)=>'<button class="chip '+(ui.filter===v?'active':'')+'" data-action="dex-filter" data-value="'+v+'">'+['Tous','✅ Obtenus','◯ Manquants','✧ Doublons','★ Favoris'][i]+'</button>').join('');
return heading('Pokédex national','Explore les 1 025 espèces, filtre par génération, type et statut. Les Pokémon obtenus apparaissent avec leurs couleurs shiny.',btn('✦ Nouvelle capture','add','btn-primary'))+(ui.gen?'<div class="region-banner" style="--region-color:'+genColors[ui.gen]+'"><strong>G'+ui.gen+' · '+esc(D.GEN_NAMES[ui.gen])+'</strong><span>Collection régionale • '+a.gen[ui.gen-1].owned+' / '+a.gen[ui.gen-1].total+' obtenus</span></div>':'')+
'<div class="toolbar"><input class="search" id="dex-search" placeholder="⌕ Rechercher un Pokémon ou numéro..." value="'+esc(ui.search)+'"/><select id="dex-gen">'+selectOption('0','Toutes générations',ui.gen)+Array.from({length:9},(_,i)=>selectOption(i+1,'G'+(i+1)+' · '+D.GEN_NAMES[i+1],ui.gen)).join('')+'</select><select id="dex-type">'+typeNames.map(x=>selectOption(x[0],x[1],ui.type)).join('')+'</select></div>'+
'<div class="flex-between wrap mb-18"><div class="chip-row">'+chips+'</div><div class="muted" style="font-size:12px">'+filtered.length+' Pokémon affichés</div></div>'+
(slice.length?'<div class="pokemon-grid">'+slice.map(p=>speciesCard(p,a)).join('')+'</div>':empty('🔎','Aucun résultat','Essaie un autre filtre ou une autre recherche.'))+
'<div class="pagination">'+btn('‹ Précédent','prev-page','btn-small btn-secondary',ui.page<=1?'disabled':'')+'<span class="tiny">Page '+ui.page+' / '+pages+'</span>'+btn('Suivant ›','next-page','btn-small btn-secondary',ui.page>=pages?'disabled':'')+'</div>';}
function captures(a){let arr=[...S.captures].sort((x,y)=>String(y.date).localeCompare(String(x.date)));const q=norm(ui.search);if(q)arr=arr.filter(x=>norm(x.name||D.speciesName(x.dex)).includes(q)||String(x.dex).includes(q)||norm(x.game).includes(q));if(ui.method!=='all')arr=arr.filter(x=>x.method===ui.method);if(ui.game!=='all')arr=arr.filter(x=>x.game===ui.game);
const step=40,max=Math.max(1,Math.ceil(arr.length/step));ui.capturePage=Math.min(max,ui.capturePage);const visible=arr.slice((ui.capturePage-1)*step,ui.capturePage*step);
return heading('Mes captures shiny','Retrouve le journal complet, les dates, les jeux et les détails de chacune de tes captures.',btn('✦ Ajouter','add','btn-primary'))+
'<div class="toolbar"><input class="search" id="capture-search" value="'+esc(ui.search)+'" placeholder="Rechercher dans les captures..."><select id="method-filter">'+selectOption('all','Toutes méthodes',ui.method)+a.method.map(v=>selectOption(v.label,v.label,ui.method)).join('')+'</select><select id="game-filter">'+selectOption('all','Tous jeux',ui.game)+a.game.map(v=>selectOption(v.label,v.label,ui.game)).join('')+'</select></div>'+
'<div class="stat-grid">'+statsCard('Lignes du journal',F(S.captures.length),'📓','')+statsCard('Exemplaires',F(a.stock),'✦','')+statsCard('Avec compteur',F(a.hasAttempts),'🎯','')+statsCard('Doublons',F(a.duplicated),'◇','')+'</div>'+
panel(ptitle('Journal des captures','<span class="pill">'+arr.length+' résultat(s)</span>')+(arr.length?'<div class="table-scroller"><table class="data-table"><thead><tr><th>Pokémon</th><th>Jeu</th><th>Méthode</th><th>Tentatives</th><th>Quantité</th><th>Date</th><th>Forme</th><th></th></tr></thead><tbody>'+visible.map(c=>'<tr><td><div class="poke-inline">'+imageTag(c.dex,true)+'<div><b>'+esc(c.name||D.speciesName(c.dex))+'</b><small>#'+String(c.dex).padStart(4,'0')+'</small></div></div></td><td>'+esc(c.game||'—')+'</td><td>'+esc(c.method||'—')+'</td><td>'+((c.attempts===''||c.attempts==null)?'—':F(c.attempts))+'</td><td><b>'+F(c.qty)+'</b></td><td>'+esc(c.date||'—')+'</td><td>'+esc(c.form||'Standard')+'</td><td><button class="btn btn-small btn-secondary" data-action="edit-capture" data-id="'+esc(c.id)+'">Éditer</button></td></tr>').join('')+'</tbody></table></div>':empty('📓','Aucune capture à afficher','Connecte Google Sheets ou change tes filtres.')))+
'<div class="pagination">'+btn('‹','captures-prev','btn-small btn-secondary',ui.capturePage===1?'disabled':'')+'<span class="tiny">'+ui.capturePage+' / '+max+'</span>'+btn('›','captures-next','btn-small btn-secondary',ui.capturePage===max?'disabled':'')+'</div>';}
function forms(a){let vals=D.forms.map(x=>{const owned=S.captures.filter(c=>Number(c.dex)===x.id&&norm(c.form)===norm(x.form));return {...x,owned:owned.reduce((s,c)=>s+(Number(c.qty)||1),0)}});if(ui.forms==='owned')vals=vals.filter(x=>x.owned);if(ui.forms==='missing')vals=vals.filter(x=>!x.owned);if(ui.forms==='regional')vals=vals.filter(x=>/régional/i.test(x.family));if(ui.search)vals=vals.filter(x=>norm(x.name+' '+x.form).includes(norm(ui.search)));
const count=vals.length;
return heading('Formes & variantes','Un suivi distinct des formes régionales, motifs, sexes et autres apparences permanentes. Certaines formes ne sont pas shiny disponibles.',btn('✨ Ajouter une forme','add','btn-primary'))+
'<div class="toolbar"><input class="search" id="forms-search" value="'+esc(ui.search)+'" placeholder="Rechercher une forme..."><select id="forms-filter">'+[['all','Toutes les formes'],['owned','Capturées'],['missing','Manquantes'],['regional','Régionales']].map(x=>selectOption(x[0],x[1],ui.forms)).join('')+'</select></div>'+
'<div class="muted mb-18">'+count+' formes dans le catalogue · Les formes verrouillées ou non conservables ne doivent pas être comptées comme objectifs obligatoires.</div>'+
'<div class="mini-card-list">'+vals.map(v=>'<button class="mini-card clickable" style="text-align:left;color:var(--text)" data-action="detail" data-id="'+v.id+'"><div class="flex-between"><div class="poke-inline">'+imageTag(v.id,v.owned>0)+'<div><b>'+esc(v.name)+'</b><small>#'+v.id+' · '+esc(v.form)+'</small></div></div><span class="pill '+(v.owned?'good':'')+'">'+(v.owned?'✓ '+v.owned:'À chasser')+'</span></div><div class="tiny mt-12">'+esc(v.family)+' · '+esc(v.nature)+'</div>'+(v.notes?'<p class="tiny mt-12">'+esc(v.notes)+'</p>':'')+'</button>').join('')+'</div>';}
function hunts(a){const running=S.hunts.filter(h=>h.status==='En cours'),done=S.hunts.filter(h=>h.status!=='En cours');
return heading('Compteurs de chasse','Plusieurs chasses simultanées, un multiplicateur pour les hordes et un historique des tentatives. Les compteurs sont sauvegardés localement immédiatement.',btn('◎ Nouvelle chasse','new-hunt','btn-primary'))+
'<div class="stat-grid">'+statsCard('Chasses actives',running.length,'◎','')+statsCard('Tentatives actives',F(running.reduce((s,h)=>s+num(h.count),0)),'🎯','')+statsCard('Chasses terminées',done.length,'🏁','')+statsCard('Événements',S.events.length,'📅','')+'</div>'+
(running.length?'<div class="hunt-grid">'+running.map(h=>huntCard(h)).join('')+'</div>':empty('🎯','Aucune chasse active','Démarre une nouvelle chasse : les compteurs +1, +5 et +10 sont disponibles même hors connexion.',btn('Lancer une chasse','new-hunt','btn-primary')))+
'<div class="subheading"><h2>Historique des chasses</h2></div>'+
panel('<div class="table-scroller"><table class="data-table"><thead><tr><th>Pokémon</th><th>Jeu</th><th>Méthode</th><th>Tentatives</th><th>Statut</th><th>Depuis</th></tr></thead><tbody>'+S.hunts.slice().reverse().slice(0,60).map(h=>'<tr><td>'+esc(D.speciesName(h.dex))+'</td><td>'+esc(h.game)+'</td><td>'+esc(h.method)+'</td><td>'+F(h.count)+'</td><td>'+esc(h.status)+'</td><td>'+esc(D.dateOnly(h.started))+'</td></tr>').join('')+'</tbody></table></div>')}
function huntCard(h){const pp=h.rate?Math.min(.99999,1-Math.pow(1-1/Math.max(2,Number(h.rate)),num(h.count))):null;
return'<div class="hunt-card"><div class="hunt-card-head">'+imageTag(h.dex,true)+'<div><b>'+esc(D.speciesName(h.dex))+'</b><p class="tiny no-margin">'+esc(h.game)+'<br/>'+esc(h.method)+' · ×'+(h.multiplier||1)+'</p></div></div><div class="hunt-counter">'+F(h.count)+'<small> tentatives</small></div><div class="tiny align-center">Depuis '+esc(D.dateOnly(h.started))+' · '+F(Math.max(0,Math.floor((Date.now()-new Date(h.started).getTime())/86400000)))+' jour(s)</div>'+(pp!==null?'<div class="tiny align-center mb-18">Probabilité cumulative théorique : '+(100*pp).toFixed(1)+' %</div>':'')+'<div class="counter-controls"><button data-action="counter" data-id="'+esc(h.id)+'" data-n="1">+1</button><button data-action="counter" data-id="'+esc(h.id)+'" data-n="5">+5</button><button data-action="counter" data-id="'+esc(h.id)+'" data-n="10">+10</button></div><div class="hunt-actions">'+btn('×'+(h.multiplier||1)+' horde','counter-'+(h.multiplier||1),'btn-small btn-secondary','data-id="'+esc(h.id)+'"')+btn('✨ Trouvé !','hunt-finish','btn-small btn-primary','data-id="'+esc(h.id)+'"')+btn('⚑ Échec','hunt-fail','btn-small btn-ghost','data-id="'+esc(h.id)+'"')+'</div></div>'}
function analytics(a){
const meth=a.method,game=a.game;const record=a.record;
const monthMap=new Map(),weekMap=new Map(),charmMap=new Map();
for(const c of S.captures){
 const qty=Math.max(1,Number(c.qty)||1),valid=c.attempts!==''&&c.attempts!=null&&Number.isFinite(Number(c.attempts));
 let charm=String(c.charm||'Inconnu');const ch=charmMap.get(charm)||{label:charm,catches:0,attempts:0,withCount:0};
 ch.catches++;if(valid){ch.attempts+=Number(c.attempts);ch.withCount++}charmMap.set(charm,ch);
 const iso=D.dateOnly(c.date);if(!/^\d{4}-\d{2}-\d{2}$/.test(iso))continue;
 const month=iso.slice(0,7),d=new Date(iso+'T12:00:00Z'),wd=(d.getUTCDay()+6)%7;
 d.setUTCDate(d.getUTCDate()-wd);const week=d.toISOString().slice(0,10);
 for(const [map,key] of [[monthMap,month],[weekMap,week]]){const o=map.get(key)||{label:key,qty:0};o.qty+=qty;map.set(key,o)}
}
const monthValues=[...monthMap.values()].sort((a,b)=>a.label.localeCompare(b.label)).slice(-12);
const weekValues=[...weekMap.values()].sort((a,b)=>a.label.localeCompare(b.label)).slice(-12);
const charmValues=[...charmMap.values()].sort((a,b)=>b.catches-a.catches);
return heading('Statistiques de chasse','Analyse détaillée par méthode, par jeu, par génération et par année. Les chasses sans compteur ne faussent pas les moyennes.',btn('Exporter les captures','export-csv','btn-secondary'))+
'<div class="stat-grid">'+statsCard('Tentatives',F(a.attempts),'🎯','')+statsCard('Avec compteur',F(a.hasAttempts),'🧮',F(a.missingAttempts)+' sans compteur')+statsCard('Moyenne documentée',a.average===null?'—':F(a.average),'📉','par chasse renseignée')+statsCard('Record personnel',record?F(record.attempts):'—','🏆',record?esc(record.name||D.speciesName(record.dex)):'')+'</div>'+
'<div class="analytics-grid">'+panel(ptitle('Méthodes de chasse')+bars(meth,'catches',12))+panel(ptitle('Tentatives par méthode')+bars([...meth].sort((a,b)=>b.attempts-a.attempts),'attempts',12))+panel(ptitle('Jeux les plus utilisés')+bars(game,'qty',12))+panel(ptitle('Captures par année')+bars(a.year.slice().reverse().map(x=>({...x,label:x.year})),'qty',16))+'</div>'+
'<div class="subheading"><h2>Méthodes : toutes les statistiques</h2></div>'+panel('<div class="table-scroller"><table class="data-table"><thead><tr><th>Méthode</th><th>Chasses</th><th>Shinies</th><th>Tentatives</th><th>Compteurs</th><th>Moyenne</th><th>Médiane</th><th>Min.</th><th>Record</th></tr></thead><tbody>'+meth.map(x=>'<tr><td>'+esc(x.label)+'</td><td>'+x.catches+'</td><td>'+x.qty+'</td><td>'+F(x.attempts)+'</td><td>'+x.withCount+'</td><td>'+(x.avg===null?'—':F(x.avg))+'</td><td>'+(x.median===null?'—':F(x.median))+'</td><td>'+(x.min===null?'—':F(x.min))+'</td><td>'+(x.max===null?'—':F(x.max))+'</td></tr>').join('')+'</tbody></table></div>')+
'<div class="subheading"><h2>Chasses dans le temps & Charme Chroma</h2></div>'+
'<div class="analytics-grid">'+panel(ptitle('12 derniers mois enregistrés')+bars(monthValues,'qty',12))+panel(ptitle('12 dernières semaines enregistrées')+bars(weekValues,'qty',12))+'</div>'+
'<div class="subheading"><h2>Charme Chroma : comparaison</h2></div>'+panel('<div class="table-scroller"><table class="data-table"><thead><tr><th>Charme</th><th>Chasses</th><th>Avec compteur</th><th>Tentatives</th><th>Moyenne documentée</th></tr></thead><tbody>'+charmValues.map(x=>'<tr><td>'+esc(x.label)+'</td><td>'+x.catches+'</td><td>'+x.withCount+'</td><td>'+F(x.attempts)+'</td><td>'+(x.withCount?F(x.attempts/x.withCount):'—')+'</td></tr>').join('')+'</tbody></table></div><p class="tiny">Les méthodes et les bonus de taux diffèrent selon les jeux ; ceci compare tes données observées, pas des probabilités garanties.</p>')+
'<div class="subheading"><h2>Outils d’analyse</h2></div><div class="analytics-grid">'+panel(ptitle('Probabilités de chasse')+'<p class="tiny">Calcul indépendant des spécificités de chaque jeu. Entre ton taux réel par tentative pour estimer la probabilité cumulée.</p><div class="form-grid"><div><label>Taux : 1 chance sur</label><input id="odds-rate" type="number" min="2" value="4096"></div><div><label>Tentatives</label><input id="odds-n" type="number" min="0" value="1000"></div></div><div id="odds-result" class="stat-value mt-18 accent">21,7 %</div>'+btn('Calculer','odds','btn-small btn-primary'))+
panel(ptitle('⭐ Ton record')+(record?'<div class="collection-hero">'+imageTag(record.dex,true)+'<div><h2>'+esc(record.name||D.speciesName(record.dex))+'</h2><strong class="gold">'+F(record.attempts)+' tentatives</strong><p class="tiny mt-12">'+esc(record.method)+' · '+esc(record.game)+'</p></div></div>':empty('🎯','Pas encore de record','Les tentatives sont facultatives.')))+
'</div>';}
function goals(a){const wishes=S.wishlist.filter(x=>!a.by.has(Number(x.dex)));return heading('Objectifs & liste de souhaits','Organise tes prochains shiny hunts, priorise les espèces manquantes et fixe tes propres jalons.',btn('⚑ Nouvel objectif','new-goal','btn-primary'))+
'<div class="split">'+panel(ptitle('Mes objectifs','<span class="pill">'+S.goals.length+'</span>')+(S.goals.length?S.goals.map(g=>{const current=g.type==='species'?a.obtained:g.type==='attempts'?a.attempts:Number(g.current)||0;const pct=Math.min(100,100*current/Math.max(1,Number(g.target)||1));return'<div class="goal-card"><div class="grow"><h3>'+esc(g.title)+'</h3><p>'+F(current)+' / '+F(g.target)+' · '+esc(g.deadline||'Sans échéance')+'</p><div class="progress"><span style="width:'+pct+'%"></span></div></div><span class="pill '+(pct>=100?'good':'')+'">'+pct.toFixed(0)+'%</span><button class="btn btn-small btn-secondary" data-action="edit-goal" data-id="'+esc(g.id)+'">✎</button></div>'}).join(''):empty('⚑','Pas encore d’objectif','Ajoute par exemple « 300 espèces », « Terminer Kanto » ou « 150 000 tentatives ».',btn('Créer un objectif','new-goal','btn-primary'))))+
panel(ptitle('Ma wishlist',btn('Ajouter une cible','new-wish','btn-small btn-secondary'))+(wishes.length?wishes.map(w=>'<div class="goal-card"><div class="poke-inline">'+imageTag(w.dex,false)+'<div><b>'+esc(D.speciesName(w.dex))+'</b><small>'+esc(w.game||'Jeu à définir')+' · '+esc(w.method||'Méthode libre')+'</small></div></div><span class="pill">'+esc(w.priority)+'</span><button class="btn btn-small btn-secondary" data-action="new-hunt" data-id="'+Number(w.dex)+'">Chasser</button></div>').join(''):empty('✨','Liste vide','Depuis une fiche Pokémon, sélectionne « Ajouter aux souhaits ».')))+
'</div><div class="subheading"><h2>Découvrir ta prochaine cible</h2></div>'+panel('<div class="flex-between wrap"><div><h3>🎲 Sélecteur de chasse aléatoire</h3><p class="muted no-margin" style="font-size:12px">Un Pokémon manquant choisi au hasard dans ton Living Dex.</p></div>'+btn('Tirer une cible','random','btn-primary')+'</div>');}
function achievements(a){const items=D.achievements();const unlocked=items.filter(x=>x.done).length;return heading('Succès & records','Les badges se débloquent à partir des statistiques réellement enregistrées.',btn('Créer une carte de partage','share','btn-secondary'))+
'<div class="stat-grid">'+statsCard('Badges débloqués',unlocked+' / '+items.length,'🏆','')+statsCard('Espèces',F(a.obtained),'✨','')+statsCard('Records',a.record?F(a.record.attempts):'—','🎯','')+statsCard('Années de chasse',a.year.length,'📅','')+'</div>'+
'<div class="achievement-grid">'+items.map(x=>'<div class="achievement '+(x.done?'':'locked')+'"><span class="trophy">'+x.icon+'</span><h3>'+esc(x.title)+'</h3><p>'+esc(x.desc)+'</p><span class="pill '+(x.done?'good':'')+'">'+(x.done?'✓ Débloqué':'🔒 À débloquer')+'</span></div>').join('')+'</div>'}
function share(a){let report=a.year.at(-1);return heading('Partager & sauvegarder','Télécharge une carte de collection, exporte tes données ou prépare tes annonces de shiny pour Pokémon Element SH.')+
'<div class="analytics-grid">'+panel(ptitle('Carte de collection')+'<div class="summary-banner">'+svgRing(a.percentage*100,'Living Dex')+'<div><h2>HAWARYOU</h2><p>'+a.obtained+' shiny species · '+a.stock+' exemplaires</p></div></div><div class="mt-24">'+btn('🖼️ Générer la carte PNG','share-card','btn-primary btn-block')+'</div>')+
panel(ptitle('Mes données')+'<p class="tiny">Les exports ne modifient pas le classeur et peuvent servir de sauvegarde personnelle.</p><div class="mini-card-list">'+btn('⬇ Exporter CSV complet','export-csv','btn-secondary btn-block')+btn('⬇ Exporter JSON','export-json','btn-secondary btn-block')+btn('📊 Rapport mensuel','monthly-report','btn-secondary btn-block')+'</div>')+
panel(ptitle('Pokémon Element SH')+'<p class="muted" style="font-size:12px">Le site ne possède pas d’API d’import vérifiée. Le CSV peut faciliter la saisie manuelle, mais aucune écriture automatique vers ton profil n’est activée.</p>'+btn('Préparer CSV Element SH','export-element','btn-primary btn-block')+'<div class="mt-12"><a target="_blank" rel="noopener" href="https://www.pokemon-element-sh.fr/shinydex/hawaryou">Ouvrir mon profil Pokémon Element SH ↗</a></div>')+
panel(ptitle('Partage du Pokédex')+'<p class="tiny">Lien vers l’application. Le site inclut un instantané historique public. Tes nouvelles captures restent sur les appareils associés et dans le classeur.</p>'+btn('Copier le lien','copy-link','btn-secondary btn-block')+'</div>');}
function settings(){return window.ShinyPlus.views.settings()}
function modalOpen(title,body,footer=''){$('#toast-host').querySelectorAll('.toast:not(.bad)').forEach(e=>e.remove());if(!modal.classList.contains('show'))focusReturn=document.activeElement;modal.className='modal-holder show';modal.innerHTML='<div class="modal-backdrop" data-action="modal-close"></div><section class="modal" role="dialog" aria-modal="true" aria-label="'+esc(title)+'"><div class="modal-header"><h2>'+title+'</h2><button type="button" class="close-btn" data-action="modal-close" aria-label="Fermer">×</button></div>'+body+(footer?'<div class="modal-footer">'+footer+'</div>':'')+'</section>';document.body.style.overflow='hidden';modal.querySelector('.close-btn')?.focus({preventScroll:true})}
function modalClose(){modal.className='modal-holder';modal.innerHTML='';document.body.style.overflow='';if(focusReturn?.isConnected)focusReturn.focus({preventScroll:true});focusReturn=null}
function field(label,name,value='',type='text',extra=''){return'<div><label for="edit28-'+name+'">'+label+'</label><input id="edit28-'+name+'" type="'+type+'" name="'+name+'" value="'+esc(value)+'" '+extra+'/></div>'}
function selectField(label,name,opts,selected=''){return'<div><label for="edit28-'+name+'">'+label+'</label><select id="edit28-'+name+'" name="'+name+'">'+opts.map(x=>selectOption(Array.isArray(x)?x[0]:x,Array.isArray(x)?x[1]:x,selected)).join('')+'</select></div>'}
function captureForm(dex=0,capture=null,attemptOverride=null){const cur=capture||{},meta=D.getMeta(cur.id), p=Number(cur.dex||dex)||0;
const options=[['','Choisir un Pokémon...'],...D.species.map(x=>[x.id,String(x.id).padStart(4,'0')+' — '+x.name])];
const body='<form id="capture-form" data-existing="'+esc(cur.id||'')+'"><div id="capture-preview" class="capture-preview">'+(p?imageTag(p,true):'<span class="preview-unknown">✦</span>')+'<div><strong>'+(p?esc(D.speciesName(p)):'Sélectionne ton Pokémon')+'</strong><p class="tiny no-margin">Sprite shiny de référence</p></div></div><div class="form-grid">'+
selectField('Pokémon *','dex',options,p)+selectField('Jeu d’origine *','game',[['','Sélectionner...'],...D.games.map(g=>g.name)],cur.game||S.settings.currentGame)+
selectField('Méthode de shasse *','method',[['','Sélectionner...'],...new Set([...D.METHODS,...(cur.method?[cur.method]:[])])],cur.method||S.settings.currentMethod)+field('Tentatives, œufs ou resets','attempts',attemptOverride??cur.attempts??'','number','min="0" step="1" placeholder="Facultatif"')+
field('Exemplaires','qty',cur.qty||1,'number','min="1" max="999" required')+selectField('Charme Chroma','charm',['Inconnu','Oui','Non'],cur.charm||'Inconnu')+
field('Date de capture','date',capture?D.dateOnly(cur.date):D.today(),'date','max="'+D.today()+'"')+
field('Lieu de capture','location',meta.location||'','text','maxlength="240" placeholder="Route, ville, safari…"')+
(capture&&cur.qty>1?'<div class="span-2 copyHint30">Ces deux champs concernent le premier exemplaire. '+window.ShinyPlus.link('Voir les '+F(cur.qty)+' exemplaires','correct30','edit','data-id="'+p+'"')+'</div>':'')+
selectField('Forme / variante','form',window.SD27.formList(p,cur.form),cur.form||'Standard')+
'<div class="span-2"><label for="edit28-notes">Notes et particularités</label><textarea id="edit28-notes" name="notes">'+esc(cur.notes||'')+'</textarea></div>'+
'<div class="span-2"><details><summary class="clickable accent">Détails, Poké Ball et favori</summary><div class="form-grid mt-18">'+field('Surnom','nickname',meta.nickname||'')+selectField('Poké Ball','ball',[['','Non précisée'],...D.POKEBALLS],meta.ball||'')+
selectField('Sexe','gender',['','Mâle','Femelle','Sans sexe'],meta.gender||'')+selectField('Nature','nature',D.NATURES,meta.nature||'')+field('Boîte Pokémon HOME','homeBox',meta.homeBox||'')+
selectField('Possession','ownership',['Possédé','Évolué','Échangé','Perdu'],meta.ownership||'Possédé')+selectField('Full Odds','fullOdds',['','Oui','Non'],meta.fullOdds||'')+
field('URL de photo / Google Drive','photo',meta.photo||'','url','placeholder="URL publique de l’image"')+
field('Tags','tags',meta.tags||'')+
field('Taux facultatif (1 chance sur…)','odds',meta.odds||'','number','min="1" step="any"')+
field('Source ou conditions du taux','oddsConditions',meta.oddsConditions||'')+
field('Heure de capture','captureTime',meta.captureTime||'','time')+
field('Méthode de shasse précise','methodDetail',meta.methodDetail||'')+
selectField('Taille spéciale','size',['','Mini','Normal','Grand','Géant','Autre'],meta.size||'')+
field('Marques','marks',meta.marks||'')+
field('Rubans','ribbons',meta.ribbons||'')+
field('Console','console',meta.console||'')+
selectField('Partie de jeu','saveFile',[['','Aucune'],...window.DexCore.state.extras?.savefiles?.map(x=>[x.id,x.name])||[]],meta.saveFile||'')+
field('Lieu / origine','origin',meta.origin||'')+
field('Niveau','level',meta.level||'','number','min="1" max="100"')+
field('Date du transfert','transferred',meta.transferred||'','date')+
'<div class="span-2"><label for="edit28-details">Détails complémentaires</label><textarea id="edit28-details" name="details">'+esc(meta.details||'')+'</textarea></div>'+
'<div class="span-2"><label><input type="checkbox" name="shalpha" '+(meta.shalpha===true||meta.shalpha==='true'?'checked':'')+'/> Baron shiny (Shalpha)</label></div>'+
'<div class="span-2"><label><input type="checkbox" name="favorite" '+(meta.favorite?'checked':'')+'/> Marquer comme shiny favori</label></div></div></details></div></div>'+
'<div class="modal-footer"><button class="btn btn-secondary" type="button" data-action="modal-close">Annuler</button><button class="btn btn-primary" type="submit" data-next="no">Enregistrer</button><button class="btn btn-secondary" type="submit" data-next="yes">Enregistrer et continuer</button></div></form>';
modalOpen(capture?'Modifier une capture':'Ajouter un nouveau shiny',body);
const f=$('#capture-form');f.initial30=formData(f);f.source30=capture?JSON.stringify([cur,meta]):''}
function huntForm(dex=0){window.SD27.manual(Number(dex)||0)}
function goalForm(existing=null){const g=existing||{};modalOpen('Mon objectif','<form id="goal-form" data-id="'+esc(g.id||'')+'"><div class="form-grid">'+field('Titre','title',g.title||'300 espèces shiny')+selectField('Type','type',[['species','Nombre d’espèces obtenues'],['attempts','Tentatives cumulées'],['custom','Progression manuelle']],g.type||'species')+field('Cible','target',g.target||300,'number','min="1"')+field('Progression (si manuel)','current',g.current||0,'number','min="0"')+field('Échéance (facultatif)','deadline',g.deadline||'','date')+'<div class="span-2"><label>Notes</label><textarea name="notes">'+esc(g.notes||'')+'</textarea></div></div><div class="modal-footer"><button type="button" class="btn btn-secondary" data-action="modal-close">Annuler</button><button class="btn btn-primary" type="submit">Enregistrer</button></div></form>')}
function wishForm(dex){modalOpen('Ajouter à ma wishlist','<form id="wish-form"><div class="form-grid">'+selectField('Pokémon','dex',D.species.map(x=>[x.id,x.id+' — '+x.name]),dex)+selectField('Priorité','priority',['Très haute','Haute','Normale','Basse'],'Normale')+selectField('Jeu cible','game',[['','À choisir'],...D.games.map(g=>g.name)],'')+selectField('Méthode envisagée','method',[['','À choisir'],...D.METHODS],'')+'<div class="span-2"><label>Notes</label><textarea name="notes"></textarea></div></div><div class="modal-footer"><button class="btn btn-primary" type="submit">Ajouter à la wishlist</button></div></form>')}
function speciesDetail(dex){
 const p=D.speciesById.get(Number(dex));if(!p)return;
 const v=D.aggregate().by.get(p.id),n=v?.count||0,his=(v?.list||[]).slice().sort((x,y)=>String(y.date||'').localeCompare(String(x.date||'')));
 const a='data-id="'+p.id+'"',P=window.ShinyPlus;
 const body=`<div class="detail28">
 <div class="intro28"><div id="look28">${imageTag(p.id,true,'art28')}</div>
 <div><small>#${String(p.id).padStart(4,'0')} · G${p.gen} · ${esc(p.region)}</small>
 <strong>${n?F(n)+' exemplaire'+(n>1?'s':'')+' · '+F(v?.owned||0)+' en stock':'À obtenir'}</strong>
 <div class="chips28"><button type="button" aria-pressed="true" data-action="xp-compare28" ${a} data-style="shiny">Shiny</button><button type="button" aria-pressed="false" data-action="xp-compare28" ${a} data-style="normal">Normal</button></div></div></div>
 <div class="options28">${n?P.btn('Modifier les dates et lieux','correct30',a,'btn-primary'):''}${btn('Ajouter une capture','add',n?'btn-secondary':'btn-primary',a)}${btn('Où le shasser ?','xp-v27-where','btn-secondary','data-k="'+p.id+'"')}${btn(window.ShinySmart.targets().includes(p.id)?'Retirer des cibles':'Ajouter aux cibles','xp-toggle-target','btn-secondary','data-dex="'+p.id+'"')}${btn('Shasse libre','new-hunt','btn-secondary',a)}</div>
 ${window.SD27.detail(p.id)}
 <h3>Historique</h3>
 ${his.length?his.map(c=>`<button class="visit28" data-action="edit-capture" data-id="${esc(c.id)}"><span><b>${esc(c.game)}${c.qty>1?' ×'+F(c.qty):''}</b><small>${esc([c.method,window.ShinyPlus.places30(c),c.attempts===''?'':F(c.attempts)+' essais'].filter(Boolean).join(' · '))}</small></span><small>${esc(P.datesLabel30(c))}</small>${P.icon('edit',16)}</button>`).join(''):'<p>Aucune capture de cette espèce.</p>'}
 </div>`;
 modalOpen(p.name,body)
}
window.ShinyPlus.actions.compare28=el=>{
 const d=+el.dataset.id;if(!D.speciesById.has(d))return;
 $('#look28').innerHTML=imageTag(d,el.dataset.style==='shiny','art28');
 for(const item of el.parentNode.querySelectorAll('button'))item.setAttribute('aria-pressed',String(item===el))
};

async function family(dex){const el=$('#family-results');if(!el)return;el.innerHTML='<span class="tiny">Chargement PokéAPI…</span>';try{const s=await fetch('https://pokeapi.co/api/v2/pokemon-species/'+dex+'/').then(x=>{if(!x.ok)throw Error('Espèce indisponible');return x.json()});const ev=await fetch(s.evolution_chain.url).then(x=>x.json());const tokens=[];function walk(c){const name=c.species.name;const id=Number(c.species.url.match(/\/(\d+)\/?$/)?.[1]);tokens.push({id,name});(c.evolves_to||[]).forEach(walk)}walk(ev.chain);const a=D.aggregate(),eligible=tokens.filter(x=>D.speciesById.has(x.id)),missing=eligible.filter(x=>!a.by.get(x.id)?.count);el.innerHTML='<div class="helper mb-18">Famille : '+(eligible.length-missing.length)+' / '+eligible.length+' espèces obtenues. '+missing.length+' Pokémon supplémentaires sont nécessaires pour posséder cette lignée au complet.</div><div class="pokemon-grid">'+eligible.map(x=>speciesCard(D.speciesById.get(x.id),a)).join('')+'</div>'}catch(e){el.textContent='Cette famille ne peut pas être chargée pour le moment.'}}
async function typeFilter(type){if(!type){ui.typeIds=null;render();return}try{const cached=JSON.parse(localStorage.getItem('sdx_type_'+type)||'null');let ids=cached;if(!ids){const res=await fetch('https://pokeapi.co/api/v2/type/'+type);if(!res.ok)throw Error();const data=await res.json();ids=(data.pokemon||[]).map(x=>Number(x.pokemon.url.match(/\/(\d+)\/?$/)?.[1])).filter(x=>Number.isInteger(x));localStorage.setItem('sdx_type_'+type,JSON.stringify(ids))}ui.typeIds=new Set(ids);render()}catch(e){ui.typeIds=null;toast('Types indisponibles hors ligne. Le filtre sera réessayé en connexion.',true);render()}}
function toast(text,bad=false){const el=document.createElement('div');el.className='toast'+(bad?' bad':'');el.textContent=text;$('#toast-host').querySelectorAll('.toast:not(.bad)').forEach(e=>e.remove());$('#toast-host').appendChild(el);setTimeout(()=>el.remove(),bad?5500:2800)}
function monthlyReport(){const a=D.aggregate();const now=new Date(),month=now.toISOString().slice(0,7);const caps=D.exemplars30().filter(c=>String(c.date||'').startsWith(month));const attempts=caps.reduce((s,c)=>s+(c.attempts===''?0:num(c.attempts)),0);return'SHINYDEX HAWARYOU — BILAN '+month+'\n\nCaptures du mois : '+new Set(caps.map(c=>c.id)).size+'\nShinies capturés : '+caps.reduce((s,c)=>s+num(c.qty),0)+'\nTentatives comptées : '+F(attempts)+'\n\nTOTAL COLLECTION\nEspèces : '+a.obtained+'/'+a.total+'\nExemplaires : '+a.stock+'\nTentatives historiques : '+F(a.attempts)+'\n\n'+caps.map(c=>D.speciesName(c.dex)+' — '+c.game+' — '+c.method+' — '+(c.attempts===''?'N/C':c.attempts)+' tentatives').join('\n')}
function shareCard(){const a=D.aggregate(),canvas=document.createElement('canvas');canvas.width=1200;canvas.height=630;const g=canvas.getContext('2d');let grad=g.createLinearGradient(0,0,1200,630);grad.addColorStop(0,'#101f3a');grad.addColorStop(1,'#263263');g.fillStyle=grad;g.fillRect(0,0,1200,630);g.fillStyle='#48daba';g.beginPath();g.arc(1050,80,270,0,2*Math.PI);g.fill();g.fillStyle='#20355b';g.beginPath();g.arc(1100,110,230,0,2*Math.PI);g.fill();g.fillStyle='#eff7ff';g.font='bold 48px Arial';g.fillText('✦ SHINYDEX HAWARYOU',65,105);g.font='22px Arial';g.fillStyle='#a4bad7';g.fillText('LIVING DEX NATIONAL • G1—G9',65,148);g.font='bold 112px Arial';g.fillStyle='#ffffff';g.fillText(String(a.obtained),65,315);g.font='34px Arial';g.fillStyle='#7fe6cc';g.fillText('sur '+a.total+' espèces obtenues',70,362);g.fillStyle='#172644';g.fillRect(70,410,870,28);g.fillStyle='#47d8ad';g.fillRect(70,410,870*a.percentage,28);g.font='bold 33px Arial';g.fillStyle='#fff';g.fillText((a.percentage*100).toFixed(1)+'% complété',70,488);g.font='23px Arial';g.fillStyle='#c3d2eb';g.fillText(a.stock+' shinies   •   '+F(a.attempts)+' tentatives   •   '+a.duplicated+' doublons',70,555);g.fillStyle='#a1b2cf';g.font='17px Arial';g.fillText('github.com/hawaryou/test/shiny-dex',70,602);canvas.toBlob(b=>{if(!b){toast('Export impossible',true);return}const url=URL.createObjectURL(b);const a=document.createElement('a');a.href=url;a.download='ShinyDex-hawaryou-carte.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)},'image/png')}
let huntTimers={};
function counter(id,count){const h=S.hunts.find(x=>x.id===id);if(!h)return;const before=num(h.count);h.count=Math.max(0,before+Number(count));window.ShinyPlus.trackCounter?.(h,before,h.count);h.updated=new Date().toISOString();D.saveHunt(h)}
function formData(form){return Object.fromEntries(new FormData(form).entries())}
function onSubmit(e){const form=e.target;if(!form.id)return;e.preventDefault();const v=formData(form);
if(form.id==='capture-form'){const dex=Number(v.dex);if(!dex||!v.game||!v.method){toast('Choisis Pokémon, jeu et méthode.',true);return}
if(v.attempts!==''&&(!Number.isInteger(Number(v.attempts))||Number(v.attempts)<0)){toast('Nombre de tentatives invalide.',true);return}
const existing=String(form.dataset.existing||'');const old=S.captures.find(c=>c.id===existing);
if(existing&&(!old||form.source30!==JSON.stringify([old,D.getMeta(existing)]))){toast('La fiche a changé. Rouvre-la avant de la modifier.',true);return}
const meta={nickname:v.nickname,homeBox:v.homeBox,ball:v.ball,gender:v.gender,nature:v.nature,location:v.location,ownership:v.ownership,fullOdds:v.fullOdds,photo:v.photo,favorite:!!form.querySelector('[name=favorite]:checked'),tags:v.tags,shalpha:!!form.querySelector('[name=shalpha]:checked'),marks:v.marks,ribbons:v.ribbons,size:v.size,console:v.console,saveFile:v.saveFile,origin:v.origin,level:v.level,transferred:v.transferred,details:v.details,odds:v.odds,oddsConditions:v.oddsConditions,captureTime:v.captureTime,methodDetail:v.methodDetail};
let x;try{x=existing?D.editCapture30(existing,v,meta,form.initial30):D.saveCapture({...v,dex,meta})}catch(e){toast(e.message,true);return}
D.settings({currentGame:v.game,currentMethod:v.method});const next=e.submitter?.dataset.next==='yes';modalClose();toast('Capture '+x.name+' enregistrée sur cet appareil.');if(next)captureForm();return}
if(form.id==='hunt-form'){if(!v.dex||!v.game){toast('Choisis Pokémon et jeu.',true);return}const h=D.saveHunt(v);D.logEvent('Début chasse',{refId:h.id,pokemon:D.speciesName(h.dex),value:h.count,game:h.game,method:h.method});modalClose();toast('Compteur de chasse créé');go('hunts');return}
if(form.id==='goal-form'){D.saveGoal({...v,id:form.dataset.id||undefined});modalClose();toast('Objectif enregistré');go('goals');return}
if(form.id==='wish-form'){D.saveWish(v);modalClose();toast('Pokémon ajouté à la wishlist');go('goals');return}}
function handleAction(el){const action=el.dataset.action,id=el.dataset.id;const val=el.dataset.value;
if(action&&action.startsWith('counter-')){counter(id,Math.max(1,Number(action.slice(8))||1));return}
if(action==='modal-close'){modalClose();return}
if(action&&action.startsWith('xp-')){window.ShinyPlus.action(action,el);return}
if(views[action]){go(action);return}
switch(action){
case'add':{if(!id){go('quickcapture');break}const found=S.captures.find(x=>x.id===id);captureForm(Number(id)||0,found||null);break}
case'edit-capture':captureForm(0,S.captures.find(x=>x.id===id));break;
case'detail':speciesDetail(id);break;
case'family':family(id);break;
case'new-hunt':huntForm(Number(id)||0);break;
case'counter':counter(id,el.dataset.n);break;
case'counter-5':case'counter-1':case'counter-10':counter(id,action.split('-')[1]);break;
case'hunt-finish':window.ShinyPlus.actions['v27-finish']({dataset:{k:id}});break;
case'hunt-fail':window.ShinyPlus.actions['v27-stop']({dataset:{k:id}});break;
case'new-goal':goalForm();break;case'edit-goal':goalForm(S.goals.find(g=>g.id===id));break;
case'new-wish':wishForm(Number(id)||0);break;
case'random':{const p=D.randMissing(ui.gen);if(p)speciesDetail(p.id);else toast('Aucune espèce manquante dans cette sélection !');break}
case'dex-filter':ui.filter=val;ui.page=1;render();break;
case'prev-page':ui.page=Math.max(1,ui.page-1);render();break;case'next-page':ui.page++;render();break;
case'captures-prev':ui.capturePage=Math.max(1,ui.capturePage-1);render();break;case'captures-next':ui.capturePage++;render();break;
case'theme':D.settings({theme:val});break;
case'save-settings':D.settings({username:$('#user-name')?.value?.trim()||'hawaryou',currentGame:$('#preferred-game')?.value||'',currentMethod:$('#preferred-method')?.value||'',hordeFactor:Math.max(1,Number($('#horde-factor')?.value)||5)});toast('Préférences sauvegardées');break;
case'odds':{const rate=Math.max(2,Number($('#odds-rate').value)||4096),n=Math.max(0,Number($('#odds-n').value)||0),pct=(1-Math.pow(1-1/rate,n))*100;$('#odds-result').textContent=pct.toFixed(2).replace('.',',')+' %';break}
case'export-csv':D.download('ShinyDex-hawaryou.csv',D.exportCaptureCSV(),'text/csv;charset=utf-8');break;
case'export-element':D.download('ShinyDex-Element-SH.csv',D.exportElementCSV(),'text/csv;charset=utf-8');break;
case'export-json':D.download('ShinyDex-sauvegarde-'+D.today()+'.json',JSON.stringify(D.rawBackup(),null,2),'application/json');break;
case'import':go('importreview');break;
case'monthly-report':D.download('ShinyDex-bilan-'+D.today().slice(0,7)+'.txt',monthlyReport());break;
case'share-card':shareCard();break;
case'copy-link':{if(navigator.clipboard?.writeText){navigator.clipboard.writeText(location.href).then(()=>toast('Lien copié !')).catch(()=>prompt('Copie ce lien pour le partager :',location.href))}else prompt('Copie ce lien pour le partager :',location.href);break}
}}
document.addEventListener('click',e=>{const a=e.target.closest('[data-action]');if(a){e.preventDefault();handleAction(a)}});
document.addEventListener('submit',onSubmit);
document.addEventListener('change',e=>{if(window.ShinyPlus.change(e))return;const t=e.target;if(t.name==='method'&&t.closest('#hunt-form')){const preset=window.ShinyPlus.presets?.[t.value];if(preset){const m=t.closest('form').querySelector('[name=multiplier]'),rate=t.closest('form').querySelector('[name=rate]');if(m)m.value=preset.batch||1;if(rate)rate.value=preset.rate||''}}if(t.name==='dex'&&t.closest('#capture-form')){const p=D.speciesById.get(Number(t.value));t.form.querySelector('[name=form]').innerHTML=window.ShinyPlus.opts(window.SD27.formList(t.value));const box=$('#capture-preview');if(box){box.innerHTML=p?imageTag(p.id,true)+'<div><strong>'+esc(p.name)+'</strong><p class="tiny no-margin">Sprite shiny de référence</p></div>':'<span class="preview-unknown">✦</span><div><strong>Sélectionne ton Pokémon</strong></div>'}}else if(t.id==='dex-gen'){ui.gen=Number(t.value);ui.page=1;render()}else if(t.id==='dex-type'){ui.type=t.value;ui.page=1;ui.typeIds=null;typeFilter(ui.type)}else if(t.id==='method-filter'){ui.method=t.value;ui.capturePage=1;render()}else if(t.id==='game-filter'){ui.game=t.value;ui.capturePage=1;render()}else if(t.id==='forms-filter'){ui.forms=t.value;render()}else if(t.id==='sprite-style'){D.settings({spriteStyle:t.value})}else if(t.id==='animated-toggle'){D.settings({animated:t.checked})}});
let qTimer=null;
document.addEventListener('input',e=>{if(window.ShinyPlus.input(e))return;const id=e.target.id;if(!['dex-search','capture-search','forms-search'].includes(id))return;const el=e.target,position=el.selectionStart;clearTimeout(qTimer);qTimer=setTimeout(()=>{ui.search=el.value;ui.page=1;ui.capturePage=1;render();const x=document.getElementById(id);if(x){x.focus();try{x.setSelectionRange(position,position)}catch(e){}}},165)});
document.querySelectorAll('[data-view]').forEach(x=>x.addEventListener('click',()=>go(x.dataset.view)));
$('#quick-add').addEventListener('click',()=>go('quickcapture'));
$('#global-search').addEventListener('click',()=>window.ShinyPlus.find());
$('#profile-button').addEventListener('click',()=>go('settings'));
// Les lectures automatiques attendent la fin de la saisie et ne valident aucun envoi.
function canRefresh31(){
 const active=document.activeElement;
 return D.hasDevice()&&navigator.onLine&&!document.hidden&&!modal.classList.contains('show')&&
  !document.body.dataset.focus&&ui.view!=='quickcapture'&&
  !active?.matches('input,textarea,select,[contenteditable=true]')&&!D.busy30()
}
let refreshTimer31;
function scheduleRefresh31(){
 clearTimeout(refreshTimer31);
 refreshTimer31=setTimeout(()=>{if(canRefresh31())D.refresh()},350)
}
window.addEventListener('focus',scheduleRefresh31);
window.addEventListener('pageshow',scheduleRefresh31);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)scheduleRefresh31()});
document.addEventListener('focusout',scheduleRefresh31);
setInterval(()=>{if(canRefresh31())D.refresh()},60000);
$('#refresh-collection').addEventListener('click',async()=>{
 if(!D.hasDevice()){go('settings');return toast('Associe ce navigateur pour lire ton classeur.')}
 if(!navigator.onLine)return toast('Connexion réseau indisponible.',true);
 const button=$('#refresh-collection');button.disabled=true;
 try{
  const ok=await D.refresh(true);
  if(!ok)return toast(S.lastError||'Lecture du classeur impossible.',true);
  toast(S.queue.length?'Classeur actualisé. Des modifications locales restent à vérifier.':'Collection actualisée depuis Google Sheets.');
 }finally{button.disabled=false;syncUI()}
});
$('#theme-toggle').addEventListener('click',()=>{window.ShinyPlus.keepDraft();D.settings({theme:S.settings.theme==='light'?'dark':'light'});render()});
$('#menu-toggle').addEventListener('click',()=>window.ShinyPlus.drawer(true));
$('#overlay').addEventListener('click',()=>window.ShinyPlus.drawer(false));
$('#import-file').addEventListener('change',e=>{if(e.target.files?.length){e.target.value='';toast('Utilise le nouvel assistant d’import pour vérifier les doublons avant validation.');go('importreview')}});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  if(modal.classList.contains('show'))modalClose();
  else if($('#sidebar').classList.contains('open')){window.ShinyPlus.drawer(false);$('#menu-toggle').focus()}
 }
 if(e.key==='n'&&!e.target.matches('input,textarea,select')&&(e.ctrlKey||e.metaKey)){e.preventDefault();go('quickcapture')}
});
window.ShinyDexUI={go,render,modalOpen,modalClose,toast,captureForm,huntForm,setGeneration:n=>{ui.gen=Number(n);go('pokedex')},globalCard:shareCard,speciesDetail};
D.subscribe(topic=>{
 if((topic==='sync'||topic==='online')&&!['settings','pending'].includes(ui.view)){syncUI();return}
 if(['atlas','where','locks','best','evolutions','forms','families','calendar','records','duplicates','corrections'].includes(ui.view)&&root.childElementCount&&root.contains(document.activeElement)&&document.activeElement.matches('select,input,textarea')){syncUI();return}
 if(ui.view==='quickcapture'&&root.querySelector('input,select')){syncUI();return}
 render()
});
const initial=location.hash.slice(1);ui.view=validView(initial)?initial:'dashboard';
if(initial&&!validView(initial))history.replaceState(null,'','#dashboard');
render();
if(D.hasDevice()&&navigator.onLine)D.connect();
if('serviceWorker'in navigator&&!D.inGoogle())navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
