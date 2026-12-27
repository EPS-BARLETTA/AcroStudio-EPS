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
 const names=(Array.isArray(state.prenoms)?state.prenoms:[]).slice(0,Number(state.members)||5).filter(x=>String(x||"").trim());
 const att=state.attempts||{},appr=state.approved||{};
 const ids=Object.keys(att);
 const approved=ids.filter(k=>appr[k]&&att[k]&&fig(k)).length;
 const rework=ids.filter(k=>!appr[k]&&att[k]&&att[k].reviewStatus==="rework").length;
 const abandoned=ids.filter(k=>att[k]?.reviewStatus==="abandoned").length;
 const pending=ids.length-approved-rework-abandoned;
 const roles=Object.keys(state.rolesByFigure||{}).filter(k=>Object.keys(state.rolesByFigure[k]||{}).length).length;
 const seq=(state.sequence||[]).filter(s=>s.type==="figure"&&appr[s.id]&&att[s.id]&&fig(s.id)).length;
 return {names:names.length,groupDone:names.length>=2&&names.length===Number(state.members),photos:ids.length,approved,pending,rework,abandoned,roles,seq};
}
function stepState(st){
 return {
  groupe:{done:st.groupDone,label:st.groupDone?st.names+" prénoms":"À compléter"},
  catalogue:{done:st.photos>0,label:st.photos?st.photos+" photo"+(st.photos>1?"s":"")+" prise"+(st.photos>1?"s":""):(st.roles?st.roles+" pyramide(s) préparée(s)":"À faire")},
  repertoire:{done:st.approved>0&&!st.pending&&!st.rework,label:st.approved+" validée"+(st.approved>1?"s":"")+(st.pending?" · "+st.pending+" en attente":"")+(st.rework?" · "+st.rework+" à refaire":"")},
  composition:{done:false,label:st.seq?st.seq+" pyramide(s) placée(s)":"À construire"}
 };
}
function nextStep(st){
 if(!st.groupDone)return STEPS[0];
 if(!st.photos)return STEPS[1];
 if(st.pending||st.rework)return STEPS[2];
 const placed=new Set((state.sequence||[]).filter(s=>s.type==="figure").map(s=>s.id));
 if(Object.keys(state.approved||{}).some(id=>state.approved[id]&&state.attempts[id]&&fig(id)&&!placed.has(id)))return STEPS[3];
 return STEPS[1];
}
/* ---------- Menu latéral ---------- */
function buildSidebar(){
 const aside=document.querySelector("aside.sidebar");if(!aside)return;
 const st=stats(),ss=stepState(st);
 aside.classList.add("ux-sidebar");
 aside.innerHTML=
 '<div class="ux-brand"><div class="ux-mark"><img class="studio-signature" src="./logo-anime.svg" width="30" height="30" alt=""></div><div class="ux-lbl"><strong>AcroStudio</strong><small>'+esc(state.group||"Mon groupe")+'</small></div>'+
 '<button type="button" class="ux-collapse" id="uxCollapse" aria-label="Replier ou déplier le menu" title="Replier le menu">‹</button></div>'+
 navBtn("accueil",SVG.accueil,"Accueil","")+
 '<div class="ux-sec ux-lbl">Mon parcours</div>'+
 STEPS.map(s=>navBtn(s.tab,'<b>'+s.n+'</b>',s.title,ss[s.tab].label,ss[s.tab].done,"",s.color)).join("")+
 '<div class="ux-spacer"></div>'+
 navBtn("sauvegarde",SVG.sauvegarde,"Fin de séance","")+
 (studentSession.auto?"":navBtn("prof",SVG.prof,sessionMode?"Validation":"Espace professeur","",false,"ux-prof"))+
 '<div class="ux-foot ux-lbl">Données sur cet iPad et chez le professeur après envoi</div>';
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
function groupNames(){const n=(Array.isArray(state.prenoms)?state.prenoms:[]).slice(0,Number(state.members)||5).map(x=>String(x||"").trim()).filter(Boolean);return n.length?n.join(", "):(state.members||"")+" ÉLÈVES"}
const sheet=`<small>ACROSTUDIO · LYCÉE VAUBAN</small><h2>La sécurité en acrosport</h2>
<strong>Avant chaque essai, obtenez l’accord du professeur. Au moindre déséquilibre ou en cas de douleur, dites « Stop » et démontez ensemble, sans sauter.</strong>
<h3>01　Avant de monter</h3>
<p>Vérifiez que les tapis sont joints, stables et la zone dégagée. Retirez bijoux et montres, attachez les cheveux. Pour les lunettes, suivez la consigne du professeur. Tenue ajustée, pieds nus ou chaussettes antidérapantes selon la consigne Vauban.</p>
<p>Échauffez les articulations et préparez le gainage. Commencez simple. Répartissez les rôles, prévoyez la descente et attendez le « prêt » de chacun.</p>
<h3>02　Chacun son rôle</h3>
<p><b>Porteur</b> · Je stabilise mes appuis, je garde le dos plat et le corps gainé. Je pousse avec les jambes. Je préviens dès que je fatigue.</p>
<p><b>Voltigeur</b> · Je monte doucement, près de l’axe du porteur. Si le porteur est à quatre pattes, je pose mes appuis uniquement aux endroits montrés par le professeur, à l’aplomb des genoux ou des mains, côté bassin ou omoplates. <b>Jamais au milieu du dos.</b></p>
<p><b>Pareur</b> · Je reste proche, attentif et disponible jusqu’au retour au sol. Je garde les mains libres. Je ne prends pas la photo.</p>
<h3>03　Du montage à la descente</h3>
<p>Utilisez les prises apprises en cours, aux poignets plutôt que par les doigts. Communiquez pendant toute la figure. Ne prolongez jamais le maintien pour une photo.</p>
<p>Au signal, redescendez lentement dans l’ordre inverse du montage. Le porteur reste stable jusqu’au retour au sol du voltigeur. En fin de séance, rangez les tapis.</p>
<small>Fiche Vauban · Complément pédagogique : Programme EPS, « La sécurité en acrosport » (2023).</small>`;
const style=document.createElement('style');
style.textContent=`
#uxSaveTop,#group-label{display:none!important}
#safeBtn{background:#fff8e9;color:#874100;border:2px solid #e6a544;border-radius:12px;font-weight:800;padding:0 16px;min-height:44px}
#safeSheet{max-width:min(660px,92vw);max-height:88dvh;border:0;border-radius:20px;padding:24px;color:#152640;line-height:1.48}
#safeSheet::backdrop{background:#11223db0}
#safeSheet h3,#safeSheet small,.parcours small{color:#2155b0;font-weight:800;letter-spacing:1px}
#safeSheet strong,.goldRule{display:block;color:#763909;background:#fff5da;padding:15px;border-radius:12px}
#safeSheet button{position:sticky;top:0;float:right}
.parcours{display:grid;gap:16px;color:#132541}
.parcours section{padding:clamp(18px,2.4vw,36px);background:white;border-radius:20px;border:1px solid #dde5f1}
.parcours section:first-child{background:linear-gradient(110deg,#e1ecff,#f9fbff);border-color:#b9cefa}
.parcours h2{margin:10px 0 18px;font-size:clamp(21px,2.4vw,34px);line-height:1.2}
.parcours h3{margin:0 0 8px;font-size:18px}
.parcours p{margin:0;color:#465c77;overflow-wrap:anywhere}
.acnums{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;border-block:1px solid #dde5f1;padding:20px 0;margin:20px 0}
.acnums b{display:block;font-size:30px}
.acnums div{font-weight:650;font-size:14px}
.goldRule{font-size:15px}
@media(max-width:600px){.acnums{grid-template-columns:1fr}.acnums b{display:inline;margin-right:10px;font-size:20px}}
`;
document.head.append(style);
const dlg=document.createElement('dialog');dlg.id='safeSheet';dlg.innerHTML='<form method="dialog"><button class="btn">Fermer ×</button></form>'+sheet;document.body.append(dlg);
document.addEventListener('click',e=>{if(e.target.closest('#safeBtn')){dlg.showModal();dlg.scrollTop=0}});
home=function(){
 const s=stats(), nx=nextStep(s);
 const msg=[['Saisissez les prénoms du groupe.','Compléter notre groupe'],['Choisissez une pyramide et répartissez les rôles.','Choisir nos pyramides'],['Montrez vos photos au professeur.','Faire valider nos pyramides'],[s.seq?'Une pyramide est prête : ajoutez-la à votre enchaînement.':'Placez vos pyramides '+(studentSession.auto?'photographiées':'validées')+' sur le praticable.','Ouvrir notre enchaînement']][nx.n-1];
 if(nx.n===2&&s.approved)msg.splice(0,2,"Quelle pyramide allez-vous essayer ensuite ?","Explorer les pyramides");
 if(nx.n===3&&s.rework&&!s.pending)msg.splice(0,2,'Consultez les corrections du professeur.','Voir les pyramides à refaire');
 return `<div class="parcours"><section><small>${nx.n===2&&s.approved?"À VOUS DE JOUER":"ÉTAPE "+nx.n+" SUR 4"}</small><h2>${msg[0]}</h2><button class="ux-cta" style="background:${nx.color}!important;outline-color:${nx.color}!important" data-go="${nx.tab}">${msg[1]}　→</button>${s.approved?`<button class="btn secondary uxAlt" data-go="${nx.n===4?"catalogue":"composition"}">${nx.n===4?"Essayer une autre pyramide":"Ouvrir notre enchaînement"}</button>`:""}</section>
 <section><h3>${esc(state.group)} · ${s.names}/${Number(state.members)} prénoms</h3><p>${s.names?esc(groupNames()):'Aucun prénom saisi'}</p>
 <div class="acnums"><div><b>${s.photos}</b>Pyramides photographiées</div><div style="color:#955000"><b>${s.pending}</b>En attente du prof</div><div style="color:#087552"><b>${s.approved}</b>Validées</div></div>
 ${s.abandoned?'<p style="color:#475569">Abandonnées · '+s.abandoned+'</p>':''}
 ${s.rework?'<p><b>À refaire · '+s.rework+'</b></p><br>':''}
 <h3>Notre enchaînement</h3><p>${s.seq?'En construction · '+s.seq+(s.seq===1?' pyramide placée':' pyramides placées'):'À construire'}</p></section>
 <section class="acro-home-end"><div><h3>La séance est finie ?</h3><p>Enregistrez le travail du groupe avant de ranger la tablette.</p></div><button type="button" class="btn" data-go="sauvegarde">💾 Fin de séance</button></section>
 <div class="goldRule"><b>Avant tout essai</b> · Attendez l’accord du professeur. Jamais d’appui au milieu du dos.</div></div>`;
};
function stepper(cur){
 const st=stats(),ss=stepState(st);
 const i=STEPS.findIndex(s=>s.tab===cur),next=STEPS[i+1],prev=STEPS[i-1];
 return '<nav class="ux-stepper" aria-label="Étapes du parcours">'+STEPS.map(s=>'<button type="button" data-go="'+s.tab+'" style="--c:'+s.color+'" class="ux-pill'+(s.tab===cur?" current":"")+(ss[s.tab].done?" done":"")+'"><span>'+(ss[s.tab].done&&s.tab!==cur?"✓":s.n)+'</span>'+esc(s.title)+'</button>').join('<i>›</i>')+'</nav>'+
 '<div class="ux-todo" style="--c:'+STEPS[i].color+'"><span class="ux-ring">'+SVG[STEPS[i].tab]+'</span><p>'+esc(STEPS[i].todo)+'</p>'+(!studentSession.auto&&cur==="repertoire"&&!stats().approved?'<button class="btn" data-go="prof">Validation professeur →</button>':next?'<button type="button" class="ux-next" data-go="'+next.tab+'">Étape '+next.n+' →</button>':'')+'</div>';
}
function bottomNav(cur){
 const i=STEPS.findIndex(s=>s.tab===cur),next=STEPS[i+1],prev=STEPS[i-1];
 return '<div class="ux-bottom">'+(prev?'<button type="button" class="btn secondary" data-go="'+prev.tab+'">← '+esc(prev.title)+'</button>':'<span></span>')+
 (!studentSession.auto&&cur==="repertoire"&&!stats().approved?'<button class="btn" data-go="prof">Validation professeur →</button>':next?'<button type="button" class="btn ux-bottom-next" data-go="'+next.tab+'">Étape suivante : '+esc(next.title)+' →</button>':'<button type="button" class="btn ux-bottom-next" data-go="sauvegarde">💾 Enregistrer ma séance</button>')+'</div>';
}
/* ---------- Bibliothèque : filtres en boutons + statut ---------- */
function enhanceCatalog(view){
 view.querySelectorAll(".notice.warn").forEach(n=>n.remove());
 const filters=view.querySelector(".filters");
 const all=sessionMode?studentSession.list:baseCatalog();
 const cntN=n=>all.filter(f=>n==="Tous"||f.n===n).length;
 const effectifs=[["Tous","Toutes"],[2,"Duos"],[3,"Trios"],[4,"Quatuors"],[5,"À 5"]];
 const chips='<div class="ux-filters">'+
 '<div class="ux-chiprow"><span class="ux-chiplabel">Effectif</span>'+effectifs.filter(([v])=>!sessionMode||v==="Tous"||all.some(f=>f.n===v)).map(([v,l])=>'<button type="button" class="ux-chip'+(String(filterN)===String(v)?" on":"")+'" data-uxn="'+v+'">'+l+' <em>'+cntN(v)+'</em></button>').join("")+'</div>'+
 '<div class="ux-chiprow"><span class="ux-chiplabel">Niveau</span>'+["Tous"].concat(LEVELS.filter(l=>!sessionMode||all.some(f=>f.level===l))).map(l=>'<button type="button" class="ux-chip lvl lvl-'+l+(filterL===l?" on":"")+'" data-uxl="'+l+'">'+l+'</button>').join("")+
 '<button type="button" class="ux-chip ux-mine'+(showApprovedOnly?" on":"")+'" data-uxa="1">✅ Nos validées</button></div>'+
 '<p class="ux-hint">⚠ Accord du professeur avant tout essai · Touche une carte pour ouvrir la fiche.</p></div>';
 if(filters){filters.style.display="none";filters.insertAdjacentHTML("beforebegin",chips)}
 else view.insertAdjacentHTML("afterbegin",chips);
 const st=state.attempts||{},ap=state.approved||{},rl=state.rolesByFigure||{};
 view.querySelectorAll("button[data-detail]").forEach(btn=>{
  const id=btn.dataset.detail,card=btn.closest("article,.card");if(!card||card.dataset.ux)return;
  card.dataset.ux="1";card.classList.add("ux-card");
  if(state.fresh?.includes(id)){
   const mark=document.createElement("span");mark.className="cyNew";mark.textContent="NOUVEAU";card.prepend(mark);
  }
  let s=null;
  if(ap[id])s=["ok",studentSession.auto?"✓ Prête":"🔒 Validée"];
  else if(st[id]?.reviewStatus==="abandoned"){s=["abandoned","Abandonnée · Non validée"];card.classList.add("abandoned")}
  else if(st[id]&&st[id].reviewStatus==="rework")s=["redo","↻ À refaire"];
  else if(st[id])s=["wait","⏳ En attente du prof"];
  else if(rl[id]&&Object.keys(rl[id]).length)s=["roles","À réaliser · Rôles saisis"];
  if(s){const tag=document.createElement("span");tag.className="ux-status "+s[0];tag.textContent=s[1];card.prepend(tag);card.classList.add("ux-has-"+s[0])}
  btn.textContent="Voir la fiche";
  const ph=card.querySelector("button[data-attempt]");if(ph){
   if(photoLock(id))ph.remove();
   else ph.textContent=st[id]?"📷 Reprendre la photo":"📷 Photo";
  }
  if(!s){const label=document.createElement("span");label.className="ux-status";label.style.background="white";label.textContent="À réaliser";card.prepend(label)}
  [...card.querySelectorAll("p,small,span,div")].filter(el=>!el.children.length&&/Planche enseignant|Figure issue|Planche de figures|Statique|Prototype|sous contrôle du professeur|Accord professeur requis/.test(el.textContent)).forEach(el=>{const f=fig(id);if(f&&f.points&&f.points!=="—"){el.textContent="Cotation "+f.points+" pt";el.classList.add("ux-points")}else el.remove()});
  const ill=card.querySelector(".illustration,img");
  if(ill&&!ill.dataset.uxClick){ill.dataset.uxClick="1";ill.style.cursor="pointer";ill.addEventListener("click",()=>detail(id))}
 });
 if(sessionMode&&!showApprovedOnly){
  const closed=all.filter(f=>isReserved(f.id)&&(filterN==="Tous"||Number(filterN)===f.n)&&(filterL==="Tous"||filterL===f.level));
  if(closed.length){
   view.querySelector(".empty")?.remove();
   view.insertAdjacentHTML("beforeend",`<h3>À débloquer avec le professeur · ${closed.length}</h3><div class="cyLocks">${closed.map(f=>`<article><div><img loading="lazy" src="${f.imageData}" alt=""><b>🔒</b></div>${esc(f.name)}<small>${f.n} élèves · Niveau ${f.level}</small></article>`).join("")}</div>`);
  }
 }
}
const previousDetail=detail;
detail=function(id){
 if(isReserved(id))return;
 if(state.fresh?.includes(id)){
 state.fresh=state.fresh.filter(x=>x!==id);save();
 Array.from(document.querySelectorAll("[data-detail]")).find(el=>el.dataset.detail===id)?.closest(".card")?.querySelector(".cyNew")?.remove();
 }
 return previousDetail(id);
};
document.addEventListener("click",e=>{
 const b=e.target.closest("button[data-uxn],button[data-uxl],button[data-uxa]");if(!b)return;
 if(b.dataset.uxn)filterN=b.dataset.uxn;
 if(b.dataset.uxl)filterL=b.dataset.uxl;
 if(b.dataset.uxa)showApprovedOnly=!showApprovedOnly;
 render();
});
/* ---------- Répertoire et enchaînement ---------- */
function enhanceRepertoire(view){
 if(studentSession.auto){
  const header=view.querySelector('[data-go="prof"]');
  if(header){header.parentElement.nextElementSibling.textContent="Comparez vos photos aux modèles puis choisissez celles à intégrer à votre enchaînement.";header.remove()}
  return;
 }
 const st=stats();
 view.insertAdjacentHTML("afterbegin",
 '<div class="ux-flow"><div><b>1</b>📷 Photo de la pyramide</div><i>›</i><div><b>2</b>🙈 Visages masqués</div><i>›</i><div><b>3</b>👀 Le prof vérifie</div><i>›</i><div><b>4</b>✅ Validée : prête pour l’enchaînement</div></div>'+
 (st.photos?'':'<div class="ux-empty"><span>📷</span><h3>Pas encore de photo</h3><p>Choisis une pyramide dans l’étape 2, entraînez-vous, puis prenez-la en photo.</p><button type="button" class="ux-cta" data-go="catalogue">Choisir une pyramide →</button></div>'));
}
function enhanceComposition(view){
 if(studentSession.auto)return;
 const st=stats();
 if(!st.approved)view.insertAdjacentHTML("afterbegin",'<div class="ux-empty small"><span>🔒</span><h3>Aucune pyramide validée pour l’instant</h3><p>Seules les pyramides validées par le professeur peuvent entrer dans l’enchaînement.</p><button type="button" class="ux-cta" data-go="repertoire">Voir mes photos →</button></div>');
}
/* ---------- Rendu ---------- */
const prevRender=render;
render=function(){
 if(studentSession.auto){
  STEPS[2].title="Nos photos";STEPS[2].todo="Comparez vos photos aux modèles.";
  STEPS[3].todo="Placez vos pyramides et ajoutez des liaisons.";
 }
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

  view.insertAdjacentHTML("beforeend",bottomNav(tab));
 }else if(tab==="accueil"){
  document.getElementById("eyebrow").textContent=sessionMode?studentSession.title:cycleSuffix?"ACROSTUDIO · CYCLE CLASSE":"ACROSTUDIO";
  document.getElementById("page-title").textContent="Notre parcours acrosport";
  document.getElementById("page-subtitle").textContent="";
 }
 const top=document.querySelector(".top");
 if(top&&!document.getElementById("uxSaveTop")){
  const chip=document.getElementById("group-label");
  const wrap=document.createElement("div");wrap.className="ux-topright";
  const b=document.createElement("button");b.type="button";b.id="uxSaveTop";b.className="ux-save-top";b.dataset.go="sauvegarde";b.innerHTML=SVG.sauvegarde+"<span>Fin de séance</span>";
  if(chip){chip.replaceWith(wrap);wrap.append(b,chip)}else{top.append(wrap);wrap.append(b)}
 }
 if(top&&!document.getElementById("safeBtn"))top.querySelector(".ux-topright").insertAdjacentHTML("beforeend",'<button id="safeBtn" type="button">Sécurité</button>');
 buildSidebar();
 if(studentSession.auto){
  const nums=view.querySelector(".acnums");
  if(nums)nums.replaceChildren(nums.firstElementChild);
  const label=document.querySelector('.sidebar [data-tab="repertoire"] small');
  if(label)label.textContent=stats().photos+(stats().photos>1?" photos":" photo");
  const empty=view.querySelector(".acro-bank-empty");
  if(empty)empty.textContent="Photographiez une pyramide pour l’ajouter ici.";
  for(const node of view.querySelectorAll(".cr-review-state,.acro-bank h3,.acro-bank p,[data-uxa]")){
   for(const t of node.childNodes)if(t.nodeType===3)t.data=t.data.replace(/Validée/g,"Prête").replace(/validée/g,"photographiée");
  }
 }
 applyCollapsed(document.body.classList.contains("ux-collapsed"));
};
document.body.classList.add("ux-on");
applyCollapsed(collapsedPref());
render();
})();
