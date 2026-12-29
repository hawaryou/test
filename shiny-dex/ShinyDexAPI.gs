/**
 * ShinyDex / Google Sheets, version 26.
 * À ajouter au projet de saisie rapide. Le fichier optionnel de sauvegarde
 * Drive n’est pas requis pour cette application Web.
 * Dans le menu créé par onOpen, avant addToUi(), insérer les deux lignes
 * .addItem('Associer un appareil', 'associerShinyDex')
 * .addItem('Déconnecter tous les appareils', 'revoquerShinyDex')
 * Chaque numéro d'association identifie une demande, jamais une clé de connexion.
 */
const SHINY_API = Object.freeze({
  spreadsheetId: '1Ikt96ssgDPlfan7PKh3GQI4rjYpldzXJN_t9grx5L3M',
  journal: '02 Journal de chasse',
  meta: '08 App · Métadonnées',
  hunts: '09 App · Chasses',
  goals: '10 App · Objectifs',
  events: '11 App · Événements',
  ops: '12 App · Opérations',
  wishes: '13 App · Souhaits',
  extras: '14 App · Organisation',
  maxRows: 2500
});
function shinySheet_(){
  const ss=SpreadsheetApp.getActiveSpreadsheet();
  return ss && ss.getId()===SHINY_API.spreadsheetId ? ss : SpreadsheetApp.openById(SHINY_API.spreadsheetId);
}

