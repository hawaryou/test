/* ShinyDex probabilities: game-aware educational engine. No network, no personal data. */
(()=>{'use strict';
const D=window.DexCore;
const MAP=[
 ['wild','🌿','Rencontres libres','Pokémon sauvage individuel'],
 ['reset','🔁','Resets','Rencontre statique autorisée shiny'],
 ['egg','🥚','Œufs classiques','Œufs sans Masuda'],
 ['masuda','🌍','Méthode Masuda','Parents de langues d’origine différentes'],
 ['horde','👥','Hordes','Cinq Pokémon par horde'],
 ['safari','🦋','Safari des Amis','Bonus propre à X et Y'],
 ['fishing','🎣','Pêche à la chaîne','Bonus progressif jusqu’à 20 prises'],
 ['radar','📡','Poké Radar','Taux par case d’herbe'],
 ['dexnav','🔎','Navidex','Recherche et chaîne, bonus aléatoires'],
 ['sos','📣','Chaînes SOS','Bonus par allié effectivement apparu'],
 ['wormhole','🌀','Ultra-Brèches','Chance des Pokémon ordinaires selon la distance et les anneaux'], 
 ['overworld','✨','Apparitions visibles','Pokémon présents sur la carte'],
 ['combo','🔗','Combo de captures','Bonus sur le prochain spawn de l’espèce enchaînée'],
 ['dynamax','⚔️','Expéditions Dynamax','Vérification en fin d’expédition'],
 ['raid','🛡️','Raids','Taux particulier et événementiel'],
 ['outbreak','🌟','Apparitions massives','Bonus selon le jeu et les paliers'],
 ['massive','🌠','Apparitions massives multiples','Bonus propre à Hisui'],
 ['underground','⛏️','Grand Souterrain','Bonus Taupiqueur : 40 points'],
 ['hyperspace','🍩','Méga-Dimension','Puissance Éclatante du beignet'],
 ['go','📱','Pokémon GO','Taux spécifiques aux espèces et événements'],
 ['transfer','📦','Transfert / jeu annexe','Probabilité liée au jeu source'],
 ['custom','✏️','Taux personnalisé','Utiliser un taux vérifié : 1 chance sur N']
];
const SOURCES={
 base:['Shiny Pokémon · Bulbapedia','https://bulbapedia.bulbagarden.net/wiki/Shiny_Pok%C3%A9mon'],
 masuda:['Masuda · Bulbapedia','https://bulbapedia.bulbagarden.net/wiki/Masuda_method'],
 safari:['Safari des Amis · Bulbapedia','https://bulbapedia.bulbagarden.net/wiki/Friend_Safari'],
 radarXY:['Poké Radar X/Y · Serebii','https://www.serebii.net/xy/pokeradar.shtml'],
 fishing:['Pêche à la chaîne · Bulbapedia','https://bulbapedia.bulbagarden.net/wiki/Fishing'],
 sos:['SOS · Serebii','https://www.serebii.net/ultrasunultramoon/sosbattles.shtml'],
 wormhole:['Ultra-Brèches · Serebii','https://www.serebii.net/ultrasunultramoon/ultrawormholes.shtml'],
 letsgo:['Let’s Go · Serebii','https://www.serebii.net/letsgopikachueevee/shinypokemon.shtml'],
 dynamax:['Expéditions Dynamax · Serebii','https://www.serebii.net/swordshield/dynamaxadventures.shtml'],
 bdsp:['DEPS · Serebii','https://www.serebii.net/brilliantdiamondshiningpearl/shinypokemon.shtml'],
 pla:['Légendes Arceus · Serebii','https://www.serebii.net/legendsarceus/shinypokemon.shtml'],
 sv:['Écarlate / Violet · Serebii','https://www.serebii.net/scarletviolet/shinypokemon.shtml'],
 za:['Légendes Z-A · Serebii','https://www.serebii.net/legendsz-a/shinypokemon.shtml'],
 dexnav:['Navidex · Serebii','https://www.serebii.net/omegarubyalphasapphire/dexnav.shtml']
};
const RADAR_BDSP=[4096,3855,3640,3449,3277,3121,2979,2849,2731,2621,2521,2427,2341,2259,2185,2114,2048,1986,1927,1872,1820,1771,1724,1680,1638,1598,1560,1524,1489,1456,1310,1285,1260,1236,1213,1192,993,799,400,200,99];
const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function family(game){
 const g=D.games.find(x=>x.name===game);if(!g)return'unknown';
 const n=normalize(game);
 if(g.availability==='À venir'||/vents|vagues|winds|waves/.test(n))return'future';
 if(/rouge \/ vert|pokemon bleu$|pokemon rouge$|pokemon jaune$/.test(n))return'g1';
 if(/pokemon (or|argent|cristal)$/.test(n))return'g2';
 if(/pokemon (rouge feu|vert feuille|emeraude|rubis|saphir)$/.test(n))return'g3';
 if(/pokemon (heartgold|soulsilver)$/.test(n))return'hgss';
 if(/pokemon (diamant|perle|platine)$/.test(n))return'g4';
 if(/pokemon (noir 2|blanc 2)$/.test(n))return'g5b';
 if(/pokemon (noir|blanc)$/.test(n))return'g5';
 if(/pokemon (x|y)$/.test(n))return'xy';
 if(/rubis omega|saphir alpha/.test(n))return'oras';
 if(/ultra-soleil|ultra-lune/.test(n))return'usum';
 if(/pokemon (soleil|lune)$/.test(n))return'sm';
 if(/let.s go/.test(n))return'lg';
 if(/pokemon (epee|bouclier)/.test(n))return'swsh';
 if(/diamant etincelant|perle scintillante/.test(n))return'bdsp';
 if(/legendes pokemon : arceus/.test(n))return'pla';
 if(/pokemon (ecarlate|violet)/.test(n))return'sv';
 if(/legendes pokemon : z-a/.test(n))return n.includes('mega-dimension')?'zaDlc':'za';
 if(/pokemon go/.test(n))return'go';
 return'unknown';
}
function methods(f){
 if(f==='g1')return['transfer','custom'];
 if(f==='g2'||f==='g3')return['wild','reset','egg','custom'];
 if(f==='g4')return['wild','reset','egg','masuda','radar','custom'];
 if(f==='hgss')return['wild','reset','egg','masuda','custom'];
 if(f==='g5'||f==='g5b')return['wild','reset','egg','masuda','custom'];
 if(f==='xy')return['wild','reset','egg','masuda','horde','safari','fishing','radar','custom'];
 if(f==='oras')return['wild','reset','egg','masuda','horde','fishing','dexnav','custom'];
 if(f==='sm')return['wild','reset','egg','masuda','sos','custom'];
 if(f==='usum')return['wild','reset','egg','masuda','sos','wormhole','custom'];
 if(f==='lg')return['overworld','combo','reset','custom'];
 if(f==='swsh')return['wild','reset','egg','masuda','dynamax','raid','custom'];
 if(f==='bdsp')return['wild','reset','egg','masuda','underground','radar','custom'];
 if(f==='pla')return['overworld','outbreak','massive','custom'];
 if(f==='sv')return['overworld','outbreak','egg','masuda','raid','reset','custom'];
 if(f==='za')return['overworld','reset','custom'];
 if(f==='zaDlc')return['overworld','hyperspace','reset','custom'];
 if(f==='go')return['go','custom'];
 return['transfer','custom'];
}
function canCharm(f){return['g5b','xy','oras','sm','usum','lg','swsh','bdsp','pla','sv','za','zaDlc'].includes(f)}
const base=f=>['g2','g3','g4','hgss','g5','g5b'].includes(f)?8192:4096;
function pRoll(b,r){return -Math.expm1(r*Math.log1p(-1/b))}
function unknown(reason,source='base'){return{p:null,reason,notes:[],sources:[source]}}
function calculate(s){
 const f=family(s.game),m=s.method,source=['base'],notes=[];
 if(!m||!methods(f).includes(m))return unknown('Sélectionne une technique disponible pour ce jeu.');
 if(m==='transfer')return unknown('Ce jeu ne propose pas de shasse classique chiffrable. Le taux dépend de la méthode d’origine.');
 if(m==='go')return unknown('Dans Pokémon GO, les taux varient selon le Pokémon, le type de rencontre et les événements. Aucun taux fixe universel.');
 if(m==='dexnav')return unknown('Le Navidex dépend du niveau de recherche, de la chaîne et de bonus aléatoires : un chiffre unique serait trompeur.','dexnav');
 if(m==='raid')return unknown('Les taux de raids varient selon le contenu et certains événements ; ils ne sont pas fixes pour toutes les rencontres.','base');
 if(m==='wormhole'){
  const dist=Number(s.distance)||1000,ring=Number(s.ring)||1;
  if(![1000,1500,2000,2500,3000,3500,4000,4500,5000].includes(dist)||![1,2,3,4].includes(ring))return unknown('Indique une distance et un type d’anneaux valides.','wormhole');
  const level=Math.min(9,Math.max(0,Math.floor(dist/500)-1));
  const percentage=ring===1?1:ring===2?1+level:ring===3?1+2*level:4*level;
  const p=percentage/100;
  return{p,denom:1/p,rolls:null,unit:'arrivée dans une Ultra-Brèche éligible',type:'table',notes:['Uniquement les Pokémon ordinaires des Ultra-Brèches. Les légendaires et Ultra-Chimères suivent d’autres règles.','Le shiny est déterminé à l’arrivée : redémarrer le combat ne change pas ce statut.','La distance et le type de brèche modifient la probabilité ; les brèches rares sont elles-mêmes difficiles à obtenir.'],sources:['wormhole']};
 }
 if(m==='custom'){
  const d=Number(s.custom);
  if(!Number.isInteger(d)||d<2||d>1000000000)return unknown('Renseigne un taux vérifié entre 1/2 et 1/1 000 000 000.');
  return{p:1/d,rolls:null,denom:d,unit:'tentative admissible',notes:['Taux fourni par toi ; vérifie qu’il s’applique bien au jeu et à la méthode choisis.'],sources:['base'],type:'custom'};
 }
 if(f==='future'||f==='unknown'||f==='g1')return unknown('Les taux de shiny pour cette combinaison ne sont pas déterminés de façon fiable.');
 if(m==='egg'&&f==='g2')return unknown('En génération II, les DV hérités font varier le taux des œufs, parfois jusqu’à 1/64 : aucun taux général ne convient.');
 const charm=!!s.charm&&canCharm(f);
 const b=base(f);let r=1,p=null,unit='Pokémon contrôlé',type='rolls';
 if(m==='radar'){
  const chain=Math.max(0,Math.min(40,Number(s.chain)||0));
  if(f==='bdsp'){p=1/RADAR_BDSP[chain];source.push('bdsp');notes.push('Probabilité par case d’herbe. Le Charme Chroma n’améliore pas le Poké Radar.');}
  else if(f==='xy'){p=1/Math.max(100,8100-200*chain);source.push('radarXY');notes.push('Dans X/Y, il s’agit de la probabilité qu’une case soit scintillante avec ce nombre d’éléments de chaîne ; ce n’est pas le taux naturel de shiny de toutes les cases.');}
  else if(f==='g4'&&(chain===0||chain===40)){p=chain===40?41/8192:1/8192;notes.push('Taux par case au palier 0 ou 40. Les paliers intermédiaires ne sont pas calculés.');}
  else return unknown('Ce palier du Poké Radar n’est pas calculé dans cette version pour éviter un taux incorrect.','base');
  unit='case d’herbe vérifiée';type='table';
 }else if(m==='dynamax'){
  p=1/(charm?100:300);unit='Pokémon vérifié à la fin de l’expédition';source.push('dynamax');type='table';
  notes.push('Taux par Pokémon capturé et contrôlé à la sélection finale, pas automatiquement par expédition.');
 }else{
  if(charm)r+=(f==='pla'||f==='za'||f==='zaDlc')?3:2;
  if(f==='bdsp'&&!['egg','masuda'].includes(m)){r=1;notes.push('Le Charme Chroma de ces remakes agit uniquement sur les œufs.');}
  if(m==='masuda'){
   source.push('masuda');
   r=(f==='g4'||f==='hgss')?5:6+(charm?2:0);
   notes.push('Les deux parents doivent être de langues d’origine différentes.');
  }else if(m==='egg'){
   if(['swsh','bdsp','sv'].includes(f))r=charm?2:1;
  }else if(m==='horde'){
   r*=5;unit='horde de 5 Pokémon';notes.push('Au moins un shiny parmi cinq Pokémon. Ce n’est pas le taux d’apparition de ton espèce ciblée.');
  }else if(m==='safari'){
   source.push('safari');r=5+(charm?2:0);
  }else if(m==='fishing'){
   source.push('fishing');r=1+2*Math.min(20,Math.max(0,Number(s.chain)||0))+(charm?2:0);
   notes.push('La chaîne de pêche augmente la probabilité jusqu’à 20 prises, puis plafonne.');
  }else if(m==='sos'){
   source.push('sos');const c=Math.max(0,Number(s.chain)||0);
   r=1+(c>=31?12:c>=21?8:c>=11?4:0)+(charm?2:0);
   notes.push('Taux par allié réellement apparu au palier choisi.');
   if(f==='sm')notes.push('Dans Soleil/Lune, le bonus SOS revient au début après 255 alliés ; cette limite a été corrigée dans Ultra-Soleil/Ultra-Lune.');
  }else if(f==='lg'&&(m==='combo'||m==='overworld')){
   source.push('letsgo');const c=Number(s.combo)||0;
   r=1+(m==='combo'?(c>=31?11:c>=21?7:c>=11?3:0):0)+(charm?2:0)+(s.lure?1:0);
   if(m==='combo')notes.push('Le bonus de combo ne s’applique qu’au prochain spawn de l’espèce enchaînée, après chaque capture.');
  }else if(f==='pla'){
   source.push('pla');
   r=1+(s.research==='perfect'?3:s.research==='rank10'?1:0)+(charm?3:0)+(m==='outbreak'?25:m==='massive'?12:0);
   notes.push('La recherche parfaite inclut le niveau 10. Les bonus d’apparitions sont calculés par Pokémon éligible.');
  }else if(f==='sv'&&(m==='overworld'||m==='outbreak')){
   source.push('sv');
   r=1+(charm?2:0)+Math.max(0,Math.min(3,Number(s.meal)||0))+
     (m==='outbreak'?(s.outbreak==='60'?2:s.outbreak==='30'?1:0):0);
   notes.push('Puissance Éclatante applicable au type visé durant 30 minutes, uniquement sur les Pokémon sauvages.');
   if(m==='outbreak')notes.push('Seuls les Pokémon battus ou capturés dans l’apparition comptent vers 30 et 60.');
  }else if(f==='zaDlc'&&m==='hyperspace'){
   source.push('za');r=1+(charm?3:0)+Math.max(0,Math.min(3,Number(s.power)||0));
   notes.push('Taux par spawn éligible en Hyperespace avec le beignet actif.');
   if(Number(s.power)===3)notes.push('Un bonus Éclatant niveau 3 peut garantir un shiny du type concerné au premier spawn de la faille : c’est un événement distinct du taux par spawn.');
  }else if(f==='za'||f==='zaDlc'){
   source.push('za');r=1+(charm?3:0);
  }else if(m==='underground'){
   source.push('bdsp');r=2;notes.push('Bonus Taupiqueur actif pendant 4 minutes après 40 points ; pas de bonus Charme.');
  }else if(m==='outbreak'||m==='massive')return unknown('Les mécaniques de cette méthode nécessitent des paramètres propres au jeu non disponibles ici.');
  if(m==='reset')notes.push('Attention : certains cadeaux ou rencontres sont shiny-lock, donc leur taux est nul.');
  if(m==='reset'&&f==='g3')notes.push('Sur Émeraude, des resets identiques peuvent donner des séquences pseudo-aléatoires corrélées.');
  p=pRoll(b,r);
 }
 if(!(p>0&&p<=1))return unknown('Cette probabilité ne peut pas être déterminée.');
 if(['sos','radar','fishing','combo','outbreak'].includes(m))
  notes.push('La probabilité cumulée suppose que ce palier reste constant pour chaque vérification ; une chaîne en cours de progression a des taux variables.');
 return{p,rolls:r,denom:1/p,unit,notes,sources:[...new Set(source)],type};
}
function cumulative(p,n){
 const x=Math.max(0,Math.min(10000000,Math.floor(Number(n)||0)));
 if(p===1)return x>0?1:0;
 return -Math.expm1(x*Math.log1p(-p));
}
const threshold=(p,t)=>p===1?1:(p>0&&p<1?Math.ceil(Math.log1p(-t)/Math.log1p(-p)):null);
window.ShinyOddsEngine={MAP,SOURCES,RADAR_BDSP,family,methods,canCharm,calculate,cumulative,threshold};
})();