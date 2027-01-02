/* ShinyDex Core — models, local cache, Google Apps Script bridge */
(()=>{'use strict';
const BASE=window.DEX_BASE||{species:[],forms:[],games:[]};
const SCRIPT_URL="https://script.google.com/macros/s/AKfycbw3Fr5gPtSplDg8FKNBndSy2cJiCa1uyw62lIuW-j9nRCWTLj88mx4on9nGmLAi-YzMlg/exec";
const KEY="hawaryou.shinydex.v1";
const GEN_NAMES=["","Kanto","Johto","Hoenn","Sinnoh","Unys","Kalos","Alola","Galar · Hisui","Paldea"];
const METHODS=["Rencontres libres","Masuda","Hordes","SOS","Safari des Amis","Expéditions Dynamax","Reset","Hasard","Chaîne de pêche","Poké Radar","Navidex","Raids Dynamax","Raids Téracristal","Apparitions massives","Méthode du sandwich","Œufs","Pokémon GO","Échange","Évolution","Autre"];
const POKEBALLS=["Poké Ball","Super Ball","Hyper Ball","Master Ball","Honor Ball","Luxe Ball","Sombre Ball","Filet Ball","Scuba Ball","Rapide Ball","Mémoire Ball","Safari Ball","Compét' Ball","Love Ball","Lune Ball","Rêve Ball","Masse Ball","Appât Ball","Niveau Ball","Copain Ball","Soin Ball","Faiblo Ball","Speed Ball","Chrono Ball","Bis Ball","Ultra Ball","Autre"];
const NATURES=["","Hardi","Solo","Brave","Rigide","Mauvais","Assuré","Docile","Relax","Malin","Lâche","Timide","Pressé","Sérieux","Jovial","Naïf","Modeste","Doux","Discret","Foufou","Pudique","Calme","Gentil","Malpoli","Prudent","Bizarre"];
const defaultSettings={theme:"light",spriteStyle:"official",animated:false,showMissing:true,dexLayout:"grid",pageSize:72,currentGame:"",currentMethod:"",hordeFactor:5,username:"hawaryou",shareCounts:true,starredOnly:false};
const species=BASE.species.map(([id,name,gen,region])=>({id:Number(id),name:String(name),gen:Number(gen),region:String(region)}));
const speciesById=new Map(species.map(p=>[p.id,p]));
const forms=BASE.forms.map(([id,name,form,family,nature,notes],i)=>({id:Number(id),name,form,family,nature,notes,key:`${id}-${String(form).toLowerCase()}`,index:i}));
const games=BASE.games.map(([name,gen,year,category,availability])=>({name,gen,year,category,availability}));
const blank=()=>({captures:[],hunts:[],goals:[],events:[],meta:[],wishlist:[],settings:{...defaultSettings},queue:[],extras:{},connected:false,lastSync:"",lastError:"",origin:"local"});
let state=blank();try{const raw=JSON.parse(localStorage.getItem(KEY)||"null");if(raw&&typeof raw==="object"){state={...state,...raw,settings:{...defaultSettings,...(raw.settings||{})}}}}catch(e){}
// Migration unique vers la palette claire. Les choix effectués ensuite sont conservés.
if(!state.paletteV25){if(state.settings.theme==="dark")state.settings.theme="light";state.paletteV25=true;try{localStorage.setItem(KEY,JSON.stringify({...state,connected:false}))}catch(e){}}
// Le nouveau protocole ne lit aucun ancien secret et fixe la destination côté application.
delete state.settings.scriptUrl;delete state.settings.token;state.connected=false;
/* Première ouverture sans Apps Script : recopie de la collection du Google Sheets dans le cache local.
   Ces entrées ne sont JAMAIS mises en file d'écriture; elles existent déjà dans le journal. */
const SNAPSHOT=window.DEX_SNAPSHOT||null;
function snapshotRow30(row){return {id:String(row[0]),dex:Number(row[1]),name:speciesName(Number(row[1])),game:String(row[2]||""),method:String(row[3]||""),attempts:row[4]===""?"":Number(row[4]),qty:Number(row[5]||1),charm:String(row[6]||"Inconnu"),date:String(row[7]||""),form:String(row[8]||"Standard"),notes:""}}
function initShinySnapshot(){
  if(!SNAPSHOT||!Array.isArray(SNAPSHOT.captures)||state.lastSync||state.snapshotVersion===SNAPSHOT.version)return;
  const ids=new Set(state.captures.map(x=>String(x.id||"")));
  const fingerprint=x=>[x.dex,x.game,x.method,x.attempts,x.qty,x.date,x.form].map(v=>String(v??"")).join("|");
  const fingerprints=new Set(state.captures.map(fingerprint));
  let imported=0;
  for(const row of SNAPSHOT.captures){
    if(!Array.isArray(row)||row.length<9)continue;
    const entry=snapshotRow30(row);
    if(ids.has(entry.id)||fingerprints.has(fingerprint(entry)))continue;
    state.captures.push(entry);ids.add(entry.id);fingerprints.add(fingerprint(entry));imported++;
  }
  state.snapshotVersion=SNAPSHOT.version;
  state.snapshotImported=imported;
  state.origin=state.origin==="local"?"Google Sheets — instantané public":state.origin;
  try{localStorage.setItem(KEY,JSON.stringify({...state,connected:false}))}catch(err){console.warn("Impossible de conserver la copie locale",err)}
}
initShinySnapshot();
state.extras=state.extras&&typeof state.extras==="object"?state.extras:{};
const listeners=new Set(),bus={};let inflight=false,lastFetch=0;
function emit(topic="update"){for(const fn of listeners){try{fn(topic,state)}catch(e){console.error(e)}}}
let batching=0;
function batch(fn){
  batching++;
  try{return fn()}finally{
    batching--;
    if(!batching){persist();if(hasDevice()&&navigator.onLine)flushQueue()}
  }
}
let stored30;
try{stored30=localStorage.getItem(KEY)}catch(_){}
function fresh30(){
 try{if(localStorage.getItem(KEY)===stored30)return true}catch(_){}
 hold30();state.lastError='Ce navigateur a changé dans un autre onglet ou le stockage est indisponible. Recharge la page avant de continuer.';return false
}
function store30(){
 if(!fresh30())throw Error(state.lastError);
 const json=JSON.stringify({...state,connected:false});
 try{localStorage.setItem(KEY,json);stored30=json}
 catch(_){hold30();throw Error('Espace local insuffisant. Exporte ta collection avant de réessayer.')}
}
function persist(){if(batching)return;try{store30()}catch(e){state.lastError=e.message}emit()}
window.addEventListener('storage',e=>{if((e.key===KEY||e.key===null)&&!fresh30())emit('sync')});
function subscribe(fn){listeners.add(fn);return()=>listeners.delete(fn)}
function uid(prefix="sh"){return prefix+"-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,9)}
function safeStr(v){return v==null?"":String(v)}
function esc(v){return safeStr(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function dateOnly(v){if(!v)return"";if(typeof v==="string"&&/^\d{4}-\d\d-\d\d$/.test(v))return v;try{const d=new Date(v);return isNaN(d)?"":new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}catch(e){return""}}
function today(){return dateOnly(new Date())}
function fmt(n,digits=0){return new Intl.NumberFormat("fr-FR",{maximumFractionDigits:digits}).format(Number(n)||0)}
function pct(n){return Math.max(0,Math.min(100,n))*100?Math.round(Math.max(0,Math.min(1,n))*1000)/10:0}
function speciesName(id){return speciesById.get(Number(id))?.name||("Pokémon #"+id)}
function generation(id){return speciesById.get(Number(id))?.gen||0}
function sprite(id,shiny=false,animated=false){id=Number(id);if(!Number.isInteger(id)||id<1)return"";const root="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/";if(animated)return root+"other/showdown/"+(shiny?"shiny/":"")+id+".gif";if(state.settings.spriteStyle==="pixel")return root+(shiny?"shiny/":"")+id+".png";return root+"other/home/"+(shiny?"shiny/":"")+id+".png"}
function imageFallback(el,id,shiny){if(el.dataset.fallback)return;el.dataset.fallback="1";el.src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/"+(shiny?"shiny/":"")+Number(id)+".png"}
function captureMap(){const m=new Map();for(const c of state.captures){const n=Number(c.dex);if(!Number.isInteger(n)||n<1)continue;let old=m.get(n);if(!old){old={count:0,owned:0,list:[]};m.set(n,old)}old.count+=Math.max(0,Number(c.qty)||0);let meta=state.meta.find(x=>x.id===c.id);if(!meta||!["Échangé","Évolué","Perdu"].includes(meta.ownership))old.owned+=Math.max(0,Number(c.qty)||0);old.list.push(c)}return m}
function aggregate(){const by=captureMap(),total=species.length||1025;let obtained=0,possessed=0,stock=0,duplicated=0,hasAttempts=0,attempts=0;
for(const [k,v] of by){if(v.count>0)obtained++;if(v.owned>0)possessed++;stock+=v.count;duplicated+=Math.max(0,v.owned-1)}
const method=new Map(),game=new Map(),year=new Map(),gen=Array.from({length:9},(_,i)=>({gen:i+1,name:GEN_NAMES[i+1],total:species.filter(p=>p.gen===i+1).length,owned:0,attempts:0,captures:0}));
for(const [id,v] of by){let p=speciesById.get(id);if(p&&v.count>0)gen[p.gen-1].owned++}
let record=null;
for(const c of state.captures){let q=Math.max(1,Number(c.qty)||1),value=Number(c.attempts),valid=c.attempts!==""&&c.attempts!=null&&Number.isFinite(value),m=c.method||"Non précisée",g=c.game||"Non précisé";
for(const [map,key] of [[method,m],[game,g]]){let a=map.get(key)||{label:key,catches:0,qty:0,attempts:0,withCount:0,values:[]};a.catches++;a.qty+=q;if(valid){a.attempts+=value;a.withCount++;a.values.push(value)}map.set(key,a)}
if(valid){hasAttempts++;attempts+=value;if(!record||value>record.attempts)record={...c,attempts:value}}
if(Number(c.dex)){let index=generation(c.dex)-1;if(index>=0&&index<9){gen[index].captures++;if(valid)gen[index].attempts+=value}}
const counted=new Set();
for(const [date,number] of dates30(c)){
 const y=date.slice(0,4);if(!/^\d{4}$/.test(y))continue;
 const d=year.get(y)||{year:y,catches:0,qty:0,attempts:0};
 if(!counted.has(y))d.catches++;
 counted.add(y);d.qty+=number;if(valid&&date===c.date)d.attempts+=value;year.set(y,d)
}}
function finish(m){return Array.from(m.values()).map(v=>{const sorted=[...v.values].sort((a,b)=>a-b);const med=sorted.length?(sorted.length%2?sorted[(sorted.length-1)/2]:(sorted[sorted.length/2-1]+sorted[sorted.length/2])/2):null;return {...v,avg:v.withCount?v.attempts/v.withCount:null,median:med,min:sorted.length?sorted[0]:null,max:sorted.length?sorted.at(-1):null}}).sort((a,b)=>b.catches-a.catches)}
return {total,obtained,possessed,stock,duplicated,missing:total-obtained,percentage:obtained/total,attempts,hasAttempts,missingAttempts:state.captures.length-hasAttempts,average:hasAttempts?attempts/hasAttempts:null,record,by,method:finish(method),game:finish(game),year:Array.from(year.values()).sort((a,b)=>a.year.localeCompare(b.year)),gen};
}
function getMeta(id){return state.meta.find(x=>String(x.id)===String(id))||{}}
function isConnected(){return !!state.connected}
function settings(patch){state.settings={...state.settings,...patch};persist()}
function setLocal(part,data){state[part]=data;persist()}
// Une autorisation d’envoi n’existe que dans cet onglet et que pour l’opération revue.
let allowed30=new WeakSet();
const parts30={capture:'captures',meta:'meta',hunt:'hunts',goal:'goals',event:'events',wish:'wishlist'};
const copy30=v=>v==null?null:JSON.parse(JSON.stringify(v));
const field30=t=>t==='wish'?'dex':t==='extra'?'key':'id';
const same30=(t,x,y)=>String(x[field30(t)])===String(y[field30(t)]);
function current30(t,d){
 if(t==='extra')return state.extras[d.key]??null;
 return state[parts30[t]]?.find(x=>same30(t,x,d))||null
}
function replace30(t,d,item){
 if(t==='extra'){
  if(item==null)delete state.extras[d.key];else state.extras[d.key]=item;
  return
 }
 const list=state[parts30[t]];if(!list)return;
 const i=list.findIndex(x=>same30(t,x,d));
 if(item==null){if(i>=0)list.splice(i,1);return}
 if(i>=0)list[i]=item;
 else if(t==='capture'||t==='event')list.unshift(item);
 else list.push(item)
}
function overlay30(t,d){
 const entry=t==='extra'?d.value:{...current30(t,d),...d,...(t==='capture'?{unsynced:true}:{})};
 replace30(t,d,entry)
}
const copyKey30=id=>'copies30.'+id;
function details30(c,n=1){
 const info=n>1?state.extras[copyKey30(c.id)]?.[n]:null;
 return {date:info?.date??dateOnly(c.date),location:info?.location??String(getMeta(c.id).location||'')}
}
function dates30(c){
 const dates=new Map(),parts=state.extras[copyKey30(c.id)]||{};
 const q=Number(c.qty)||1;
 dates.set(c.date||'',q);
 for(const [i,row] of Object.entries(parts)){
  if(+i<2||+i>q||row.date==null||row.date===c.date)continue;
  dates.set(c.date||'',dates.get(c.date||'')-1);
  dates.set(row.date,(dates.get(row.date)||0)+1)
 }
 return dates
}
function exemplars30(){
 const all=[];
 for(const c of state.captures){
  for(let n=1;n<=Math.min(999,Number(c.qty)||1);n++){
   all.push({...c,...details30(c,n),qty:1,number:n,total:c.qty,attempts:n===1?c.attempts:''})
  }
 }
 return all
}
// La première fiche reste dans le journal. Seules les différences sont stockées dans Organisation.
function copies30(c,edits){
 const base={...details30(c),...edits[1]},value={};
 for(let i=2;i<=c.qty;i++){
  const row={...details30(c,i),...edits[i]},diff={};
  for(const key of ['date','location'])if(row[key]!==base[key])diff[key]=row[key];
  if(Object.keys(diff).length)value[i]=diff
 }
 return value
}
function rebase30(op){
 const {type:t,data:d,patch30:p}=op,old=current30(t,d);
 op.before30=copy30(old);
 delete op.block30;
 if(p){
  const c=current30('capture',{id:p.id});
  if(!c||Number(c.dex)!==p.dex||Number(c.qty)!==p.qty){
   op.block30='Fiche absente ou modifiée dans Google Sheets. Retire cette correction et vérifie la capture.';
   return
  }
  if(p.edits){
   d.value=copies30(c,p.edits);
   if(JSON.stringify(d.value).length>45000)op.block30='Trop de détails sur cette fiche.';
  }else{
   op.data={...old,id:p.id,...Object.fromEntries(p.fields.map(k=>[k,d[k]]))};
   delete op.data.unsynced
   if(t==='capture'&&!op.data.date){
    op.block30='Cette modification nécessite une date de capture. Retire-la puis vérifie la fiche.';
    return
   }
  }
 }
 overlay30(t,op.data)
}
function imports30(){
 return state.captures.filter(c=>c.unsynced&&!state.queue.some(o=>o.type==='capture'&&same30('capture',c,o.data)))
}
function listFromServer(data){
 if(!data||!Array.isArray(data.captures))throw Error("Réponse Google Sheets invalide.");
 const imports=imports30();
 state.captures=data.captures.map(x=>({...x,qty:Number(x.qty)||1,dex:Number(x.dex)||0}));
 for(const c of imports)if(!current30('capture',c))state.captures.push(c);
 if(data.extras&&typeof data.extras==='object'){
  // Les réglages propres au navigateur restent locaux. Un ajout en attente n’est jamais sa propre sauvegarde.
  for(const o of state.queue)if(o.type==='extra')delete state.extras[o.data.key];
  Object.assign(state.extras,data.extras)
 }
 state.remoteHunts=data.hunts.map(x=>({...x}));
 for(const part of ['hunts','goals','events','meta','wishlist'])state[part]=data[part].map(x=>({...x}));
 for(const op of state.queue)rebase30(op);
 state.connected=true;state.origin="Google Sheets";state.lastSync=new Date().toISOString();state.lastError="";persist()
}
function hold30(){allowed30=new WeakSet()}
function waiting30(){return state.queue.some(q=>!allowed30.has(q))}
function busy30(){return !!(syncPromise||flushPromise||inflight||link.busy)}
function groups30(){
 const groups=new Map(),hunts=new Set();
 for(const {data:d,type:t} of state.queue){
  if(t==='hunt')hunts.add(String(d.id));
  if(t==='extra'&&d.key.startsWith('hunt27.'))hunts.add(d.key.slice(7));
  if(t==='extra'&&d.key.startsWith('phase29.'))hunts.add(d.key.slice(8).replace(/\.\d+$/,''))
 }
 const groupKey=(t,d)=>{
  if(t==='hunt'||(t==='event'&&hunts.has(d.refId)))return 'hunt:'+(t==='hunt'?d.id:d.refId);
  if(t==='extra'&&d.key.startsWith('hunt27.'))return 'hunt:'+d.key.slice(7);
  if(t==='extra'&&d.key.startsWith('phase29.'))return 'hunt:'+d.key.slice(8).replace(/\.\d+$/,'');
  if(t==='meta'||t==='capture'||t==='local'||(t==='extra'&&d.key.startsWith('copies30.'))){
   const id=String(t==='extra'?d.key.slice(9):d.id),h=id.replace(/^SH-/,'').replace(/-P\d+$/,'');
   return id.startsWith('SH-')&&hunts.has(h)?'hunt:'+h:'capture:'+id
  }
  return t+':'+d[field30(t)]
 };
 const add=op=>{
  const id=groupKey(op.type,op.data);
  if(!groups.has(id))groups.set(id,{id,ops:[]});
  groups.get(id).ops.push(op)
 };
 state.queue.forEach(add);
 for(const c of imports30())add({type:'local',data:c,actionId:'local:'+c.id});
 return [...groups.values()]
}
function reviewToken30(){
 return JSON.stringify([state.queue,imports30(),state.lastSync,hasDevice()])
}
function reviewCheck30(token){
 if(busy30())throw Error('Une synchronisation est en cours. Attends sa fin.');
 if(!fresh30())throw Error(state.lastError);
 if(token!==reviewToken30())throw Error('La liste a changé. Vérifie-la à nouveau.')
}
function previous30(op){
 if('before30' in op)return op.before30;
 if(op.type==='capture'){
  const row=SNAPSHOT?.captures?.find(r=>String(r[0])===String(op.data.id));
  if(row)return snapshotRow30(row)
 }
 if(op.type==='hunt')return state.remoteHunts?.find(x=>x.id===op.data.id)||null;
 return null
}
function discard30(ids,token){
 reviewCheck30(token);
 const ops=groups30().filter(g=>ids.includes(g.id)).flatMap(g=>g.ops);
 if(!ops.length)throw Error('Sélectionne les données à retirer.');
 const removed=new Set(ops),backup=JSON.stringify(state);
 // Retrait strictement local, sans appel au connecteur, même si d’autres éléments restent en attente.
 try{createBackup('Avant retrait des données en attente',true)}catch(_){throw Error('Espace insuffisant pour la copie de sécurité. Rien n’a été retiré. Libère de l’espace ou exporte tes données avant de réessayer.')}
 try{
  for(const op of ops.reverse()){
   if(op.type==='local')replace30('capture',op.data,null);
   else replace30(op.type,op.data,copy30(previous30(op)))
  }
  state.queue=state.queue.filter(op=>!removed.has(op));
  hold30();
  if(state.connected)state.lastError='';
  link.error='';link.notice='';
  store30();
 }catch(e){Object.assign(state,JSON.parse(backup));throw e}
 emit()
}
async function approve30(token){
 reviewCheck30(token);
 if(!deviceKey||!navigator.onLine||!state.connected)throw Error('Relis le classeur avant de confirmer l’envoi.');
 if(state.queue.some(op=>op.block30))throw Error('Retire les corrections en conflit avant de continuer.');
 if(!state.queue.length)return false;
 state.queue.forEach(op=>allowed30.add(op));
 return flushQueue()
}

// Association à partir du menu privé du classeur. La clé reste hors des sauvegardes.
const DEVICE_KEY=KEY+".device26";
const link={pending:null,remember:false,busy:"",notice:"",error:"",verified:"",lastRead:null,checked:""};
let remoteStamp31="";
let deviceKey="",pendingKey="",syncPromise=null,flushPromise=null;
try{
  const saved=localStorage.getItem(DEVICE_KEY);
  if(/^[a-f0-9]{64}$/.test(saved||"")){deviceKey=saved;link.remember=true}
}catch(_){}
function hasDevice(){return !!deviceKey}
function forgetKey(){
  hold30();deviceKey="";state.connected=false;link.remember=false;link.verified="";link.lastRead=null;link.checked="";remoteStamp31="";
  try{localStorage.removeItem(DEVICE_KEY)}catch(_){}
}
function inGoogle(){return false}
function hex(bytes){return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,"0")).join("")}
async function request(action,args={},key=deviceKey){
  if(!navigator.onLine)throw Error("Hors ligne. Les modifications restent sur cet appareil.");
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),45000);
  try{
    const body=JSON.stringify({...args,action,...(key?{token:key}:{})});
    const response=await fetch(SCRIPT_URL,{method:"POST",body,headers:{"Content-Type":"text/plain;charset=UTF-8"},
      redirect:"follow",credentials:"omit",cache:"no-store",referrerPolicy:"no-referrer",signal:controller.signal});
    if(!response.ok)throw Error("Google Apps Script a répondu avec le code "+response.status+".");
    let result;
    try{result=await response.json()}catch(_){throw Error("Réponse Google invalide. Vérifie le déploiement.")}
    if(result?.ok!==true){
      const err=Error(result?.error||"Google n’a pas confirmé cette opération.");
      err.code=result?.code;err.serverState=result?.state;
      if(err.code==="AUTH"&&key===deviceKey&&deviceKey)forgetKey();
      throw err;
    }
    return result;
  }catch(e){
    if(e.name==="AbortError")throw Error("Délai dépassé. La synchronisation pourra être relancée.");
    if(e instanceof TypeError)throw Error("Impossible de joindre Google. Vérifie le réseau puis réessaie.");
    throw e;
  }finally{clearTimeout(timer)}
}
async function probe(){
  const v=await request("health",{},"");
  if(v.service!=="ShinyDex"||v.version!=="26")throw Error("Version de l’API incompatible.");
  return v;
}
async function beginPair(remember=false){
  if(deviceKey)throw Error("Cet appareil est déjà associé.");
  const key=hex(crypto.getRandomValues(new Uint8Array(32)));
  const proof=hex(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(key)));
  const v=await request("pair",{proof,remember},"");
  if(!/^[A-F0-9]{12}$/.test(v.id||""))throw Error("Demande invalide.");
  pendingKey=key;link.pending={id:v.id,expires:v.expires,remember};
}
function cancelPair(){pendingKey="";link.pending=null}
function stamp31(data){
  return JSON.stringify(["captures","meta","hunts","goals","events","wishlist","extras"].map(k=>data?.[k]??null));
}
function applyRemote(data){
  if(!Array.isArray(data?.captures)||data.source!=="Google Sheets"||!["meta","hunts","goals","events","wishlist"].every(k=>Array.isArray(data[k])))throw Error("Réponse incomplète. Copie locale conservée.");
  if(!data.captures.length&&state.captures.some(c=>!c.unsynced))throw Error("Le journal Google paraît vide. Copie locale conservée.");
  if(!state.linkBackup26&&state.captures.length){
    try{createBackup("Avant la première synchronisation");state.linkBackup26=true}
    catch(_){throw Error("Espace local insuffisant pour la copie de sécurité. Exporte ta collection avant de réessayer.")}
  }
  link.lastRead={entries:data.captures.length,stock:data.captures.reduce((n,c)=>n+(Number(c.qty)||1),0)};
  listFromServer(data);remoteStamp31=stamp31(data);link.checked=new Date().toISOString();
}
async function finishPair(){
  if(!link.pending||!pendingKey)throw Error("Lance d’abord l’association.");
  let data;
  try{data=await request("bootstrap",{},pendingKey)}
  catch(e){if(e.code==="AUTH")throw Error("Validation manquante. Vérifie le numéro dans le menu Shiny Dex du classeur, puis réessaie.");throw e}
  hold30();applyRemote(data);
  deviceKey=pendingKey;
  if(link.pending.remember)try{localStorage.setItem(DEVICE_KEY,deviceKey);link.remember=true}catch(_){}
  cancelPair();emit("sync");
}
async function disconnect(){
  if(flushPromise||syncPromise)throw Error("Attends la fin de la synchronisation.");
  if(deviceKey)await request("disconnect");
  forgetKey();cancelPair();state.lastError="";persist();
}
async function diagnose(){
  const id=uid("check");
  const ack=await request("push",{type:"diagnostic",actionId:id,data:{}});
  if(ack.state!=="ok")throw Error("Écriture non confirmée.");
  const proof=await request("status",{id});
  if(proof.state!=="ok"||JSON.parse(proof.result||"{}").verified!==true)throw Error("Relecture non confirmée.");
  link.verified=new Date().toISOString();
}
function connect(quiet=false){
  if(syncPromise)return syncPromise;
  if(!hasDevice())return Promise.resolve(false);
  lastFetch=Date.now();
  syncPromise=(async()=>{
    try{
      if(flushPromise)await flushPromise;
      const data=await request("bootstrap");
      // Une lecture inchangée ne réécrit pas le stockage et ne redessine pas les formulaires.
      if(quiet&&state.connected&&remoteStamp31&&stamp31(data)===remoteStamp31){
        link.checked=new Date().toISOString();return true
      }
      hold30();applyRemote(data);
      return state.connected;
    }catch(e){state.connected=false;state.lastError=e.message;persist();return false}
  })().finally(()=>{syncPromise=null;emit("sync")});
  return syncPromise;
}
async function refresh(force=false){
  if(!hasDevice()||!navigator.onLine)return false;
  if(!force&&Date.now()-lastFetch<25000)return false;
  return connect(!force)
}
function recordLocal(type,data,patch30){
 const auto=hasDevice()&&navigator.onLine&&state.connected&&!waiting30()&&!state.reviewAll30&&!syncPromise&&!link.busy;
 let action=null;
 if((type==='hunt'||type==='extra')&&!patch30){
  for(let i=state.queue.length-1;i>=0;i--){
   const op=state.queue[i];
   if(op.type!==type||!same30(type,data,op.data))continue;
   if(!op.attempted&&!op.patch30&&!(inflight&&i===0)){
    action=op;op.data=type==='hunt'?{...data,revision:Number(op.data?.revision??data.revision)||0}:data;
    op.created=Date.now()
   }
   break
  }
 }
 if(!action){
  action={actionId:uid("op"),type,data,created:Date.now(),attempted:0,before30:copy30(current30(type,data)),patch30};
  state.queue.push(action)
 }
 if(auto)allowed30.add(action);else allowed30.delete(action);
 overlay30(type,action.data);
 persist();if(!batching&&hasDevice()&&navigator.onLine)flushQueue();return action.actionId
}
function validateDate30(value){
 const d=new Date(value+'T12:00:00Z');
 if(!value||!/^\d{4}-\d\d-\d\d$/.test(value)||isNaN(d)||d.toISOString().slice(0,10)!==value||value>today())throw Error('Indique une date de capture valide, au plus tard aujourd’hui.')
}
function plan30(id,edits,fields={},metaFields={}){
 const c=current30('capture',{id});
 if(!c)throw Error('La capture n’est plus disponible. Recharge la liste.');
 const p={id:c.id,dex:+c.dex,qty:+c.qty},ops=[];
 for(const [n,row] of Object.entries(edits)){
  if(!Number.isInteger(+n)||+n<1||+n>p.qty)throw Error('Le nombre d’exemplaires a changé.');
  if('date'in row)validateDate30(row.date);
  if('location'in row&&row.location.length>240)throw Error('Le lieu est limité à 240 caractères.')
 }
 if(p.qty>1&&Object.keys(edits).length){
  const key=copyKey30(c.id),value=copies30(c,edits);
  if(JSON.stringify(value).length>45000)throw Error('Trop de détails sur cette fiche pour Google Sheets.');
  // Même une carte vide protège les autres exemplaires lors d’une relecture après travail hors ligne.
  ops.push(['extra',{key,value,updated:new Date().toISOString()},{...p,edits}])
 }
 const first=edits[1]||{};
 if('date'in first)fields.date=first.date;
 if('location'in first)metaFields.location=first.location;
 if(Object.keys(fields).length){
  const next={...c,...fields};delete next.unsynced;
  if(!next.date)throw Error('Renseigne la date pour modifier la fiche principale. Le lieu seul peut être enregistré sans date.');
  if(fields.dex)next.name=speciesName(fields.dex);
  ops.push(['capture',next,{...p,fields:Object.keys(fields)}])
 }
 if(Object.keys(metaFields).length){
  const next={...getMeta(c.id),id:c.id,...metaFields};
  ops.push(['meta',next,{...p,dex:Number(fields.dex??c.dex),qty:Number(fields.qty??c.qty),fields:Object.keys(metaFields)}])
 }
 return ops
}
function applyPlans30(ops){
 if(!ops.length)return;
 if(!fresh30())throw Error(state.lastError);
 const previous=JSON.stringify(state);
 try{
  batching++;
  for(const args of ops)recordLocal(...args);
  store30()
 }catch(e){hold30();Object.assign(state,JSON.parse(previous));throw e}
 finally{batching--}
 emit();
 if(hasDevice()&&navigator.onLine)flushQueue()
}
function saveDetails30(changes){
 const grouped=new Map();
 for(const {id,n,values,original,dex,qty} of changes){
  const c=current30('capture',{id});
  if(!c||+c.dex!==+dex||+c.qty!==+qty)throw Error('Une fiche a changé. Vérifie les exemplaires avant de continuer.');
  if(!grouped.has(id))grouped.set(id,{});
  const now=details30(c,n),row={};
  for(const k of ['date','location']){
   if(!(k in values)||values[k]===now[k])continue;
   if(now[k]!==original[k])throw Error(speciesName(dex)+' a changé depuis la saisie. Annule tes modifications et vérifie la fiche.');
   row[k]=values[k]
  }
  if(Object.keys(row).length)grouped.get(id)[n]=row
 }
 applyPlans30([...grouped].flatMap(([id,edits])=>plan30(id,edits)))
}
function editCapture30(id,values,meta,initial){
 const fields={},details={},edit={};
 for(const k of ['dex','method','game','form','charm','attempts','qty','notes','date']){
  if(String(values[k]??'')===String(initial[k]??''))continue;
  if(k==='date')edit.date=values.date;
  else fields[k]=['dex','qty','attempts'].includes(k)&&values[k]!==''?Number(values[k]):values[k]
 }
 for(const [key,value] of Object.entries(meta)){
  if(key==='id'||!(key in initial)&&typeof value!=='boolean')continue;
  if(typeof value==='boolean'?!!initial[key]===value:String(value??'')===String(initial[key]??''))continue;
  if(key==='location')edit.location=value.trim();
  else details[key]=value
 }
 const c=current30('capture',{id});
 if(fields.qty&&fields.qty<c?.qty&&Object.keys(state.extras[copyKey30(id)]||{}).some(i=>+i>fields.qty))throw Error('Certains exemplaires ont leurs propres dates ou lieux. Vérifie-les avant de réduire la quantité.');
 applyPlans30(plan30(id,Object.keys(edit).length?{1:edit}:{},fields,details));
 return current30('capture',{id})
}

async function send(op){
  if(op.type==="capture"&&!op.data.date)throw Error("Vérifie la date de cette capture avant de l’envoyer.");
  const res=await request("push",{actionId:op.actionId,type:op.type,data:op.data});
  if(res.state!=="ok")throw Error("Envoi non confirmé. L’opération est conservée.");
  const result=typeof res.result==="string"?JSON.parse(res.result):res.result;
  if(!result||!Number.isInteger(result.sheetRow)||result.sheetRow<2)throw Error("Ligne Google non confirmée.");
  return result;
}
function flushQueue(fromSync=false){
  if(flushPromise)return flushPromise;
  if(!fromSync&&syncPromise)return syncPromise;
  if(!deviceKey||!state.connected||!navigator.onLine||!state.queue.length||!allowed30.has(state.queue[0])||!fresh30())return Promise.resolve(false);
  inflight=true;
  flushPromise=(async()=>{
    while(state.queue.length){
      const op=state.queue[0];
      if(!allowed30.has(op)||op.block30||!fresh30())return false;
      try{
        op.attempted=(op.attempted||0)+1;
        persist();
        if(!allowed30.has(op)||!fresh30())return false;
        const result=await send(op);
        remoteStamp31="";
        if(state.queue[0]!==op)throw Error("La file locale a changé. Vérifie la dernière opération.");
        state.queue.shift();
        if(op.type==="hunt"&&result.revision){
          const h=state.hunts.find(x=>x.id===op.data.id);
          if(h)h.revision=result.revision;
          for(const next of state.queue.filter(q=>q.type==="hunt"&&q.data.id===op.data.id)){
            next.data.revision=result.revision;
            if(next.before30)next.before30.revision=result.revision
          }
        }
        if(op.type==="capture"){
          const next=state.queue.find(q=>q.type==="capture"&&q.data.id===op.data.id);
          // La valeur précédant l’opération suivante est maintenant confirmée.
          if(next?.before30)delete next.before30.unsynced;
          if(!next){const x=state.captures.find(c=>c.id===op.data.id);if(x)delete x.unsynced}
        }
        state.lastSync=new Date().toISOString();state.connected=true;state.lastError="";persist();
      }catch(e){
        hold30();state.connected=false;
        state.lastError=e.message;op.lastError=e.message;
        persist();return false;
      }
    }
    return true;
  })().finally(()=>{inflight=false;flushPromise=null;emit("sync")});
  return flushPromise;
}
function latestCounter(id){return state.hunts.find(h=>h.id===id)}
function saveCapture(data){const id=data.id||uid("SH");const x={id,dex:Number(data.dex),name:speciesName(data.dex),game:safeStr(data.game),method:safeStr(data.method),attempts:data.attempts===""||data.attempts==null?"":Number(data.attempts),qty:Math.max(1,Number(data.qty)||1),charm:data.charm||"Inconnu",date:data.date||today(),form:data.form||"Standard",notes:data.notes||""};recordLocal("capture",x);
if(data.meta){const extra={id,...data.meta,updated:today()};recordLocal("meta",extra)}
window.dispatchEvent?.(new CustomEvent("shinydex:capture32",{detail:x}));return x}
function saveHunt(hunt){const h={...hunt,id:hunt.id||uid("hunt"),dex:Number(hunt.dex),game:hunt.game||"",method:hunt.method||"Rencontres libres",count:Math.max(0,Number(hunt.count)||0),multiplier:Math.max(1,Number(hunt.multiplier)||1),started:hunt.started||new Date().toISOString(),status:hunt.status||"En cours",notes:hunt.notes||"",form:hunt.form||"Standard",rate:hunt.rate||"",updated:new Date().toISOString()};recordLocal("hunt",h);return h}
function saveGoal(x){const g={id:x.id||uid("goal"),title:x.title||"Objectif",type:x.type||"custom",target:Math.max(1,Number(x.target)||1),current:Math.max(0,Number(x.current)||0),deadline:x.deadline||"",status:x.status||"En cours",notes:x.notes||"",updated:new Date().toISOString()};recordLocal("goal",g);return g}
function saveWish(x){recordLocal("wish",{dex:Number(x.dex),priority:x.priority||"Normal",game:x.game||"",method:x.method||"",notes:x.notes||"",date:today()})}
function logEvent(category,detail={}){recordLocal("event",{id:uid("event"),date:new Date().toISOString(),category,...detail})}
function randMissing(genFilter=0){const owned=aggregate().by;const choices=species.filter(p=>(!genFilter||p.gen===Number(genFilter))&&!owned.has(p.id));return choices[Math.floor(Math.random()*choices.length)]||null}
function achievements(){const a=aggregate();const items=[["✨","Premier éclat","Capturer un shiny",a.obtained>=1],["💎","Collectionneur","100 espèces shiny",a.obtained>=100],["👑","Légende chromatique","250 espèces shiny",a.obtained>=250],["🌈","Maître chromatique","500 espèces shiny",a.obtained>=500],["🏆","Living Dex ultime","1025 espèces",a.obtained>=1025],["🛡️","Patience infinie","10 000 tentatives sur une chasse",(a.record?.attempts||0)>=10000],["🎮","Explorateur","5 jeux représentés",a.game.length>=5],["🧬","Amoureux des formes","10 formes spéciales",state.captures.filter(c=>c.form&&c.form!=="Standard").length>=10],["⚡","Chasseur acharné","100 000 tentatives enregistrées",a.attempts>=100000],["🪩","Doublons","20 exemplaires en plus",a.duplicated>=20]];for(const g of a.gen)items.push(["🗺️",g.name+" complet","Terminer la génération "+g.gen,g.owned>=g.total]);return items.map(([icon,title,desc,done])=>({icon,title,desc,done}))}
function csvEsc(x){const s=safeStr(x);return /[;,"\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s}
function csv(rows){return "\ufeff"+rows.map(row=>row.map(csvEsc).join(";")).join("\r\n")}
function exportCaptureCSV(){const rows=[["ID","N° Dex","Pokémon","Jeu","Méthode","Tentatives","Quantité","Charme","Date","Forme","Notes","Surnom","Poké Ball","Sexe","Nature","Lieu","HOME","Possession","Détails par exemplaire"]];for(const c of state.captures){const m=getMeta(c.id);rows.push([c.id,c.dex,c.name||speciesName(c.dex),c.game,c.method,c.attempts,c.qty,c.charm,c.date,c.form,c.notes,m.nickname,m.ball,m.gender,m.nature,m.location,m.homeBox,m.ownership,
 Object.keys(state.extras[copyKey30(c.id)]||{}).length?Array.from({length:Number(c.qty)},(_,i)=>{
 const d=details30(c,i+1);return (i+1)+' · '+(d.date||'Sans date')+' · '+(d.location||'Sans lieu')
 }).join(' | '):''])}return csv(rows)}
function exportElementCSV(){const rows=[["N° Dex","Pokémon","Jeu","Méthode","Rencontres / Reset / Œufs","Date","Forme","Quantité","Publication Element SH"]];for(const c of state.captures)rows.push([c.dex,c.name||speciesName(c.dex),c.game,c.method,c.attempts,c.date,c.form,c.qty,"À publier manuellement"]);return csv(rows)}
function parseCSV(text){const first=text.replace(/^\ufeff/,"").split(/\r?\n/,1)[0]||"";const delimiter=first.includes(";")?";":",";const out=[];let r=[],field="",quoted=false;for(let i=0;i<text.length;i++){const ch=text[i];if(quoted){if(ch==='"'&&text[i+1]==='"'){field+='"';i++}else if(ch==='"')quoted=false;else field+=ch}else if(ch==='"')quoted=true;else if(ch===delimiter){r.push(field);field=""}else if(ch==="\n"){r.push(field.replace(/\r$/,""));out.push(r);r=[];field=""}else field+=ch}if(field||r.length){r.push(field);out.push(r)}return out}
function importFile(text){let items=[];if(text.trim().startsWith("{")||text.trim().startsWith("[")){const v=JSON.parse(text);items=Array.isArray(v)?v:(v.captures||[])}else{const rows=parseCSV(text);const keys=rows[0]?.map(x=>x.toLowerCase().trim())||[];function field(r,names){for(const n of names){let i=keys.findIndex(k=>k.includes(n));if(i>=0)return r[i]||""}return""}
for(const r of rows.slice(1)){const dex=Number(field(r,["n° dex","num dex","dex","numéro"]));if(!dex||!speciesById.has(dex))continue;items.push({id:uid("IMP"),dex,name:speciesName(dex),game:field(r,["jeu"]),method:field(r,["méthode","methode"]),attempts:field(r,["tentative","rencontre","reset"]),qty:Number(field(r,["quantité","quantite","nombre"]))||1,charm:field(r,["charme"])||"Inconnu",date:field(r,["date"]),form:field(r,["forme"])||"Standard",notes:field(r,["note"])})}}
const existing=new Set(state.captures.map(x=>x.id));let added=0;for(const x of items){if(!speciesById.has(Number(x.dex)))continue;let id=String(x.id||uid("IMP"));if(existing.has(id))continue;existing.add(id);state.captures.push({...x,id,unsynced:true});added++}
state.origin="Import local";persist();return added}
function download(name,text,type="text/plain"){const blob=new Blob([text],{type});const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
window.addEventListener("offline",()=>{hold30();state.connected=false;emit("sync")});
window.addEventListener("online",()=>{emit("online");if(hasDevice())connect()});
function saveMeta(data){const x={...data,id:String(data.id||"")};if(!x.id)throw Error("Capture manquante");recordLocal("meta",x);return x}
function saveExtra(key,value){const data={key:String(key),value,updated:new Date().toISOString()};recordLocal("extra",data);return value}
function setExtraLocal(key,value){state.extras[key]=value;persist();return value}
function rawBackup(){return {captures:state.captures,meta:state.meta,hunts:state.hunts,goals:state.goals,wishlist:state.wishlist,events:state.events,extras:state.extras,exported:new Date().toISOString()}}
const BACKUP_KEY="hawaryou.shinydex.backups.v1";
function listBackups(){try{return JSON.parse(localStorage.getItem(BACKUP_KEY)||"[]")}catch(e){return []}}
function createBackup(label="Sauvegarde manuelle",withQueue=false){const x={id:uid("backup"),label,date:new Date().toISOString(),captureCount:state.captures.length,data:{...rawBackup(),...(withQueue?{heldQueue:state.queue}:{})}};const all=[x,...listBackups()].slice(0,8);localStorage.setItem(BACKUP_KEY,JSON.stringify(all));return {id:x.id,date:x.date,label:x.label,captureCount:x.captureCount}}
function restoreBackup(id){if(state.queue.length)throw Error("Restauration bloquée : des modifications sont encore en attente de synchronisation. Exporte-les ou attends leur confirmation avant de restaurer.");const x=listBackups().find(b=>b.id===id);if(!x)throw Error("Sauvegarde introuvable");createBackup("Avant restauration "+new Date().toLocaleString("fr-FR"));for(const part of ["captures","meta","hunts","goals","wishlist","events","extras"])if(x.data[part])state[part]=JSON.parse(JSON.stringify(x.data[part]));state.connected=false;state.origin="Restauration locale "+x.date;hold30();state.queue=copy30(x.data.heldQueue)||[];persist();return x}
window.DexCore={groups30,waiting30,busy30,reviewToken30,approve30,discard30,details30,dates30,exemplars30,editCapture30,saveDetails30,hold30,batch,state,species,speciesById,forms,games,GEN_NAMES,METHODS,POKEBALLS,NATURES,saveCapture,saveHunt,saveGoal,saveWish,logEvent,settings,setLocal,saveMeta,saveExtra,setExtraLocal,rawBackup,listBackups,createBackup,restoreBackup,subscribe,emit,persist,connect,refresh,flushQueue,aggregate,getMeta,achievements,randMissing,speciesName,generation,sprite,imageFallback,fmt,pct,today,dateOnly,esc,uid,exportCaptureCSV,exportElementCSV,importFile,download,KEY,SCRIPT_URL,link,hasDevice,beginPair,cancelPair,finishPair,probe,diagnose,disconnect,inGoogle};
})();