const DEX_LINK = Object.freeze({version:'26', pending:'dexPair.', grant:'dexDevice.'});
function dexDigest_(key) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,key,Utilities.Charset.UTF_8)
    .map(b=>('0'+(b&255).toString(16)).slice(-2)).join('');
}
function dexGrant_(token) {
  if(typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token))return '';
  const prop=DEX_LINK.grant+dexDigest_(token);
  return Number(PropertiesService.getScriptProperties().getProperty(prop))>Date.now()?prop:'';
}
function dexRequest_(p) {
  // La page envoie seulement l'empreinte. Une demande seule ne donne aucun droit.
  if(typeof p.proof!=='string'||!/^[a-f0-9]{64}$/.test(p.proof))throw Error('Empreinte invalide.');
  const id=Utilities.getUuid().replace(/-/g,'').slice(0,12).toUpperCase();
  const expires=Date.now()+600000;
  CacheService.getScriptCache().put(DEX_LINK.pending+id,JSON.stringify({proof:p.proof,remember:p.remember===true,expires}),600);
  return {ok:true,id,expires};
}
function associerShinyDex(){
  const ui=SpreadsheetApp.getUi();
  const result=ui.prompt('Associer un appareil à ShinyDex',
    'Saisis uniquement le numéro affiché sur ton propre appareil, dans ShinyDex → Paramètres & sauvegarde. Il est valable 10 minutes.',
    ui.ButtonSet.OK_CANCEL);
  if(result.getSelectedButton()!==ui.Button.OK)return;
  const id=result.getResponseText().toUpperCase().replace(/[- ]/g,'').trim();
  const cache=CacheService.getScriptCache(), k=DEX_LINK.pending+id;
  const entry=/^[A-F0-9]{12}$/.test(id)?cache.get(k):null;
  if(!entry){ui.alert('Numéro incorrect ou expiré. Relance l’association sur le site.');return}
  const req=JSON.parse(entry);
  const duration=req.remember?'90 jours sur cet appareil':'cet onglet, pendant 12 h au maximum';
  if(ui.alert('Autoriser ShinyDex ?','La demande '+id.match(/.{4}/g).join(' ')+' permettra de consulter et de modifier la collection pour '+duration+'. Vérifie que le numéro correspond à celui de ton écran.',ui.ButtonSet.YES_NO)!==ui.Button.YES)return;
  const lock=LockService.getScriptLock();
  lock.waitLock(12000);
  let granted=false;
  try {
    if(cache.get(k)===entry&&req.expires>Date.now()){
      const props=PropertiesService.getScriptProperties();
      for(const [name,v] of Object.entries(props.getProperties()))if(name.startsWith(DEX_LINK.grant)&&Number(v)<=Date.now())props.deleteProperty(name);
      props.setProperty(DEX_LINK.grant+req.proof,String(Date.now()+(req.remember?90*24:12)*3600000));
      cache.remove(k);
      granted=true;
    }
  }finally{lock.releaseLock()}
  ui.alert(granted?'Appareil autorisé. Retourne dans ShinyDex et clique sur « Terminer la connexion ».':'Demande expirée. Relance l’association.');
}
function revoquerShinyDex(){
  const ui=SpreadsheetApp.getUi();
  if(ui.alert('Déconnecter tous les appareils ?','Les copies locales resteront disponibles. Il faudra valider à nouveau chaque appareil pour synchroniser.', ui.ButtonSet.YES_NO)!==ui.Button.YES)return;
  const p=PropertiesService.getScriptProperties();
  for(const name of p.getKeys())if(name.startsWith(DEX_LINK.grant))p.deleteProperty(name);
  ui.alert('Les accès ShinyDex ont été révoqués.');
}
function dexReply_(v){
  return ContentService.createTextOutput(JSON.stringify(v)).setMimeType(ContentService.MimeType.JSON);
}
function doGet(){
  return dexReply_({ok:true,service:'ShinyDex',version:DEX_LINK.version});
}
function doPost(e){
  try{
    const body=e&&e.postData&&e.postData.contents;
    if(!body||body.length>120000)throw Error('Requête absente ou trop volumineuse.');
    const p=JSON.parse(body);
    if(p.action==='health')return doGet();
    if(p.action==='pair')return dexReply_(dexRequest_(p));
    const key=dexGrant_(p.token);
    if(!key)return dexReply_({ok:false,code:'AUTH',error:'Appareil non autorisé ou accès expiré.'});
    if(p.action==='disconnect'){PropertiesService.getScriptProperties().deleteProperty(key);return dexReply_({ok:true})}
    if(p.action==='bootstrap')return dexReply_(dexBootstrap_());
    if(p.action==='status')return dexReply_(shinyStatus_(p.id));
    if(p.action==='push')return dexReply_(dexAction_(p));
    throw Error('Action non reconnue.');
  }catch(err){
    return dexReply_({ok:false,error:String(err.message||err).slice(0,350)});
  }
}
function dexSafeCell_(x){
  return typeof x==='string'&&/^\s*=/.test(x)?"'"+x:x;
}
function dexCellRow_(row){return row.map(dexSafeCell_)}
function dexLocalDate_(date,ss){
  if(!date)return new Date();
  const iso=String(date).slice(0,10);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(iso))throw Error('Date de capture invalide.');
  const d=Utilities.parseDate(iso+' 12:00',ss.getSpreadsheetTimeZone(),'yyyy-MM-dd HH:mm');
  if(shinyDate_(d)!==iso)throw Error('Date de capture invalide.');
  return d;
}
let dexTimeZone_;
function shinyDate_(value){
  if(!value)return '';
  if(Object.prototype.toString.call(value)==='[object Date]'&&!isNaN(value.getTime()))
    return Utilities.formatDate(value,dexTimeZone_||(dexTimeZone_=shinySheet_().getSpreadsheetTimeZone()),'yyyy-MM-dd');
  if(/^\d{4}-\d{2}-\d{2}/.test(String(value)))return String(value).slice(0,10);
  return String(value);
}
function shinyRows_(sh,limit=0){
  if(!sh)throw Error("Un onglet requis de ShinyDex est manquant.");
  const last=sh.getLastRow();if(last<2)return [];
  if(last>50000)throw new Error('Classeur volumineux : lecture segmentée nécessaire au-delà de 50 000 lignes.');
  const end=limit>0?Math.min(last,limit):last;
  return sh.getRange(2,1,end-1,sh.getLastColumn()).getValues().filter(r=>r[0]!==''&&r[0]!==null);
}
function shinyObjRows_(rows,keys,dates=[]){
  return rows.map(row=>Object.fromEntries(keys.map((k,i)=>[k,dates.includes(k)?shinyDate_(row[i]):(row[i]==null?'':row[i])])));
}
function dexBootstrap_(){
  const ss=shinySheet_();
  const jr=shinyRows_(ss.getSheetByName(SHINY_API.journal));
  const captures=jr.map(r=>({
    id:String(r[0]),dex:Number(r[1]),name:String(r[2]||''),game:String(r[3]||''),
    method:String(r[4]||''),attempts:r[5]===''?'':(Number(r[5])||0),
    qty:Number(r[6])||1,charm:String(r[7]||'Inconnu'),date:shinyDate_(r[8]),
    form:String(r[9]||'Standard'),notes:String(r[10]||'')
  }));
  const meta=shinyObjRows_(shinyRows_(ss.getSheetByName(SHINY_API.meta)),
    ['id','nickname','ball','gender','nature','location','homeBox','ownership','photo','fullOdds','favorite','huntStart','huntEnd','tags','notes','updated','shalpha','marks','ribbons','size','saveFile','console','origin','level','transferred','details','odds','oddsConditions','captureTime','methodDetail'],['huntStart','huntEnd','updated','transferred']);
  const hunts=shinyObjRows_(shinyRows_(ss.getSheetByName(SHINY_API.hunts)),
    ['id','dex','game','method','count','multiplier','started','status','notes','updated','form','result','rate','chain','bestChain','revision','saveFile'],['started','updated']);
  const goals=shinyObjRows_(shinyRows_(ss.getSheetByName(SHINY_API.goals)),
    ['id','title','type','target','current','deadline','status','notes','updated'],['deadline','updated']);
  const events=shinyObjRows_(shinyRows_(ss.getSheetByName(SHINY_API.events)),
    ['id','date','category','refId','pokemon','value','description','game','method'],['date']);
  const wishlist=shinyObjRows_(shinyRows_(ss.getSheetByName(SHINY_API.wishes)),
    ['dex','priority','game','method','notes','date'],['date']);
  const extras={};for(const row of shinyRows_(ss.getSheetByName(SHINY_API.extras))){try{extras[String(row[0])]=JSON.parse(String(row[1]||'null'))}catch(err){Logger.log('JSON incorrect en données avancées '+row[0])}}
  return {ok:true,captures,meta,hunts,goals,events,wishlist,extras,generated:new Date().toISOString(),source:'Google Sheets'};
}
function shinyStatus_(actionId){
  const id=String(actionId||'');
  if(!/^[a-zA-Z0-9_-]{6,120}$/.test(id))return {ok:false,error:'ID de requête invalide'};
  const sh=shinySheet_().getSheetByName(SHINY_API.ops);
  if(!sh)return {ok:true,state:'pending'};
  const cell=sh.getRange('A2:A'+Math.max(2,sh.getLastRow())).createTextFinder(id).matchEntireCell(true).findNext();
  if(!cell)return {ok:true,state:'pending'};
  const r=sh.getRange(cell.getRow(),1,1,6).getValues()[0];
  return {ok:r[3]==='ok',state:r[3]==='ok'?'ok':r[3]==='error'?'error':'pending',error:r[3]==='error'?String(r[4]):'',result:String(r[5]||'')};
}
function shinyFirstFree_(sh,col=1){
  const last=Math.max(1,sh.getLastRow());
  if(last>=2){const rows=sh.getRange(2,col,last-1,1).getValues();
    for(let i=0;i<rows.length;i++)if(rows[i][0]===''||rows[i][0]===null)return i+2;
  }
  const next=last+1;
  if(next>sh.getMaxRows())sh.insertRowsAfter(sh.getMaxRows(),Math.max(200,next-sh.getMaxRows()));
  return next;
}
function shinyWrite_(sheetName,key,value,rowData){
  const sh=shinySheet_().getSheetByName(sheetName);
  if(!sh)throw new Error('Onglet de stockage manquant : '+sheetName);
  let cell=null;
  if(value!=='')cell=sh.getRange(2,key,Math.max(1,sh.getLastRow()-1),1).createTextFinder(String(value)).matchEntireCell(true).findNext();
  const row=cell?cell.getRow():shinyFirstFree_(sh,key);
  sh.getRange(row,1,1,rowData.length).setValues([dexCellRow_(rowData)]);
  return row;
}
function shinyLog_(id,type,data){
  try{const sh=shinySheet_().getSheetByName(SHINY_API.events);if(!sh)return;
    const row=shinyFirstFree_(sh);sh.getRange(row,1,1,9).setValues([dexCellRow_([
      'EV-'+Utilities.getUuid().slice(0,12),new Date(),type,
      data.id||'',data.dex||'',data.count||data.qty||0,
      data.notes||'',data.game||'',data.method||''
    ])]);
  }catch(err){Logger.log('Journal non critique : '+err.message)}
}
function shinyAction_(type,data){
  const ss=shinySheet_();const now=new Date();
  if(!data||typeof data!=='object')throw new Error('Données absentes.');
  if(type==='diagnostic')return {verified:true};
  if(type==='capture'){
    if(typeof data.id!=='string'||!/^[A-Za-z0-9_-]{1,120}$/.test(data.id))throw Error('Identifiant de capture manquant.');
    const dex=Number(data.dex),qty=Number(data.qty);
    if(!Number.isInteger(dex)||dex<1||dex>1025)throw new Error('Numéro Dex invalide.');
    if(!Number.isInteger(qty)||qty<1||qty>999)throw new Error('Quantité invalide.');
    if(!String(data.game||'').trim()||!String(data.method||'').trim())throw new Error('Jeu et méthode requis.');
    const count=data.attempts===''||data.attempts==null?'':Number(data.attempts);
    if(count!==''&&(!Number.isInteger(count)||count<0))throw new Error('Tentatives invalides.');
    const sh=ss.getSheetByName(SHINY_API.journal);
    const id=String(data.id);
    const cell=sh.getRange(2,1,Math.max(1,sh.getLastRow()-1),1).createTextFinder(id).matchEntireCell(true).matchCase(true).findNext();
    const row=cell?cell.getRow():shinyFirstFree_(sh);
    if(row>1500)throw Error('Le journal est plein. Étends les plages du tableau de bord.');
    // Un seul enregistrement A:K, formule de C conservée, L et M d'origine intacts.
    const formula=sh.getRange(row,3).getFormula()||sh.getRange('C2').getFormula().replace(/\bB2\b/g,'B'+row);
    if(!formula)throw Error('Formule du nom de Pokémon introuvable.');
    const values=dexCellRow_([id,dex,'',String(data.game).slice(0,160),String(data.method).slice(0,120),
      count,qty,String(data.charm||'Inconnu'),dexLocalDate_(data.date,ss),
      String(data.form||'Standard'),String(data.notes||'').slice(0,1200)]);
    values[2]=formula;
    sh.getRange(row,1,1,11).setValues([values]);
    sh.getRange(row,9).setNumberFormat('dd/mm/yyyy');
    shinyLog_(String(data.id),'Capture',data);
    return {id:String(data.id),sheetRow:row};
  }
  if(type==='meta'){
    const id=String(data.id||'');if(!id)throw new Error('ID capture requis.');
    const row=shinyWrite_(SHINY_API.meta,1,id,[
      id,String(data.nickname||''),String(data.ball||''),String(data.gender||''),
      String(data.nature||''),String(data.location||''),String(data.homeBox||''),
      String(data.ownership||'Possédé'),String(data.photo||''),String(data.fullOdds||''),
      data.favorite===true||data.favorite==='true',String(data.huntStart||''),String(data.huntEnd||''),
      String(data.tags||''),String(data.notes||''),now,
      data.shalpha===true||data.shalpha==='true',String(data.marks||''),String(data.ribbons||''),String(data.size||''),
      String(data.saveFile||''),String(data.console||''),String(data.origin||''),Number(data.level)||'',
      String(data.transferred||''),String(data.details||'').slice(0,6000),
      Number(data.odds)||'',String(data.oddsConditions||'').slice(0,800),String(data.captureTime||''),String(data.methodDetail||'').slice(0,240)
    ]);
    return {id,sheetRow:row};
  }
  if(type==='hunt'){
    const id=String(data.id||'');if(!id)throw new Error('ID chasse requis.');
    const hunting=ss.getSheetByName(SHINY_API.hunts);
    const found=hunting.getRange(2,1,Math.max(1,hunting.getLastRow()-1),1).createTextFinder(id).matchEntireCell(true).findNext();
    const previousRevision=found?(Number(hunting.getRange(found.getRow(),16).getValue())||0):0;
    const expected=Number(data.revision)||0;
    if(found&&expected!==previousRevision)throw new Error('CONFLIT_VERSIONS: une autre session a modifié cette chasse. Recharge et réconcilie les compteurs.');
    const nextRevision=previousRevision+1;
    const row=shinyWrite_(SHINY_API.hunts,1,id,[
      id,Number(data.dex)||0,String(data.game||''),String(data.method||''),
      Math.max(0,Number(data.count)||0),Math.max(1,Number(data.multiplier)||1),
      data.started?new Date(data.started):now,String(data.status||'En cours'),
      String(data.notes||''),now,String(data.form||'Standard'),
      String(data.result||''),String(data.rate||''),
      Math.max(0,Number(data.chain)||0),Math.max(0,Number(data.bestChain)||0),
      nextRevision,String(data.saveFile||'')
    ]);
    return {id,sheetRow:row,revision:nextRevision};
  }
  if(type==='goal'){
    const id=String(data.id||'');if(!id)throw new Error('ID objectif requis.');
    const row=shinyWrite_(SHINY_API.goals,1,id,[
      id,String(data.title||''),String(data.type||'custom'),
      Math.max(1,Number(data.target)||1),Math.max(0,Number(data.current)||0),
      String(data.deadline||''),String(data.status||'En cours'),String(data.notes||''),now
    ]);
    return {id,sheetRow:row};
  }
  if(type==='wish'){
    const dex=Number(data.dex);if(!dex||dex>1025)throw new Error('Numéro invalide.');
    const row=shinyWrite_(SHINY_API.wishes,1,dex,[dex,String(data.priority||'Normal'),
      String(data.game||''),String(data.method||''),String(data.notes||''),now]);
    return {dex,sheetRow:row};
  }
  if(type==='extra'){
    const key=String(data.key||'');if(!/^[a-zA-Z0-9._:-]{1,100}$/.test(key))throw new Error('Clé avancée invalide');
    const json=JSON.stringify(data.value);
    if(json.length>45000)throw new Error('Données trop volumineuses pour une cellule Sheets (45 000 caractères)');
    const sh=ss.getSheetByName(SHINY_API.extras);
    const row=shinyWrite_(SHINY_API.extras,1,key,[key,json,now,1]);return {key,sheetRow:row};
  }
  if(type==='event'){
    const sh=ss.getSheetByName(SHINY_API.events);const row=shinyFirstFree_(sh);
    sh.getRange(row,1,1,9).setValues([dexCellRow_([String(data.id||Utilities.getUuid()),now,
      String(data.category||'Note'),String(data.refId||''),
      String(data.pokemon||''),Number(data.value)||0,
      String(data.description||''),String(data.game||''),String(data.method||'')])]);
    return {id:data.id,sheetRow:row};
  }
  throw new Error('Action inconnue : '+type);
}
function dexAction_(payload){
  const actionId=String(payload.actionId||''),type=String(payload.type||'');
  if(!/^[a-zA-Z0-9_-]{6,120}$/.test(actionId))throw new Error('ID opération invalide.');
  if(!['capture','hunt','meta','extra','event','goal','wish','diagnostic'].includes(type))throw Error('Type inconnu.');
  const lock=LockService.getScriptLock();lock.waitLock(25000);
  try{
    const sh=shinySheet_().getSheetByName(SHINY_API.ops);
    if(!sh)throw new Error('Onglet Opérations manquant.');
    const existing=sh.getRange(2,1,Math.max(1,sh.getLastRow()-1),1).createTextFinder(actionId).matchEntireCell(true).findNext();
    if(existing){
      const v=sh.getRange(existing.getRow(),1,1,6).getValues()[0];
      return {ok:v[3]==='ok',state:v[3]==='ok'?'ok':v[3]==='error'?'error':'pending',result:v[5],error:v[3]==='error'?v[4]:''};
    }
    const row=shinyFirstFree_(sh);sh.getRange(row,1,1,6).setValues([[actionId,new Date(),type,'processing','','']]);
    SpreadsheetApp.flush();
    try{
      const result=shinyAction_(type,payload.data);
      sh.getRange(row,4,1,3).setValues([['ok','',JSON.stringify(result)]]);
      SpreadsheetApp.flush();return {ok:true,state:'ok',result};
    }catch(err){
      sh.getRange(row,4,1,3).setValues([['error',dexSafeCell_(String(err.message||err).slice(0,350)),'']]);
      SpreadsheetApp.flush();return {ok:false,state:'error',error:String(err.message||err)};
    }
  }finally{lock.releaseLock()}
}

/** Contrôle en lecture dans l’éditeur. Aucun changement dans le journal. */
function diagnosticShinyDex(){
  const data=dexBootstrap_();
  const ss=shinySheet_();
  if(!ss.getSheetByName(SHINY_API.ops))throw Error('Feuille Opérations absente.');
  console.log('ShinyDex v26 • '+data.captures.length+' captures • '+data.captures.reduce((n,x)=>n+x.qty,0)+' exemplaires • '+data.hunts.length+' chasses.');
}
