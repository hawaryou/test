/* Bilan annuel et célébrations des nouvelles captures. */
(()=>{
'use strict';
const D=window.DexCore,S=D.state,P=window.ShinyPlus,E=D.esc,F=D.fmt,$=s=>document.querySelector(s);
const months=['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
const short=months.map(m=>m.slice(0,3));
const valid=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&!isNaN(Date.parse(s+'T12:00:00Z'))&&new Date(s+'T12:00:00Z').toISOString().slice(0,10)===s;
const color=['#6745d9','#2876b5','#008575','#b85584','#ae6927'];
function data(year){
 const rows=[],years=new Set([D.today().slice(0,4)]),monthly=Array(12).fill(0),games=new Map(),methods=new Map(),species=new Set();
 let unknown=0,attempts=0,known=0,record=null;
 for(const c of S.captures){
  for(const [date,qty] of D.dates30(c)){
   if(!valid(date)){unknown+=qty;continue}
   years.add(date.slice(0,4));
   if(date.slice(0,4)!==year||qty<=0)continue;
   const m=+date.slice(5,7)-1;monthly[m]+=qty;species.add(+c.dex);
   games.set(c.game||'Non précisé',(games.get(c.game||'Non précisé')||0)+qty);
   methods.set(c.method||'Non précisée',(methods.get(c.method||'Non précisée')||0)+qty);
   rows.push({...c,date,qty,month:m});
   if(date===c.date&&c.attempts!==''&&c.attempts!=null&&Number.isFinite(+c.attempts)&&+c.attempts>=0){
    attempts+=+c.attempts;known++;
    if(+c.attempts>0&&(!record||+c.attempts>+record.attempts))record=c
   }
  }
 }
 const rank=m=>[...m].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'fr'));
 return {rows,years:[...years].sort().reverse(),monthly,games:rank(games),methods:rank(methods),species:species.size,total:monthly.reduce((a,b)=>a+b,0),attempts,known,record,unknown}
}
let year=[...new Set(S.captures.flatMap(c=>[...D.dates30(c).keys()].filter(valid).map(d=>d.slice(0,4))))].sort().reverse()[0]||D.today().slice(0,4),month=-1;
const mode=()=>['full','soft','off'].includes(S.settings.celebration32)?S.settings.celebration32:'full';
function rankings(title,list){
 const max=list[0]?.[1]||1;
 return '<section class="annual-panel32"><h2>'+title+'</h2>'+(list.length?list.slice(0,5).map(([label,n],i)=>
  '<div class="rank32"><div><b>'+E(label)+'</b><strong>'+F(n)+'</strong></div><i><span style="width:'+(100*n/max)+'%;background:'+color[i%5]+'"></span></i></div>').join(''):'<p>Aucune capture datée.</p>')+'</section>'
}
function view(){
 let d=data(year);const years=[...new Set([...d.years,year])].sort().reverse();
 const best=d.total?d.monthly.indexOf(Math.max(...d.monthly)):-1;
 const max=Math.max(1,...d.monthly);
 const selected=d.rows.filter(r=>r.month===month).sort((a,b)=>b.date.localeCompare(a.date));
 return P.head('Bilan annuel','Une rétrospective de tes captures shiny, à conserver ou partager.',P.link('Journal','captures','log'))+P.logNav('annual')+
 `<section class="annual-hero32"><div><span class="over32">✦ RÉTROSPECTIVE SHINYDEX</span><h2>Mon année ${E(year)}</h2><p>Les captures datées de ton journal.</p></div>
 <div class="annual-controls32"><label>Année <select id="annual-year32">${P.opts(years,year)}</select></label>
 ${P.btn('Exporter en PNG','annual-export','','btn-primary')}</div></section>
 <div class="annual-stats32">${[['Exemplaires',F(d.total)],['Espèces',F(d.species)],['Tentatives connues',F(d.attempts)],['Meilleur mois',best<0?'—':months[best]]].map(([label,n],i)=>'<div style="--ink32:'+color[i]+'"><small>'+label+'</small><strong>'+E(n)+'</strong></div>').join('')}</div>
 <section class="annual-panel32"><h2>Captures par mois</h2><p>Sélectionne un mois pour voir ses captures.</p>
 <div class="chart32">${d.monthly.map((n,i)=>`<button type="button" class="${i===month?'chosen32':''}" data-action="xp-annual-month" data-month="${i}" aria-pressed="${i===month}" aria-label="${months[i]} · ${n} exemplaires"><b>${F(n)}</b><span><i style="height:${n?Math.max(4,100*n/max):0}%"></i></span><small>${short[i]}</small></button>`).join('')}</div></section>
 ${month>=0?'<section class="annual-panel32"><div class="tools30"><h2>'+months[month]+'</h2>'+P.btn('Fermer le mois','annual-month','data-month="-1"')+'</div><div class="annual-rows32">'+(selected.length?selected.map(c=>'<button data-action="edit-capture" data-id="'+E(c.id)+'">'+P.sprite(c.dex)+'<span><b>'+E(D.speciesName(c.dex))+(c.qty>1?' ×'+F(c.qty):'')+'</b><small>'+E([P.date(c.date),c.game].filter(Boolean).join(' · '))+'</small></span></button>').join(''):'<p>Aucune capture ce mois-ci.</p>')+'</div></section>':''}
 <div class="annual-ranks32">${rankings('Jeux les plus représentés',d.games)}${rankings('Méthodes de shasse',d.methods)}</div>
 <section class="annual-panel32"><h2>Record de tentatives</h2>${d.record?'<div class="annual-record32">'+P.sprite(d.record.dex)+'<div><b>'+E(D.speciesName(d.record.dex))+'</b><p>'+F(d.record.attempts)+' tentatives · '+E(d.record.game)+'</p></div></div>':'<p>Aucun compteur renseigné pour cette année.</p>'}
 <p class="annual-note32">Les exemplaires sans date (${F(d.unknown)}) sont exclus du bilan. Les tentatives sont comptées une fois par fiche, à la date du premier exemplaire. ${F(d.known)} fiche(s) avec compteur cette année.</p></section>
 <section class="annual-panel32"><h2>Célébration des captures</h2><p>Choisis l’animation affichée après une nouvelle capture.</p>
 <div class="chips28">${[['full','Avec confettis'],['soft','Discrète'],['off','Désactivée']].map(([v,t])=>`<button data-action="xp-celebrate-mode" data-mode="${v}" aria-pressed="${mode()===v}">${t}</button>`).join('')}</div>
 ${P.btn('Aperçu de la célébration','celebrate-preview','','btn-secondary')}</section>`
}
P.register('annual',view);
P.actions['annual-month']=el=>{month=month===+el.dataset.month?-1:+el.dataset.month;P.render()};
P.changes.annual=e=>{if(e.target.id!=='annual-year32')return false;year=e.target.value;month=-1;P.render();return true};
P.actions['celebrate-mode']=el=>{D.settings({celebration32:el.dataset.mode});P.render()};
function poster(){
 const d=data(year),c=document.createElement('canvas');c.width=1200;c.height=1000;
 const g=c.getContext('2d');if(!g)throw Error('Export indisponible sur cet appareil.');
 const grad=g.createLinearGradient(0,0,1200,1000);grad.addColorStop(0,'#1c1945');grad.addColorStop(.55,'#343072');grad.addColorStop(1,'#096d76');g.fillStyle=grad;g.fillRect(0,0,1200,1000);
 const box=(x,y,w,h,r,fill)=>{g.fillStyle=fill;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
 const text=(s,x,y,size,fill='#fff',weight=500,max=1100)=>{g.fillStyle=fill;g.font=weight+' '+size+'px system-ui, sans-serif';g.fillText(String(s),x,y,max)};
 for(let i=0;i<38;i++){const x=(i*173+83)%1200,y=(i*113+27)%1000;g.fillStyle='#ffffff25';g.beginPath();g.arc(x,y,2+i%4,0,Math.PI*2);g.fill()}
 text('✦  SHINYDEX  /  RÉTROSPECTIVE',60,68,23,'#c7c3ff',700);
 text('Mon année '+year,60,145,55,'#fff',800);
 [['Exemplaires',F(d.total)],['Espèces',F(d.species)],['Tentatives',F(d.attempts)]].forEach(([l,n],i)=>{
  const x=60+i*365;box(x,185,345,120,22,'#ffffff18');text(l,x+19,220,19,'#d7d9ff',600,310);text(n,x+19,275,37,'#fff',800,310)
 });
 box(60,337,1080,350,28,'#ffffff12');text('Captures par mois',85,380,25,'#fff',700);
 const max=Math.max(1,...d.monthly);
 d.monthly.forEach((n,i)=>{const x=92+i*86,h=195*n/max;
  box(x,615-h,48,Math.max(2,h),8,i%2?'#60d8c0':'#a394ff');
  text(n,x,600-h,17,'#fff',600,60);text(short[i],x,650,16,'#dfdfff',500,70)
 });
 box(60,715,1080,205,28,'#ffffff12');text('Points forts',85,758,24,'#c7c3ff',700);
 const best=d.total?months[d.monthly.indexOf(Math.max(...d.monthly))]:'—';
 text('Jeu principal  ·  '+(d.games[0]?.[0]||'—'),85,803,23,'#fff',600,1020);
 text('Meilleur mois  ·  '+best,85,843,23,'#fff',600,1020);
 text('Record  ·  '+(d.record?D.speciesName(d.record.dex)+' · '+F(d.record.attempts)+' tentatives':'—'),85,883,23,'#fff',600,1020);
 text('ShinyDex · Bilan des captures datées',60,965,18,'#d7d9ff',500);
 return c
}
P.actions['annual-export']=()=>{
 try{poster().toBlob(b=>{if(!b)return P.toast('Export PNG impossible.',true);
  const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='ShinyDex-bilan-'+year+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(u),1500)
 },'image/png')}catch(e){P.toast(e.message,true)}
};
let host=null,timer;
function close(){clearTimeout(timer);host?.remove();host=null}
function celebrate(c,preview=false){
 if(!preview&&mode()==='off')return;
 close();host=document.createElement('aside');host.className='celebrate32';host.setAttribute('role','status');host.setAttribute('aria-live','polite');
 const full=mode()==='full'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 const name=D.speciesName(c.dex),qty=Math.max(1,+c.qty||1);
 host.innerHTML=(full?'<div class="confetti32" aria-hidden="true">'+Array.from({length:28},(_,i)=>
 '<i style="--x:'+(i*37%100)+'%;--delay:'+(i%7*.07)+'s;--turn:'+(i%2?1:-1)*260+'deg;--c:'+['#a793ff','#52d6b3','#ffc36a','#f487b4'][i%4]+'"></i>').join('')+'</div>':'')+
 '<div class="celebrate-card32"><div class="celebrate-art32">'+P.sprite(c.dex)+'</div><div><small>✦ '+(preview?'Aperçu':'Shiny enregistré')+'</small><strong>'+E(name)+(qty>1?' ×'+F(qty):'')+'</strong><span>'+E(c.game||'')+'</span></div><button type="button" aria-label="Fermer la célébration">×</button></div>';
 document.body.appendChild(host);host.querySelector('button').onclick=close;timer=setTimeout(close,6000)
}
window.addEventListener('shinydex:capture32',e=>celebrate(e.detail));
P.actions['celebrate-preview']=()=>celebrate({dex:133,game:'Pokémon X',qty:1},true);
})();
