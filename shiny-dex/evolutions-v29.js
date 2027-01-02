/* Le plan réserve virtuellement des doublons. Les fiches de capture ne changent jamais. */
(()=>{
'use strict';
const A=window.SD27,P=window.ShinyPlus,D=window.DexCore,S=D.state,R=window.SDEvolutions;
const {b,act,box,tag,E,F,img,name,go,render,norm}=A;
const children=new Map();
window.SDGeo.parent.forEach((p,d)=>{if(p)children.set(p,[...(children.get(p)||[]),d])});
const planKey='evolutionPlan29';
let display='available',query='',limit=12;
const persisted=()=>{const a=P.get(planKey,[]);return Array.isArray(a)?a.filter(x=>Array.isArray(x)&&x.length===2&&D.speciesById.has(+x[1])):[]};
const formCode=(d,f)=>{
 const special=({550:['Blanc'],854:['Authentique','Imitation'],1012:['Onéreuse','Imitation']})[d]||[];
 return ['Galar','Hisui','Paldea','Alola',...special].find(k=>norm(f).includes(norm(k)))||''
};
function gender(c){
 const g=norm(D.getMeta(c.id).gender||c.form);
 return g==='male'||g==='♂'?'M':g==='femelle'||g==='♀'?'F':''
}
const groups=()=>{
 const raw=A.dupes().filter(g=>children.has(g.dex)&&!g.open&&!['autre','inconnu','inconnue'].includes(norm(g.form)));
 for(const g of raw){
  g.capacity=g.n-1;g.code=formCode(g.dex,g.form);
  g.sex={M:0,F:0,unknown:0};
  g.items.forEach(c=>{g.sex[gender(c)||'unknown']+=Number(c.qty)||1});
  g.booked={M:0,F:0,all:0};
 }
 return raw
};
function choices(g){
 const options=[];
 function walk(d,code,steps,sex){
  for(const next of children.get(d)||[]){
   const rules=R[next];if(!rules)continue;
   const rule=rules[code]||(!code&&[855,1013].includes(next)?['','','Vérifie la forme et l’objet requis']:null);
   if(!rule)continue;
   const [need,out,hint]=rule;
   if(need&&sex&&need!==sex)continue;
   const path=[...steps,{d:next,hint}];
   options.push({to:next,path,need:need||sex});
   walk(next,out,path,need||sex)
  }
  // Mime Jr. peut aussi évoluer en M. Mime de Galar.
  if(d===439&&steps.length===0)walk(122,'Galar',[{d:122,hint:'M. Mime de Galar requis'}],sex);
 }
 walk(g.dex,g.code,[],'');
 return options
}
function availability(g,opt,held,planned){
 if(!g||!opt)return 'Forme ou doublon à vérifier';
 if(held.has(opt.to))return 'Déjà en stock';
 if(planned.has(opt.to))return 'Déjà dans le plan';
 if(g.booked.all>=g.capacity)return 'Dernier exemplaire protégé';
 const miss=opt.path.slice(0,-1).find(x=>!held.has(x.d)&&!planned.has(x.d));
 if(miss)return 'Prévoir d’abord '+name(miss.d);
 const usedUnknown=['M','F'].reduce((n,k)=>n+Math.max(0,g.booked[k]+(opt.need===k?1:0)-g.sex[k]),0);
 if(usedUnknown>g.sex.unknown)return opt.need==='F'?'Femelle nécessaire':'Mâle nécessaire';
 return ''
}
function state(){
 const held=new Set(S.captures.filter(A.held).map(c=>+c.dex)),stock=groups();
 const byKey=new Map(stock.map(g=>[g.key,g])),planned=new Set(),plan=[];
 for(const g of stock)g.options=choices(g);
 for(const [key,dest] of persisted()){
  const g=byKey.get(key),opt=g?.options.find(x=>x.to===+dest),reason=availability(g,opt,held,planned);
  plan.push({key,dest:+dest,g,opt,reason});
  if(reason)continue;
  planned.add(+dest);g.booked.all++;if(opt.need)g.booked[opt.need]++
 }
 for(const g of stock){
  g.options=g.options.filter(o=>!held.has(o.to));
  for(const o of g.options)o.reason=availability(g,o,held,planned);
  g.options.sort((a,b)=>Number(!!a.reason)-Number(!!b.reason)||a.path.length-b.path.length||a.to-b.to);
  g.free=g.capacity-g.booked.all;
 }
 return {stock,held,plan,planned}
}
const line=(key,x,t)=>`<button type="button" class="v27-btn ${t?'main':''}" data-action="xp-v27-evos-${t?'book':'remove'}" data-k="${E(key)}" data-next="${x}">${t?'Prévoir':'Retirer'}</button>`;
const target=(g,o)=>`<div class="option29">
 <button class="result29" data-action="detail" data-id="${o.to}">${img(o.to)}<span><b>${E(name(o.to))}</b>
 <small>${o.need?(o.need==='F'?'Femelle requise · ':'Mâle requis · '):''}${E(o.path.map(x=>(o.path.length>1?name(x.d)+' · ':'')+x.hint).join(' → '))}</small></span></button>
 ${o.reason?tag(o.reason,o.reason.includes('plan')?'green':'amber'):line(g.key,o.to,true)}
 </div>`;
const card=g=>{
 const usable=g.options.filter(o=>!o.reason),others=g.options.filter(o=>o.reason);
 return box(`<div class="v27-flex"><div class="v27-face">${img(g.dex)}<div><h2>${E(name(g.dex))}</h2><small>${E(g.form)} · ${g.n} en stock</small></div></div>${tag(g.free+' disponible'+(g.free>1?'s':''),'green')}</div>
 <div class="balance29"><span>1 à conserver</span><span>${g.booked.all} prévu${g.booked.all>1?'s':''}</span></div>
 ${usable.map(o=>target(g,o)).join('')}
 ${others.length?'<details><summary>Autres branches ('+others.length+')</summary>'+others.map(o=>target(g,o)).join('')+'</details>':''}
 <details><summary>Vérifier mes exemplaires</summary>${g.items.map(c=>`<button type="button" class="v27-line" data-action="edit-capture" data-id="${E(c.id)}"><span><strong>${E(c.game)} · ×${F(c.qty)}</strong><small>${E([D.getMeta(c.id).nickname,D.getMeta(c.id).gender||'Sexe à vérifier',P.date(c.date)].filter(Boolean).join(' · '))}</small></span>${P.icon('edit',16)}</button>`).join('')}</details>`,'evo29')
};
function planCard(r){
 const origin=+(String(r.key).split('-')[0]);
 return box(`<div class="path29">${img(origin)}${P.icon('next',20)}${img(r.dest)}</div>
 <h2>${E(name(origin))} → ${E(name(r.dest))}</h2>
 ${r.reason?'<p class="v27-warn">Réservation suspendue · '+E(r.reason)+'</p>':`<p>${E(r.g.form)} · ${r.g.n-r.g.booked.all} restant${r.g.n-r.g.booked.all>1?'s':''} après le plan.</p><small>${r.opt.need?(r.opt.need==='F'?'Femelle requise · ':'Mâle requis · '):''}${E(r.opt.path.map(x=>name(x.d)+' · '+x.hint).join(' → '))}</small>`}
 <div class="v27-actions">${line(r.key,r.dest,false)}${b('Famille','family',origin)}</div>`,'plan29')
}
const match=d=>!query||norm(name(d)).includes(norm(query))||Number(query)===d;
function view(){
 const {stock,held,planned,plan}=state();
 const any=g=>g.options.some(o=>!o.reason);
 const potential=stock.filter(any),free=potential.reduce((a,g)=>a+g.free,0);
 const show=g=>(match(g.dex)||g.options.some(o=>o.path.some(x=>match(x.d))));
 const plans=plan.filter(r=>match(r.dest)||match(String(r.key).split('-')[0]));
 const locked=[];
 for(const d of held){
  if(!children.has(d)||stock.some(g=>g.dex===d&&any(g)))continue;
  const missing=children.get(d).filter(x=>!held.has(x)&&!planned.has(x));
  if(!missing.length)continue;
  const group=stock.find(g=>g.dex===d);
  const reason=group?(group.free?'Forme ou sexe à vérifier':'Surplus déjà réservé'):'Aucun doublon libre de même forme';
  locked.push({d,missing,reason})
 }
 const list=display==='plan'?plans:display==='held'?locked.filter(x=>match(x.d)||x.missing.some(match)):potential.filter(show);
 const tabs=[['available','Possibilités',potential.length],['plan','Mon plan',plan.length],['held','À protéger',locked.length]];
 const protect=x=>box(`<div class="v27-face">${img(x.d)}<div><h2>${E(name(x.d))}</h2><small>${E(x.reason)}</small></div></div><p>Encore à obtenir dans cette famille · ${E(x.missing.map(name).join(', '))}</p><div class="v27-actions">${b('Où le shasser ?','where',x.d)}${b('Famille','family',x.d)}</div>`);
 const mixed=S.captures.filter(c=>A.held(c)&&A.mixed(c)).length;
 const empty=query?'Aucun résultat pour cette recherche.':display==='plan'?'Choisis « Prévoir » sur une évolution pour la réserver ici.':display==='held'?'Aucune autre famille à protéger.':'Aucun doublon libre avec une évolution manquante compatible.';
 return P.head('Assistant d’évolution','Complète ton Living Dex en gardant un exemplaire de chaque forme.',P.link('Mes doublons','duplicates','stack'))+P.dexNav('evolutions')+'<div class="board29"><div>'+
 box(`<div class="v27-flex"><div><h2>${F(free)} doublon${free>1?'s':''} disponible${free>1?'s':''}</h2><small>${F(planned.size)} évolution${planned.size>1?'s':''} prévue${planned.size>1?'s':''} · ${F(held.size)} espèces en stock</small></div>${tag('Plan sans modification du stock','green')}</div>
 <div class="chips28">${tabs.map(([k,t,n])=>`<button type="button" data-action="xp-v27-evos-tab" data-k="${k}" aria-pressed="${k===display}">${t} ${n}</button>`).join('')}</div>
 ${A.input('Filtrer les familles','evos-query',query,'Nom ou numéro du Pokédex')}
 <details><summary>Comment utiliser le plan ?</summary><p>Une réservation utilise un seul doublon. Le dernier exemplaire de la forme reste protégé. Les espèces déjà en stock, les fiches perdues, échangées, évoluées, les formes mélangées et les lots marqués à échanger sont écartés. Le plan est vérifié à chaque ouverture.</p><p>Les conditions sont des repères toutes versions confondues. Vérifie le sexe, la forme, le jeu et les objets de ton exemplaire. Un sexe inconnu reste à vérifier. Seule ta liste de projets est enregistrée. Après une évolution en jeu, mets à jour ton journal.</p><p>Repères d’évolution · ${A.link('PokéAPI','https://github.com/PokeAPI/pokeapi/blob/master/data/v2/csv/pokemon_evolution.csv')}</p></details>`,'choose29')+
 (mixed?'<div class="mixed29">'+P.icon('stack',20)+'<div><b>'+F(mixed)+' fiche'+(mixed>1?'s':'')+' à préciser</b><small>Les exemplaires regroupant plusieurs formes sont exclus du calcul.</small>'+P.link('Vérifier les formes','forms','right')+'</div></div>':'')+
 '</div><div>'+
 (plan.length!==planned.size?'<p class="v27-warn">Une réservation doit être vérifiée dans Mon plan. Elle ne consomme aucun doublon.</p>':'')+
 (list.length?'<div class="evos29">'+list.slice(0,limit).map(display==='plan'?planCard:display==='held'?protect:card).join('')+'</div>'+(limit<list.length?b('Voir la suite','evos-more'):''):box('<p>'+empty+'</p>'+(query?b('Tout afficher','evos-tab',display):P.link('Consulter mes familles','families','family'))))+'</div></div>'
}
act('evos-more',()=>{limit+=12;render()});
act('evos-tab',m=>{display=m;query='';limit=12;render()});
act('evos-from',k=>{query=name(+k);display=state().stock.some(g=>g.dex===+k&&g.options.some(o=>!o.reason))?'available':'held';limit=12;go('evolutions')});
act('evos-book',(k,el)=>{
 const d=+el.dataset.next,g=state().stock.find(x=>x.key===k);
 if(!g?.options.some(o=>o.to===d&&!o.reason))return P.toast('Ce doublon n’est plus disponible.',true);
 const filtered=persisted().filter(([key,id])=>key!==k||+id!==d);
 const next=[...filtered,[k,d]];if(JSON.stringify(next).length>44000)return P.toast('Le plan est trop long. Retire quelques réservations.',true);
 P.save(planKey,next);P.toast(name(d)+' ajouté au plan. Ton stock reste intact.')
});
act('evos-remove',(k,el)=>{
 P.save(planKey,persisted().filter(([key,d])=>key!==k||+d!==+el.dataset.next));
 P.toast('Réservation retirée.')
});
P.inputs.evolutions=e=>{if(e.target.id!=='v27-evos-query')return false;query=e.target.value;limit=12;A.refresh();return true};
P.labels.evolutions='Assistant d’évolution';P.register('evolutions',view);
})();
