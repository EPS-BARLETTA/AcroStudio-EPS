/* AcroStudio EPS - composition tactile : déposer les réalisations validées sur le praticable. */
(function(){
"use strict";
let stageSelected=null;
let stageDrag=null;
let stageDragged=false;
let stageRaf=0;
let artOpen=false;
const CATS={2:"Duos",3:"Trios",4:"Quatuors",5:"Quintettes"};
function approvedBank(){
 return Object.keys(state.approved).filter(id=>state.approved[id]&&state.attempts[id]&&fig(id)).map(id=>({id,f:fig(id)}));
}
function placedFigures(){return state.sequence.filter(e=>e.type==="figure"&&state.approved[e.id]&&state.attempts[e.id]&&fig(e.id))}
function xyOnStage(clientX,clientY){
 const el=document.getElementById("acro-practicable");
 if(!el)return null;
 const r=el.getBoundingClientRect();
 return {inside:clientX>=r.left&&clientX<=r.right&&clientY>=r.top&&clientY<=r.bottom,x:Math.max(11,Math.min(89,(clientX-r.left)/r.width*100)),y:Math.max(15,Math.min(85,(clientY-r.top)/r.height*100))};
}
function stageImage(id){return '<img loading="lazy" data-media="photo-'+escapeHtml(id)+'" alt="Photo anonymisée de '+escapeHtml(fig(id)?.name||"la figure")+'">'}
function bankItem(id){
 const f=fig(id);
 return '<button type="button" class="acro-bank-item '+(stageSelected===id?'is-selected':'')+'" data-bank-id="'+escapeHtml(id)+'" aria-label="Déposer '+escapeHtml(f.name)+' sur le praticable" aria-pressed="'+(stageSelected===id?'true':'false')+'">'+
 '<span class="acro-bank-thumb">'+stageImage(id)+'</span><span class="acro-bank-caption"><strong>'+escapeHtml(f.name)+'</strong><small>Niveau '+escapeHtml(f.level)+' · 3 s</small></span><span class="acro-bank-plus" aria-hidden="true">+</span></button>';
}
function linkText(key){
 const kind=state.stageLinks?.[key];
 return kind==="Liaison libre"?state.stageLinkTexts?.[key]||"":kind==="À choisir"?"":kind||"";
}
function swapField(map,a,b){
 if(!map)return;
 const x=map[a],y=map[b];
 if(y===undefined)delete map[a];else map[a]=y;
 if(x===undefined)delete map[b];else map[b]=x;
}
function reorder(key,dir){
 const list=placedFigures(),i=list.findIndex(s=>s.key===key),other=list[i+dir];
 if(i<0||!other)return;
 const a=state.sequence.indexOf(list[i]),b=state.sequence.indexOf(other);
 [state.sequence[a],state.sequence[b]]=[state.sequence[b],state.sequence[a]];
 // La liaison « 1 → 2 » reste entre le 1er et le 2e passage, quelles que soient les figures.
 swapField(state.stageLinks,key,other.key);swapField(state.stageLinkTexts,key,other.key);
 save();render();
 const again=[...document.querySelectorAll("[data-order-key]")].filter(el=>el.dataset.orderKey===key&&!el.disabled);
 (again.find(el=>Number(el.dataset.order)===dir)||again[0])?.focus({preventScroll:true});
}
function printSheet(){
 const figures=placedFigures(),label={P:"Porteur",V:"Voltigeur",A:"Aide",S:"Pareur",O:"Observateur"};
 const names=Array.from({length:Number(state.members)||5},(_,i)=>String(state.prenoms?.[i]||"").trim()||"Élève "+(i+1));
 const art=[["Thème",state.theme],["Entrée sur scène",state.start],["Position finale",state.end]].filter(x=>String(x[1]||"").trim());
 return '<h2>'+escapeHtml(state.group)+'</h2><p>'+(sessionMode?escapeHtml(studentSession.title)+' · ':'')+new Date().toLocaleDateString("fr-FR")+'<br>'+escapeHtml(names.join(", "))+'</p>'+
 art.map(x=>'<p><b>'+x[0]+' :</b> '+escapeHtml(x[1])+'</p>').join("")+
 (figures.length?'<table><thead><tr><th>N°</th><th>Pyramide</th><th>Rôles</th><th>Liaison vers la suivante</th></tr></thead><tbody>'+figures.map((f,i)=>{
  const roles=state.rolesByFigure?.[f.id]||{};
  return '<tr><td>'+(i+1)+'</td><td><b>'+escapeHtml(fig(f.id).name)+'</b><br>Niveau '+escapeHtml(fig(f.id).level)+' · 3 s</td><td>'+(names.flatMap((n,k)=>label[roles[k]]?[escapeHtml(n)+' : '+label[roles[k]]]:[]).join("<br>")||"—")+'</td><td>'+(i<figures.length-1?escapeHtml(linkText(f.key))||"À compléter":"Fin")+'</td></tr>'}).join("")+'</tbody></table>':"");
}
function refreshPrint(){const el=document.getElementById("acro-print-sheet");if(el)el.innerHTML=printSheet()}
window.addEventListener("beforeprint",refreshPrint);
document.addEventListener("click",e=>{
 if(e.target.closest("#printSequence"))refreshPrint();
 const b=e.target.closest("button[data-order-key]");
 if(b){e.preventDefault();e.stopImmediatePropagation();reorder(b.dataset.orderKey,Number(b.dataset.order))}
},true);
document.addEventListener("input",e=>{
 if(!["theme","start","end"].includes(e.target.id)||tab!=="composition")return;
 state[e.target.id]=e.target.value;save();
});
document.addEventListener("toggle",e=>{if(e.target.matches?.(".acro-art-options"))artOpen=e.target.open},true);
function linksAndTransitions(){
 const figures=placedFigures();
 if(!figures.length)return "";
 const suggestions=["Déplacement","Roulade avant","Roulade arrière","Roue","Saut","Pivot","Passage au sol","Canon","Miroir"];
 return '<datalist id="transitionIdeas">'+suggestions.map(x=>'<option value="'+x+'"></option>').join("")+'</datalist><div class="acro-order-panel"><div class="acro-order-head"><h3>Ordre de passage</h3><span>↑ ↓ changent l’ordre. Les liaisons gardent leur place.</span></div>'+
 figures.map((f,i)=>{
 const text=linkText(f.key);
 return '<div class="acro-order-row"><span class="acro-order-number">'+(i+1)+'</span><strong>'+escapeHtml(fig(f.id).name)+'</strong><span>3 s</span><button class="btn sm secondary" data-order="-1" data-order-key="'+escapeHtml(f.key)+'" '+(i?'':'disabled')+' aria-label="Passer '+escapeHtml(fig(f.id).name)+' plus tôt">↑</button><button class="btn sm secondary" data-order="1" data-order-key="'+escapeHtml(f.key)+'" '+(i<figures.length-1?'':'disabled')+' aria-label="Passer '+escapeHtml(fig(f.id).name)+' plus tard">↓</button><button class="btn sm secondary" data-remove-stage="'+escapeHtml(f.key)+'" aria-label="Retirer '+escapeHtml(fig(f.id).name)+' de la scène">Retirer</button></div>'+
 (i<figures.length-1?'<label class="acro-link-row" style="flex-wrap:wrap;padding:12px"><strong style="color:#244875;font-size:14px">↳ Liaison '+(i+1)+' → '+(i+2)+'</strong><input type="text" list="transitionIdeas" style="flex:1 1 270px;min-width:0;font-size:16px;background:white" data-free-key="'+escapeHtml(f.key)+'" placeholder="Ex. Marche de l’astronaute" value="'+escapeHtml(text)+'"></label>':"");
 }).join("")+'</div>';
}
composition=function(){
 const available=approvedBank(),placed=placedFigures();
 return '<div class="acro-composer"><div class="acro-composer-intro"><div><h2>Construire notre enchaînement</h2><p>1. Choisis une pyramide validée. 2. Dépose-la sur le praticable. 3. Déplace-la pour organiser la scène.</p></div><div class="acro-composer-tools"><button class="btn secondary sm" id="printSequence">Imprimer / PDF</button></div></div>'+
 '<div class="acro-compose-layout"><section class="acro-bank"><h3>Nos pyramides validées <span>'+available.length+'</span></h3>'+
 (!available.length?'<div class="acro-bank-empty">Aucune pyramide validée pour le moment. Photographiez vos essais puis faites-les valider par le professeur.</div>':
 [2,3,4,5].map(n=>{const figs=available.filter(x=>x.f.n===n);return figs.length?'<div class="acro-bank-family"><h4>'+CATS[n]+'</h4>'+figs.map(x=>bankItem(x.id)).join("")+'</div>':""}).join(""))+
 '<p class="acro-bank-help">Sur iPad : glisse la photo sur le praticable. Tu peux aussi toucher une pyramide, puis toucher sa place sur scène.</p></section>'+
 '<section class="acro-stage-panel"><div class="acro-stage-head"><h3>Notre espace scénique</h3><span>'+placed.length+' figure(s) placée(s)</span></div>'+
 '<div id="acro-practicable" class="acro-practicable" aria-label="Praticable interactif, sélectionner une figure puis toucher un emplacement" tabindex="0">'+
 (!placed.length?'<div class="acro-stage-empty">Dépose ici ta première pyramide <span>↓</span></div>':'')+
 '<div class="acro-audience">PUBLIC / JURY</div></div>'+
 '<p class="acro-stage-hint">Les photos se déplacent au doigt. Leur numéro indique l’ordre de réalisation.</p>'+
 '</section></div>'+
 linksAndTransitions()+
 '<details class="acro-art-options" '+(artOpen?"open":"")+'><summary>Options artistiques (facultatif)</summary><div class="field"><label>Thème</label><input id="theme" value="'+escapeHtml(state.theme)+'" placeholder="Ex. Robots, océan..."></div><div class="field"><label>Entrée sur scène</label><textarea id="start" rows="2">'+escapeHtml(state.start)+'</textarea></div><div class="field"><label>Position finale</label><textarea id="end" rows="2">'+escapeHtml(state.end)+'</textarea></div><p class="acro-bank-help">Enregistrement automatique.</p></details><section id="acro-print-sheet" class="acro-print-only"></section>'+
 '</div>';
};
function insertAt(id,position){
 if(!state.approved[id]||!state.attempts[id])return toast("Seules les réalisations validées peuvent être placées");
 const key=uid();
 state.sequence.push({type:"figure",id,key});
 state.placements[key]={x:position.x,y:position.y};
 stageSelected=null;
 save();render();
 toast(fig(id).name+" ajouté sur scène");
}
initStage=function(){
 const el=document.getElementById("acro-practicable");
 if(!el)return;
 const items=placedFigures();
 el.querySelectorAll(".acro-stage-card").forEach(n=>n.remove());
 items.forEach((f,i)=>{
  const p=state.placements[f.key]||{x:22+(i%3)*26,y:27+(Math.floor(i/3)%2)*40};
  const item=document.createElement("div");
  item.className="acro-stage-card";item.dataset.stageKey=f.key;
  item.style.left=p.x+"%";item.style.top=p.y+"%";
  item.tabIndex=0;
  item.setAttribute("role","button");item.setAttribute("aria-label","Déplacer "+fig(f.id).name+", position "+(i+1));
  item.innerHTML='<span class="acro-stage-order">'+(i+1)+'</span><button type="button" class="acro-stage-delete" data-remove-stage="'+escapeHtml(f.key)+'" aria-label="Retirer '+escapeHtml(fig(f.id).name)+' du praticable" title="Retirer de la scène">×</button><span class="acro-stage-photo">'+stageImage(f.id)+'</span><span class="acro-stage-name">'+escapeHtml(fig(f.id).name)+'</span>';
  el.appendChild(item);
 });
 hydrateImages();
};
document.addEventListener("pointerdown",e=>{
 if(e.target.closest("[data-remove-stage]"))e.stopImmediatePropagation();
},true);
document.addEventListener("click",e=>{
 const b=e.target.closest("button[data-remove-stage]");
 if(!b)return;
 e.preventDefault();e.stopImmediatePropagation();
 const key=b.dataset.removeStage,step=state.sequence.find(s=>s.key===key);
 if(!step)return;
 state.sequence=state.sequence.filter(s=>s.key!==key);
 delete state.placements[key];
 if(state.stageLinks)delete state.stageLinks[key];
 if(state.stageLinkTexts)delete state.stageLinkTexts[key];
 save();render();
 toast("Pyramide retirée de la scène. Sa photo reste dans le répertoire.");
},true);
document.addEventListener("click",e=>{
 const bank=e.target.closest("[data-bank-id]");
 if(bank&&!stageDragged){
  const id=bank.dataset.bankId;
  stageSelected=stageSelected===id?null:id;
  document.querySelectorAll("[data-bank-id]").forEach(el=>{
   el.classList.toggle("is-selected",el.dataset.bankId===stageSelected);
   el.setAttribute("aria-pressed",String(el.dataset.bankId===stageSelected));
  });
  const stage=document.getElementById("acro-practicable");
  if(stage)stage.classList.toggle("is-ready",!!stageSelected);
 }
},false);
document.addEventListener("click",e=>{
 const stage=e.target.closest("#acro-practicable");
 if(stage&&stageSelected&&!e.target.closest(".acro-stage-card")){
  const pos=xyOnStage(e.clientX,e.clientY);
  if(pos)insertAt(stageSelected,pos);
 }
});
document.addEventListener("input",e=>{
 const field=e.target.closest("input[data-free-key]");
 if(!field)return;
 state.stageLinks??={};
 state.stageLinks[field.dataset.freeKey]="Liaison libre";
 state.stageLinkTexts??={};
 state.stageLinkTexts[field.dataset.freeKey]=field.value;
 save();
});
document.addEventListener("pointerdown",e=>{
 const bank=e.target.closest("[data-bank-id]");
 const pin=e.target.closest(".acro-stage-card");
 if(!bank&&!pin)return;
 if(e.button!==undefined&&e.button!==0)return;
 stageDragged=false;
 stageDrag={type:bank?"new":"move",id:bank?.dataset.bankId,key:pin?.dataset.stageKey,startX:e.clientX,startY:e.clientY,moved:false,pointerId:e.pointerId};
 if(pin){e.preventDefault();try{pin.setPointerCapture(e.pointerId)}catch{}}
});
document.addEventListener("pointermove",e=>{
 if(!stageDrag||stageDrag.pointerId!==e.pointerId)return;
 const d=stageDrag;
 if(Math.hypot(e.clientX-d.startX,e.clientY-d.startY)<6&&!d.moved)return;
 d.moved=true;stageDragged=true;
 if(d.type==="move"){
  const pos=xyOnStage(e.clientX,e.clientY);
  const el=document.querySelector('[data-stage-key="'+d.key+'"]');
  if(el&&pos){el.style.left=pos.x+"%";el.style.top=pos.y+"%";state.placements[d.key]={x:pos.x,y:pos.y}}
 }else{
  let ghost=document.getElementById("acro-drag-ghost");
  if(!ghost){
   ghost=document.createElement("div");ghost.id="acro-drag-ghost";
   ghost.textContent=fig(d.id)?.name||"Pyramide";document.body.appendChild(ghost);
  }
  ghost.style.left=e.clientX+"px";ghost.style.top=e.clientY+"px";
  const stage=document.getElementById("acro-practicable");
  if(stage)stage.classList.toggle("is-ready",!!xyOnStage(e.clientX,e.clientY)?.inside);
 }
});
document.addEventListener("pointerup",e=>{
 if(!stageDrag||stageDrag.pointerId!==e.pointerId)return;
 const d=stageDrag;
 stageDrag=null;
 const ghost=document.getElementById("acro-drag-ghost");if(ghost)ghost.remove();
 const pos=xyOnStage(e.clientX,e.clientY);
 if(d.type==="new"&&d.moved&&pos?.inside){
  insertAt(d.id,pos);return;
 }
 if(d.type==="move"&&d.moved){
  if(pos){state.placements[d.key]={x:pos.x,y:pos.y};save()}
 }
 if(stageDragged){setTimeout(()=>{stageDragged=false},0)}
});
document.addEventListener("pointercancel",()=>{
 stageDrag=null;const ghost=document.getElementById("acro-drag-ghost");if(ghost)ghost.remove();stageDragged=false;
});
const oldRender=render;
render=function(){oldRender();if(tab==="composition")initStage()};
})();
