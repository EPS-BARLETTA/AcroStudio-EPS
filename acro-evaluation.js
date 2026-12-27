/* AcroStudio EPS - comparaison modèle / réalisation, annotation locale et contrôle enseignant.
   Les photos sont déjà anonymisées par le groupe. Aucune photo n'est transmise à un serveur. */
(function(){
"use strict";
const TYPES=[2,3,4,5],TYPES_NAME={2:"Duos",3:"Trios",4:"Quatuors",5:"Quintettes"};
const byId=id=>fig(id);
const assessments=()=>Object.entries(state.attempts).map(([id,a])=>({id,a,f:fig(id)})).filter(e=>e.f);
let directoryFilter="all";
function modelPhoto(f){return '<div class="cr-comparison-media">'+art(f)+'</div>'}
function actualPhoto(id,review=false){return '<div class="cr-comparison-media"><img data-media="'+(review?'review-':'photo-')+escapeHtml(id)+'" alt="Photo anonymisée du groupe"></div>'}
function categoryCount(n){return assessments().filter(e=>e.f.n===n).length}
function abandoned(id){return state.attempts[id]?.reviewStatus==="abandoned"}
function studentActions(id){
 const key=escapeHtml(id),roles='<button class="btn sm secondary" data-edit-roles="'+key+'">'+(photoLock(id)?"Voir les rôles":"Rôles")+'</button>';
 const add=state.approved[id]?'<button class="btn sm" data-add="'+key+'">+ Enchaînement</button>':"";
 if(studentSession.auto)return roles+add+'<button class="btn sm secondary" data-attempt="'+key+'">Refaire la photo</button><button class="btn sm danger" data-delete-photo="'+key+'">Supprimer la photo</button>';
 if(photoLock(id))return roles+add+(abandoned(id)?'<button class="btn sm secondary" data-alternative>Choisir une autre pyramide</button>':"");
 return roles+'<button class="btn sm" data-attempt="'+key+'">📷 Reprendre la photo</button>'+(state.attempts[id]?.reviewStatus==="rework"?'<button class="btn sm danger" data-abandon="'+key+'">Abandonner cette pyramide</button>':"");
}
function alternatives(){
 filterN=filterL="Tous";showApprovedOnly=false;navigate("catalogue");
}
document.addEventListener("click",event=>{
 const btn=event.target.closest("button");if(!btn)return;
 if(btn.hasAttribute("data-alternative"))return alternatives();
 const id=btn.dataset.abandon,a=state.attempts[id];
 if(!id||a?.reviewStatus!=="rework"||state.approved[id])return;
 if(!confirm("Abandonner "+fig(id).name+" ? La photo et les remarques seront conservées. La pyramide restera non validée."))return;
 a.reviewStatus="abandoned";a.abandonedAt=new Date().toISOString();
 state.sequence=state.sequence.filter(x=>x.id!==id);
 save();alternatives();toast("Pyramide abandonnée. Choisissez une autre figure.");
});
function reviewState(id){
 if(abandoned(id))return '<span class="cr-review-state" style="background:#e2e8f0;color:#334155">Abandonnée · Non validée</span>';
 if(state.approved[id])return '<span class="cr-review-state approved">'+(studentSession.auto?"✓ Prête":"🔒 Validée")+'</span>';
 if(state.attempts[id]?.reviewStatus==="rework")return '<span class="cr-review-state rework">↻ À retravailler</span>';
 return '<span class="cr-review-state pending">⏳ À valider</span>';
}
function pairs(id,f){
 return '<div class="cr-pairs"><div class="cr-pair"><strong>MODÈLE À RÉALISER</strong>'+modelPhoto(f)+'</div><div class="cr-pair"><strong>NOTRE RÉALISATION</strong>'+actualPhoto(id)+'</div></div>';
}
repertoire=function(){
 const entries=assessments();
 const filters='<div class="cr-filters"><button class="cr-filter '+(directoryFilter==="all"?'selected':'')+'" data-cr-filter="all">Toutes <b>'+entries.length+'</b></button>'+TYPES.map(n=>'<button class="cr-filter '+(directoryFilter===String(n)?'selected':'')+'" data-cr-filter="'+n+'">'+TYPES_NAME[n]+' <b>'+categoryCount(n)+'</b></button>').join("")+'</div>';
 const groups=(directoryFilter==="all"?TYPES:[Number(directoryFilter)]).map(n=>{
 const thisGroup=entries.filter(e=>e.f.n===n);
 const cards=thisGroup.map(({id,a,f})=>'<article class="card cr-repertoire-card '+(abandoned(id)?'abandoned':'')+'">'+
 '<div class="cr-repertoire-heading"><h3>'+escapeHtml(f.name)+'</h3>'+badge(f)+reviewState(id)+'</div>'+
 pairs(id,f)+
 (a.reviewStatus==="rework"?'<p class="cr-feedback-text">↻ Le professeur demande un nouvel essai. '+escapeHtml(a.feedback||"")+'</p>':a.feedback?'<p class="cr-feedback-text">'+escapeHtml(a.feedback)+'</p>':'')+
 '<div class="cr-annotation-preview" data-cr-annotation="'+escapeHtml(id)+'"></div>'+
 '<div class="cr-repertoire-actions">'+studentActions(id)+'</div>'+
 '</article>').join("");
 return '<section class="cr-group"><div class="cr-group-heading"><h2>'+TYPES_NAME[n]+'</h2><span>'+thisGroup.length+' réalisation(s)</span></div>'+(cards||'<div class="cr-empty">Aucune photo enregistrée. Choisissez une figure dans la bibliothèque et photographiez votre essai.</div>')+'</section>';
 }).join("");
 return '<div class="spread section"><h2>Répertoire de '+escapeHtml(state.group)+'</h2><button class="btn secondary sm" data-go="prof">Validation professeur</button></div><p class="muted">Comparez chaque réalisation au modèle. Seules les photos validées par le professeur peuvent être ajoutées à l’enchaînement.</p>'+filters+groups;
};
chooseApproved=function(){
 const entries=assessments().filter(e=>state.approved[e.id]);
 const content=TYPES.map(n=>{
  const items=entries.filter(e=>e.f.n===n);if(!items.length)return "";
  return '<section class="cr-choice-section"><h3>'+TYPES_NAME[n]+'</h3>'+
  items.map(e=>'<div class="cr-choice-item"><div class="cr-choice-thumb"><img data-media="photo-'+escapeHtml(e.id)+'" alt="Photo du groupe"></div><div class="cr-choice-name"><strong>'+escapeHtml(e.f.name)+'</strong><br>'+badge(e.f)+'</div><button class="btn sm" data-pick="'+escapeHtml(e.id)+'">Ajouter</button></div>').join("")+'</section>';
 }).join("");
 openModal('<h2>Choisir une réalisation validée</h2><p class="muted">Votre répertoire : duos, trios, quatuors et quintettes.</p>'+(content||'<div class="notice warn">Aucune pyramide encore validée.</div>'));
 hydrateImages();
};
const lockKey="acrostudio.protection.v1";
function locked(){
 if(sessionMode)return studentSession.lock;
 try{
 const mode=localStorage.getItem(lockKey);
 return mode===null?!!state.teacherHash:mode==="on";
 }catch{return true}
}
function canReview(){return tab==="prof"&&(!locked()||teacherUnlocked)}
const mail=document.getElementById("requestCode");
function status(){
 document.getElementById("lockStatus").textContent=locked()?"Validation protégée par code":"Validation libre · tout utilisateur peut valider";
}
status();
function teacherEntry(){
 if(sessionMode&&studentSession.version===1&&locked())return `<section class="card"><h2>Ancien lien de séance</h2><p>Ce lien utilise le code d’origine. Il ne contient pas de code personnel ni de figures à débloquer. Pour un nouveau cycle, demandez au professeur le lien actualisé.</p><label class="field">Code d’origine<input type="password" id="teacherPin" maxlength="8" inputmode="numeric" autocomplete="off"></label><button class="btn" id="teacherUnlock">Reprendre la validation</button></section>`;
 if(sessionMode&&!locked()&&hasReserve())return '<section class="card"><h3>Validation libre · Déverrouillage réservé au professeur</h3><label class="field">Code du cycle<input type="password" maxlength="8" id="teacherPin" inputmode="numeric" autocomplete="off"></label><button class="btn" id="teacherUnlock">Gérer les figures verrouillées</button></section>';
 if(sessionMode)return locked()?`<section class="card"><h2>Validation professeur</h2><label class="field">Code enseignant<input type="password" id="teacherPin" maxlength="8" inputmode="numeric" autocomplete="off"></label><button class="btn" id="teacherUnlock">Déverrouiller</button></section>`:'<p class="notice warn">Validation libre choisie pour cette séance.</p>';

 const active=locked();
 if(!active)return '<p class="notice warn">Mode libre hors cycle. Pour choisir votre code et les figures à déverrouiller, préparez un cycle puis ouvrez le lien élève.</p>';
 return `<section class="card" style="margin-bottom:18px"><h2>${active?"Validation protégée":"Validation libre"}</h2>
 <p>${active?"Saisissez le code enseignant pour valider les photos.":"Sans protection, les élèves peuvent valider eux-mêmes les photos. L’enseignant reste responsable des validations."}</p>
 <label class="field">Code enseignant<input id="teacherPin" maxlength="8" type="password" inputmode="numeric" autocomplete="off" placeholder="Votre code"></label>
 <button class="btn" id="teacherUnlock">${active?"Déverrouiller":"Activer la protection"}</button>
 <a class="btn secondary" href="${mail.href}">Contacter le concepteur</a>
 <p class="muted">Protection locale dans ce navigateur, pour les deux cycles de cet appareil.</p></section>`;
}
const checkPin=async value=>sessionMode&&studentSession.version===2?
  !!studentSession.proof&&(await Studio.derive(value,studentSession.key))===studentSession.proof:Studio.check(value);
function setMode(on){
 if(sessionMode)return;
 try{localStorage.setItem(lockKey,on?"on":"off")}catch{return toast("Stockage indisponible. Modification annulée.")}
 teacherUnlocked=false;status();render();
 toast(on?"Protection activée. Accès verrouillé.":"Validation libre activée");
}
window.addEventListener("storage",e=>{
 if(e.key===lockKey){teacherUnlocked=false;status();if(tab==="prof"){closeModal();render()}}
});
// L’ordre des cartes reste figé pendant la visite du professeur : aucune carte ne glisse sous le doigt.
let reviewOrder=null;
function teacherPanel(){
 const all=assessments();
 reviewOrder??=[...all].sort((a,b)=>(state.approved[a.id]?1:0)-(state.approved[b.id]?1:0)).map(e=>e.id);
 for(const e of all)if(!reviewOrder.includes(e.id))reviewOrder.push(e.id);
 const items=reviewOrder.map(id=>all.find(e=>e.id===id)).filter(Boolean);
 const pending=items.filter(e=>!state.approved[e.id]&&!["rework","abandoned"].includes(e.a.reviewStatus)).length;
 const approved=items.filter(e=>state.approved[e.id]).length;
 const rework=items.filter(e=>!state.approved[e.id]&&e.a.reviewStatus==="rework").length;
 const cards=items.map(e=>'<article class="card cr-teacher-card '+(abandoned(e.id)?'abandoned':'')+'">'+
 '<div class="cr-teacher-head"><div><h3>'+escapeHtml(e.f.name)+'</h3><span class="muted">'+TYPES_NAME[e.f.n]+' · '+escapeHtml(state.group)+'</span></div>'+reviewState(e.id)+'</div>'+
 pairs(e.id,e.f)+
 '<div class="cr-teacher-bottom cr-quick-actions">'+
 (abandoned(e.id)?'<button class="btn secondary" data-cr-quick="reactivate" data-id="'+escapeHtml(e.id)+'">Réactiver pour correction</button>':
 '<button type="button" class="btn cr-quick-approve" data-cr-quick="approve" data-id="'+escapeHtml(e.id)+'">✓ Valider</button>'+
 '<button type="button" class="btn secondary cr-quick-rework" data-cr-quick="rework" data-id="'+escapeHtml(e.id)+'">↻ À corriger</button>'+
 '<button type="button" class="btn secondary" data-cr-review="'+escapeHtml(e.id)+'">✎ Annoter</button>')+
 '</div>'+
 (e.a.feedback?'<p class="cr-feedback-text">'+escapeHtml(e.a.feedback)+'</p>':'')+
 '</article>').join("");
 const old=previousTeacherPanel();
 const tools=old.includes('<div class="section"><h2>Ajouter une figure')?old.slice(old.indexOf('<div class="section"><h2>Ajouter une figure')):"";
 return '<div class="spread section cr-teacher-toolbar"><div><h2>Validation rapide</h2><p class="muted">Sur l’iPad du groupe : regardez la photo, puis validez ou demandez un nouvel essai.</p></div></div>'+
 '<div class="cr-teacher-stats"><span>⏳ '+pending+' à vérifier</span><span>✓ '+approved+' validée(s)</span><span>↻ '+rework+' à corriger</span><span>'+items.filter(e=>abandoned(e.id)).length+' abandonnée(s)</span></div>'+
 (cards?'<div class="cr-teacher-list">'+cards+'</div>':'<div class="empty">Aucun essai à examiner.</div>')+
 '<div class="cr-finish"><span>'+(pending?pending+' photo'+(pending>1?'s':'')+' à vérifier':'✓ Tout est vérifié')+'</span><button class="btn" data-go="repertoire">'+(locked()||teacherUnlocked?'🔒 Terminer et verrouiller':'Terminer')+'</button></div>'+
 (teacherUnlocked&&!sessionMode?'<details class="cr-teacher-extras"><summary>Outils avancés du professeur</summary>'+tools+'<label class="field">Confirmer le code pour revenir à la validation libre<input type="password" inputmode="numeric" maxlength="8" autocomplete="off" id="disablePin"></label><button class="btn secondary" id="disableProtection">Désactiver la protection</button></details>':'');
}
document.addEventListener("click",async e=>{
 if(!e.target.closest("#disableProtection")||tab!=="prof"||!teacherUnlocked)return;
 const field=document.querySelector("#disablePin");
 const valid=await checkPin(field.value);
 if(!teacherUnlocked||tab!=="prof"||!field.isConnected)return;
 field.value="";
 if(!valid)return toast("Code incorrect");
 if(confirm("Autoriser tous les utilisateurs de cet appareil à valider sans code ?"))setMode(false);
});
let reserveView=false;
const hasReserve=()=>sessionMode&&studentSession.reserve?.length;
const availableLater=()=>studentSession.list.filter(f=>isReserved(f.id));
function renderReview(){
 if(!teacherUnlocked||!hasReserve())return (sessionMode&&studentSession.version===2&&!hasReserve()?'<p class="notice warn">Aucune figure verrouillée dans ce lien. Toutes les figures incluses sont déjà disponibles.</p>':'')+teacherPanel();
 const left=availableLater();
 const header=`<div class="cyNav"><button class="btn ${reserveView?"secondary":""}" id="reviewTab">Valider les photos</button><button class="btn ${reserveView?"":"secondary"}" id="reserveTab">Débloquer des figures · ${left.length}</button></div>`;
 if(!reserveView)return header+teacherPanel();
 return header+`<section class="card"><h2>${escapeHtml(state.group)} · Figures à débloquer</h2>
 <p>Les changements concernent uniquement ce groupe sur cet appareil. Ils seront inclus dans sa sauvegarde.</p>
 ${left.length?`<div id="bulkCy">${["A","B","C","D","E",2,3,4,5,"*"].filter(k=>left.some(f=>k==="*"||k===f.level||k===f.n)).map(k=>`<button class="btn secondary sm" data-batch="${k}">${k==="*"?"Tout sélectionner":typeof k==="number"?["","","Duos","Trios","Quatuors","Quintettes"][k]:"Niveau "+k}</button>`).join("")}<button class="btn secondary sm" data-batch="-">Effacer la sélection</button></div>
 <div id="cyChoices">${left.map(f=>`<label><img src="${f.imageData}" alt=""><input type="checkbox" value="${escapeHtml(f.id)}"> ${escapeHtml(f.name)}<small>${f.n} élèves · Niveau ${f.level}</small></label>`).join("")}</div>`:"<p>Toutes les figures de ce cycle sont disponibles.</p>"}
 <div class="cyNav cyBottom"><button class="btn secondary" data-go="repertoire">Terminer et verrouiller</button>${left.length?'<button class="btn" id="applyRelease" disabled>Débloquer la sélection</button>':""}</div></section>`;
}
const choices=()=>Array.from(document.querySelectorAll("#cyChoices input:checked"));
function recount(){
 const n=choices().length,b=document.querySelector("#applyRelease");
 if(!b)return;
 b.disabled=!n;b.textContent=n?"Débloquer · "+n:"Débloquer la sélection";
}
document.addEventListener("change",e=>{if(e.target.matches("#cyChoices input"))recount()});
document.addEventListener("click",e=>{
 if(!teacherUnlocked||tab!=="prof"||!hasReserve())return;
 const b=e.target.closest("button");if(!b)return;
 if(["reviewTab","reserveTab"].includes(b.id)){reserveView=b.id==="reserveTab";render();scrollTo(0,0);return}
 const k=b.dataset.batch;
 if(k){
 const ids=new Set(availableLater().filter(f=>k==="*"||k===String(f.n)||k===f.level).map(f=>f.id));
 document.querySelectorAll("#cyChoices input").forEach(el=>{if(k==="-")el.checked=false;else if(ids.has(el.value))el.checked=true});
 recount();return;
 }
 if(b.id!=="applyRelease")return;
 const ids=choices().map(el=>el.value),figures=availableLater().filter(f=>ids.includes(f.id));
 if(!figures.length||!confirm("Débloquer pour "+state.group+" uniquement ?\n\n"+figures.map(f=>f.name).join(" · ")+"\n\nLes figures resteront accessibles pour la suite du cycle."))return;
 const opened=[...new Set([...(state.opened||[]),...ids])],fresh=[...new Set([...(state.fresh||[]),...ids])];
 try{localStorage.setItem(KEY,JSON.stringify({...state,opened,fresh}))}catch{return toast("Stockage indisponible. Aucun déverrouillage enregistré.")}
 Object.assign(state,{opened,fresh});
 teacherUnlocked=false;reserveView=false;filterN=filterL="Tous";showApprovedOnly=false;
 navigate("catalogue");
 openModal(`<div class="cyCelebrate"><span>🔓</span><h2>${ids.length===1?"Nouvelle pyramide débloquée !":ids.length+" nouvelles pyramides débloquées !"}</h2><p>Votre professeur a ouvert de nouvelles possibilités pour ${escapeHtml(state.group)}.</p><button class="btn" id="discoverCy">Découvrir</button></div>`);
 document.querySelector("#discoverCy").onclick=()=>{closeModal();document.querySelector(".cyNew")?.closest(".card")?.scrollIntoView({block:"center"})};
});

const previousTeacherPanel=profView;
profView=function(){return (sessionMode?"":'<p><a class="btn secondary" href="prof.html?v=15">Préparer un cycle et gérer mes figures →</a></p>')+(teacherUnlocked?"":teacherEntry())+(canReview()?renderReview():"")};
unlock=async function(){
 const field=document.getElementById("teacherPin");
 if(!field||tab!=="prof")return;
 const active=locked(),valid=await checkPin(field.value);
 if(!field.isConnected||tab!=="prof"||active!==locked())return;
 field.value="";
 if(!valid){
  field.setAttribute("aria-invalid","true");
  field.style.borderColor="#b42318";
  let error=document.querySelector("#pinError");
  if(!error){error=document.createElement("p");error.id="pinError";error.role="alert";error.style.color="#a31b13";field.after(error)}
  error.textContent="Code incorrect. Réessayez avec le code de ce cycle.";
  field.oninput=()=>{error.remove();field.removeAttribute("aria-invalid");field.style.borderColor=""};
  field.focus();return;
 }
 if(!active&&!sessionMode)return;
 reserveView=!active&&!!hasReserve();
 teacherUnlocked=true;render();window.scrollTo(0,0);
};
function lockAfterDecision(){
 render();
}
let activeId=null;
let rawImage=null,strokes=[],currentStroke=null;
function canvasPreview(){
 const canvas=document.getElementById("cr-review-canvas");
 if(!canvas||!rawImage)return;
 const ctx=canvas.getContext("2d");canvas.width=rawImage.width;canvas.height=rawImage.height;
 ctx.drawImage(rawImage,0,0);
 ctx.lineWidth=Math.max(5,canvas.width/150);ctx.strokeStyle="#ed2424";ctx.lineCap="round";ctx.lineJoin="round";
 strokes.forEach(points=>{
   if(points.length<2)return;
   ctx.beginPath();ctx.moveTo(points[0][0]*canvas.width,points[0][1]*canvas.height);
   points.slice(1).forEach(p=>ctx.lineTo(p[0]*canvas.width,p[1]*canvas.height));
   ctx.stroke();
 });
}
async function openReview(id){
 const f=byId(id);if(!f||!state.attempts[id])return;
 activeId=id;strokes=[];currentStroke=null;rawImage=null;
 openModal('<div class="cr-review-modal"><div class="cr-review-header"><h2>Corriger : '+escapeHtml(f.name)+'</h2><span>Stylet ou doigt</span></div>'+
 '<div class="cr-review-compare"><div class="cr-review-reference"><strong>MODÈLE</strong>'+modelPhoto(f)+'</div>'+
 '<div class="cr-review-actual"><strong>PHOTO ANONYMISÉE</strong><canvas id="cr-review-canvas" aria-label="Photographie annotable"></canvas></div></div>'+
 '<p class="muted">Dessinez directement sur la photo pour entourer les défauts. La version d’origine est conservée.</p>'+
 '<div class="cr-review-controls"><button class="btn secondary sm" id="cr-undo">↶ Annuler un tracé</button><button class="btn secondary sm" id="cr-clear">Effacer les tracés</button></div>'+
 '<label class="field"><span>Retour du professeur (facultatif)</span><textarea rows="2" id="cr-feedback" placeholder="Ex. Bassin trop bas ; bras à tendre...">'+escapeHtml(state.attempts[id].feedback||"")+'</textarea></label>'+
 '<div class="cr-review-actions"><button class="btn secondary" id="cr-save-feedback">Enregistrer la correction</button><button class="btn danger" id="cr-rework">À retravailler</button><button class="btn" id="cr-approve">Valider la pyramide</button></div></div>');
 hydrateImages();
 const photo=await dbGet("photo-"+id);
 if(!photo){toast("Photo introuvable sur cet iPad");return}
 const img=new Image();
 img.onload=()=>{
  rawImage=img;
  const canvas=document.getElementById("cr-review-canvas");if(!canvas)return;
  const width=Math.min(1200,img.naturalWidth),scale=width/img.naturalWidth;
  const off=document.createElement("canvas");off.width=Math.round(width);off.height=Math.round(img.naturalHeight*scale);
  off.getContext("2d").drawImage(img,0,0,off.width,off.height);
  rawImage=off;canvasPreview();
  canvas.style.touchAction="none";
  const point=e=>{const b=canvas.getBoundingClientRect();return [Math.max(0,Math.min(1,(e.clientX-b.left)/b.width)),Math.max(0,Math.min(1,(e.clientY-b.top)/b.height))]};
  canvas.onpointerdown=e=>{e.preventDefault();currentStroke=[point(e)];canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{if(!currentStroke)return;currentStroke.push(point(e));canvasPreview();const ctx=canvas.getContext("2d");ctx.strokeStyle="#ed2424";ctx.lineWidth=Math.max(5,canvas.width/150);ctx.beginPath();const arr=currentStroke;ctx.moveTo(arr[0][0]*canvas.width,arr[0][1]*canvas.height);arr.slice(1).forEach(p=>ctx.lineTo(p[0]*canvas.width,p[1]*canvas.height));ctx.stroke()};
  canvas.onpointerup=e=>{if(!currentStroke)return;currentStroke.push(point(e));strokes.push(currentStroke);currentStroke=null;canvasPreview()};
  canvas.onpointercancel=()=>{currentStroke=null;canvasPreview()};
 };
 img.src=photo;
 document.getElementById("cr-undo").onclick=()=>{strokes.pop();canvasPreview()};
 document.getElementById("cr-clear").onclick=()=>{strokes=[];canvasPreview()};
 async function saveCorrection(status){
 if(!canReview())return toast("Accès professeur requis");
 
  if(!rawImage||!activeId)return toast("La photo n'est pas encore chargée");
  canvasPreview();
  const canvas=document.getElementById("cr-review-canvas");
  const data=canvas.toDataURL("image/jpeg",.88);
  await dbSet("review-"+id,data);
 if(!canReview())return toast("Accès professeur requis");
 
  const a=state.attempts[id];delete a.priorReview;a.feedback=document.getElementById("cr-feedback").value.trim().slice(0,800);
  a.reviewDate=new Date().toISOString();
  if(status==="approved"){state.approved[id]=true;a.reviewStatus="approved"}
  if(status==="rework"){delete state.approved[id];a.reviewStatus="rework";state.sequence=state.sequence.filter(s=>s.id!==id)}
  save();closeModal();
  if(status){lockAfterDecision();toast(status==="approved"?"Photo corrigée et figure validée":"Correction enregistrée · nouvel essai demandé")}
  else{render();toast("Annotation enregistrée")}
 }
 document.getElementById("cr-save-feedback").onclick=()=>saveCorrection();
 document.getElementById("cr-rework").onclick=()=>saveCorrection("rework");
 document.getElementById("cr-approve").onclick=()=>saveCorrection("approved");
}
document.addEventListener("click",e=>{
 const b=e.target.closest("button[data-cr-quick]");
 if(!b)return;
 e.preventDefault();
 e.stopImmediatePropagation();
 const id=b.dataset.id,status=b.dataset.crQuick;
 if(!canReview())return toast("Accès professeur requis");
 
 if(!state.attempts[id]||!fig(id))return toast("Réalisation introuvable");
 const a=state.attempts[id];
 if(status==="reactivate"&&abandoned(id)){
  a.reviewStatus="rework";delete a.abandonedAt;save();render();return toast("Pyramide à retravailler");
 }
 if(abandoned(id))return;
 if(status==="approve"){
  state.approved[id]=true;a.reviewStatus="approved";a.reviewDate=new Date().toISOString();
  save();render();toast(fig(id).name+" validée");
 }else if(status==="rework"){
  delete state.approved[id];a.reviewStatus="rework";a.reviewDate=new Date().toISOString();
  state.sequence=state.sequence.filter(x=>x.id!==id);
  save();render();toast(fig(id).name+" · nouvelle réalisation demandée");
 }
},true);
document.addEventListener("click",e=>{
 const button=e.target.closest('button');
 if(!button)return;
 if(button.dataset.crFilter){directoryFilter=button.dataset.crFilter;render()}
 if(button.dataset.crReview){
 if(!canReview())return toast("Accès professeur requis");
 e.preventDefault();openReview(button.dataset.crReview)}
},true);
const previousNavigate=navigate;
navigate=function(target){if(target!=="prof")teacherUnlocked=false;if(target!=="prof"||tab!=="prof")reviewOrder=null;previousNavigate(target);};
const previousRender=render;
render=function(){
 if(tab!=="prof")teacherUnlocked=false;
 previousRender();
 const ref=document.getElementById("view");
 if(!ref)return;
 if(tab==="prof"&&teacherUnlocked){
  ref.insertAdjacentHTML("afterbegin",`<div id="pinSuccess" role="status" style="border:1px solid #7ec9a8;border-left:6px solid #11834c;background:#e4faee;color:#075337;border-radius:14px;padding:14px 18px;margin:0 0 15px;overflow-wrap:anywhere"><strong>✓ Code validé · Espace professeur ouvert</strong><br>${escapeHtml(state.group)} · Sur cet appareil uniquement</div>`);
 }
 if(tab==="repertoire"){
  assessments().forEach(({id})=>{
   const panel=[...ref.querySelectorAll("[data-cr-annotation]")].find(el=>el.dataset.crAnnotation===id);
   if(!panel)return;
   dbGet("review-"+id).then(img=>{if(img&&panel.isConnected)panel.innerHTML='<img class="cr-annotation-img" src="'+img+'" alt="Photographie avec les remarques encerclées par le professeur"><span>'+(state.attempts[id]?.priorReview?'Correction de l’essai précédent':'Correction du professeur')+'</span>'}).catch(()=>{});
  });
 }
};
/* Verrouillage automatique : l’iPad rendu aux élèves ne reste jamais en mode professeur. */
const IDLE_MS=120000;let lastTouch=Date.now();
for(const type of ["pointerdown","pointermove","keydown","scroll"])document.addEventListener(type,()=>{lastTouch=Date.now()},{capture:true,passive:true});
function autoLock(){
 if(!teacherUnlocked)return;
 teacherUnlocked=false;closeModal();navigate("prof");
 toast("Espace professeur verrouillé automatiquement");
}
setInterval(()=>{if(Date.now()-lastTouch>=IDLE_MS)autoLock()},5000);
document.addEventListener("visibilitychange",()=>{if(document.hidden)autoLock()});
})();