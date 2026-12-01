/* AcroStudio EPS — parcours guidé élève (v1).
   Couche d'interface : menu en 4 étapes repliable, accueil guidé, barre d'étapes,
   filtres en boutons et statut de chaque pyramide. Ne modifie pas les données. */
(function(){
"use strict";
const STEPS=[
 {tab:"groupe",n:1,icon:"👥",title:"Notre groupe",todo:"Écris les prénoms de ton groupe."},
 {tab:"catalogue",n:2,icon:"🔍",title:"Choisir nos pyramides",todo:"Ouvre une fiche, choisis qui fait quoi, puis prends la photo."},
 {tab:"repertoire",n:3,icon:"📷",title:"Photos et validation",todo:"Suis tes photos : le professeur les valide ou demande de refaire."},
 {tab:"composition",n:4,icon:"🎬",title:"Notre enchaînement",todo:"Place tes pyramides validées et ajoute des liaisons."}
];
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
const KEYC="acro_ux_collapsed";
function stats(){
 const names=(Array.isArray(state.prenoms)?state.prenoms:[]).filter(x=>String(x||"").trim());
 const att=state.attempts||{},appr=state.approved||{};
 const ids=Object.keys(att);
 const approved=Object.keys(appr).filter(k=>appr[k]).length;
 const rework=ids.filter(k=>!appr[k]&&att[k]&&att[k].reviewStatus==="rework").length;
 const pending=ids.filter(k=>!appr[k]&&!(att[k]&&att[k].reviewStatus==="rework")).length;
 const roles=Object.keys(state.rolesByFigure||{}).filter(k=>Object.keys(state.rolesByFigure[k]||{}).length).length;
 const seq=(state.sequence||[]).filter(s=>s.type==="figure").length;
 return {names:names.length,groupDone:names.length>=2,photos:ids.length,approved,pending,rework,roles,seq};
}
function stepState(st){
 return {
  groupe:{done:st.groupDone,label:st.groupDone?st.names+" prénoms":"À compléter"},
  catalogue:{done:st.photos>0,label:st.photos?st.photos+" photo"+(st.photos>1?"s":"")+" prise"+(st.photos>1?"s":""):(st.roles?st.roles+" pyramide(s) préparée(s)":"À faire")},
  repertoire:{done:st.approved>0,label:st.approved+" validée"+(st.approved>1?"s":"")+(st.pending?" · "+st.pending+" en attente":"")+(st.rework?" · "+st.rework+" à refaire":"")},
  composition:{done:st.seq>0,label:st.seq?st.seq+" pyramide(s) placée(s)":"À construire"}
 };
}
function nextStep(st){
 if(!st.groupDone)return STEPS[0];
 if(!st.photos||(!st.approved&&!st.pending))return STEPS[1];
 if(!st.approved)return STEPS[2];
 return STEPS[3];
}
/* ---------- Menu latéral ---------- */
function buildSidebar(){
 const aside=document.querySelector("aside.sidebar");if(!aside)return;
 const st=stats(),ss=stepState(st);
 aside.classList.add("ux-sidebar");
 aside.innerHTML=
 '<div class="ux-brand"><div class="ux-mark">▲</div><div class="ux-lbl"><strong>AcroStudio</strong><small>'+esc(state.group||"Mon groupe")+'</small></div>'+
 '<button type="button" class="ux-collapse" id="uxCollapse" aria-label="Replier ou déplier le menu" title="Replier le menu">‹</button></div>'+
 navBtn("accueil","⌂","Accueil","")+
 '<div class="ux-sec ux-lbl">Mon parcours</div>'+
 STEPS.map(s=>navBtn(s.tab,'<b>'+s.n+'</b>',s.title,ss[s.tab].label,ss[s.tab].done)).join("")+
 '<div class="ux-spacer"></div>'+
 navBtn("sauvegarde","💾","Fin de séance","")+
 navBtn("prof","✦","Espace professeur","",false,"ux-prof")+
 '<div class="ux-foot ux-lbl">Données sur cet iPad uniquement</div>';
 aside.querySelectorAll(".nav").forEach(el=>el.classList.toggle("active",el.dataset.tab===tab));
}
function navBtn(t,ico,label,sub,done,extra){
 return '<button type="button" class="nav ux-nav'+(done?" ux-done":"")+(extra?" "+extra:"")+'" data-tab="'+t+'" data-go="'+t+'" title="'+esc(label)+'">'+
 '<span class="ux-ico">'+(done?'✓':ico)+'</span><span class="ux-lbl"><span class="ux-name">'+esc(label)+'</span>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</span></button>';
}
function applyCollapsed(v){
 document.body.classList.toggle("ux-collapsed",!!v);
 const b=document.getElementById("uxCollapse");if(b){b.textContent=v?"›":"‹";b.title=v?"Déplier le menu":"Replier le menu"}
}
function collapsedPref(){
 try{const v=localStorage.getItem(KEYC);if(v!==null)return v==="1"}catch(e){}
 return window.innerWidth<1000;
}
document.addEventListener("click",e=>{
 const b=e.target.closest("#uxCollapse");if(!b)return;
 e.preventDefault();e.stopPropagation();
 const v=!document.body.classList.contains("ux-collapsed");
 try{localStorage.setItem(KEYC,v?"1":"0")}catch(err){}
 applyCollapsed(v);
},true);
/* ---------- Accueil guidé ---------- */
function groupNames(){const n=(Array.isArray(state.prenoms)?state.prenoms:[]).map(x=>String(x||"").trim()).filter(Boolean);return n.length?n.join(", "):(state.members||"")+" ÉLÈVES"}
home=function(){
 const st=stats(),ss=stepState(st),nx=nextStep(st);
 return '<section class="ux-hero"><div><span class="ux-kicker">'+esc((state.group||"Mon groupe").toUpperCase())+' · '+esc(groupNames())+'</span><h2>Notre parcours acrosport</h2>'+
 '<p>Suivez les 4 étapes : groupe, pyramides, photos validées, puis enchaînement.</p>'+
 '<button type="button" class="ux-cta" data-go="'+nx.tab+'">Continuer · Étape '+nx.n+' : '+esc(nx.title)+' →</button></div>'+
 '<div class="ux-hero-stats"><div><b>'+st.approved+'</b><span>validées</span></div><div><b>'+st.pending+'</b><span>en attente</span></div><div><b>'+st.seq+'</b><span>dans l’enchaînement</span></div></div></section>'+
 '<div class="ux-steps-grid">'+STEPS.map(s=>{const x=ss[s.tab],cur=s.tab===nx.tab;
  return '<button type="button" class="ux-step-card'+(x.done?" done":"")+(cur?" current":"")+'" data-go="'+s.tab+'">'+
  '<span class="ux-step-n">'+(x.done?"✓":s.n)+'</span><span class="ux-step-ico">'+s.icon+'</span>'+
  '<strong>'+esc(s.title)+'</strong><span class="ux-step-todo">'+esc(s.todo)+'</span>'+
  '<span class="ux-step-status">'+esc(x.label)+'</span>'+(cur?'<span class="ux-step-go">C’est ici →</span>':'')+'</button>'}).join("")+'</div>'+
 '<div class="ux-safety">⚠ <b>Règle d’or :</b> on ne monte jamais une pyramide sans l’accord du professeur. Dos plat, appuis sur les épaules et le bassin, jamais au milieu du dos.</div>';
};
/* ---------- Barre d'étapes ---------- */
function stepper(cur){
 const st=stats(),ss=stepState(st);
 const i=STEPS.findIndex(s=>s.tab===cur),next=STEPS[i+1],prev=STEPS[i-1];
 return '<nav class="ux-stepper" aria-label="Étapes du parcours">'+STEPS.map(s=>'<button type="button" data-go="'+s.tab+'" class="ux-pill'+(s.tab===cur?" current":"")+(ss[s.tab].done?" done":"")+'"><span>'+(ss[s.tab].done&&s.tab!==cur?"✓":s.n)+'</span>'+esc(s.title)+'</button>').join('<i>›</i>')+'</nav>'+
 '<div class="ux-todo"><span class="ux-todo-ico">'+STEPS[i].icon+'</span><p>'+esc(STEPS[i].todo)+'</p>'+(next?'<button type="button" class="ux-next" data-go="'+next.tab+'">Étape '+next.n+' →</button>':'')+'</div>';
}
function bottomNav(cur){
 const i=STEPS.findIndex(s=>s.tab===cur),next=STEPS[i+1],prev=STEPS[i-1];
 return '<div class="ux-bottom">'+(prev?'<button type="button" class="btn secondary" data-go="'+prev.tab+'">← '+esc(prev.title)+'</button>':'<span></span>')+
 (next?'<button type="button" class="btn ux-bottom-next" data-go="'+next.tab+'">Étape suivante : '+esc(next.title)+' →</button>':'<button type="button" class="btn ux-bottom-next" data-go="sauvegarde">💾 Enregistrer ma séance</button>')+'</div>';
}
/* ---------- Bibliothèque : filtres en boutons + statut ---------- */
function enhanceCatalog(view){
 view.querySelectorAll(".notice.warn").forEach(n=>n.remove());
 const filters=view.querySelector(".filters");
 const all=baseCatalog();
 const cntN=n=>all.filter(f=>n==="Tous"||f.n===n).length;
 const effectifs=[["Tous","Toutes"],[2,"Duos"],[3,"Trios"],[4,"Quatuors"],[5,"À 5"]];
 const chips='<div class="ux-filters">'+
 '<div class="ux-chiprow"><span class="ux-chiplabel">Effectif</span>'+effectifs.map(([v,l])=>'<button type="button" class="ux-chip'+(String(filterN)===String(v)?" on":"")+'" data-uxn="'+v+'">'+l+' <em>'+cntN(v)+'</em></button>').join("")+'</div>'+
 '<div class="ux-chiprow"><span class="ux-chiplabel">Niveau</span>'+["Tous"].concat(LEVELS).map(l=>'<button type="button" class="ux-chip lvl lvl-'+l+(filterL===l?" on":"")+'" data-uxl="'+l+'">'+l+'</button>').join("")+
 '<button type="button" class="ux-chip ux-mine'+(showApprovedOnly?" on":"")+'" data-uxa="1">✅ Nos validées</button></div>'+
 '<p class="ux-hint">⚠ Accord du professeur avant tout essai · Touche une carte pour ouvrir la fiche.</p></div>';
 if(filters){filters.style.display="none";filters.insertAdjacentHTML("beforebegin",chips)}
 else view.insertAdjacentHTML("afterbegin",chips);
 const st=state.attempts||{},ap=state.approved||{},rl=state.rolesByFigure||{};
 view.querySelectorAll("button[data-detail]").forEach(btn=>{
  const id=btn.dataset.detail,card=btn.closest("article,.card");if(!card||card.dataset.ux)return;
  card.dataset.ux="1";card.classList.add("ux-card");
  let s=null;
  if(ap[id])s=["ok","✅ Validée"];
  else if(st[id]&&st[id].reviewStatus==="rework")s=["redo","↻ À refaire"];
  else if(st[id])s=["wait","⏳ En attente du prof"];
  else if(rl[id]&&Object.keys(rl[id]).length)s=["roles","👥 Rôles choisis"];
  if(s){const tag=document.createElement("span");tag.className="ux-status "+s[0];tag.textContent=s[1];card.prepend(tag);card.classList.add("ux-has-"+s[0])}
  btn.textContent="Voir la fiche";
  const ph=card.querySelector("button[data-attempt]");if(ph)ph.textContent="📷 Photo";
  [...card.querySelectorAll("p,small,span,div")].filter(el=>!el.children.length&&/Planche enseignant|Figure issue|Planche de figures|Statique|Prototype|sous contrôle du professeur|Accord professeur requis/.test(el.textContent)).forEach(el=>{const f=fig(id);if(f&&f.points&&f.points!=="—"){el.textContent="Cotation "+f.points+" pt";el.classList.add("ux-points")}else el.remove()});
  const ill=card.querySelector(".illustration,img");
  if(ill&&!ill.dataset.uxClick){ill.dataset.uxClick="1";ill.style.cursor="pointer";ill.addEventListener("click",()=>detail(id))}
 });
}
document.addEventListener("click",e=>{
 const b=e.target.closest("button[data-uxn],button[data-uxl],button[data-uxa]");if(!b)return;
 if(b.dataset.uxn)filterN=b.dataset.uxn;
 if(b.dataset.uxl)filterL=b.dataset.uxl;
 if(b.dataset.uxa)showApprovedOnly=!showApprovedOnly;
 render();
});
/* ---------- Répertoire et enchaînement ---------- */
function enhanceRepertoire(view){
 const st=stats();
 view.insertAdjacentHTML("afterbegin",
 '<div class="ux-flow"><div><b>1</b>📷 Photo de la pyramide</div><i>›</i><div><b>2</b>🙈 Visages masqués</div><i>›</i><div><b>3</b>👀 Le prof vérifie</div><i>›</i><div><b>4</b>✅ Validée : prête pour l’enchaînement</div></div>'+
 (st.photos?'':'<div class="ux-empty"><span>📷</span><h3>Pas encore de photo</h3><p>Choisis une pyramide dans l’étape 2, entraînez-vous, puis prenez-la en photo.</p><button type="button" class="ux-cta" data-go="catalogue">Choisir une pyramide →</button></div>'));
}
function enhanceComposition(view){
 const st=stats();
 if(!st.approved)view.insertAdjacentHTML("afterbegin",'<div class="ux-empty small"><span>🔒</span><h3>Aucune pyramide validée pour l’instant</h3><p>Seules les pyramides validées par le professeur peuvent entrer dans l’enchaînement.</p><button type="button" class="ux-cta" data-go="repertoire">Voir mes photos →</button></div>');
}
/* ---------- Rendu ---------- */
const prevRender=render;
render=function(){
 prevRender();
 const view=document.getElementById("view");if(!view)return;
 view.querySelectorAll(".acro-end-actions").forEach(n=>n.remove());
 const step=STEPS.find(s=>s.tab===tab);
 if(step){
  document.getElementById("eyebrow").textContent="ÉTAPE "+step.n+" SUR 4";
  document.getElementById("page-title").textContent=step.icon+" "+step.title;
  document.getElementById("page-subtitle").textContent="";
  if(tab==="catalogue")enhanceCatalog(view);
  if(tab==="repertoire")enhanceRepertoire(view);
  if(tab==="composition")enhanceComposition(view);
  view.insertAdjacentHTML("afterbegin",stepper(tab));
  view.insertAdjacentHTML("beforeend",bottomNav(tab));
 }else if(tab==="accueil"){
  document.getElementById("eyebrow").textContent="TABLEAU DE BORD";
  document.getElementById("page-title").textContent="Notre atelier acrosport";
  document.getElementById("page-subtitle").textContent="";
 }
 const top=document.querySelector(".top");
 if(top&&!document.getElementById("uxSaveTop")){
  const chip=document.getElementById("group-label");
  const wrap=document.createElement("div");wrap.className="ux-topright";
  const b=document.createElement("button");b.type="button";b.id="uxSaveTop";b.className="ux-save-top";b.dataset.go="sauvegarde";b.innerHTML="💾 <span>Fin de séance</span>";
  if(chip){chip.replaceWith(wrap);wrap.append(b,chip)}else{top.append(wrap);wrap.append(b)}
 }
 buildSidebar();applyCollapsed(document.body.classList.contains("ux-collapsed"));
};
document.body.classList.add("ux-on");
applyCollapsed(collapsedPref());
render();
})();
