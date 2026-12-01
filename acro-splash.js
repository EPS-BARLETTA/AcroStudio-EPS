/* Couverture sportive de défi : pas de texte institutionnel sur image */
(function(){
"use strict";
function setup(){
 const splash=document.getElementById("acro-splash");
 const panel=splash?.querySelector(".splash-panel");
 const poster=document.getElementById("acro-splash-image");
 if(!panel||!poster)return;
 panel.classList.add("mission-splash-panel");
 if(typeof ACRO_HERO_ART==="string"){
  poster.onload=function(){poster.style.display="block";const place=document.getElementById("acro-splash-placeholder");if(place)place.hidden=true};
  poster.src=ACRO_HERO_ART;
  const hero=document.querySelector(".mission-lead-art");
  if(hero)hero.style.backgroundImage='url("'+ACRO_HERO_ART+'")';
 }
 if(!panel.querySelector(".mission-splash-overlay")){
  const overlay=document.createElement("div");
  overlay.className="mission-splash-overlay";
  overlay.innerHTML='<div class="mission-splash-brand"><span class="mission-vauban" aria-label="Logo rond Vauban"></span><span>Acro<span class="accent">Studio</span> <small>EPS</small></span></div>'+
   '<div class="mission-splash-copy"><div class="mission-tag">MISSION ACROSPORT</div><h1>Votre équipe.<br>Votre défi.</h1><p>CHOISIR · TESTER · VALIDER · COMPOSER</p><div class="mission-chips"><span>DUOS</span><span>TRIOS</span><span>QUATUORS</span><span>QUINTETTES</span></div></div>';
  panel.insertBefore(overlay,poster.nextSibling);
 }
 const btn=document.getElementById("acro-splash-enter");
 if(btn)btn.innerHTML='Commencer le défi <span aria-hidden="true">→</span>';
 const note=panel.querySelector(".splash-note");
 if(note)note.textContent="Illustration sportive : ne pas reproduire cette figure.";
 const old=render;
 render=function(){old();if(tab==="accueil"){const hero=document.querySelector(".mission-lead-art");if(hero&&typeof ACRO_HERO_ART==="string")hero.style.backgroundImage='url("'+ACRO_HERO_ART+'")';}};
}
setup();
})();