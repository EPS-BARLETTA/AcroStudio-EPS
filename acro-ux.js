/* AcroStudio EPS — parcours guidé élève (v1).
   Couche d'interface : menu en 4 étapes repliable, accueil guidé, barre d'étapes,
   filtres en boutons et statut de chaque pyramide. Ne modifie pas les données. */
(function(){
"use strict";
const SVG={
 groupe:'<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="17" cy="9" r="2.6"/><path d="M15.5 14.2c2.4.1 4.3 1.7 4.9 4.8"/></svg>',
 catalogue:'<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><circle cx="17" cy="17" r="3"/><path d="M19.2 19.2l2 2"/></svg>',
 repertoire:'<svg viewBox="0 0 24 24"><path d="M4 8h3l1.6-2.5h6.8L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.4"/></svg>',
 composition:'<svg viewBox="0 0 24 24"><path d="M4 18h16"/><circle cx="6" cy="12" r="2"/><circle cx="12" cy="9" r="2"/><circle cx="18" cy="12" r="2"/><path d="M7.8 11.2l2.4-1.4M13.8 9.8l2.4 1.4"/></svg>',
 accueil:'<svg viewBox="0 0 24 24"><path d="M4 11l8-6.5 8 6.5"/><path d="M6.5 9.5V19h11V9.5"/></svg>',
 sauvegarde:'<svg viewBox="0 0 24 24"><path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/></svg>',
 lexique:'<svg viewBox="0 0 24 24"><path d="M5 4.5h9a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h9M9 8.5h5"/></svg>',
 prof:'<svg viewBox="0 0 24 24"><path d="M12 3l2.4 5 5.4.6-4 3.7 1.1 5.3L12 15l-4.9 2.6 1.1-5.3-4-3.7 5.4-.6z"/></svg>',
 safe:'<svg viewBox="0 0 24 24"><path d="M12 3l7 3v5c0 4.6-3 8.3-7 10-4-1.7-7-5.4-7-10V6z"/><path d="M9 12l2 2 4-4"/></svg>'
};
window.UX_SVG=SVG;
const STEPS=[
 {tab:"groupe",n:1,color:"#2563eb",icon:"👥",title:"Notre groupe",todo:"Écris les prénoms de ton groupe."},
 {tab:"catalogue",n:2,color:"#ea6a0c",icon:"🔍",title:"Choisir nos pyramides",todo:"Ouvre une fiche, choisis qui fait quoi, puis prends la photo."},
 {tab:"repertoire",n:3,color:"#16a34a",icon:"📷",title:"Photos et validation",todo:"Suis tes photos : le professeur les valide ou demande de refaire."},
 {tab:"composition",n:4,color:"#9333ea",icon:"🎬",title:"Notre enchaînement",todo:"Place tes pyramides validées et ajoute des liaisons."}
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
 navBtn("accueil",SVG.accueil,"Accueil","")+
 '<div class="ux-sec ux-lbl">Mon parcours</div>'+
 STEPS.map(s=>navBtn(s.tab,'<b>'+s.n+'</b>',s.title,ss[s.tab].label,ss[s.tab].done,"",s.color)).join("")+
 '<div class="ux-spacer"></div>'+
 '<button type="button" class="nav ux-nav" data-lexique="" title="Lexique"><span class="ux-ico">'+SVG.lexique+'</span><span class="ux-lbl"><span class="ux-name">Lexique</span></span></button>'+
 navBtn("sauvegarde",SVG.sauvegarde,"Fin de séance","")+
 navBtn("prof",SVG.prof,"Espace professeur","",false,"ux-prof")+
 '<div class="ux-foot ux-lbl">Données sur cet iPad uniquement</div>';
 aside.querySelectorAll(".nav").forEach(el=>el.classList.toggle("active",el.dataset.tab===tab));
}
function navBtn(t,ico,label,sub,done,extra,color){
 return '<button type="button" class="nav ux-nav'+(done?" ux-done":"")+(extra?" "+extra:"")+'" data-tab="'+t+'" data-go="'+t+'" title="'+esc(label)+'"'+(color?' style="--c:'+color+'"':'')+'>'+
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
 const done=STEPS.filter(x=>ss[x.tab].done).length;
 return '<section class="uxh">'+
 '<div class="uxh-main"><span class="ux-kicker">'+esc((state.group||"Mon groupe").toUpperCase())+' · '+esc(groupNames())+'</span>'+
 '<h2>Notre parcours acrosport</h2><p>Quatre étapes pour construire, faire valider et présenter vos pyramides.</p>'+
 '<div class="uxh-progress"><div class="uxh-bar"><i style="width:'+(done*25)+'%"></i></div><span>'+done+' / 4 étapes</span></div>'+
 '<button type="button" class="ux-cta" data-go="'+nx.tab+'" style="--c:'+nx.color+'">Continuer · Étape '+nx.n+' : '+esc(nx.title)+'<span aria-hidden="true">→</span></button></div>'+
 '<div class="uxh-kpis">'+
 kpi(st.approved,"Pyramides validées","#16a34a")+kpi(st.pending,"En attente du professeur","#ea6a0c")+kpi(st.seq,"Dans l’enchaînement","#9333ea")+
 '</div></section>'+
 '<div class="ux-steps-grid">'+STEPS.map(s=>{const x=ss[s.tab],cur=s.tab===nx.tab;
  return '<button type="button" class="ux-step-card'+(x.done?" done":"")+(cur?" current":"")+'" data-go="'+s.tab+'" style="--c:'+s.color+'">'+
  '<span class="ux-step-top"><span class="ux-ring">'+SVG[s.tab]+'</span><span class="ux-step-n">Étape '+s.n+'</span>'+(x.done?'<span class="ux-step-ok">✓ Fait</span>':cur?'<span class="ux-step-now">En cours</span>':'')+'</span>'+
  '<strong>'+esc(s.title)+'</strong><span class="ux-step-todo">'+esc(s.todo)+'</span>'+
  '<span class="ux-step-foot"><span class="ux-step-status">'+esc(x.label)+'</span><span class="ux-step-open">Ouvrir →</span></span></button>'}).join("")+'</div>'+
 '<div class="ux-safety"><span class="ux-ring sm" style="--c:#b7791f">'+SVG.safe+'</span><div><b>Règle d’or</b> — aucune pyramide sans l’accord du professeur. Dos plat, appuis sur les épaules et le bassin, jamais au milieu du dos.</div></div>';
};
function kpi(v,l,c){return '<div class="uxh-kpi" style="--c:'+c+'"><b>'+v+'</b><span>'+esc(l)+'</span></div>'}
/* ---------- Barre d'étapes ---------- */
function stepper(cur){
 const st=stats(),ss=stepState(st);
 const i=STEPS.findIndex(s=>s.tab===cur),next=STEPS[i+1],prev=STEPS[i-1];
 return '<div class="ux-todo" style="--c:'+STEPS[i].color+'"><span class="ux-ring">'+SVG[STEPS[i].tab]+'</span><p>'+esc(STEPS[i].todo)+'</p></div>';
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
 const open=openLevels(),allowed=f=>open.includes(f.level)||!!(state.attempts||{})[f.id];
 if(filterL!=="Tous"&&!open.includes(filterL))filterL="Tous";
 const all=baseCatalog().filter(allowed);
 const cntN=n=>all.filter(f=>n==="Tous"||f.n===n).length;
 const effectifs=[["Tous","Toutes"],[2,"Duos"],[3,"Trios"],[4,"Quatuors"],[5,"À 5"]];
 const chips='<div class="ux-filters">'+
 '<div class="ux-chiprow"><span class="ux-chiplabel">Effectif</span>'+effectifs.map(([v,l])=>'<button type="button" class="ux-chip'+(String(filterN)===String(v)?" on":"")+'" data-uxn="'+v+'">'+l+' <em>'+cntN(v)+'</em></button>').join("")+'</div>'+
 '<div class="ux-chiprow"><span class="ux-chiplabel">Niveau</span>'+["Tous"].concat(LEVELS.filter(l=>open.includes(l))).map(l=>'<button type="button" class="ux-chip lvl lvl-'+l+(filterL===l?" on":"")+'" data-uxl="'+l+'">'+l+'</button>').join("")+
 '<button type="button" class="ux-chip ux-mine'+(showApprovedOnly?" on":"")+'" data-uxa="1">✅ Nos validées</button></div>'+
 '<p class="ux-hint">⚠ Demande l’accord du prof avant d’essayer. '+(open.length<LEVELS.length?'Niveaux ouverts par ton professeur : '+open.join(", ")+'.':'')+'</p></div>';
 if(filters){filters.style.display="none";filters.insertAdjacentHTML("beforebegin",chips)}
 else view.insertAdjacentHTML("afterbegin",chips);
 const st=state.attempts||{},ap=state.approved||{},rl=state.rolesByFigure||{};
 view.querySelectorAll("button[data-detail]").forEach(btn=>{
  const id=btn.dataset.detail,card=btn.closest("article,.card");if(!card||card.dataset.ux)return;
  const fx=fig(id);if(fx&&!allowed(fx)){card.remove();return}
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
 if(!st.photos)view.innerHTML="";
 view.querySelectorAll("#exportBackup").forEach(b=>b.remove());
 view.insertAdjacentHTML("afterbegin",
 '<div class="ux-flow"><div><b>1</b>📷 Photo de la pyramide</div><i>›</i><div><b>2</b>🙈 Visages masqués</div><i>›</i><div><b>3</b>👀 Le prof vérifie</div><i>›</i><div><b>4</b>✅ Validée : prête pour l’enchaînement</div></div>'+
 (st.photos?'':'<div class="ux-empty"><span>📷</span><h3>Pas encore de photo</h3><p>Choisis une pyramide dans l’étape 2, entraînez-vous, puis prenez-la en photo.</p><button type="button" class="ux-cta" data-go="catalogue">Choisir une pyramide →</button></div>'));
}
function enhanceComposition(view){
 const st=stats();
 if(!st.approved)view.innerHTML="";
 if(!st.approved)view.insertAdjacentHTML("afterbegin",'<div class="ux-empty small"><span>🔒</span><h3>Aucune pyramide validée pour l’instant</h3><p>Seules les pyramides validées par le professeur peuvent entrer dans l’enchaînement.</p><button type="button" class="ux-cta" data-go="repertoire">Voir mes photos →</button></div>');
}
/* ---------- Niveaux ouverts aux élèves (réglés par le professeur) ---------- */
function openLevels(){const v=Array.isArray(state.niveauxOuverts)?state.niveauxOuverts.filter(l=>LEVELS.includes(l)):null;return v&&v.length?v:["A","B"]}
const prevProf=profView;
profView=function(){
 const open=openLevels();
 return '<section class="card ux-levels"><h2>Niveaux proposés aux élèves</h2><p class="muted">Les élèves ne voient dans la bibliothèque que les niveaux cochés. Ouvrez les suivants au fil de la séquence.</p><div class="ux-chiprow">'+
 LEVELS.map(l=>'<button type="button" class="ux-chip lvl lvl-'+l+(open.includes(l)?" on":"")+'" data-uxopen="'+l+'">'+(open.includes(l)?"✓ ":"")+'Niveau '+l+'</button>').join("")+'</div></section>'+prevProf();
};
document.addEventListener("click",e=>{
 const b=e.target.closest("button[data-uxopen]");if(!b)return;
 const l=b.dataset.uxopen,open=openLevels().slice(),i=open.indexOf(l);
 if(i>=0){if(open.length>1)open.splice(i,1)}else open.push(l);
 state.niveauxOuverts=LEVELS.filter(x=>open.includes(x));save();render();
});
/* ---------- Un seul vocabulaire côté élève : « pyramide » et « photo » ---------- */
function sameCase(m,w){if(/s$/i.test(m))w+="s";if(m===m.toUpperCase())return w.toUpperCase();return m[0]===m[0].toUpperCase()?w[0].toUpperCase()+w.slice(1):w}
const WORDS=[
 [/ordre de réalisation/g,"ordre de passage"],
 [/Répertoire d(e|u) /g,"Photos d$1 "],
 [/\bréalisations?\b/gi,m=>sameCase(m,"photo")],
 [/\bconfigurations?\b/gi,m=>sameCase(m,"pyramide")],
 [/\bfigures?\b/gi,m=>sameCase(m,"pyramide")],
 [/\bQuintettes?\b/g,"À 5"]
];
function simplifyWords(root){
 if(!root||(root.closest&&root.closest(".lx")))return;
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentElement;if(!p||/^(SCRIPT|STYLE|TEXTAREA|OPTION)$/.test(p.tagName)||p.closest(".lx,.ux-levels"))return NodeFilter.FILTER_REJECT;return /figure|réalisation|configuration|Répertoire|Quintette/i.test(n.data)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP}});
 const list=[];while(w.nextNode())list.push(w.currentNode);
 for(const n of list){let t=n.data;for(const [a,b] of WORDS)t=t.replace(a,b);if(t!==n.data)n.data=t}
}
const modalRoot=document.getElementById("modal-root");
if(modalRoot)new MutationObserver(()=>{if(tab!=="prof")simplifyWords(modalRoot)}).observe(modalRoot,{childList:true,subtree:true});
/* ---------- Rendu ---------- */
const prevRender=render;
render=function(){
 prevRender();
 const view=document.getElementById("view");if(!view)return;
 view.querySelectorAll(".acro-end-actions").forEach(n=>n.remove());
 const step=STEPS.find(s=>s.tab===tab);
 if(step){
  document.getElementById("eyebrow").textContent="ÉTAPE "+step.n+" SUR 4";
  document.getElementById("page-title").textContent=step.title;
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
 const chip=document.getElementById("group-label");if(chip)chip.style.display="none";
 if(tab==="groupe")view.querySelectorAll('.acro-simple-actions [data-go="catalogue"]').forEach(b=>b.remove());
 if(tab!=="prof")simplifyWords(view);
 buildSidebar();applyCollapsed(document.body.classList.contains("ux-collapsed"));
};
document.body.classList.add("ux-on");
applyCollapsed(collapsedPref());
render();
})();
