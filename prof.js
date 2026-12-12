"use strict";
(async()=>{
const $=id=>document.getElementById(id),esc=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;"),types=["","","Duo","Trio","Quatuor","Quintette"];
const mail=(subject,body)=>"mailto:epsbarletta@gmail.com?subject="+encodeURIComponent(subject)+"&body="+encodeURIComponent(body);
const warn=s=>{$("msg").textContent=s;if(s)$("msg").scrollIntoView({block:"center"})};
const library=await Studio.db("library")||[],history=await Studio.db("links")||[];
let focusIds=new Set(),basket=new Set();
let reserve=new Set(),missing=new Set(),shown=[],current,images,loading=0;
function chips(id,list){$(id).innerHTML=list.map(k=>`<label class="chip"><input type="checkbox" checked value="${k}"> ${types[k]||k}</label>`).join("")}
chips("counts",[2,3,4,5]);chips("levels",["A","B","C","D","E"]);
const values=id=>Array.from($(id).querySelectorAll(":checked"),el=>el.value);
const personalFigure=f=>f.id.startsWith("PS-");
const priority=f=>focusIds.has(f.id)?2:Number(personalFigure(f));
const selected=()=>shown.filter(f=>!missing.has(f.id));
const mode=f=>missing.has(f.id)?"off":reserve.has(f.id)?"wait":"open";
 function setMode(id,m){
  m==="off"?missing.add(id):missing.delete(id);
  m==="wait"?reserve.add(id):reserve.delete(id);
 }
 function tile(f,mine=false){
 if(!mine)return `<div class="tile ${focusIds.has(f.id)?"added":""}" data-mode="${mode(f)}"><img loading="lazy" src="${f.imageData}" alt=""><b>${esc(f.name)}</b><small>${types[f.n]} · Niveau ${f.level}</small><select data-id="${f.id}" aria-label="Accès · ${esc(f.name)}">${[["open","Disponible"],["wait","🔒 Verrouillée"],["off","Exclue"]].map(([k,t])=>`<option value="${k}" ${mode(f)===k?"selected":""}>${t}</option>`).join("")}</select></div>`;
  const access=shown.some(x=>x.id===f.id)?mode(f):"off";
  return `<div class="tile"><label><img loading="lazy" src="${f.imageData}" alt="">${esc(f.name)}<small>${types[f.n]} · Niveau ${f.level}</small><input type="checkbox" value="${f.id}" ${basket.has(f.id)?"checked":""}> Sélectionner</label><small>${access==="off"?"Bibliothèque":access==="wait"?"🔒 Verrouillée dans la prépa":"✓ Disponible dans la prépa"}</small>
  <button data-edit="${f.id}">Modifier</button> <button data-del="${f.id}">Retirer</button></div>`;
}
function count(){
 const n=selected().length,l=selected().filter(f=>reserve.has(f.id)).length;
 $("total").textContent=(n-l)+" disponibles · "+l+" verrouillées · "+(shown.length-n)+" exclues";
 }
 function grid(){
 const s=$("source").value,ns=values("counts"),ls=values("levels");
 shown=[...(s==="own"?[]:Studio.standard),...(s==="base"?[]:library)].filter(f=>ns.includes(String(f.n))&&ls.includes(f.level));
 shown.sort((a,b)=>priority(b)-priority(a));
 $("grid").innerHTML=shown.map(f=>tile(f)).join("")||"Aucune figure pour ces filtres.";
 count();$("secure").hidden=!$("lock").checked;$("free").hidden=$("lock").checked;
}
$("grid").onchange=e=>{const el=e.target;setMode(el.dataset.id,el.value);el.closest(".tile").dataset.mode=el.value;count();e.stopPropagation()};
 $("setup").onchange=grid;
 for(const [id,m] of [["all","open"],["later","wait"],["none","off"]])$(id).onclick=()=>{shown.forEach(f=>setMode(f.id,m));grid()};
 for(const k of ["A","B","C","D","E",2,3,4,5])$("batch").add(new Option(types[k]||"Niveau "+k,k));
 $("batch").onchange=e=>{const k=e.target.value;shown.filter(f=>f.level===k||String(f.n)===k).forEach(f=>setMode(f.id,"wait"));e.target.value=""};
 function pinFeedback(){
 const a=$("pin").value,b=$("repeat").value;
 const ok=/^\d{4}$/.test(a)&&a===b,wrong=b.length===4&&!ok;
 $("pinbox").classList.toggle("match",ok);$("pinbox").classList.toggle("mismatch",wrong);
 $("pinMatch").textContent=ok?"✓ Les deux codes correspondent. Créez le lien pour enregistrer ce code.":wrong?"Les codes doivent comporter quatre chiffres identiques dans les deux champs.":"";
 }
 for(const k of ["pin","repeat"])$(k).addEventListener("change",pinFeedback);
 function showCode(show){pinFeedback();$("pin").type=show?"text":"password";$("show").textContent=show?"Masquer":"Afficher"}
 $("show").onclick=()=>showCode($("pin").type==="password");
 $("generate").onclick=()=>{let x;do{x=crypto.getRandomValues(new Uint16Array(1))[0]}while(x>=60000);$("pin").value=String(x%10000).padStart(4,"0");$("repeat").value="";showCode(true)};
 function personal(){
 $("mine").innerHTML=library.map(f=>tile(f,true)).join("")||"Ajoutez votre première figure pour la retrouver ici.";
 resetShare();
}
function page(id){
 warn("");for(const k of ["setup","library","send"])$(k).hidden=k!==id;
 document.querySelectorAll("nav button").forEach(b=>b.setAttribute("aria-current",String(id===b.dataset.page)));
 $("pin").value=$("repeat").value="";showCode(false);$("out").innerHTML="";
 if(id==="setup")grid();
 if(id==="library")personal();
 if(id==="send"){
 const items=selected();
 $("review").textContent=$("title").value.trim()||"Acrosport";
 const later=items.filter(f=>reserve.has(f.id)).length;
 const mine=items.filter(personalFigure).length;
 $("summary").textContent=(items.length-later)+" disponibles · "+later+" verrouillées · "+mine+(mine===1?" figure personnelle":" figures personnelles")+" · Validation "+($("lock").checked?"protégée":"libre");
 $("thumbs").innerHTML=items.map(f=>`<figure class="${mode(f)}${personalFigure(f)?" perso":""}"><img style="width:68px;height:53px;object-fit:contain" src="${f.imageData}" alt="${esc(f.name)}"><figcaption>${personalFigure(f)?"<strong>Ma figure</strong>":""}${reserve.has(f.id)?"🔒 ":""}${esc(f.name)}</figcaption></figure>`).join("");
 const thumbs=$("thumbs"),more=$("more");
 function expand(full){
  thumbs.classList.toggle("full",full);
  thumbs.scrollTop=0;
  more.setAttribute("aria-expanded",String(full));
  more.textContent=full?"Réduire l’aperçu":"Voir les "+items.length+" figures";
 }
 expand(false);
 more.hidden=thumbs.scrollHeight<=thumbs.clientHeight;
 more.onclick=()=>expand(!thumbs.classList.contains("full"));
 $("pinbox").hidden=!$("lock").checked&&!later;$("build").disabled=items.length===later;
 $("purpose").textContent=$("lock").checked?"Un seul code pour la validation et le déverrouillage des figures.":"La validation reste libre. Seul le déverrouillage des figures nécessite le code.";
 if(items.length===later)warn("Laissez au moins une figure disponible au début du cycle.");
  links();
 }
 scrollTo(0,0);
}
document.querySelectorAll("[data-page]").forEach(b=>b.onclick=()=>page(b.dataset.page));
function preview(){$("preview").innerHTML=images.map(src=>src?'<img src="'+src+'" alt="Aperçu">':"").join("")}
function place(f,m,previous){
 if(m!=="off"){
 if($("source").value==="base")$("source").value="all";
 for(const k of [f.n,f.level])document.querySelector('#setup input[value="'+k+'"]').checked=true;
 grid();
 for(const x of shown)if(x.id!==f.id&&!previous.has(x.id))setMode(x.id,"off");
 }
 setMode(f.id,m);grid();
}
function saveLabel(){
 $("saveFig").textContent=current?"Enregistrer les modifications":$("library").hidden?"Ajouter à ma prépa":"Enregistrer et sélectionner";
}
function edit(f){
 current=f;$("form").reset();$("err").textContent="";images=[f?.imageData||"",f?.extra||""];
 if(f){$("name").value=f.name;$("n").value=f.n;$("lvl").value=f.level;$("desc").value=f.description}
 $("destination").value=f?(shown.some(x=>x.id===f.id)?mode(f):"off"):($("library").hidden?"open":"off");saveLabel();preview();$("edit").showModal();
}
$("new").onclick=$("add").onclick=()=>edit();
$("cancel").onclick=()=>$("edit").close();
$("removeMore").onclick=()=>{images[1]="";preview()};
for(const k of ["cam","pic","more"])$(k).onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 const target=images,url=URL.createObjectURL(file);loading++;$("saveFig").disabled=true;
 try{
 const im=new Image();im.src=url;await im.decode();
 const cv=document.createElement("canvas"),scale=Math.min(1,1080/Math.max(im.width,im.height));
 cv.width=Math.max(1,Math.round(im.width*scale));cv.height=Math.max(1,Math.round(im.height*scale));
 const ctx=cv.getContext("2d");ctx.fillStyle="white";ctx.fillRect(0,0,cv.width,cv.height);ctx.drawImage(im,0,0,cv.width,cv.height);
 target[k==="more"?1:0]=cv.toDataURL("image/jpeg",.78);preview();$("err").textContent="";
 }catch{$("err").textContent="Image illisible. Essayez une photo JPEG ou PNG."}
 finally{URL.revokeObjectURL(url);$("saveFig").disabled=!!(--loading)}
};
async function persist(next){
 const merged=JSON.stringify(next);if(merged.length>22000000||next.length>150)throw Error("Bibliothèque trop volumineuse. Exportez vos figures avant de libérer de la place.");
 await Studio.db("library",next);library.splice(0,library.length,...next);personal();grid();
}
$("form").onsubmit=async e=>{
 e.preventDefault();if(loading)return;
 if(!images[0])return $("err").textContent="Ajoutez une image du modèle.";
 const n=+$("n").value,level=$("lvl").value;
 try{
 const f=Studio.custom({id:current?.id||"PS-"+Studio.uid(),n,level,name:$("name").value.trim()||types[n]+" "+level+" · "+(library.length+1),description:$("desc").value.trim(),imageData:images[0],extra:images[1]});
 const previous=new Set(shown.map(x=>x.id)),dest=$("destination").value;
 await persist(current?library.map(x=>x.id===f.id?f:x):library.concat(f));
 if(!current&&$("library").hidden)focusIds=new Set([f.id]);
 place(f,dest,previous);
 if(!$("library").hidden)basket.add(f.id);
 personal();$("edit").close();
 if(!$("library").hidden){$("chosen").scrollIntoView({block:"center"});return}
 warn(f.name+" · "+(dest==="off"?"Enregistrée dans la bibliothèque uniquement.":(dest==="wait"?"Verrouillée":"Disponible")+" dans le cycle en préparation. Passez à Diffuser pour créer le lien."));
 }catch(err){$("err").textContent=err.message}
};
$("mine").onclick=async e=>{
 const {edit:id,del}=e.target.dataset;
 if(id)edit(library.find(f=>f.id===id));
 if(del&&confirm("Retirer cette figure de la bibliothèque ? Les liens déjà créés resteront identiques."))try{await persist(library.filter(f=>f.id!==del))}catch(err){warn(err.message)}
};
function download(raw,name){
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([raw],{type:"application/json"}));a.download=name+".json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
const pack=figures=>JSON.stringify({format:"AcroStudio-figures-1",figures});
$("backup").onclick=()=>library.length?download(pack(library),"AcroStudio-figures"):warn("Bibliothèque vide.");
$("import").onchange=async e=>{
 try{
 const file=e.target.files[0];if(!file||file.size>24000000)throw Error("Fichier absent ou trop volumineux.");
 const data=JSON.parse(await file.text());
 if(data.format!=="AcroStudio-figures-1"||!Array.isArray(data.figures))throw Error("Choisissez une bibliothèque de figures.");
 const seen=new Set(library.map(f=>f.id)),add=data.figures.map(Studio.custom).filter(f=>!seen.has(f.id)&&seen.add(f.id));
 await persist([...library,...add]);for(const f of add)setMode(f.id,"off");grid();personal();warn(add.length+" figure(s) ajoutée(s). Les doublons sont ignorés.");
 }catch(err){warn(err.message)}finally{e.target.value=""}
};
const recipient="epsbarletta@gmail.com",subject="Contribution au catalogue AcroStudio EPS";
const message="Bonjour Jérôme,\r\n\r\nJe te propose ces figures pour enrichir le catalogue AcroStudio EPS. Je confirme avoir les droits nécessaires et j’autorise leur diffusion dans l’application.";
const info=$("contribution");
$("copyAddress").onclick=async()=>{
 try{await navigator.clipboard.writeText(recipient);info.textContent="Adresse copiée. Collez-la dans le champ À de Mail."}
 catch{const range=document.createRange();range.selectNodeContents($("address"));window.getSelection().removeAllRanges();window.getSelection().addRange(range);info.textContent="Copiez l’adresse sélectionnée."}
};
function selection(){
 const ids=new Set(values("mine")),items=library.filter(f=>ids.has(f.id));
 if(!items.length){info.textContent="Sélectionnez une figure.";return null}
 return pack(items.map(Studio.custom));
}
function resetShare(){
 info.textContent="";$("manual").open=false;$("draft").hidden=true;
 const n=values("mine").length;
 $("chosen").textContent=n+(n>1?" figures":" figure");
 $("toPrep").disabled=$("contribute").disabled=!n;
}
$("mine").onchange=()=>{basket=new Set(values("mine"));resetShare()};
$("toPrep").onclick=()=>{
 focusIds=new Set(values("mine"));
 const items=library.filter(f=>focusIds.has(f.id));
 if(!items.length)return;
 const previous=new Set(shown.map(f=>f.id));
 if($("source").value==="base")$("source").value="all";
 for(const f of items)for(const k of [f.n,f.level])document.querySelector('#setup input[value="'+k+'"]').checked=true;
 grid();
 for(const f of shown){
 if(focusIds.has(f.id))setMode(f.id,reserve.has(f.id)?"wait":"open");
 else if(!previous.has(f.id))setMode(f.id,"off");
 }
 page("setup");
 $("grid").scrollIntoView({block:"start"});
};
$("draft").href=mail(subject,message);
$("getFile").onclick=()=>{
 const raw=selection();if(!raw)return;
 download(raw,"AcroStudio-contribution");$("draft").hidden=false;
 info.textContent="Téléchargement demandé. Vérifiez le fichier dans Fichiers et joignez-le au brouillon.";
};
$("contribute").onclick=async()=>{
 const raw=selection();if(!raw)return;
 const fallback=()=>{info.textContent="Le partage de fichier est indisponible. Utilisez les deux étapes ci-dessous."; $("manual").open=true};
 if(!navigator.share||!navigator.canShare||!window.File)return fallback();
 const btn=$("contribute");btn.disabled=true;
 try{
 let payload;
 for(const [ext,type] of [["json","application/json"],["txt","text/plain"]]){
 const file=new File([raw],"AcroStudio-contribution."+ext,{type});
 const files=[file];
 if(!navigator.canShare({files}))continue;
 const full={files,title:subject,text:message};
 payload=navigator.canShare(full)?full:{files};break;
 }
 if(!payload)return fallback();
 info.textContent="Choisissez Mail et vérifiez la présence de "+payload.files[0].name+".";
 await navigator.share(payload);
 info.textContent="Fichier proposé au partage. Vérifiez le destinataire et la pièce jointe dans Mail.";
 }catch(err){
 if(err.name==="AbortError")info.textContent="Partage interrompu. Vous pouvez réessayer ou télécharger le fichier.";
 else fallback();
 }finally{btn.disabled=false}
};
function linkSummary(h){
 const c=JSON.parse(h.raw),n=c.reserve?.length||0;
 return c.v===1?"Ancien format · sans code personnel ni déverrouillage":(h.count-n)+" disponibles · "+n+" verrouillées · "+(c.lock?"validation par code personnel":n?"validation libre, déverrouillage par code":"validation libre");
}
function links(){
 $("hist").innerHTML=history.map((h,i)=>{
 const old=JSON.parse(h.raw).v===1;
 return `<article class="row"><b>${esc(h.title)} · ${h.hash.slice(0,6)}<br><small>${esc(h.date)} · ${linkSummary(h)}</small></b><button data-copy="${i}">${old?"Convertir en nouveau cycle":"Reprendre les réglages"}</button><button data-open="${i}">${old?"Ancien lien":"Lien enregistré"}</button><button data-rename="${i}">Renommer</button><button data-remove="${i}">Retirer</button></article>`;
 }).join("")||"Vos liens seront conservés dans ce navigateur.";
}
$("hist").onclick=async e=>{
 const {open,copy,rename,remove}=e.target.dataset;
 if(rename!==undefined||remove!==undefined){
  if($("build").dataset.busy)return;
  const h=history[rename??remove];
  let title;
  if(rename!==undefined){
   title=prompt("Nom du cycle sur cet appareil (60 caractères maximum)",h.title)?.trim();
   if(!title||title===h.title)return;
   if(title.length>60)return warn("Nom trop long. Utilisez 60 caractères maximum.");
  }else if(!confirm("Retirer « "+h.title+" » de vos cycles enregistrés sur cet appareil ? Les liens déjà envoyés et les travaux des élèves seront conservés."))return;
  try{
   const stored=await Studio.db("links")||[];
   const next=title?stored.map(x=>x.hash===h.hash?{...x,title}:x):stored.filter(x=>x.hash!==h.hash);
   await Studio.db("links",next);
   history.splice(0,history.length,...next);
   links();
   if($("out").dataset.hash===h.hash){
    const active=next.find(x=>x.hash===h.hash);
    if(active)display(active,true);else $("out").innerHTML="";
   }
  }catch{warn("Impossible de modifier les cycles enregistrés sur cet appareil.")}
  return;
 }
 if(open!==undefined){
 const h=history[open];
 if($("build").disabled&&$("build").dataset.busy)return;
 if($("pin").value||$("repeat").value)return warn("Vous avez saisi un code. Utilisez Créer le lien élève pour enregistrer ces réglages.");
 if(JSON.parse(h.raw).v===1&&!confirm("Cet ancien lien ne contient ni code personnel ni figures à débloquer. Ouvrir uniquement pour reprendre un travail existant ?"))return;
 return display(h,true);
 }
 if(copy===undefined)return;
 const s=JSON.parse(history[copy].raw);
 const absent=s.add.filter(f=>!library.some(g=>g.id===f.id));
 if(absent.length){if(!confirm("Réimporter les figures manquantes depuis ce lien dans votre bibliothèque ?"))return;await persist(library.concat(absent.map(Studio.custom)))}
 $("title").value=history[copy].title;$("lock").checked=s.lock;$("source").value=s.add.length?(s.ids.length?"all":"own"):"base";
 const ids=new Set([...s.ids,...s.add.map(f=>f.id)]);
 focusIds.clear();reserve=new Set(s.reserve||[]);missing=new Set([...Studio.standard,...library].filter(f=>!ids.has(f.id)).map(f=>f.id));
 document.querySelectorAll("#counts input,#levels input").forEach(c=>c.checked=true);page("setup");
 if(s.v===1)warn("Sélection reprise. Les autres figures sont exclues. Passez celles à ouvrir plus tard en mode Verrouillée, puis créez un nouveau lien avec votre code.");
};
function display(h,saved=false){
 $("out").dataset.hash=h.hash;
 const short=new URL("./",location.href).href+"?seance="+h.hash,full=short+"#"+Studio.encode(h.raw),long=full.length>60000;
 const url=long?short:full;
 $("out").innerHTML=`<h3 style="margin-top:22px">${saved?"Lien enregistré":"Nouveau lien élève"} · ${esc(h.title)} · ${h.hash.slice(0,6)}</h3><p><b>${linkSummary(h)}</b></p><p class="${url.length>2000||long?"note":"ok"}">${long?"Photos volumineuses. Envoyez le lien court ET le fichier de séance. Chaque groupe importe le fichier à la première ouverture.":url.length>2000?"Ce lien contient les images. Si la messagerie le coupe, utilisez le lien court et le fichier de séance.":"Le lien suffit. Les élèves ne configurent rien."}</p>
 <textarea readonly aria-label="Lien élève" id="url"></textarea><div class="row"><button id="copy" class="primary">Copier le lien</button><button id="share">Partager / AirDrop</button><a class="action" target="_blank" rel="noopener" id="test">Tester le lien</a><button id="file">Fichier de séance</button></div>${!long&&url.length>2000?'<details><summary>Lien court de secours à envoyer avec le fichier</summary><textarea readonly>'+short+'</textarea></details>':''}<p id="feedback"></p>`;
 if(!saved&&JSON.parse(h.raw).proof)$("out").insertAdjacentHTML("afterbegin",'<p role="status" class="ok" style="color:#075337"><b>✓ Code enregistré pour ce cycle · Lien prêt</b></p>');
 $("url").value=url;$("test").href=url;
 $("copy").onclick=async()=>{try{await navigator.clipboard.writeText(url);$("feedback").textContent="Lien copié."}catch{$("url").select();$("feedback").textContent="Utilisez Copier dans le menu de sélection."}};
 $("file").onclick=()=>download(h.raw,"AcroStudio-seance-"+h.hash.slice(0,6));
 $("share").hidden=!navigator.share;$("share").onclick=async()=>{try{await navigator.share({title:h.title,url})}catch(err){if(err.name!=="AbortError")$("feedback").textContent="Utilisez Copier le lien."}};
 $("out").scrollIntoView({block:"center"});
}
$("build").onclick=async()=>{
 warn("");$("out").replaceChildren();$("build").disabled=true;$("build").dataset.busy="1";
 try{
 const lock=$("lock").checked,items=selected(),title=$("title").value.trim()||"Acrosport",pin=$("pin").value;$("pin").value="";
 const later=items.filter(f=>reserve.has(f.id)).map(f=>f.id),needs=lock||later.length;
 const confirmation=$("repeat").value;$("repeat").value="";showCode(false);
 if(needs&&(!/^\d{4}$/.test(pin)||pin!==confirmation))return warn("Saisissez deux fois le même code à 4 chiffres.");
 if(items.length===later.length)return warn("Gardez au moins une figure disponible.");
 const add=items.filter(f=>f.id.startsWith("PS-")),ids=items.filter(f=>!f.id.startsWith("PS-")).map(f=>f.id);
 const key=Studio.uid();
 const config={v:2,key,title,lock,ids,add,reserve:later,proof:needs?await Studio.derive(pin,key):""};
 let raw=JSON.stringify(config);
 if(add.length&&raw.length>44000){
 const shrink=async src=>{
 if(!src)return "";
 const img=new Image();img.src=src;await img.decode();
 const canvas=document.createElement("canvas"),ratio=Math.min(1,620/Math.max(img.width,img.height));
 canvas.width=Math.max(1,Math.round(img.width*ratio));canvas.height=Math.max(1,Math.round(img.height*ratio));
 canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
 const smaller=canvas.toDataURL("image/webp",.68);
 const candidate=smaller.startsWith("data:image/webp")?smaller:canvas.toDataURL("image/jpeg",.65);
 return candidate.length<src.length?candidate:src;
 };
 const light=[];
 for(const f of add){
 light.push({...f,imageData:await shrink(f.imageData),extra:await shrink(f.extra)});
 if(JSON.stringify(light).length>44000)break;
 }
 if(light.length===add.length){
 const reduced=JSON.stringify({...config,add:light});
 if(reduced.length<44000)raw=reduced;
 }
 }
 Studio.read(raw);
 const h={title,lock,raw,hash:await Studio.hash(raw),date:new Date().toLocaleDateString("fr-FR"),count:items.length};
 try{const next=[h,...(await Studio.db("links")||[])];await Studio.db("links",next);history.splice(0,history.length,...next)}catch{warn("Stockage plein. Copiez le lien et enregistrez le fichier avant de quitter.")}
 links();display(h);
 }catch(err){warn(err.message)}finally{$("build").disabled=false;delete $("build").dataset.busy}
};
for(const id of ["pin","repeat"])$(id).addEventListener("input",()=>{pinFeedback();$("out").replaceChildren()});
$("generate").addEventListener("click",()=>$("out").replaceChildren());
const preset=new URLSearchParams(location.search),openLevels=preset.get("depart"),laterLevels=preset.get("reserve")||"";
if(openLevels&&/^[ABCDE]+$/.test(openLevels+laterLevels)){
 for(const f of Studio.standard)setMode(f.id,openLevels.includes(f.level)?"open":laterLevels.includes(f.level)?"wait":"off");
}
page("setup");
if(openLevels)warn("Présélection modifiable · "+$("total").textContent+". Vérifiez les figures puis choisissez votre code dans Diffuser.");
})().catch(err=>{document.getElementById("msg").textContent="Stockage local inaccessible. "+err.message});
