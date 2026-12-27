/* AcroStudio EPS — prénoms manquants : avertir le groupe et proposer le bon effectif.
   Aucun prénom n'est effacé ni déplacé : les rôles restent rattachés à la même place. */
(function(){
"use strict";
const names=()=>Array.from({length:state.members},(_,i)=>String(state.prenoms?.[i]||"").trim());
const missing=()=>names().filter(n=>!n).length;
/* Effectif réel si seules les dernières cases sont vides (ex. 4 prénoms sur 5). */
function realSize(){
 const list=names(),n=list.filter(Boolean).length;
 return n>=4&&n<state.members&&list.slice(0,n).every(Boolean)?n:0;
}
const text=()=>{const m=missing();return m===state.members?"Écrivez les prénoms du groupe.":m>1?"Il manque "+m+" prénoms.":m?"Il manque 1 prénom.":""};
window.acroMissingNames=text;
function box(link){
 if(!missing())return "";
 const n=realSize();
 return '<div class="acro-missing"><strong>⚠ '+text()+'</strong><div>'+(n?'<button type="button" class="btn" data-crew-size="'+n+'">Nous sommes '+n+'</button>':'')+(link?'<button type="button" class="btn secondary" data-crew-names>Compléter les prénoms</button>':'')+'</div></div>';
}
function refresh(){const el=document.getElementById("crewMissing");if(el)el.innerHTML=names().some(Boolean)?box(false):""}
/* Fin de séance : l'avertissement remplace le message vert. */
window.acroWarnNames=function(){
 document.getElementById("acro-save-panel")?.insertAdjacentHTML("afterbegin",box(true));
 const el=document.getElementById("acro-backup-result");if(el)el.classList.add("acro-backup-warn");
};
const previousRender=render;
render=function(){previousRender();if(tab==="groupe")refresh()};
const previousDetail=detail;
detail=function(id){
 previousDetail(id);
 if(!photoLock(id))document.querySelector("#modal-root .acro-roles-head")?.insertAdjacentHTML("afterend",box(true));
};
for(const type of ["input","change"])document.addEventListener(type,e=>{if(e.target.matches("#crewCount,.group-firstname"))refresh()});
document.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b)return;
 if(b.hasAttribute("data-crew-names")){
  closeModal();navigate("groupe");
  [...document.querySelectorAll(".group-firstname")].find(i=>!i.value.trim())?.focus();
 }
 if(b.dataset.crewSize){
  const id=document.querySelector("#modal-root .acro-roles-editor")?.dataset.figure;
  state.members=Number(b.dataset.crewSize);save();
  if(id){closeModal();render();detail(id)}else render();
  toast("Groupe de "+state.members+" élèves");
 }
});
})();
