/* AcroStudio EPS — plusieurs groupes ou classes sur le même iPad, avec le même lien.
   Chaque groupe a son espace (textes et photos). Changer de groupe n'efface rien. */
(function(){
"use strict";
if(!sessionMode)return;
const PREFIX="acrostudio_v1_state"+cycleBase;
const esc=escapeHtml;
function groups(){
 const out=[];
 for(let i=0;i<localStorage.length;i++){
  const key=localStorage.key(i);
  if(!key.startsWith(PREFIX))continue;
  const slot=key.slice(PREFIX.length);
  if(slot!==""&&!/^_g[a-f0-9]{12}$/.test(slot))continue;
  try{
   const s=slot===groupSlot?state:JSON.parse(localStorage.getItem(key));
   out.push({slot,teamRef:s.teamRef||"",prenoms:(s.prenoms||[]).filter(Boolean).join("|"),name:s.group||"Groupe",photos:Object.keys(s.attempts||{}).length,names:(s.prenoms||[]).filter(Boolean).length});
  }catch{}
 }
 return out.sort((a,b)=>a.name.localeCompare(b.name,"fr",{numeric:true}));
}
const hasWork=g=>g.photos>0||g.names>0||g.name!=="Groupe 1";
function activate(slot,existing){
 try{localStorage.setItem(groupSlotKey,slot);sessionStorage.setItem("acro_entree_directe","1");if(tab==="sauvegarde"&&existing)sessionStorage.setItem("acro_envoi","1")}
 catch{return toast("Stockage indisponible. Changement annulé.")}
 location.reload();
}
const newSlot=()=>"_g"+Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>b.toString(16).padStart(2,"0")).join("");
/* Où ranger un travail reçu : l'espace du même groupe, sinon un espace libre. Jamais par-dessus un autre groupe. */
window.acroSlotFor=function(incoming){
 const list=groups(),names=(incoming.prenoms||[]).filter(Boolean).join("|");
 const same=list.find(g=>g.teamRef&&g.teamRef===incoming.teamRef)||list.find(g=>names&&g.prenoms===names&&g.name===incoming.group&&(!g.teamRef||!incoming.teamRef));
 if(same)return {slot:same.slot,replace:hasWork(same)};
 const current=list.find(g=>g.slot===groupSlot);
 return current&&hasWork(current)?{slot:newSlot(),added:true}:{slot:groupSlot};
};
window.acroActivateGroup=activate;
function create(){
 const slot=newSlot();
 const used=new Set(groups().map(g=>g.name));let n=1;while(used.has("Groupe "+n))n++;
 try{localStorage.setItem(PREFIX+slot,JSON.stringify({group:"Groupe "+n}))}
 catch{return toast("Stockage saturé. Demande au professeur de supprimer un ancien groupe.")}
 activate(slot);
}
const canDelete=()=>teacherUnlocked||!studentSession.lock;
function remove(slot){
 const g=groups().find(x=>x.slot===slot);
 if(!g||!canDelete())return;
 if(!confirm("Supprimer définitivement « "+g.name+" » de cet iPad ?\n\n"+g.photos+" photo(s), prénoms et enchaînement seront effacés. Vérifie que sa sauvegarde est bien dans Fichiers."))return;
 localStorage.removeItem(PREFIX+slot);
 indexedDB.deleteDatabase("AcroStudioMedia"+cycleBase+slot);
 if(slot===groupSlot){
  const other=groups().find(x=>x.slot!==slot);
  return activate(other?other.slot:"");
 }
 openPicker();toast("Groupe supprimé de cet iPad");
}
function openPicker(){
 const list=groups().filter(g=>g.slot===groupSlot||hasWork(g));
 openModal('<h2>Quel groupe êtes-vous ?</h2><p class="muted">Chaque groupe garde ses prénoms, ses photos et son enchaînement sur cet iPad.</p><div class="acro-groups">'+
 list.map(g=>'<div class="acro-group-row"><button type="button" class="acro-group-pick" data-group-slot="'+esc(g.slot)+'"><strong>'+esc(g.name)+'</strong><small>'+(g.slot===groupSlot?"Ouvert actuellement · ":"")+g.photos+' photo'+(g.photos>1?'s':'')+'</small></button>'+
 (canDelete()?'<button type="button" class="btn sm danger" data-group-delete="'+esc(g.slot)+'" aria-label="Supprimer '+esc(g.name)+' de cet iPad">Supprimer</button>':'')+'</div>').join("")+
 '</div><button type="button" class="btn" id="acroNewGroup">＋ Nouveau groupe</button>');
}
document.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b)return;
 if(b.hasAttribute("data-groups")){e.preventDefault();return openPicker()}
 if(b.id==="acroNewGroup")return create();
 if(b.dataset.groupDelete!==undefined)return remove(b.dataset.groupDelete);
 if(b.dataset.groupSlot!==undefined)return b.dataset.groupSlot===groupSlot?closeModal():activate(b.dataset.groupSlot,true);
});
/* Page de garde : on annonce toujours quel groupe va s'ouvrir. */
window.acroGroupGate=function(){
 const enter=document.getElementById("acro-splash-enter"),splash=document.getElementById("acro-splash");
 let direct=false;
 try{direct=sessionStorage.getItem("acro_entree_directe")==="1";sessionStorage.removeItem("acro_entree_directe")}catch{}
 if(direct){splash.hidden=true;navigate(state.prenoms?.some(Boolean)?"accueil":"groupe");return}
 if(!groups().some(hasWork))return;
 enter.innerHTML='<span aria-hidden="true">▶</span>&nbsp; Continuer avec '+esc(state.group);
 const other=document.createElement("button");
 other.type="button";other.id="acroOtherGroup";other.className="acro-other-group";other.textContent="Un autre groupe";
 other.onclick=()=>{splash.hidden=true;openPicker()};
 enter.after(other);
};
const previousRender=render;
render=function(){
 previousRender();
 const view=document.getElementById("view");if(!view)return;
 if(tab==="groupe")view.querySelector(".acro-simple-actions")?.insertAdjacentHTML("beforeend",'<button type="button" class="btn secondary" data-groups>👥 Changer de groupe</button>');
 if(tab==="prof"&&(teacherUnlocked||!studentSession.lock))view.insertAdjacentHTML("beforeend",'<p><button type="button" class="btn secondary" data-groups>👥 Groupes sur cet iPad</button></p>');
};
})();
