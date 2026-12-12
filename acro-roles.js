/* AcroStudio EPS - roles par figure, enregistrés uniquement sur cet appareil */
(function(){
"use strict";
state.rolesByFigure=state.rolesByFigure&&typeof state.rolesByFigure==="object"?state.rolesByFigure:{};
const ROLE_NAMES={"":"Choisir un rôle",P:"Porteur",V:"Voltigeur",A:"Aide",S:"Pareur",O:"Observateur / photographe"};
const ROLE_CLASSES={P:"acro-role-P",V:"acro-role-V",A:"acro-role-A",S:"acro-role-S",O:"acro-role-O"};
function currentNames(){
 const count=Math.max(4,Math.min(6,Number(state.members)||5));
 const names=Array.isArray(state.prenoms)?state.prenoms:[];
 return Array.from({length:count},(_,i)=>(typeof names[i]==="string"&&names[i].trim()?names[i].trim():"Élève "+(i+1)));
}
function getAssignment(id){const a=state.rolesByFigure?.[id];return a&&typeof a==="object"?a:{};}
function roleLabel(role){return ROLE_NAMES[role]||ROLE_NAMES[""];}
function roleTags(id){
 const people=currentNames(),a=getAssignment(id);
 const tags=people.flatMap((name,i)=>a[i]&&ROLE_CLASSES[a[i]]?['<span class="acro-role-tag '+ROLE_CLASSES[a[i]]+'">'+escapeHtml(name)+' · '+roleLabel(a[i])+'</span>']:[]);
 return tags.length?'<div class="acro-role-tags">'+tags.join("")+'</div>':'<p class="acro-no-roles">Rôles non attribués. Ouvrir la fiche pour désigner chaque élève.</p>';
}
function roleMarkup(id){
 const names=currentNames(),assignments=getAssignment(id),f=fig(id);
 const rows=names.map((name,i)=>'<label class="acro-role-person" data-role="'+(ROLE_CLASSES[assignments[i]]?assignments[i]:"")+'"><span class="acro-role-firstname">'+escapeHtml(name)+'</span><select class="acro-role-select" data-person="'+i+'" aria-label="Rôle de '+escapeHtml(name)+' pour '+escapeHtml(f?.name||"cette figure")+'">'+Object.entries(ROLE_NAMES).map(([v,label])=>'<option value="'+v+'" '+(assignments[i]===v?'selected':'')+'>'+label+'</option>').join("")+'</select></label>').join("");
 return '<section class="acro-roles-editor" data-figure="'+escapeHtml(id)+'"><div class="acro-roles-head"><div><strong>👥 Qui fait quoi dans cette pyramide ?</strong><p>Choisissez le rôle de chaque élève. Il peut changer à chaque figure.</p></div><button type="button" class="btn sm secondary" id="acro-open-group">Modifier le groupe</button></div><div class="acro-roles-grid">'+rows+'</div><div class="acro-roles-actions"><span class="acro-roles-status" role="status">'+Object.values(assignments).filter(Boolean).length+' rôle(s) attribué(s)</span><button type="button" class="btn sm" id="acro-save-roles">Enregistrer les rôles</button></div><p class="acro-roles-help">Couleurs des rôles attribués : <span class="acro-role-P">Porteur</span>, <span class="acro-role-V">Voltigeur</span>, <span class="acro-role-A">Aide</span>, <span class="acro-role-S">Pareur</span>. Les couleurs des tenues sur la photo sont celles de l’illustration d’origine. Vérifiez la répartition des rôles avec le professeur.</p></section>';
}
function progress(id){
 const roles=getAssignment(id),names=currentNames();
 const assigned=names.map((_,i)=>roles[i]).filter(r=>Object.prototype.hasOwnProperty.call(ROLE_CLASSES,r));
 const count=assigned.length+"/"+names.length+" rôles";
 if(assigned.length<names.length)return {msg:count+" · Choisis un rôle pour chacun."};
 if(!assigned.includes("P")||!assigned.includes("V"))return {msg:count+" · Il faut au moins un porteur et un voltigeur."};
 return {ok:true,msg:"✓ "+count+" · Photo disponible"};
}
const capture=openCapture;
openCapture=function(id){
 if(!fig(id))return;
 if(photoLock(id))return toast(photoLock(id));
 if(progress(id).ok)return capture(id);
 detail(id);
 document.querySelector("#modal-root .acro-roles-editor")?.scrollIntoView({block:"center"});
 toast(progress(id).msg);
};
const previousDetail=detail;
detail=function(id){
 previousDetail(id);
 const modal=document.querySelector("#modal-root .fiche-v2");
 if(!modal)return;
 const target=modal.querySelector(".fiche-steps")||modal.querySelector(".fiche-safety")||modal.querySelector(".fiche-more");
 if(!target)return;
 const wrap=document.createElement("div");
 wrap.innerHTML=roleMarkup(id);
 target.before(wrap.firstElementChild);
 const card=modal.querySelector(".acro-roles-editor");
 const controls=[...card.querySelectorAll(".acro-role-select")];
 const photo=modal.querySelector("#modalPhoto");
 const status=card.querySelector(".acro-roles-status");
 if(photoLock(id)){
  controls.forEach(el=>el.disabled=true);
  card.querySelector("#acro-open-group").remove();
  card.querySelector("#acro-save-roles").remove();
  card.querySelector(".acro-roles-head p").textContent="Photo et rôles en lecture seule.";
  status.textContent=photoLock(id);
  photo.disabled=true;photo.textContent=photoLock(id);
  return;
 }
 function refresh(){
  const result=progress(id);
  status.textContent=result.msg;
  status.style.color=result.ok?"#08734c":"#924500";
  photo.disabled=!result.ok;
  photo.style.opacity=result.ok?"1":".62";
  photo.textContent=result.ok?(state.attempts[id]?.reviewStatus==="rework"?"📷 Remplacer la photo":"📷 Photographier notre essai"):"🔒 Compléter les rôles";
 }
 controls.forEach(select=>select.addEventListener("change",()=>{
  select.closest(".acro-role-person").dataset.role=select.value;
  state.rolesByFigure??={};
  state.rolesByFigure[id]=Object.fromEntries(controls.filter(el=>el.value).map(el=>[el.dataset.person,el.value]));
  save();refresh();
 }));
 card.querySelector("#acro-open-group").onclick=()=>{closeModal();navigate("groupe")};
 card.querySelector("#acro-save-roles").remove();
 card.querySelector(".acro-roles-head p").textContent="Attribuez un rôle à chacun pour ouvrir la caméra. Enregistrement automatique.";
 refresh();
};
const previousRender=render;
render=function(){
 previousRender();
 if(tab==="repertoire"){
  document.querySelectorAll('#view img[data-media^="photo-"]').forEach(img=>{
   const id=img.dataset.media.slice(6);
   const actions=img.closest(".card")?.querySelector(".figure-actions");
   if(!actions)return;
   const node=document.createElement("div");
   node.className="acro-repertoire-roles";
   node.innerHTML='<strong>Répartition des rôles</strong>'+roleTags(id)+'<button class="btn sm secondary" type="button" data-edit-roles="'+escapeHtml(id)+'">Attribuer / modifier les rôles</button>';
   actions.before(node);
  });
 }
 if(tab==="composition"){
  document.querySelectorAll('.beat').forEach((el,i)=>{
   const figs=state.sequence.filter(s=>s.type==="figure");
   const id=figs[i]?.id;if(!id)return;
   const node=document.createElement("div");
   node.className="acro-composition-roles";node.innerHTML=roleTags(id);
   el.appendChild(node);
  });
 }
};
document.addEventListener("click",e=>{
 const b=e.target.closest('button[data-edit-roles]');
 if(b){detail(b.dataset.editRoles)}
});
})();