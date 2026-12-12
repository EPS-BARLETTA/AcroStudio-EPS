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
const colors=["#2555c4","#a44214","#7136be","#0b725e","#9f3267"];
const marks=["🤝","🔺","🤸","🛡️","🎵"];
const clean=t=>t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
function openLexique(back){
 openModal(`<div class="lx"><header class="lx-head"><h2>Les mots du gymnase</h2><p>Touche une carte pour découvrir le mot ou teste ton équipe.</p>
 <input type="search" id="lxSearch" aria-label="Rechercher" placeholder="Rechercher parmi les 30 mots…"></header>
 <div class="lxBar">${LEX.map(([name],i)=>`<button style="--ink:${colors[i]}" data-cat="${i}">${marks[i]} ${name}</button>`).join("")}<button data-cat="5" style="--ink:#172846">⚡ Défi express</button></div>
 <div id="lxPlay"></div>${back?'<button class="btn secondary lx-back" data-detail="'+esc(back)+'">← Retour à la fiche</button>':''}</div>`);
 const box=document.querySelector('#lxPlay'),search=document.querySelector('#lxSearch');
 let cat=0,round=0,score=0,deck=[];
 const all=LEX.flatMap(([,items],i)=>items.map(([t,d])=>({t,d,i})));
 const mix=a=>{a=[...a];for(let j=a.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}return a};
 function play(){
 const target=deck[round],options=mix([target,...mix(all.filter(o=>o!==target)).slice(0,2)]);
 box.innerHTML=`<article class="lxGame"><b>QUESTION ${round+1} / 3</b><h3>${esc(target.d)}</h3>${options.map(o=>`<button>${esc(o.t)}</button>`).join("")}<p aria-live="polite"></p></article>`;
 const buttons=[...box.querySelectorAll("button")];
 buttons.forEach((b,j)=>b.onclick=()=>{
 const ok=options[j]===target;if(ok)score++;
 buttons.forEach((el,k)=>{el.disabled=true;if(options[k]===target)el.style.background="#adf5d2"});
 box.querySelector("p").innerHTML=(ok?"Bien joué ! ":"La réponse était « "+esc(target.t)+" ». ")+`<b>${score} / ${++round}</b>`;
 const next=document.createElement("button");next.textContent=round===3?"Rejouer ↻":"Question suivante →";box.firstChild.append(next);
 next.onclick=()=>round===3?draw():play();
 });
 }
 function draw(){
 const q=clean(search.value.trim());
 document.querySelectorAll(".lxBar button").forEach(b=>b.setAttribute("aria-pressed",String(!q&&Number(b.dataset.cat)===cat)));
 if(!q&&cat===5){round=score=0;deck=mix(all);return play()}
 const list=all.filter(o=>q?clean(o.t+" "+o.d).includes(q):o.i===cat);
 box.innerHTML='<div class="lxGrid">'+list.map(({t,d,i})=>`<details style="--ink:${colors[i]}"><summary><span>${marks[i]}　${LEX[i][0]}</span>${esc(t)}</summary><p>${esc(d)}</p></details>`).join("")+'</div>';
 if(!list.length)box.textContent="Aucun mot trouvé. Essaie un autre terme.";
 }
 search.oninput=draw;
 document.querySelectorAll(".lxBar button").forEach(b=>b.onclick=()=>{cat=Number(b.dataset.cat);search.value="";draw()});draw();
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
const guide=document.getElementById("safeSheet");
const parts=guide.innerHTML.split(/<h3>\d+　/);
const panels=parts.slice(1).map(x=>x.split("</h3>"));
const diagrams=[
`<svg viewBox="0 0 360 112" aria-label="Quatre tapis joints dans une zone libre" role="img"><rect x="14" y="9" width="332" height="94" rx="18" stroke="#197165" stroke-dasharray="6 4" fill="none" stroke-width="2"/><g fill="#26887a" stroke="#13465b" stroke-width="2"><path d="M37 24h72v64H37zM109 24h72v64h-72zM181 24h72v64h-72zM253 24h70v64h-70z"/></g><text x="180" y="61" fill="white" text-anchor="middle" font-weight="bold">Tapis joints · espace libre</text></svg>`,
`<svg viewBox="0 0 380 175" role="img" aria-label="Porteur à quatre pattes. Épaules au-dessus des mains, bassin au-dessus des genoux. Milieu du dos interdit."><path stroke="#aac7ce" stroke-width="6" d="M20 153H360"/><g stroke="#18345b" stroke-linecap="round" stroke-linejoin="round" fill="none"><path stroke-width="16" d="M85 146h18V68L66 82M265 68v77h62"/><path stroke-width="29" stroke="#426ad9" d="M104 68H265"/></g><circle cx="55" cy="82" r="20" fill="#18345b"/><g stroke="#04785d" stroke-width="3" stroke-dasharray="4 4"><path d="M103 35V153M265 35V153"/></g><g fill="#008461" stroke="white" stroke-width="3"><circle cx="103" cy="64" r="13"/><circle cx="265" cy="64" r="13"/></g><circle cx="184" cy="64" r="17" fill="#be2445"/><path stroke="white" stroke-width="4" d="M176 56l16 16m0-16l-16 16"/><g text-anchor="middle" font-weight="bold" font-size="14" fill="#075a49"><text x="103" y="25">Épaules</text><text x="265" y="25">Bassin</text><text x="184" y="108" fill="#ae1537">Jamais ici</text></g></svg>`,
`<svg viewBox="0 0 360 96" role="img" aria-label="Monter, stabiliser puis descendre en ordre inverse"><path fill="none" stroke="#355ec7" stroke-width="7" stroke-linejoin="round" d="M24 64L116 19H244L336 64l-18 2m18-2l-8-16"/><g text-anchor="middle" font-size="14" font-weight="bold" fill="#18345b"><text x="50" y="87">Monter</text><text x="180" y="45">Stabiliser</text><text x="305" y="87">Descendre</text></g></svg>`
];
guide.innerHTML=parts[0]+'<div class="lxBar"></div><div id="safePlay"></div>';
const bar=guide.querySelector(".lxBar"),area=guide.querySelector("#safePlay");
panels.forEach(([title,html],i)=>{
 const btn=document.createElement("button");btn.textContent=(i+1)+" · "+["Préparer","Se placer","Redescendre"][i];btn.style.setProperty("--ink","#08665c");bar.append(btn);
 btn.onclick=()=>{
 [...bar.children].forEach(b=>b.setAttribute("aria-pressed",String(b===btn)));
 area.innerHTML=`<div class="safeArt">${diagrams[i]}</div><h3>${title}</h3>${html}<button class="btn">${i===2?"J’ai compris ✓":"Suite →"}</button>`;
 area.querySelector("button").onclick=()=>i===2?guide.close():bar.children[i+1].click();guide.scrollTop=0;
 };
});
bar.firstChild.click();
const look=document.createElement("style");look.textContent=`
.lxBar{display:flex;flex-wrap:wrap;gap:7px;margin:15px 0}
.lxBar button,.lxGame button{font:inherit;font-weight:700;min-height:44px;background:white;color:var(--ink,#172846);padding:9px 13px;border-radius:14px;border:1px solid #c5d1e5;cursor:pointer}
.lxBar button[aria-pressed=true]{color:white;background:var(--ink)}
.lxGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(215px,100%),1fr));gap:12px;align-items:start}
.lxGrid details,.lxGame{padding:18px;border-radius:18px;background:#f1f5ff;background:color-mix(in srgb,var(--ink,#4162b7) 7%,white);border:1px solid #dee5f3}
.lxGrid summary{font-size:19px;font-weight:800;cursor:pointer;list-style:none;color:#162849}
.lxGrid summary span{display:block;color:var(--ink);font-size:13px;margin-bottom:12px}
.lxGrid summary:after{content:"＋";float:right;color:var(--ink)}
.lxGrid details[open] summary:after{content:"−"}
.lxGrid p,.lxGame h3{line-height:1.45}
.lxGame button{margin:4px}
#safeSheet .lxBar button,#safePlay button{float:none;position:static}
.safeArt{background:#e8f7f4;padding:8px;border-radius:18px}
.safeArt svg{stroke:none;display:block;max-width:400px;width:100%;margin:auto}
#safePlay p{padding:12px 16px;background:#f0f5ff;border-radius:15px;margin:9px 0}
#safePlay small{display:block;margin-bottom:14px}
`;document.head.append(look);

render();
})();
