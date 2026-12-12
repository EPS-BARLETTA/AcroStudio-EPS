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
function reviewState(id){
 if(state.approved[id])return '<span class="cr-review-state approved">✓ Validée</span>';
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
 const cards=thisGroup.map(({id,a,f})=>'<article class="card cr-repertoire-card">'+
 '<div class="cr-repertoire-heading"><h3>'+escapeHtml(f.name)+'</h3>'+badge(f)+reviewState(id)+'</div>'+
 pairs(id,f)+
 (a.reviewStatus==="rework"?'<p class="cr-feedback-text">↻ Le professeur demande un nouvel essai. '+escapeHtml(a.feedback||"")+'</p>':a.feedback?'<p class="cr-feedback-text">'+escapeHtml(a.feedback)+'</p>':'')+
 '<div class="cr-annotation-preview" data-cr-annotation="'+escapeHtml(id)+'"></div>'+
 '<div class="cr-repertoire-actions"><button class="btn sm secondary" data-attempt="'+escapeHtml(id)+'">Refaire la photo</button><button class="btn sm secondary" data-edit-roles="'+escapeHtml(id)+'">Rôles</button>'+
 (state.approved[id]?'<button class="btn sm" data-add="'+escapeHtml(id)+'">+ Enchaînement</button>':'')+
 '<button class="btn sm danger" data-delete-photo="'+escapeHtml(id)+'">Supprimer la photo</button></div>'+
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
document.addEventListener("click",e=>{
 const field=document.querySelector("#teacherPin");
 if(!field||state.teacherHash||tab!=="prof")return;
 if(e.target.id==="generatePin"){
  let n;do{n=crypto.getRandomValues(new Uint16Array(1))[0]}while(n>=60000);
  field.value=String(n%10000).padStart(4,"0");field.type="text";
  document.querySelector("#confirmPin").value="";
 }else if(e.target.id==="showPin")field.type=field.type==="text"?"password":"text";
 else return;
 document.querySelector("#showPin").textContent=field.type==="text"?"Masquer":"Afficher";
});
function teacherEntry(){
 const configured=!!state.teacherHash;
 if(!configured)return `<section class="card" style="max-width:560px">
<small>PREMIÈRE UTILISATION · ENSEIGNANT</small><h2>Choisir mon code professeur</h2>
<p>À faire par le professeur avant de distribuer l’iPad. Ce code reste dans ce navigateur pour ce cycle. Utilisez la navigation normale pour le conserver.</p>
<label class="field">Mon code à 4 chiffres<input type="password" maxlength="4" inputmode="numeric" id="teacherPin" autocomplete="off"></label>
<button class="btn secondary" id="generatePin">Générer un code</button> <button class="btn secondary" id="showPin">Afficher</button>
<label class="field">Confirmer le code<input type="password" maxlength="4" inputmode="numeric" id="confirmPin" autocomplete="off"></label>
<button class="btn" id="teacherUnlock">Enregistrer et ouvrir</button>
<p class="muted">Notez votre code à part. Ce verrou local ne vérifie pas l’identité de l’enseignant.</p></section>`;
 return '<div class="card" style="max-width:550px"><h2>'+(configured?'Déverrouiller le mode professeur':'Configuration initiale du mode professeur')+'</h2>'+
 '<p class="muted">'+(configured?'Code défini sur cet appareil. Validez les photos puis touchez « Terminer et verrouiller ».':'Vous êtes sur la page de configuration locale du professeur : choisissez un code de 4 chiffres, hors de la présence des élèves.')+'</p>'+
 '<label class="field"><span>'+(configured?'Code enseignant':'Créer le code local')+'</span><input id="teacherPin" type="password" inputmode="numeric" autocomplete="off" '+(configured?'':'maxlength="4"')+'></label>'+
 '<button class="btn" id="teacherUnlock">'+(configured?'Déverrouiller':'Créer le code et ouvrir')+'</button>'+
 '<p class="muted" style="font-size:12px">Ce code empêche les manipulations accidentelles, mais les données locales restent techniquement modifiables depuis l’appareil.</p></div>';
}
function teacherPanel(){
 const items=assessments().sort((a,b)=>(state.approved[a.id]?1:0)-(state.approved[b.id]?1:0));
 const pending=items.filter(e=>!state.approved[e.id]&&e.a.reviewStatus!=="rework").length;
 const approved=items.filter(e=>state.approved[e.id]).length;
 const rework=items.filter(e=>!state.approved[e.id]&&e.a.reviewStatus==="rework").length;
 const cards=items.map(e=>'<article class="card cr-teacher-card">'+
 '<div class="cr-teacher-head"><div><h3>'+escapeHtml(e.f.name)+'</h3><span class="muted">'+TYPES_NAME[e.f.n]+' · '+escapeHtml(state.group)+'</span></div>'+reviewState(e.id)+'</div>'+
 pairs(e.id,e.f)+
 '<div class="cr-teacher-bottom cr-quick-actions">'+
 '<button type="button" class="btn cr-quick-approve" data-cr-quick="approve" data-id="'+escapeHtml(e.id)+'">✓ Valider</button>'+
 '<button type="button" class="btn secondary cr-quick-rework" data-cr-quick="rework" data-id="'+escapeHtml(e.id)+'">↻ À corriger</button>'+
 '<button type="button" class="btn secondary" data-cr-review="'+escapeHtml(e.id)+'">✎ Annoter</button>'+
 '</div>'+
 (e.a.feedback?'<p class="cr-feedback-text">'+escapeHtml(e.a.feedback)+'</p>':'')+
 '</article>').join("");
 const old=previousTeacherPanel();
 const tools=old.includes('<div class="section"><h2>Ajouter une figure')?old.slice(old.indexOf('<div class="section"><h2>Ajouter une figure')):"";
 return '<div class="spread section cr-teacher-toolbar"><div><h2>Validation rapide</h2><p class="muted">Sur l’iPad du groupe : regardez la photo, puis validez ou demandez un nouvel essai.</p></div><button class="btn" data-go="repertoire">Terminer et verrouiller</button></div>'+
 '<div class="cr-teacher-stats"><span>⏳ '+pending+' à vérifier</span><span>✓ '+approved+' validée(s)</span><span>↻ '+rework+' à corriger</span></div>'+
 (cards?'<div class="cr-teacher-list">'+cards+'</div>':'<div class="empty">Aucun essai à examiner.</div>')+
 '<details class="cr-teacher-extras"><summary>Outils avancés du professeur</summary>'+tools+'<label class="field">Nouveau code professeur<input id="newTeacherPin" type="password" maxlength="4" inputmode="numeric" autocomplete="off" placeholder="4 chiffres"></label><button class="btn" id="changeTeacherPin">Modifier le code et verrouiller</button></details>';
}
document.addEventListener("click",async e=>{
 if(!e.target.closest("#changeTeacherPin")||tab!=="prof"||!teacherUnlocked)return;
 const pin=document.getElementById("newTeacherPin").value;
 if(!/^\d{4}$/.test(pin))return toast("Choisissez 4 chiffres");
 const hash=await digest("AcroStudioTeacherV1:"+pin);
 if(tab!=="prof"||!teacherUnlocked)return;
 state.teacherHash=hash;save();teacherUnlocked=false;render();toast("Nouveau code enregistré sur cet appareil");
});
const previousTeacherPanel=profView;
profView=function(){return teacherUnlocked?teacherPanel():teacherEntry();};
const prevUnlock=unlock;
unlock=async function(){
 const input=document.getElementById("teacherPin")?.value||"";
 if(!state.teacherHash){
  if(!/^\d{4}$/.test(input))return toast("Choisissez 4 chiffres");
  if(input!==document.getElementById("confirmPin")?.value)return toast("Les deux codes doivent être identiques");
  if(JSON.parse(localStorage.getItem(KEY)||"{}").teacherHash)return toast("Un code existe déjà. Rechargez la page.");
 }
 await prevUnlock();
 if(tab!=="prof")teacherUnlocked=false;
};
function lockAfterDecision(){
 navigate("prof");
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
 if(!teacherUnlocked||tab!=="prof")return toast("Accès professeur requis");
 
  if(!rawImage||!activeId)return toast("La photo n'est pas encore chargée");
  canvasPreview();
  const canvas=document.getElementById("cr-review-canvas");
  const data=canvas.toDataURL("image/jpeg",.88);
  await dbSet("review-"+id,data);
 if(!teacherUnlocked||tab!=="prof")return toast("Accès professeur requis");
 
  const a=state.attempts[id];a.feedback=document.getElementById("cr-feedback").value.trim().slice(0,800);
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
 if(!teacherUnlocked||tab!=="prof")return toast("Accès professeur requis");
 
 if(!state.attempts[id]||!fig(id))return toast("Réalisation introuvable");
 const a=state.attempts[id];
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
 if(!teacherUnlocked||tab!=="prof")return toast("Accès professeur requis");
 e.preventDefault();openReview(button.dataset.crReview)}
},true);
const previousNavigate=navigate;
navigate=function(target){if(target!=="prof")teacherUnlocked=false;previousNavigate(target);};
const previousRender=render;
render=function(){
 if(tab!=="prof")teacherUnlocked=false;
 previousRender();
 const ref=document.getElementById("view");
 if(!ref)return;
 if(tab==="repertoire"){
  assessments().forEach(({id})=>{
   const panel=[...ref.querySelectorAll("[data-cr-annotation]")].find(el=>el.dataset.crAnnotation===id);
   if(!panel)return;
   dbGet("review-"+id).then(img=>{if(img&&panel.isConnected)panel.innerHTML='<img class="cr-annotation-img" src="'+img+'" alt="Photographie avec les remarques encerclées par le professeur"><span>Correction du professeur</span>'}).catch(()=>{});
  });
 }
};
})();