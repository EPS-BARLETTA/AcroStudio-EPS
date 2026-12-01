/* AcroStudio EPS — lexique de l'acrosport (vocabulaire spécifique, collège). */
(function(){
"use strict";
const LEX=[
 ["Les rôles",[
  ["Porteur","Élève qui supporte le poids d’un ou plusieurs partenaires. Il forme une base stable et ne bouge pas pendant le maintien."],
  ["Voltigeur","Élève porté, en appui sur le ou les porteurs. Il monte, tient la position gainée, puis redescend sans sauter."],
  ["Aide","Élève qui accompagne le montage et le démontage du voltigeur, en restant en contact avec lui."],
  ["Pareur","Élève placé près de la pyramide, prêt à intervenir pour protéger une chute. Il ne participe pas à la figure."]
 ]],
 ["La figure",[
  ["Pyramide (figure statique)","Figure collective tenue immobile pendant 3 secondes."],
  ["Montage","Phase où l’on construit la pyramide, porteurs d’abord, voltigeur ensuite."],
  ["Maintien","Phase où la pyramide est tenue immobile 3 secondes, regard fixé sur un point."],
  ["Démontage","Phase où l’on défait la pyramide dans l’ordre inverse du montage : le voltigeur descend en premier."],
  ["Prise","Façon de se tenir entre partenaires : main-main, main-poignet, main-cheville. Une prise doit être solide et ne jamais glisser."],
  ["Contrepoids","Équilibre obtenu quand deux partenaires tirent ou poussent l’un contre l’autre. Si l’un lâche, l’autre tombe : on relâche ensemble."],
  ["Cotation","Valeur en points de la difficulté d’une figure, indiquée sur les planches."],
  ["Niveaux A à E","Classement des figures de la plus simple (A) à la plus difficile (E)."]
 ]],
 ["Les positions",[
  ["Quatre appuis (quadrupédie)","Mains au sol sous les épaules, genoux sous les hanches, dos plat."],
  ["Planche faciale","Position de pompe : ventre vers le sol, corps aligné des épaules aux pieds."],
  ["Planche dorsale","Ventre vers le haut, mains et pieds au sol, bassin levé et aligné."],
  ["Fente","Un pied devant, genou arrière posé au sol, cuisse avant horizontale."],
  ["Chaise","Jambes fléchies, cuisses horizontales, dos droit, comme assis sur une chaise invisible."],
  ["Appui renversé (ATR)","Équilibre sur les mains, tête en bas, corps vertical et gainé."],
  ["Équerre","Jambes tendues à 90° par rapport au tronc."],
  ["Arabesque","Équilibre sur une jambe, l’autre tendue en arrière, buste penché vers l’avant."],
  ["Pont","Corps arqué, ventre vers le haut, en appui sur les mains et les pieds."]
 ]],
 ["Sécurité et placement",[
  ["Gainage (tonicité)","Contracter les muscles du ventre, du dos et des fessiers pour que le corps reste solide et ne s’affaisse pas."],
  ["Dos plat","Dos ni creusé ni arrondi : c’est la condition pour pouvoir porter."],
  ["Alignement segmentaire","Les parties du corps (tête, tronc, jambes) restent dans le même axe."],
  ["Coudes verrouillés","Bras tendus, coudes bloqués, mains écartées largeur d’épaules."],
  ["Zones d’appui autorisées","Le voltigeur prend appui sur les épaules ou le bassin du porteur, jamais au milieu du dos ni au milieu de la cuisse."],
  ["Regard devant","Fixer un point devant soi pour garder l’équilibre."]
 ]],
 ["L’enchaînement",[
  ["Liaison","Déplacement ou élément gymnique (roulade, saut, pivot…) qui relie deux pyramides."],
  ["Praticable","Surface de tapis sur laquelle se déroule l’enchaînement."],
  ["Canon / unisson","Canon : les mêmes mouvements les uns après les autres. Unisson : tous en même temps."]
 ]]
];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
function html(back){
 return '<div class="lx"><header class="lx-head"><h2>📖 Lexique de l’acrosport</h2><p>Les mots à connaître et à utiliser en séance.</p>'+
 '<input type="search" id="lxSearch" placeholder="Chercher un mot… (ex. pareur)" autocomplete="off"></header>'+
 LEX.map(([cat,items])=>'<section class="lx-cat"><h3>'+esc(cat)+'</h3><dl>'+items.map(([t,d])=>'<div class="lx-item" data-k="'+esc((t+" "+d).toLowerCase())+'"><dt>'+esc(t)+'</dt><dd>'+esc(d)+'</dd></div>').join("")+'</dl></section>').join("")+
 '<p class="lx-none" hidden>Aucun mot trouvé.</p>'+
 (back?'<button type="button" class="btn secondary lx-back" data-detail="'+esc(back)+'">← Retour à la fiche</button>':'')+'</div>';
}
function openLexique(back){
 openModal(html(back));
 const s=document.getElementById("lxSearch");
 s.addEventListener("input",()=>{const q=s.value.trim().toLowerCase();let n=0;
  document.querySelectorAll(".lx-item").forEach(el=>{const ok=!q||el.dataset.k.includes(q);el.hidden=!ok;if(ok)n++});
  document.querySelectorAll(".lx-cat").forEach(c=>c.hidden=![...c.querySelectorAll(".lx-item")].some(i=>!i.hidden));
  document.querySelector(".lx-none").hidden=n>0;});
}
window.openLexique=openLexique;
document.addEventListener("click",e=>{const b=e.target.closest("[data-lexique]");if(!b)return;e.preventDefault();openLexique(b.dataset.lexique||"")});
const prevDetail=detail;
detail=function(id){
 prevDetail(id);
 const m=document.querySelector("#modal-root .modal");if(!m||m.querySelector(".lx-open"))return;
 const b=document.createElement("button");b.type="button";b.className="lx-open";b.dataset.lexique=id;b.textContent="📖 Lexique";
 const a=m.querySelector('.fiche-metas,.acro-pills');if(a)a.appendChild(b);else m.prepend(b);
};
const prevRender=render;
render=function(){
 prevRender();
 const w=document.querySelector(".ux-topright");
 if(w&&!document.getElementById("lxTop")){const b=document.createElement("button");b.type="button";b.id="lxTop";b.className="ux-save-top";b.dataset.lexique="";b.innerHTML=(window.UX_SVG?UX_SVG.lexique:"📖 ")+"<span>Lexique</span>";w.prepend(b)}
};
const css=document.createElement("style");
css.textContent=".lx{max-width:760px}.lx-head h2{margin:0 0 4px}.lx-head p{margin:0 0 12px;color:#5b6d86}#lxSearch{width:100%;min-height:48px;border:1px solid #cfdcec;border-radius:12px;padding:0 14px;font:inherit;font-size:16px;margin-bottom:6px}"+
".lx-cat h3{margin:18px 0 8px;font-size:13px;letter-spacing:1.2px;text-transform:uppercase;color:#2563eb}.lx-cat dl{margin:0;display:grid;gap:8px}"+
".lx-item{background:#f6f9fd;border:1px solid #e0e8f2;border-radius:12px;padding:10px 13px}.lx-item dt{font-weight:850;color:#152640}.lx-item dd{margin:3px 0 0;color:#40597a;line-height:1.45}"+
".lx-none{color:#7a5a20;margin-top:14px}.lx-back{margin-top:18px}"+
".lx-open{border:1px solid #2563eb;background:#eef4ff;color:#173b67;border-radius:10px;min-height:38px;padding:0 12px;font:inherit;font-size:13px;font-weight:800;cursor:pointer}";
document.head.appendChild(css);
render();
})();
