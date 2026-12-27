/* AcroStudio EPS - sauvegarde complète, "Fin de séance" en un geste.
 * Données privées : photos anonymisées et prénoms inclus, uniquement dans le fichier téléchargé. */
(function(){
"use strict";
const FORMAT="acrostudio-session-v1";
const LIMIT=120*1024*1024;
const two=n=>String(n).padStart(2,"0");
function dateName(date){
 const names=(state.prenoms||[]).slice(0,state.members).map(n=>String(n||"").trim().normalize("NFC").replace(/[^\p{L}\p{M} '-]/gu,"").trim()).filter(Boolean);
 const stamp=[two(date.getDate()),two(date.getMonth()+1),date.getFullYear()].join("-");
 return [...names,stamp].join("_")+".json";
}
function readDate(str){try{return new Intl.DateTimeFormat("fr-FR",{weekday:"long",day:"numeric",month:"long",year:"numeric",hour:"2-digit",minute:"2-digit"}).format(new Date(str))}catch{return str||""}}
function medias(){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open("AcroStudioMedia"+cycleSuffix,1);
  req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains("images"))req.result.createObjectStore("images")};
  req.onerror=()=>reject(req.error);
  req.onsuccess=()=>{
   const db=req.result,tx=db.transaction("images","readonly"),cursor=tx.objectStore("images").openCursor(),result={};
   cursor.onsuccess=()=>{const c=cursor.result;if(c){if(typeof c.key==="string"&&/^(photo-|review-|illustration-)/.test(c.key)&&typeof c.value==="string")result[c.key]=c.value;c.continue()}};
   tx.oncomplete=()=>{db.close();resolve(result)};
   tx.onerror=()=>{db.close();reject(tx.error)};
   tx.onabort=()=>{db.close();reject(tx.error)};
  };
 });
}
function replaceMedias(images,suffix=cycleSuffix){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open("AcroStudioMedia"+suffix,1);
  req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains("images"))req.result.createObjectStore("images")};
  req.onerror=()=>reject(req.error);
  req.onsuccess=()=>{
   const db=req.result,tx=db.transaction("images","readwrite"),store=tx.objectStore("images");
   store.clear();
   Object.entries(images).forEach(([key,value])=>store.put(value,key));
   tx.oncomplete=()=>{db.close();resolve()};
   tx.onerror=()=>{db.close();reject(tx.error)};
   tx.onabort=()=>{db.close();reject(tx.error)};
  };
 });
}
function notice(message,error=false){
 const el=document.getElementById("acro-backup-result");
 if(el){el.textContent=message;el.classList.toggle("acro-backup-error",error)}
 toast(message.length>130?message.slice(0,130):message);
}
/* Boîte de réception du professeur, reçue avec le QR de la séance ou avec le travail rendu. */
const API="https://carnetepsconnect.vercel.app/api/acro-depot",DEPOT="acrostudio_depot_"+(sessionId||""),SENT="acrostudio_envoi"+cycleSuffix,PART=3*1024*1024;
const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,"0")).join("");
function depot(){
 try{const d=JSON.parse(localStorage.getItem(DEPOT));if(d&&Number(d.id.slice(0,13))+120*86400000>Date.now())return d}catch{}
 return null;
}
window.acroOpenDepot=function(token){
 const m=/^(\d{13}-[a-f0-9]{48})\.([a-f0-9]{64})(?:\.([\w-]{0,140}))?$/.exec(token);
 if(!m)return false;
 let label="";
 try{label=new TextDecoder().decode(Uint8Array.from(atob((m[3]||"").replaceAll("-","+").replaceAll("_","/")),c=>c.charCodeAt(0))).slice(0,24)}catch{}
 try{localStorage.setItem(DEPOT,JSON.stringify({id:m[1],secret:m[2],label}))}catch{return false}
 return true;
};
const sentAt=()=>{try{return localStorage.getItem(SENT)||""}catch{return ""}};
const hasWork=()=>Object.keys(state.attempts||{}).length>0||(state.prenoms||[]).some(n=>String(n||"").trim())||(state.sequence||[]).length>0;
const count=(n,one)=>n+" "+one+(n>1?"s":"");
function ui(){
 const names=(state.prenoms||[]).slice(0,state.members).filter(n=>String(n||"").trim()).join(" · "),photos=Object.keys(state.attempts||{}).length,open=depot(),sent=sentAt();
 return '<div class="acro-save-page"><div class="acro-save-banner"><div class="acro-save-banner-icon" aria-hidden="true">👥</div><div><h2>'+escapeHtml(state.group)+'</h2><p>'+escapeHtml(names||"Prénoms à compléter")+" · "+count(photos,"photo")+'</p></div>'+(sessionMode?'<button type="button" class="btn secondary acro-not-us" data-groups>Ce n’est pas nous</button>':'')+'</div>'+
 '<div id="acro-save-panel"></div>'+
 '<section class="card acro-save-card acro-save-first"><h3>1 · Envoyer au professeur</h3>'+
 (open?'<button type="button" class="btn acro-save-main" id="acro-send-prof" disabled>📤 Envoyer au professeur</button>'+(open.label?'<p>Classe : <strong>'+escapeHtml(open.label)+'</strong> · <button type="button" class="acro-link" id="acro-scan-other">Ce n’est pas notre classe</button></p>':'')
  :'<button type="button" class="btn acro-save-main" id="acro-teacher-copy" disabled>📤 Envoyer par AirDrop</button><p>Choisissez l’iPad du professeur dans la liste AirDrop.</p>')+
 '<p id="acro-send-status" role="status" aria-live="polite">'+(sent?"✓ Dernier envoi au professeur : "+escapeHtml(readDate(sent)):"")+'</p>'+
 (open?'<button type="button" class="btn secondary" id="acro-teacher-copy" disabled>Pas de réseau ? Envoyer par AirDrop</button>'
  :'<div class="acro-alt-send"><p>Votre professeur affiche un QR de son carnet ?</p><button type="button" class="btn secondary" id="acro-scan-send" disabled>📷 Scanner le QR et envoyer</button></div>')+'</section>'+
 '<div class="acro-save-cards"><section class="card acro-save-card"><h3>2 · Garder une copie</h3><p>Conseillé : enregistrez aussi le fichier dans « Fichiers » sur cet iPad.</p><button type="button" class="btn secondary" id="acro-share-file" disabled>💾 Enregistrer une copie</button></section>'+
 '<section class="card acro-save-card"><h3>Reprendre un travail</h3><p>Retrouvez votre travail avec le QR du professeur, ou avec votre copie.</p><button type="button" class="btn secondary" id="acro-scan-resume">📷 Scanner le QR</button><button type="button" class="btn secondary" id="acro-select-restore">↥ Choisir ma copie</button><input id="acro-restore-complete" type="file" accept=".json,application/json" hidden></section></div>'+
 '<p id="acro-backup-result" role="status" aria-live="polite"></p>'+
 '<p class="muted">Le travail contient vos prénoms et vos photos : ne le partagez qu’avec votre professeur.</p></div>';
}
const originalRender=render;
render=function(){
 readySave=null;
 if(tab==="sauvegarde"){
  document.getElementById("eyebrow").textContent="MA SÉANCE";
  document.getElementById("page-title").textContent="Fin de séance";
  document.getElementById("page-subtitle").textContent="";
  document.getElementById("group-label").textContent=state.group+" · "+state.members+" élèves";
  document.getElementById("view").innerHTML=ui();
  prepare();
  return;
 }
 originalRender();
 if(["accueil","composition","repertoire"].includes(tab)){
  const content=document.getElementById("view");if(!content)return;
  const actions=document.createElement("div");actions.className="acro-end-actions";
  actions.innerHTML='<button type="button" class="btn acro-end-button" id="acro-end-session">💾 Fin de séance</button><button type="button" class="btn secondary" id="acro-restart-session">↥ Reprendre ma séance</button>';
  content.prepend(actions);
 }
};
let readySave=null,turn=0,sending=false,autoSend=false;
const scanned=token=>{if(!window.acroOpenDepot(token))return notice("QR illisible. Recommencez.",true);autoSend=true;navigate("sauvegarde")};
function downloadable(blob,name){
 const url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),120000);
}
/* Le fichier se prépare tout seul à l'ouverture de la page : les boutons s'activent quand il est prêt. */
async function prepare(){
 const mine=++turn;readySave=null;
 try{
  if(!/^[a-f0-9]{32}$/.test(state.teamRef||"")){
   state.teamRef=crypto.randomUUID().replaceAll("-","");
   if(hasWork())save();
  }
  const snapshot=JSON.stringify(state);
  const pictures=await medias();
  if(mine!==turn)return;
  if(snapshot!==JSON.stringify(state))return prepare();
  if(!hasWork()){autoSend=false;return notice("Rien à envoyer pour l’instant : ce groupe n’a ni prénoms ni photo.")}
  const missing=Object.keys(state.attempts||{}).filter(id=>!pictures["photo-"+id]);
  if(missing.length)throw Error(missing.length+" photographie(s) du groupe sont introuvables. Sauvegarde annulée pour éviter un fichier incomplet.");
  const now=new Date(),date=now.toISOString(),name=dateName(now);
  const copy=JSON.parse(JSON.stringify(state));delete copy.teacherHash;
  copy.prenoms=(copy.prenoms||[]).slice(0,copy.members);
  copy.lastBackupAt=date;
  const backup={cycle:sessionMode?sessionId:null,format:FORMAT,version:1,savedAt:date,group:state.group,state:copy,images:pictures};
  // Noms lisibles des pyramides, pour le carnet du professeur.
  backup.names=Object.fromEntries([...new Set([...Object.keys(copy.attempts||{}),...(copy.sequence||[]).filter(x=>x.type==="figure").map(x=>x.id)])].filter(id=>fig(id)).map(id=>[id,fig(id).name]));
  if(sessionMode){
   const pack=studentSession.raw||await Studio.db("session-"+sessionId).catch(()=>null);
   if(pack&&await Studio.hash(pack)===sessionId)backup.cyclePack=pack;
  }
  const blob=new Blob([JSON.stringify(backup)],{type:"application/json"});
  if(blob.size>LIMIT)throw Error("Fichier trop volumineux (plus de 120 Mo).");
  let file=null;
  if(navigator.share&&navigator.canShare){
   for(const type of ["application/json","text/plain"]){
    const candidate=new File([blob],name,{type});
    if(navigator.canShare({files:[candidate]})){file=candidate;break}
   }
  }
  if(mine!==turn)return;
  readySave={blob,name,file,date,envoi:hex(crypto.getRandomValues(new Uint8Array(16)))};
  for(const id of ["acro-send-prof","acro-scan-send","acro-teacher-copy","acro-share-file"]){const b=document.getElementById(id);if(b)b.disabled=false}
  if(autoSend){autoSend=false;const b=document.getElementById("acro-send-prof");if(b)sendToTeacher(b)}
  if(Array.from({length:copy.members},(_,i)=>!copy.prenoms?.[i]?.trim()).some(Boolean))window.acroWarnNames?.();
 }catch(e){autoSend=false;if(mine===turn)notice("Envoi impossible : "+(e.message||e),true)}
}
async function sendToTeacher(button){
 const box=depot(),ready=readySave;
 if(sending||!ready)return;
 if(!box)return render();
 const status=t=>{const el=document.getElementById("acro-send-status");if(el)el.textContent=t};
 sending=true;button.disabled=true;
 try{
  const enc=t=>new TextEncoder().encode(t),raw=Uint8Array.from(box.secret.match(/../g),v=>parseInt(v,16));
  const base=await crypto.subtle.importKey("raw",raw,"HKDF",false,["deriveBits","deriveKey"]);
  const ticket=hex(await crypto.subtle.deriveBits({name:"HKDF",hash:"SHA-256",salt:enc(box.id),info:enc("acro-ticket")},base,256));
  const key=await crypto.subtle.deriveKey({name:"HKDF",hash:"SHA-256",salt:enc(ready.envoi),info:enc("acro-depot")},base,{name:"AES-GCM",length:256},false,["encrypt"]);
  const n=Math.ceil(ready.blob.size/PART);
  for(let i=0;i<n;i++){
   button.textContent="Envoi en cours… "+Math.round(i/n*100)+" %";
   const body=await crypto.subtle.encrypt({name:"AES-GCM",iv:Uint8Array.of(0,0,0,0,0,0,0,0,0,0,0,i),additionalData:enc(box.id+"."+ready.envoi+"."+n)},key,await ready.blob.slice(i*PART,(i+1)*PART).arrayBuffer());
   for(let t=0;;t++){
    let code=0;
    try{code=(await fetch(API,{method:"PUT",body,cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer",headers:{"Content-Type":"application/octet-stream","X-Depot-Id":box.id,"X-Depot-Ticket":ticket,"X-Depot-Envoi":ready.envoi,"X-Depot-Part":String(i),"X-Depot-Parts":String(n)}})).status}catch{}
    if(code===201)break;
    if(code===410||code===401){localStorage.removeItem(DEPOT);sending=false;render();document.getElementById("acro-send-status").textContent="⚠ Ce QR a expiré. Scannez le nouveau QR du professeur.";return}
    if(code===429)throw Error("La boîte du professeur est pleine. Prévenez-le ou utilisez AirDrop.");
    if(t===3)throw Error("Le réseau ne répond pas. Vérifiez le Wi-Fi puis réessayez, ou utilisez AirDrop.");
    await new Promise(r=>setTimeout(r,1000*(t+1)));
   }
  }
  try{localStorage.setItem(SENT,new Date().toISOString())}catch{}
  if(button.isConnected){button.textContent="✓ Travail envoyé";button.classList.add("acro-sent")}
  status("✓ C’est envoyé. Vérifiez que « "+state.group+" » apparaît sur l’iPad du professeur.");
 }catch(e){
  if(button.isConnected){button.disabled=false;button.textContent="↻ Réessayer l’envoi"}
  status("⚠ Pas encore envoyé. "+e.message);
 }finally{sending=false}
}
function recordSaveAttempt(){
 if(!readySave)return;
 try{localStorage.setItem(KEY,JSON.stringify({...state,lastBackupAt:readySave.date}));state.lastBackupAt=readySave.date}catch{notice("Stockage local indisponible. Garde ta copie externe.",true)}
}
function sharePrepared(){
 if(!readySave)return;
 if(!readySave.file){
  downloadable(readySave.blob,readySave.name);recordSaveAttempt();notice("Copie téléchargée. Vérifiez qu’elle est bien dans Fichiers.");return;
 }
 // Appel synchronisé avec le toucher de l’élève : indispensable pour la feuille de partage iOS.
 navigator.share({files:[readySave.file]}).then(()=>{
  recordSaveAttempt();
  notice("Vérifiez que la copie est bien dans Fichiers.");
 }).catch(err=>{
  if(err?.name==="AbortError")return notice("Enregistrement annulé. Vous pouvez réessayer.");
  downloadable(readySave.blob,readySave.name);
  recordSaveAttempt();
  notice("Partage indisponible : téléchargement classique lancé. Vérifie Fichiers.");
 });
}
function valid(data){
 if(!data||data.format!==FORMAT||data.version!==1||!data.state||typeof data.state!=="object"||Array.isArray(data.state)||!data.images||typeof data.images!=="object"||Array.isArray(data.images))throw Error("Format de sauvegarde non reconnu.");
 const d=data.state;
 if(typeof d.group!=="string"||!Array.isArray(d.sequence)||!Array.isArray(d.figures)||!d.attempts||typeof d.attempts!=="object"||!d.approved||typeof d.approved!=="object")throw Error("Données de groupe incomplètes.");
 const pairs=Object.entries(data.images);
 if(pairs.length>500)throw Error("Trop de photos dans le fichier.");
 for(const [key,value] of pairs){if(!/^(?:photo-|review-|illustration-)[A-Za-z0-9_-]{1,90}$/.test(key)||typeof value!=="string"||!/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(value))throw Error("Une image du fichier est invalide.")}
 for(const id of Object.keys(d.attempts))if(!data.images["photo-"+id])throw Error("Photo manquante pour "+id+".");
 return d;
}
async function restore(file){
 if(!file)return;
 if(file.size>LIMIT)return notice("Fichier trop volumineux pour être réimporté.",true);
 try{
  const data=JSON.parse(await file.text()),incoming=valid(data);
  if((data.cycle&&data.cycle!==sessionId)||(sessionMode&&studentSession.version===2&&data.cycle!==sessionId))throw Error("Cette sauvegarde appartient à un autre cycle. Ouvrez son lien d’origine.");
  if(sessionMode){
   incoming.opened=(studentSession.reserve||[]).filter(id=>Array.isArray(incoming.opened)&&incoming.opened.includes(id));
   incoming.fresh=incoming.opened.filter(id=>Array.isArray(incoming.fresh)&&incoming.fresh.includes(id));
  }
  const place=window.acroSlotFor?.(incoming)||{slot:groupSlot,replace:true},here=place.slot===groupSlot;
  const targetKey=here?KEY:"acrostudio_v1_state"+cycleBase+place.slot;
  const msg="Groupe : "+incoming.group+"\nSauvegardé le : "+readDate(data.savedAt)+(place.added?"\n\nAjouter ce groupe sur cet iPad ? Le travail des autres groupes est conservé.":place.replace?"\n\nCe groupe est déjà sur cet iPad. Remplacer son travail et ses photos par ceux du fichier ?":"\n\nOuvrir ce travail sur cet iPad ?");
  if(!confirm(msg))return notice("Import annulé : rien n’a été modifié.");
  if(typeof data.depot==="string")window.acroOpenDepot(data.depot);
  const next={...initial,...incoming,teacherHash:state.teacherHash||""};
  const previous=localStorage.getItem(targetKey);
  localStorage.setItem(targetKey,JSON.stringify(next));
  try{await replaceMedias(data.images,cycleBase+place.slot)}
  catch(err){
   if(previous===null)localStorage.removeItem(targetKey);else localStorage.setItem(targetKey,previous);
   throw err;
  }
  if(!here)return window.acroActivateGroup(place.slot);
  state=next;teacherUnlocked=false;readySave=null;
  navigate("accueil");
  document.getElementById("acro-splash").hidden=true;
  toast("Séance récupérée : "+state.group+" · "+Object.keys(state.attempts).length+" photo(s)");
 }catch(e){notice(e.name==="QuotaExceededError"?"Stockage insuffisant. Conserve le fichier et réessaie sur un autre iPad avec le même lien.":"Import impossible : "+(e.message||"fichier incorrect"),true)}
}
document.addEventListener("click",e=>{
 const btn=e.target.closest("button");if(!btn)return;
 if(btn.id==="acro-scan-send"||btn.id==="acro-scan-other"||btn.id==="acro-scan-resume"){e.preventDefault();return window.acroScan(scanned)}
 if(btn.id==="acro-send-prof"){e.preventDefault();return sendToTeacher(btn)}
 if(btn.id==="acro-teacher-copy"&&readySave){
  e.preventDefault();
  if(!readySave.file){downloadable(readySave.blob,readySave.name);return notice("Fichier téléchargé. Dans Fichiers, partagez-le par AirDrop.")}
  navigator.share({files:[readySave.file]}).then(()=>notice("Demandez au professeur s’il a bien reçu le fichier.")).catch(err=>notice(err.name==="AbortError"?"Envoi annulé. Vous pouvez réessayer.":"Dans Fichiers, partagez votre copie par AirDrop.",true));
 }
 if(btn.id==="acro-share-file"){e.preventDefault();sharePrepared()}
 if(btn.id==="acro-end-session"){e.preventDefault();navigate("sauvegarde")}
 if(btn.id==="acro-restart-session"){e.preventDefault();navigate("sauvegarde");document.getElementById("acro-restore-complete")?.click()}
 if(btn.id==="acro-select-restore"){e.preventDefault();document.getElementById("acro-restore-complete")?.click()}
});
window.acroRestoreFromCarnet=restore;
exportBackup=function(){navigate("sauvegarde")};
document.addEventListener("change",e=>{if(e.target.id!=="acro-restore-complete")return;const file=e.target.files?.[0];e.target.value="";restore(file)});
})();