/* Couverture sportive de défi : pas de texte institutionnel sur image */
(function(){
"use strict";
function setup(){
 const splash=document.getElementById("acro-splash");
 const panel=splash?.querySelector(".splash-panel");
 const poster=document.getElementById("acro-splash-image");
 if(!panel||!poster)return;
 panel.classList.add("mission-splash-panel");
 if(false && typeof ACRO_HERO_ART==="string"){
  poster.onload=function(){poster.style.display="block";const place=document.getElementById("acro-splash-placeholder");if(place)place.hidden=true};
  poster.src=ACRO_HERO_ART;
  const hero=document.querySelector(".mission-lead-art");
  if(hero)hero.style.backgroundImage='url("'+ACRO_HERO_ART+'")';
 }
 if(!panel.querySelector(".mission-splash-overlay")){
  const overlay=document.createElement("div");
  overlay.className="mission-splash-overlay";
  overlay.innerHTML='<div class="mission-splash-brand"><span class="mission-vauban" aria-label="Logo rond Vauban"></span><span>Acro<span class="accent">Studio</span> <small>EPS</small></span></div>'+
   '<div class="mission-splash-copy"><div class="mission-tag">ACROSPORT · COLLÈGE</div><h1>Imagine.<br>Essaie.<br><em>Compose.</em></h1><p>Une équipe, des figures, un enchaînement.</p><div class="mission-chips"><span>CHOISIR</span><span>TESTER</span><span>VALIDER</span><span>COMPOSER</span></div></div>'+
   '<div class="mission-cover-deck" aria-hidden="true"><div class="mission-deck-card deck-one"><span class="mission-deck-number">01</span><span class="mission-deck-icon">◇</span><strong>Choisir</strong><small>La figure</small></div><div class="mission-deck-card deck-two"><span class="mission-deck-number">02</span><span class="mission-deck-icon">◎</span><strong>Tester</strong><small>3 secondes</small></div><div class="mission-deck-card deck-three"><span class="mission-deck-number">03</span><span class="mission-deck-icon">▤</span><strong>Composer</strong><small>En équipe</small></div></div>';
  panel.insertBefore(overlay,poster.nextSibling);
 }
 const btn=document.getElementById("acro-splash-enter");
 if(btn)btn.innerHTML='Commencer le défi <span aria-hidden="true">→</span>';
 const note=panel.querySelector(".splash-note");
 if(note)note.textContent="Un atelier de création collectif.";
 const old=render;
 render=function(){old();if(tab==="accueil"){const hero=document.querySelector(".mission-lead-art");if(hero&&typeof ACRO_HERO_ART==="string")hero.style.backgroundImage='url("'+ACRO_HERO_ART+'")';}};
}
setup();
})();