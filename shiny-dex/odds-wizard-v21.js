/* ShinyDex · Probabilités Shiny, assistant visuel en quatre étapes. */
(()=>{'use strict';
const D=window.DexCore,S=D.state,P=window.ShinyPlus,X=window.ShinyOddsEngine,E=D.esc,F=D.fmt;
const screen={step:1,game:'',method:'',charm:false,tries:500,chain:0,combo:0,lure:false,meal:0,outbreak:'none',research:'base',power:0,checks:1,custom:0,distance:5000,ring:4};
const info=Object.fromEntries(X.MAP.map(x=>[x[0],x]));
const fmt=(n,d=2)=>Number(n).toLocaleString('fr-FR',{minimumFractionDigits:d,maximumFractionDigits:d});
const pct=p=>{const n=100*p;return fmt(n,n<.01?5:n<1?3:2)+' %'};
const link=id=>X.SOURCES[id]?'<a href="'+X.SOURCES[id][1]+'" target="_blank" rel="noopener noreferrer">'+E(X.SOURCES[id][0])+' ↗</a>':'';
const bt=(label,action,attrs='',style='btn-secondary')=>P.btn(label,action,attrs,style);
const formSelect=(id,lab,choices,value)=>'<label class="od21-label">'+lab+'<select id="'+id+'">'+P.opts(choices,String(value))+'</select></label>';
const checkbox=(id,v,title,desc)=>'<label class="od21-check"><input id="'+id+'" type="checkbox" '+(v?'checked':'')+'><span><strong>'+title+'</strong><small>'+desc+'</small></span></label>';
const stepTitles=['Choisir le jeu','Choisir la méthode','Configurer les bonus','Comprendre les chances'];
function stepper(){
 return '<nav class="od21-stepper" aria-label="Étapes du calcul">'+stepTitles.map((t,i)=>{
  const n=i+1,done=n<screen.step;
  return'<button type="button" class="od21-step '+(done?'done':n===screen.step?'active':'')+'" '+(done?'data-action="xp-od21-jump" data-n="'+n+'"':'disabled')+'><span>'+ (done?'✓':n)+'</span><strong>'+E(t)+'</strong></button>';
 }).join('')+'</nav>';
}
function pageIntro(n,title,text){
 return'<div class="od21-intro"><span class="od21-overline">ÉTAPE '+String(n).padStart(2,'0')+' / 04</span><h2>'+title+'</h2><p>'+text+'</p></div>';
}
const footer=(buttons)=>'<div class="od21-footer">'+buttons+'</div>';
function chooseGame(){
 const games=D.games.filter(g=>g.availability!=='À venir'&&X.family(g.name)!=='future');
 const recent=[...new Set([S.settings.currentGame,...S.captures.slice().reverse().map(c=>c.game),'Pokémon Écarlate','Pokémon Violet','Pokémon X','Légendes Pokémon : Arceus'].filter(g=>games.some(x=>x.name===g)))].slice(0,8);
 return pageIntro(1,'Dans quel jeu shasses-tu ?','Sélectionne la version exacte. Le taux de base et les techniques varient selon le jeu.')+
 '<section class="od21-fieldset"><div class="od21-section-label">TES JEUX ET LES PLUS POPULAIRES</div><div class="od21-game-grid">'+recent.map(g=>'<button class="od21-game" data-action="xp-od21-game" data-game="'+E(g)+'"><span>🎮</span><strong>'+E(g)+'</strong><small>Choisir ce jeu ›</small></button>').join('')+'</div></section>'+
 '<section class="od21-fieldset">'+formSelect('od21-game-select','Tous les jeux du catalogue',[['','Choisir une version…'],...games.map(g=>[g.name,g.name])],screen.game)+'<p class="od21-hint">Les jeux sans mécanique standard ou à taux variables restent accessibles en mode informatif ou avec un taux personnalisé.</p></section>'+
 (S.hunts.some(h=>h.status==='En cours'&&games.some(g=>g.name===h.game))?'<section class="od21-fieldset"><div class="od21-section-label">REPRENDRE UN COMPTEUR EXISTANT</div><div class="od21-hunt-quick">'+S.hunts.filter(h=>h.status==='En cours'&&games.some(g=>g.name===h.game)).slice(0,3).map(h=>bt(D.speciesName(h.dex)+' · '+F(h.count)+' tentatives','od21-from-hunt','data-id="'+E(h.id)+'"','btn-secondary')).join('')+'</div></section>':'');
}
function chooseMethod(){
 const methods=X.methods(X.family(screen.game));
 return pageIntro(2,'Quelle est ta technique de shasse ?','Les méthodes affichées correspondent à '+E(screen.game)+'. Choisis la situation réelle.')+
 '<div class="od21-method-grid">'+methods.map(id=>{const m=info[id];return'<button class="od21-method" data-action="xp-od21-method" data-method="'+id+'"><span class="od21-method-emoji">'+m[1]+'</span><span class="od21-method-body"><strong>'+E(m[2])+'</strong><small>'+E(m[3])+'</small></span><span class="od21-method-next">›</span></button>'}).join('')+'</div>'+
 footer(bt('← Changer de jeu','od21-back','','btn-secondary'));
}
function bonusFields(){
 const f=X.family(screen.game),m=screen.method,parts=[];
 if(X.canCharm(f)&&!['custom','go','transfer'].includes(m)&&m!=='radar'&&m!=='wormhole'){
   parts.push(checkbox('od21-charm',screen.charm,'Je possède le Charme Chroma',f==='bdsp'?'Dans les remakes Sinnoh, il ne bénéficie qu’aux œufs.':'Le bonus est pris en compte lorsqu’il fonctionne pour la méthode.'));
 }
 if(m==='radar')parts.push(formSelect('od21-chain','Longueur de chaîne Poké Radar',Array.from({length:41},(_,i)=>[String(i),i===40?'40+ · bonus maximal':String(i)]),screen.chain));
 if(m==='fishing')parts.push(formSelect('od21-chain','Nombre de pêches consécutives',Array.from({length:21},(_,i)=>[String(i),i===20?'20+ · maximum':String(i)]),Math.min(20,screen.chain)));
 if(m==='sos')parts.push(formSelect('od21-chain','Alliés déjà appelés', [['0','0 à 10'],['11','11 à 20'],['21','21 à 30'],['31','31 ou plus']],screen.chain>=31?31:screen.chain>=21?21:screen.chain>=11?11:0));
 if(f==='lg'&&['combo','overworld'].includes(m)){
  if(m==='combo')parts.push(formSelect('od21-combo','Taille du combo de captures',[['0','0 à 10'],['11','11 à 20'],['21','21 à 30'],['31','31+']],screen.combo>=31?31:screen.combo>=21?21:screen.combo>=11?11:0));
  parts.push(checkbox('od21-lure',screen.lure,'Leurre utilisé','Bonus pour les Pokémon rencontrés sous Leurre.'));
 }
 if(f==='pla')parts.push(formSelect('od21-research','Recherche Pokédex de cette espèce',[['base','Aucune amélioration'],['rank10','Recherche niveau 10'],['perfect','Recherche parfaite']],screen.research));
 if(f==='sv'&&['overworld','outbreak'].includes(m)){
  if(m==='outbreak')parts.push(formSelect('od21-outbreak','Défaites/captures dans cette apparition',[['none','Moins de 30'],['30','30 à 59'],['60','60 ou plus']],screen.outbreak));
  parts.push(formSelect('od21-meal','Puissance Éclatante du sandwich',[['0','Aucune'],['1','Niveau 1'],['2','Niveau 2'],['3','Niveau 3']],screen.meal));
 }
 if(m==='hyperspace')parts.push(formSelect('od21-power','Puissance Éclatante du beignet',[['0','Aucune'],['1','Niveau 1'],['2','Niveau 2'],['3','Niveau 3']],screen.power));
 if(m==='dynamax')parts.push(formSelect('od21-checks','Nombre de prises contrôlées dans l’expédition',[['1','1 Pokémon ciblé'],['2','2 Pokémon éligibles'],['3','3 Pokémon éligibles'],['4','4 Pokémon éligibles']],screen.checks));
 if(m==='wormhole'){
  parts.push(formSelect('od21-distance','Distance parcourue en années-lumière',[['1000','1 000 AL'],['1500','1 500 AL'],['2000','2 000 AL'],['2500','2 500 AL'],['3000','3 000 AL'],['3500','3 500 AL'],['4000','4 000 AL'],['4500','4 500 AL'],['5000','5 000 AL ou plus']],screen.distance));
  parts.push(formSelect('od21-ring','Type de brèche (anneaux lumineux)',[['1','Type 1 · sans anneau'],['2','Type 2 · un anneau'],['3','Type 3 · deux anneaux'],['4','Type 4 · anneaux et halo']],screen.ring));
 }
 if(m==='custom')parts.push('<label class="od21-label">Taux vérifié : 1 chance sur…<input id="od21-custom" type="number" min="2" max="1000000000" step="1" value="'+E(screen.custom||'')+'" placeholder="Exemple : 512" inputmode="numeric"></label>');
 return parts.length?'<section class="od21-fieldset"><h3>Ta situation en jeu</h3><div class="od21-fields">'+parts.join('')+'</div></section>':'<div class="od21-simple">✨ Pas de bonus supplémentaire à configurer pour cette technique. Passe à ton nombre de tentatives.</div>';
}
function configure(){
 return pageIntro(3,'Quels bonus utilises-tu ?','<strong>'+E(info[screen.method]?.[2]||'Méthode')+'</strong> · '+E(info[screen.method]?.[3]||'') )+
 bonusFields()+
 '<section class="od21-fieldset"><h3>Combien de tentatives simuler ?</h3><p class="od21-hint">Une tentative correspond à une vérification éligible dans le modèle choisi.</p>'+
 '<input id="od21-tries" class="od21-big-input" type="number" min="1" max="10000000" step="1" inputmode="numeric" value="'+E(screen.tries)+'" aria-label="Nombre de tentatives">'+
 '<div class="od21-presets">'+[100,500,1000,2000,5000].map(n=>'<button class="'+(screen.tries===n?'active':'')+'" data-action="xp-od21-preset" data-n="'+n+'">'+F(n)+'</button>').join('')+'</div></section>'+
 footer(bt('← Précédent','od21-back','','btn-secondary')+bt('Calculer mes chances →','od21-result','','btn-primary'));
}
function result(){
 const r=X.calculate(screen),N=screen.tries,p=r.p;
 const title=pageIntro(4,'Voici tes probabilités de shiny','Un résultat expliqué clairement, pour '+E(screen.game)+' avec '+E(info[screen.method]?.[2]||'ta méthode')+'.');
 let main='';
 if(p===null){
  main='<section class="od21-no-rate"><div>?</div><h3>Pas de taux universel fiable</h3><p>'+E(r.reason)+'</p><p>Tu peux choisir un taux personnalisé si tu disposes d’une source vérifiée pour cette situation.</p></section>';
 }else{
  const Pn=X.cumulative(p,N),denom=1/p;
  const checks=Number(screen.checks)||1;
  main='<section class="od21-odds-card"><span>CHANCE PAR '+E(r.unit.toUpperCase())+'</span><strong>≈ 1 sur '+(denom>=100?F(Math.round(denom)):fmt(denom,1))+'</strong><small>'+pct(p)+' par vérification</small></section>'+
  '<div class="od21-metrics">'+[
    ['Au moins un shiny en '+F(N)+' essais',pct(Pn)],
    ['Aucun shiny après '+F(N),pct(1-Pn)],
    ['Pour atteindre 50 % de chance',F(X.threshold(p,.5))+' essais'],
    ['Pour atteindre 90 % de chance',F(X.threshold(p,.9))+' essais']
   ].map(([label,v])=>'<div><strong>'+E(v)+'</strong><small>'+E(label)+'</small></div>').join('')+'</div>'+
  '<section class="od21-chart"><h3>Comment la probabilité évolue</h3><p>Chance d’avoir trouvé au moins un shiny si le taux reste constant :</p>'+
  [...new Set([10,100,500,1000,N])].sort((a,b)=>a-b).map(k=>'<div class="od21-chart-row"><span>'+F(k)+'</span><div role="progressbar" aria-valuenow="'+(100*X.cumulative(p,k)).toFixed(2)+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+(100*X.cumulative(p,k)).toFixed(3)+'%"></i></div><b>'+pct(X.cumulative(p,k))+'</b></div>').join('')+'</section>'+
  '<div class="od21-prob-warning">🧠 <strong>Important :</strong> même après '+F(N)+' tentatives, un shiny n’est jamais garanti. Le jeu ne te « doit » pas un shiny après le dénominateur affiché.</div>';
  if(screen.method==='dynamax'&&checks>1)main+='<div class="od21-tip">Par expédition avec '+checks+' prises éligibles indépendantes, la chance d’avoir au moins un shiny parmi elles est ≈ '+pct(X.cumulative(p,checks))+'. Cela n’équivaut pas à '+checks+' essais sur le même légendaire.</div>';
 }
 const notes=r.notes?.map(t=>'<li>'+E(t)+'</li>').join('')||'';
 const sources=[...new Set([...(r.sources||[]),'base'])].map(link).join('');
 return title+main+
 '<section class="od21-explain"><h3>💡 Comprendre les chances</h3>'+
 '<p><strong>1 chance sur N</strong> décrit une vérification. Pour calculer la chance d’avoir au moins un shiny après plusieurs vérifications indépendantes au même taux :</p>'+
 '<div class="od21-formula">P(≥ 1 shiny) = 1 − (1 − p)<sup>N</sup></div>'+
 '<p>La probabilité affichée ne comprend pas la fréquence d’apparition de l’espèce ciblée. Les rencontres shiny-lock ont une probabilité nulle même si la méthode possède un bonus.</p>'+
 (notes?'<h4>Attention aux conditions</h4><ul>'+notes+'</ul>':'')+
 '<div class="od21-sources"><strong>Sources utilisées :</strong><div>'+sources+'</div></div></section>'+
 footer(bt('← Modifier les bonus','od21-back','','btn-secondary')+bt('Nouveau calcul','od21-restart','','btn-primary'));
}
function page(){
 return P.head('Probabilités Shiny','Apprends à calculer tes chances selon le jeu, la méthode de shasse et les bonus.')+
 '<div class="od21-app"><div class="od21-top"><span class="od21-mark">✧</span><div><strong>SHINYDEX · LABO DES CHANCES</strong><small>Un parcours simple, en quatre écrans</small></div><span class="od21-count">'+screen.step+' / 4</span></div>'+
 stepper()+'<section class="od21-window">'+(screen.step===1?chooseGame():screen.step===2?chooseMethod():screen.step===3?configure():result())+'</section></div>'+
 '<p class="od21-outro">Les pourcentages sont théoriques et conditionnels à une vérification éligible. Aucune valeur ni consultation n’est envoyée à Google Sheets.</p>';
}
P.register('probabilities',page);P.labels.probabilities='Probabilités Shiny';
function choose(name){
 if(!D.games.some(g=>g.name===name)){P.toast('Choisis un jeu reconnu.',true);return}
 screen.game=name;screen.method='';screen.charm=false;screen.chain=0;screen.combo=0;screen.outbreak='none';screen.meal=0;screen.power=0;screen.step=2;P.render();
}
P.actions['od21-game']=el=>choose(el.dataset.game);
P.actions['od21-method']=el=>{const m=el.dataset.method;if(!X.methods(X.family(screen.game)).includes(m))return P.toast('Méthode non disponible ici.',true);screen.method=m;screen.step=3;P.render()};
P.actions['od21-back']=()=>{screen.step=Math.max(1,screen.step-1);P.render()};
P.actions['od21-jump']=el=>{const n=Number(el.dataset.n);if(n>=1&&n<screen.step){screen.step=n;P.render()}};
P.actions['od21-restart']=()=>{screen.step=1;screen.game='';screen.method='';screen.charm=false;screen.custom=0;P.render()};
P.actions['od21-preset']=el=>{const n=Number(el.dataset.n);if(n>=1&&n<=10000000){screen.tries=n;P.render()}};
P.actions['od21-result']=()=>{
 const t=document.querySelector('#od21-tries');
 if(t){const v=t.value.trim(),n=Number(v);if(!/^[1-9]\d*$/.test(v)||n>10000000)return P.toast('Indique entre 1 et 10 millions de tentatives.',true);screen.tries=n}
 if(screen.method==='custom'&&(!Number.isInteger(screen.custom)||screen.custom<2||screen.custom>1000000000))return P.toast('Indique un taux personnalisé valable : 1/N (N ≥ 2).',true);
 screen.step=4;P.render();
};
P.actions['od21-from-hunt']=el=>{
 const h=S.hunts.find(x=>x.id===el.dataset.id);if(!h||!D.games.some(x=>x.name===h.game))return P.toast('Jeu de la chasse inconnu.',true);
 const txt=String(h.method||'').toLowerCase();
 const candidate=txt.includes('masuda')?'masuda':txt.includes('sos')?'sos':txt.includes('safari')?'safari':txt.includes('dynamax')?'dynamax':txt.includes('reset')?'reset':txt.includes('radar')?'radar':txt.includes('horde')?'horde':txt.includes('pêche')||txt.includes('peche')?'fishing':txt.includes('apparition')?'outbreak':'wild';
 screen.game=h.game;screen.method=X.methods(X.family(h.game)).includes(candidate)?candidate:X.methods(X.family(h.game))[0];
 screen.tries=Math.max(1,Math.min(10000000,Math.floor(Number(h.count)||500)));screen.charm=false;screen.step=3;
 P.toast('Compteur repris : vérifie les bonus avant de calculer.');P.render();
};
P.changes['od21']=e=>{
 const id=e.target.id,v=e.target.value;
 if(id==='od21-game-select'&&v){choose(v);return true}
 const fields={'od21-charm':['charm','bool'],'od21-lure':['lure','bool'],'od21-chain':['chain','number'],'od21-combo':['combo','number'],'od21-research':['research','text'],'od21-outbreak':['outbreak','text'],'od21-meal':['meal','number'],'od21-power':['power','number'],'od21-checks':['checks','number'],'od21-distance':['distance','number'],'od21-ring':['ring','number']};
 if(!fields[id])return false;
 const [key,type]=fields[id];screen[key]=type==='bool'?!!e.target.checked:type==='number'?Number(v):v;return true;
};
P.inputs['od21']=e=>{
 const id=e.target.id;if(id==='od21-tries'){screen.tries=Number(e.target.value)||0;return true}
 if(id==='od21-custom'){screen.custom=Number(e.target.value);return true}
 return false;
};
window.ShinyOddsWizard={state:screen,page,choose};
})();