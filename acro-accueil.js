/* AcroStudio EPS — Accueil Mission : interface courte et orientée action. */
(function(){
"use strict";
function nAttempts(){return Object.keys(state.attempts||{}).length}
function nApproved(){return Object.keys(state.approved||{}).filter(k=>!!state.approved[k]&&state.attempts[k]).length}
function nPlaced(){return (state.sequence||[]).filter(s=>s.type==="figure").length}
function isGroupNamed(){return state.group!=="Groupe 1"||(Array.isArray(state.prenoms)&&state.prenoms.some(s=>String(s||"").trim()))}
function nextAction(){
 if(!isGroupNamed())return {tab:"groupe",name:"Créer notre groupe",note:"Commencez par inscrire vos prénoms."};
 if(!nAttempts())return {tab:"catalogue",name:"Choisir une pyramide",note:"Parcourez les figures et prenez une photo."};
 if(!nApproved())return {tab:"repertoire",name:"Faire valider notre essai",note:"Montrez votre photo au professeur."};
 if(!nPlaced())return {tab:"composition",name:"Créer notre enchaînement",note:"Déposez une première figure sur le praticable."};
 return {tab:"composition",name:"Continuer notre enchaînement",note:"Placez, déplacez et reliez vos pyramides."};
}
home=function(){
 const next=nextAction();
 const done=nApproved(),attempt=nAttempts(),placed=nPlaced(),pending=Object.keys(state.attempts||{}).filter(id=>!state.approved[id]&&state.attempts[id]?.reviewStatus!=="rework").length;
 const group=escapeHtml(state.group||"Notre groupe");
 return '<div class="mission-home">'+
 '<section class="mission-lead"><div class="mission-lead-copy"><span class="mission-overline"><span class="mission-pulse"></span> ACROSTUDIO · EPS COLLÈGE</span><h2>Construisons notre <em>enchaînement.</em></h2><p>Des pyramides, des essais et une création collective.</p><div class="mission-main-actions"><button class="mission-primary" data-go="'+next.tab+'">'+escapeHtml(next.name)+' <span aria-hidden="true">→</span></button><button class="mission-minor" data-go="sauvegarde">↥ Reprendre une séance</button></div><small>'+escapeHtml(next.note)+'</small></div><div class="mission-lead-art" aria-hidden="true"><div class="mission-orbit orbit-a"></div><div class="mission-orbit orbit-b"></div><div class="mission-art-figure figure-one">★</div><div class="mission-art-figure figure-two">3<span>s</span></div><div class="mission-art-figure figure-three">✓</div><div class="mission-art-line"></div><div class="mission-art-foot">ENSEMBLE, PLUS HAUT</div></div></section>'+
 '<div class="mission-title-row"><h2>Votre parcours en 3 étapes</h2><span>'+group+' · '+state.members+' élèves</span></div>'+
 '<div class="mission-steps">'+
 '<button type="button" class="mission-step" data-go="catalogue"><span class="mission-step-no">01</span><span class="mission-step-icon mission-blue">▦</span><strong>Choisir</strong><small>Explorer les pyramides</small><span class="mission-step-arrow">→</span></button>'+
 '<button type="button" class="mission-step" data-go="repertoire"><span class="mission-step-no">02</span><span class="mission-step-icon mission-coral">◎</span><strong>Photographier et valider</strong><small>Photo et retour du prof</small><span class="mission-step-arrow">→</span></button>'+
 '<button type="button" class="mission-step" data-go="composition"><span class="mission-step-no">03</span><span class="mission-step-icon mission-green">▧</span><strong>Composer</strong><small>Déposer sur le praticable</small><span class="mission-step-arrow">→</span></button>'+
 '</div>'+
 '<section class="mission-bottom"><div class="mission-progress"><div class="mission-progress-head"><h3>Progression du groupe</h3><button data-go="groupe" class="mission-text-link">Modifier le groupe →</button></div>'+
 '<div class="mission-metrics"><span><b>'+attempt+'</b><small>essai'+(attempt>1?'s':'')+'</small></span><span><b>'+done+'</b><small>validée'+(done>1?'s':'')+'</small></span><span><b>'+placed+'</b><small>sur scène</small></span></div>'+
 (pending?'<p class="mission-pending">● '+pending+' pyramide'+(pending>1?'s':'')+' en attente de validation</p>':'<p class="mission-ready">✓ Votre progression est enregistrée sur cet iPad.</p>')+
 '</div><div class="mission-session"><span class="mission-session-mark">↘</span><h3>Sauvegarde de séance</h3><p>Enregistrez votre travail pour la prochaine fois.</p><button class="mission-session-button" data-go="sauvegarde">Fin de séance <span>→</span></button></div></section>'+
 '</div>';
};
const prevRender=render;
render=function(){
 prevRender();
 if(tab==="accueil"){
  const title=document.getElementById("page-title");
  const ey=document.getElementById("eyebrow");
  const sub=document.getElementById("page-subtitle");
  if(title)title.textContent="AcroStudio EPS";
  if(ey)ey.textContent="VOTRE ESPACE DE TRAVAIL";
  if(sub)sub.textContent="Une séance, un objectif, une progression.";
 }
};
})();