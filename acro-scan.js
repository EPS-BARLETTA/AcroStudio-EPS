/* AcroStudio EPS — scanner intégré : un seul bouton lit tous les QR du professeur (envoyer, reprendre, ouvrir la séance). */
(function(){
"use strict";
const RETURN="https://carnetepsconnect.vercel.app/acro-retour.html#",PASS="\\d{13}-[a-f0-9]{48}\\.[a-f0-9]{64}(?:\\.[\\w-]{0,140})?",TOKEN=new RegExp("#depot=("+PASS+")$");
function make(parent,tag,text,cls){const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;parent.append(n);return n}
let reader=null;
function loadReader(){
 return reader??=new Promise((ok,no)=>{const s=document.createElement("script");s.src="./jsQR.js";s.onload=ok;s.onerror=()=>{reader=null;s.remove();no(Error("Lecteur de QR indisponible. Vérifiez le Wi-Fi."))};document.head.append(s)});
}
/* onDepot : reçoit le jeton de réception. Les autres QR ouvrent directement la bonne page. */
window.acroScan=async function(onDepot){
 const d=make(document.body,"dialog","","acro-scan");d.setAttribute("aria-label","Scanner le QR du professeur");
 make(d,"h2","Visez le QR du professeur");
 const video=make(d,"video");video.muted=true;video.playsInline=true;video.setAttribute("playsinline","");
 const status=make(d,"p","Ouverture de l’appareil photo…");status.setAttribute("role","status");
 const label=make(d,"label","📷 Prendre le QR en photo","btn secondary"),input=make(label,"input");input.type="file";input.accept="image/*";input.setAttribute("capture","environment");input.hidden=true;label.hidden=true;
 const cancel=make(d,"button","Annuler","btn secondary");cancel.type="button";cancel.onclick=()=>d.close();
 let stream=null,done=false;
 d.addEventListener("close",()=>{done=true;stream?.getTracks().forEach(t=>t.stop());d.remove()});
 d.showModal();
 const canvas=document.createElement("canvas"),x=canvas.getContext("2d",{willReadFrequently:true});
 function read(src,w,h,max){
  const r=Math.min(1,max/Math.max(w,h));canvas.width=Math.round(w*r);canvas.height=Math.round(h*r);x.drawImage(src,0,0,canvas.width,canvas.height);
  const p=x.getImageData(0,0,canvas.width,canvas.height);return jsQR(p.data,p.width,p.height)?.data||"";
 }
 function use(text){
  if(!text)return false;
  const token=text.startsWith(location.origin+location.pathname)&&TOKEN.exec(text);
  if(token){d.close();onDepot(token[1]);return true}
  if(text.startsWith(RETURN)||new RegExp("^"+(location.origin+"/AcroStudio-EPS/").replace(/[.]/g,"\\.")+"\\?seance=[a-f0-9]{32}(#[~\\w-]*(&depot="+PASS+")?)?$").test(text)){d.close();location.assign(text);return true}
  status.textContent="Ce QR ne vient pas du carnet AcroStudio de votre professeur.";return false;
 }
 input.onchange=async()=>{
  const f=input.files[0];input.value="";if(!f)return;
  try{const img=new Image();img.src=URL.createObjectURL(f);await img.decode();const t=read(img,img.naturalWidth,img.naturalHeight,1400);URL.revokeObjectURL(img.src);if(!use(t)&&!t)status.textContent="QR non trouvé sur la photo. Approchez-vous et recommencez."}
  catch{status.textContent="Photo illisible. Recommencez."}
 };
 try{await loadReader()}catch(e){status.textContent=e.message;return}
 if(done)return;
 try{
  stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:"environment"},width:{ideal:1280},height:{ideal:960}}});
  if(done)return stream.getTracks().forEach(t=>t.stop());
  video.srcObject=stream;await video.play();status.textContent="Placez tout le QR dans l’image. La lecture est automatique.";
 }catch{
  if(done)return;
  video.hidden=true;label.hidden=false;status.textContent="L’accès à l’appareil photo est refusé. Touchez « Prendre le QR en photo ».";return;
 }
 setTimeout(()=>{if(!done)label.hidden=false},8000);
 (function loop(){
  if(done)return;
  if(video.videoWidth){try{if(use(read(video,video.videoWidth,video.videoHeight,900)))return}catch{}}
  setTimeout(loop,150);
 })();
};
/* Travaux présents sur cet iPad, toutes séances confondues. */
function works(){
 const out=[];
 for(let i=0;i<localStorage.length;i++){
  const m=/^acrostudio_v1_state_seance_([a-f0-9]{32})(_g[a-f0-9]{12})?$/.exec(localStorage.key(i));if(!m)continue;
  try{
   const s=JSON.parse(localStorage.getItem(m[0])),names=(s.prenoms||[]).filter(n=>String(n||"").trim()),photos=Object.keys(s.attempts||{}).length;
   if(names.length||photos)out.push({seance:m[1],slot:m[2]||"",group:s.group||"Groupe",names,photos});
  }catch{}
 }
 return out.sort((a,b)=>b.photos-a.photos);
}
/* QR de réception ouvert avec l'appareil photo de l'iPad : on va au travail du groupe, quelle que soit sa séance. */
/* QR de séance : l'adresse de réception est mise de côté, puis la séance s'ouvre normalement. */
const joined=new RegExp("^#([~\\w-]*)&depot=("+PASS+")$").exec(location.hash);
if(joined&&sessionMode){window.acroOpenDepot(joined[2]);history.replaceState(null,"",location.pathname+location.search+(joined[1]?"#"+joined[1]:""))}
const found=TOKEN.exec(location.hash);
if(found&&!sessionMode){
 window.acroRouting=true;
 const list=works(),go=w=>{localStorage.setItem("acrostudio_groupe_actif_seance_"+w.seance,w.slot);location.replace(location.pathname+"?seance="+w.seance+"#depot="+found[1])};
 if(list.length===1)go(list[0]);
 else{
  const d=make(document.body,"dialog","","acro-scan");d.oncancel=e=>e.preventDefault();
  make(d,"h2",list.length?"Quel travail envoyer ?":"Aucun travail ici");
  make(d,"p",list.length?"Touchez votre groupe.":"Safari ne trouve aucun travail AcroStudio sur cet iPad. Prenez l’iPad utilisé par votre groupe, ouvrez AcroStudio, puis touchez « Fin de séance » et « Scanner le QR et envoyer ».");
  for(const w of list){const b=make(d,"button","","acro-group-pick");b.type="button";make(b,"strong",w.group);make(b,"small",(w.names.join(" · ")||"Prénoms à compléter")+" · "+w.photos+(w.photos>1?" photos":" photo"));b.onclick=()=>go(w)}
  d.showModal();
 }
}
})();
