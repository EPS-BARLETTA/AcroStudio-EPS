/* AcroStudio EPS — rappels sur l'accueil
 * 1. Demande à l'iPad de conserver les données de l'application.
 * 2. Bandeau si l'app est ouverte dans Safari au lieu de l'écran d'accueil.
 * 3. Rappel d'enregistrer la séance quand le travail a changé depuis la dernière sauvegarde. */
(function(){
const REF_KEY="acro_backup_ref";
const LATER_KEY="acro_install_later";

try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})}catch(e){}

function installed(){
 try{return navigator.standalone===true||window.matchMedia("(display-mode: standalone)").matches}catch(e){return false}
}
function fingerprint(){
 try{
  const copy=Object.assign({},state);
  delete copy.lastBackupAt;delete copy.teacherHash;
  const s=JSON.stringify(copy);let h=0;
  for(let i=0;i<s.length;i++){h=(h*31+s.charCodeAt(i))|0}
  return s.length+":"+h;
 }catch(e){return ""}
}
function readRef(){try{return JSON.parse(localStorage.getItem(REF_KEY)||"null")}catch(e){return null}}
function writeRef(ref){try{localStorage.setItem(REF_KEY,JSON.stringify(ref))}catch(e){}}
function hasWork(){
 return Object.keys(state.attempts||{}).length>0||(Array.isArray(state.sequence)&&state.sequence.length>0);
}
/* Mémorise l'état du travail au moment de chaque nouvelle sauvegarde (ou après une reprise). */
function trackBackup(){
 if(!state.lastBackupAt)return;
 const ref=readRef();
 if(!ref||ref.at!==state.lastBackupAt)writeRef({at:state.lastBackupAt,fp:fingerprint()});
}
function needsBackup(){
 if(!hasWork())return false;
 if(!state.lastBackupAt)return true;
 const ref=readRef();
 return !ref||ref.fp!==fingerprint();
}
function laterChosen(){try{return sessionStorage.getItem(LATER_KEY)==="1"}catch(e){return false}}

function banners(){
 let html="";
 if(!installed()&&!laterChosen()){
  html+='<div class="acro-reminder acro-reminder-install" role="note"><span class="acro-reminder-icon" aria-hidden="true">📲</span><div><strong>Installe AcroStudio sur l’écran d’accueil</strong><p>Dans Safari : bouton Partager, puis « Sur l’écran d’accueil ». Ouvert dans Safari, l’iPad peut effacer votre travail après quelques jours sans utilisation.</p></div><button type="button" class="btn secondary sm" id="acro-install-later">Plus tard</button></div>';
 }
 if(needsBackup()){
  html+='<div class="acro-reminder acro-reminder-save" role="status"><span class="acro-reminder-icon" aria-hidden="true">💾</span><div><strong>Pense à enregistrer ta séance</strong><p>'+(state.lastBackupAt?"Votre travail a changé depuis la dernière sauvegarde.":"Votre travail n’a encore jamais été enregistré.")+' Fais-le avant de rendre l’iPad.</p></div><button type="button" class="btn sm" data-go="sauvegarde">Enregistrer</button></div>';
 }
 return html;
}

const style=document.createElement("style");
style.textContent=".acro-reminder{display:flex;align-items:center;gap:14px;padding:14px 16px;margin:0 0 14px;border-radius:16px;border:1px solid;line-height:1.35}"+
".acro-reminder p{margin:2px 0 0;font-size:14px}.acro-reminder>div{flex:1}.acro-reminder-icon{font-size:26px}"+
".acro-reminder-install{background:#eef4ff;border-color:#b9cdf3;color:#18325c}"+
".acro-reminder-save{background:#fff6e5;border-color:#f3cf8a;color:#5a3a00}"+
".acro-reminder .btn{white-space:nowrap}";
document.head.appendChild(style);

const previousRender=render;
render=function(){
 previousRender.apply(this,arguments);
 trackBackup();
 if(tab!=="accueil")return;
 const view=document.getElementById("view");if(!view)return;
 view.querySelectorAll(".acro-reminder").forEach(n=>n.remove());
 const html=banners();
 if(html)view.insertAdjacentHTML("afterbegin",html);
};

document.addEventListener("click",e=>{
 const b=e.target.closest("#acro-install-later");if(!b)return;
 try{sessionStorage.setItem(LATER_KEY,"1")}catch(err){}
 b.closest(".acro-reminder")?.remove();
});

render();
})();
