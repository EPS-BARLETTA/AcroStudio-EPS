/* AcroStudio EPS - acro-code-prof.js
   Validation réservée au professeur : code 46.
   - L'Espace professeur demande le code.
   - Les boutons Valider / À retravailler / Annoter disparaissent côté élève.
   - Le mode professeur se referme dès qu'on quitte l'Espace professeur
     (ou avec le bouton « Verrouiller »).
   C'est un verrou pratique pour la classe, pas une sécurité informatique :
   le code est lisible dans le code source du site. */
(function(){
"use strict";
const CODE="46";
const PROTECTED='[data-cr-quick],[data-cr-review],[data-approve],[data-reject],#cr-approve,#cr-rework,#cr-save-feedback';

const inner=profView;
profView=function(){
  if(!teacherUnlocked){
    return '<section class="card pc-lock"><div class="pc-icon">🔒</div><h2>Espace professeur</h2>'+
      '<p class="muted">Réservé au professeur. Entrez le code pour valider les pyramides.</p>'+
      '<div class="pc-row"><input type="password" id="pcCode" inputmode="numeric" pattern="[0-9]*" autocomplete="off" maxlength="8" aria-label="Code professeur" placeholder="Code">'+
      '<button type="button" class="btn" id="pcOpen">Ouvrir</button></div></section>';
  }
  const html=inner().replace("Sur l’iPad du groupe : regardez la photo, puis validez ou demandez un nouvel essai. Aucun code.","Regardez la photo, puis validez ou demandez un nouvel essai. Verrouillez avant de rendre l’iPad.");
  return '<div class="pc-bar"><span>🔓 Mode professeur ouvert</span><button type="button" class="btn secondary sm" id="pcClose">🔒 Verrouiller</button></div>'+html;
};

function tryOpen(){
  const input=document.getElementById("pcCode");if(!input)return;
  if(input.value.trim()===CODE){teacherUnlocked=true;render();toast("Mode professeur ouvert")}
  else{input.value="";input.focus();toast("Code incorrect")}
}
function lock(){teacherUnlocked=false;render();toast("Espace professeur verrouillé")}

window.addEventListener("click",e=>{
  if(e.target.closest("#pcOpen")){e.preventDefault();return tryOpen()}
  if(e.target.closest("#pcClose")){e.preventDefault();return lock()}
  if(!teacherUnlocked&&e.target.closest(PROTECTED)){
    e.preventDefault();e.stopImmediatePropagation();
    toast("Seul le professeur peut valider une pyramide.");
  }
},true);
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target&&e.target.id==="pcCode"){e.preventDefault();tryOpen()}});

/* Quitter l'Espace professeur referme le mode professeur. */
const prevNavigate=navigate;
navigate=function(t){if(t!=="prof")teacherUnlocked=false;return prevNavigate(t)};

/* Côté élève : pas de boutons de validation. */
const prevRender=render;
render=function(){
  prevRender();
  document.body.classList.toggle("pc-open",!!teacherUnlocked);
  if(!teacherUnlocked){
    document.querySelectorAll(".cr-direct-validation").forEach(el=>el.remove());
    document.querySelectorAll("#view .cr-review-state.pending").forEach(el=>el.textContent="⏳ En attente du prof");
  }
  if(tab==="prof"&&!teacherUnlocked){const i=document.getElementById("pcCode");if(i)setTimeout(()=>i.focus(),50)}
};

const css=document.createElement("style");
css.textContent=".pc-lock{max-width:440px;margin:10px auto;text-align:center;padding:28px}.pc-icon{font-size:40px}.pc-lock h2{margin:6px 0}"+
".pc-row{display:flex;gap:10px;justify-content:center;margin-top:16px}#pcCode{width:150px;min-height:52px;font-size:24px;text-align:center;letter-spacing:6px;border:1px solid #cfdcec;border-radius:12px}"+
".pc-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;background:#ecfdf3;border:1px solid #a7e3bf;color:#14532d;font-weight:700;border-radius:14px;padding:10px 14px;margin-bottom:16px}"+
"body:not(.pc-open) .cr-direct-validation{display:none!important}";
document.head.appendChild(css);
render();
})();
