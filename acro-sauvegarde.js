/* AcroStudio EPS - sauvegarde complète, "Fin de séance" en un geste.
 * Données privées : photos anonymisées et prénoms inclus, uniquement dans le fichier téléchargé. */
(function(){
"use strict";
const FORMAT="acrostudio-session-v1";
const LIMIT=120*1024*1024;
const DAYS=["Dimanche","Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi"];
const two=n=>String(n).padStart(2,"0");
const safeName=v=>String(v||"Groupe").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-zA-Z0-9_-]+/g,"-").replace(/^-|-$/g,"").slice(0,45)||"Groupe";
const dateName=(date,group)=>DAYS[date.getDay()]+"_"+two(date.getDate())+"-"+two(date.getMonth()+1)+"-"+date.getFullYear()+"_Acrosport_"+safeName(group)+".json";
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
function replaceMedias(images){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open("AcroStudioMedia"+cycleSuffix,1);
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
function ui(){
 return '<div class="acro-save-page"><div class="acro-save-banner"><div class="acro-save-banner-icon">💾</div><div><h2>Mon travail pour la séance suivante</h2><p>Un fichier pour retrouver notre groupe, nos pyramides, nos photos et notre enchaînement.</p></div></div>'+
 '<div class="acro-save-cards"><section class="card acro-save-card"><span class="acro-save-n">1</span><h3>Fin de séance</h3><p>Enregistre tout le travail de ton groupe dans Fichiers sur l’iPad.</p><div class="acro-save-example">'+escapeHtml(dateName(new Date(),state.group))+'</div><button type="button" class="btn acro-save-main" id="acro-export-complete">💾 Enregistrer ma séance</button><p class="muted">Vérifie ensuite que le fichier est bien dans Fichiers.</p></section>'+
 '<section class="card acro-save-card"><span class="acro-save-n">2</span><h3>Séance suivante</h3><p>Choisis ton fichier de la dernière séance. Le groupe retrouve son travail.</p><button type="button" class="btn secondary" id="acro-select-restore">↥ Reprendre ma séance</button><input id="acro-restore-complete" type="file" accept=".json,application/json" hidden><p class="muted">La restauration demandera confirmation si des données sont déjà présentes.</p></section></div>'+
 (state.lastBackupAt?'<p class="acro-backup-date">Dernier export demandé : '+escapeHtml(readDate(state.lastBackupAt))+'</p>':'')+
 '<div class="acro-save-warning"><strong>À retenir :</strong> le fichier contient les prénoms et les photos anonymisées. Il doit rester dans un dossier privé. Ne partagez pas le fichier publiquement.</div><p id="acro-backup-result" role="status" aria-live="polite"></p></div>';
}
const originalRender=render;
render=function(){
 if(tab==="sauvegarde"){
  document.getElementById("eyebrow").textContent="MA SÉANCE";
  document.getElementById("page-title").textContent="Sauvegarder et reprendre";
  document.getElementById("page-subtitle").textContent="Un seul fichier pour retrouver mon travail";
  document.getElementById("group-label").textContent=state.group+" · "+state.members+" élèves";
  document.getElementById("view").innerHTML=ui();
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
let readySave=null;
function savePanel(){
 let p=document.getElementById("acro-save-panel");
 if(p)return p;
 p=document.createElement("section");p.id="acro-save-panel";p.className="acro-save-panel";p.setAttribute("role","region");p.setAttribute("aria-label","Enregistrer la sauvegarde");
 const anchor=document.getElementById("acro-backup-result")||document.querySelector(".acro-end-actions")||document.getElementById("view");
 if(anchor)anchor.after(p);else document.body.appendChild(p);
 return p;
}
function downloadable(blob,name){
 const url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),120000);
}
function showSaveChoices(){
 if(!readySave)return;
 const p=savePanel();
 const canShare=!!(navigator.share&&navigator.canShare&&navigator.canShare({files:[readySave.file]}));
 p.innerHTML='<h3>Ta sauvegarde est prête !</h3>'+
 '<div class="acro-save-example">'+escapeHtml(readySave.name)+'</div>'+
 '<p><strong>Étape suivante :</strong> enregistre le fichier dans l’application Fichiers, puis vérifie sa présence.</p>'+
 (canShare?'<button type="button" class="btn acro-save-main" id="acro-share-file">↗ Enregistrer dans Fichiers</button>':'')+
 '<button type="button" class="btn secondary" id="acro-download-file">⬇ Télécharger le fichier</button>'+
 '<label class="acro-save-confirm"><input type="checkbox" id="acro-check-file"> J’ai vérifié que mon fichier est bien dans Fichiers.</label>'+
 '<p class="muted" id="acro-share-hint">'+(canShare?'Dans la feuille iPad, choisis « Enregistrer dans Fichiers ». Si l’option n’apparaît pas, utilise « Télécharger le fichier ».':'Le fichier sera disponible dans Téléchargements sur cet iPad.')+'</p>';
 p.scrollIntoView({behavior:"smooth",block:"nearest"});
}
async function downloadSession(button){
 if(button){button.disabled=true;button.textContent="Création du fichier…"}
 readySave=null;
 try{
  const pictures=await medias();
  const missing=Object.keys(state.attempts||{}).filter(id=>!pictures["photo-"+id]);
  if(missing.length)throw Error(missing.length+" photographie(s) du groupe sont introuvables. Sauvegarde annulée pour éviter un fichier incomplet.");
  const now=new Date(),date=now.toISOString(),name=dateName(now,state.group);
  const copy=JSON.parse(JSON.stringify(state));delete copy.teacherHash;
  copy.lastBackupAt=date;
  const backup={cycle:sessionMode?sessionId:null,format:FORMAT,version:1,savedAt:date,group:state.group,state:copy,images:pictures};
  const blob=new Blob([JSON.stringify(backup)],{type:"application/json"});
  if(blob.size>LIMIT)throw Error("Fichier trop volumineux (plus de 120 Mo).");
  readySave={blob,name,file:new File([blob],name,{type:"application/json"}),date};
  showSaveChoices();
  notice("Sauvegarde préparée. Il reste à l’enregistrer dans Fichiers.");
 }catch(e){notice("Échec de la sauvegarde : "+(e.message||e),true)}
 finally{if(button){button.disabled=false;button.textContent=button.id==="acro-end-session"?"💾 Fin de séance":"💾 Enregistrer ma séance"}}
}
function recordSaveAttempt(){
 if(!readySave)return;
 state.lastBackupAt=readySave.date;save();
 const hint=document.getElementById("acro-share-hint");
 if(hint)hint.textContent="Vérifie maintenant que le fichier est présent dans Fichiers sur l’iPad.";
}
function sharePrepared(){
 if(!readySave)return;
 if(!navigator.share||!navigator.canShare||!navigator.canShare({files:[readySave.file]})){
  downloadable(readySave.blob,readySave.name);recordSaveAttempt();return;
 }
 // Appel synchronisé avec le toucher de l’élève : indispensable pour la feuille de partage iOS.
 navigator.share({files:[readySave.file]}).then(()=>{
  recordSaveAttempt();
  notice("Feuille de partage fermée. Vérifie que le fichier est bien enregistré dans Fichiers.");
 }).catch(err=>{
  if(err?.name==="AbortError")return notice("Enregistrement annulé. Relance « Enregistrer dans Fichiers ».");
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
  const msg="Fichier : "+file.name+"\nGroupe : "+incoming.group+"\nSauvegardé le : "+readDate(data.savedAt)+"\n\nRemplacer le travail actuellement présent sur cet iPad ? Les photos actuelles seront remplacées.";
  if(!confirm(msg))return notice("Import annulé : rien n’a été modifié.");
  await replaceMedias(data.images);
  const localHash=state.teacherHash||"";
  state={...initial,...incoming,teacherHash:localHash};
  save();teacherUnlocked=false;
  navigate("accueil");
  toast("Séance récupérée : "+state.group+" · "+Object.keys(state.attempts).length+" photo(s)");
 }catch(e){notice("Import impossible : "+(e.message||"fichier incorrect"),true)}
}
document.addEventListener("click",e=>{
 const btn=e.target.closest("button");if(!btn)return;
 if(btn.id==="acro-share-file"){e.preventDefault();sharePrepared()}
 if(btn.id==="acro-download-file"){e.preventDefault();if(readySave){downloadable(readySave.blob,readySave.name);recordSaveAttempt();notice("Téléchargement lancé. Vérifie que le fichier est bien dans Fichiers.")}}
 if(btn.id==="acro-end-session"||btn.id==="acro-export-complete"){e.preventDefault();downloadSession(btn)}
 if(btn.id==="acro-restart-session"){e.preventDefault();navigate("sauvegarde");document.getElementById("acro-restore-complete")?.click()}
 if(btn.id==="acro-select-restore"){e.preventDefault();document.getElementById("acro-restore-complete")?.click()}
});
document.addEventListener("change",e=>{
 if(e.target.id!=="acro-check-file")return;
 const hint=document.getElementById("acro-share-hint");
 if(hint)hint.textContent=e.target.checked?"✓ Vérification déclarée par le groupe. Conservez ce fichier pour la prochaine séance.":"Avant de quitter, vérifiez l’existence du fichier dans l’app Fichiers.";
});
exportBackup=function(){downloadSession(null)};
document.addEventListener("change",e=>{if(e.target.id!=="acro-restore-complete")return;const file=e.target.files?.[0];e.target.value="";restore(file)});
})();