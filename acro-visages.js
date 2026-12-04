/* AcroStudio EPS - acro-visages.js
   Détection des visages adaptée aux photos d'acrosport + cache "au toucher".
   À charger APRÈS correctifs.js.

   Pourquoi la détection échouait :
   - Le modèle MediaPipe "blaze_face_short_range" est fait pour les selfies
     (visage à moins de 2 m, image réduite à 128 x 128 px). Sur une photo de
     groupe en pied, les visages deviennent minuscules et ne sont pas trouvés.
   - En acrosport, beaucoup de têtes sont penchées, sur le côté ou à l'envers.
   - Le modèle et le moteur viennent d'Internet (jsDelivr + Google) : hors ligne
     ou derrière le filtre du collège, rien ne se charge.

   Ce que fait ce fichier :
   - Analyse la photo entière PUIS par morceaux (zoom), dans 4 orientations,
     et fusionne les résultats.
   - Cherche d'abord le moteur et le modèle dans ./vendor/mediapipe/
     (fonctionne hors ligne), sinon sur Internet.
   - Si FaceDetector existe mais ne marche pas, passe quand même à MediaPipe.
   - Masquage manuel simplifié : on TOUCHE une tête pour la cacher,
     on touche un cache pour l'enlever, un curseur règle la taille.
   Les photos ne quittent jamais l'appareil.
*/
"use strict";
(function(){
const MP_VERSION="0.10.22";
const SOURCES=[
  {wasm:"./vendor/mediapipe/wasm",model:"./vendor/mediapipe/blaze_face_short_range.tflite",esm:"./vendor/mediapipe/vision_bundle.mjs"},
  {wasm:"https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@"+MP_VERSION+"/wasm",
   model:"https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite",
   esm:"https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@"+MP_VERSION+"/+esm"}
];
const ROTATIONS=[0,90,180,270];
let backend=null,backendPromise=null;

async function loadMediaPipe(){
  let lastErr=null;
  for(const src of SOURCES){
    try{
      const api=await import(src.esm);
      const fs=await api.FilesetResolver.forVisionTasks(src.wasm);
      const det=await api.FaceDetector.createFromOptions(fs,{baseOptions:{modelAssetPath:src.model,delegate:"CPU"},runningMode:"IMAGE",minDetectionConfidence:0.45,minSuppressionThreshold:0.3});
      return async canvas=>det.detect(canvas).detections.map(d=>({x:d.boundingBox.originX,y:d.boundingBox.originY,w:d.boundingBox.width,h:d.boundingBox.height}));
    }catch(e){lastErr=e}
  }
  throw lastErr||Error("MediaPipe indisponible");
}
async function loadNative(){
  if(typeof FaceDetector==="undefined")throw Error("pas de FaceDetector");
  const fd=new FaceDetector({fastMode:false,maxDetectedFaces:20});
  const probe=document.createElement("canvas");probe.width=probe.height=64;
  await fd.detect(probe); // lève une erreur si l'API existe mais n'est pas fonctionnelle
  return async canvas=>(await fd.detect(canvas)).map(r=>({x:r.boundingBox.x,y:r.boundingBox.y,w:r.boundingBox.width,h:r.boundingBox.height}));
}
function getBackend(){
  if(backend)return Promise.resolve(backend);
  if(!backendPromise)backendPromise=loadMediaPipe().catch(()=>loadNative()).then(b=>(backend=b)).catch(e=>{backendPromise=null;throw e});
  return backendPromise;
}

/* Tourne une image ; renvoie le canvas et la fonction qui ramène un point
   du canvas tourné vers l'image d'origine. */
function rotated(src,deg){
  const w=src.width,h=src.height,c=document.createElement("canvas"),ctx=c.getContext("2d");
  if(deg===90||deg===270){c.width=h;c.height=w}else{c.width=w;c.height=h}
  if(deg===90){ctx.translate(h,0);ctx.rotate(Math.PI/2)}
  else if(deg===180){ctx.translate(w,h);ctx.rotate(Math.PI)}
  else if(deg===270){ctx.translate(0,w);ctx.rotate(-Math.PI/2)}
  ctx.drawImage(src,0,0);
  const back=deg===90?(u,v)=>[v,h-u]:deg===180?(u,v)=>[w-u,h-v]:deg===270?(u,v)=>[w-v,u]:(u,v)=>[u,v];
  return {canvas:c,back};
}
function crop(src,x,y,w,h){const c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(src,x,y,w,h,0,0,w,h);return c}
function tiles(W,H){
  const out=[{x:0,y:0,w:W,h:H}],m=Math.min(W,H);
  for(const f of [0.55,0.33]){
    const s=Math.round(m*f);if(s<160)continue;
    const step=Math.round(s*0.6);
    for(let y=0;y<H;y+=step){for(let x=0;x<W;x+=step){
      const tx=Math.min(x,W-s),ty=Math.min(y,H-s);
      if(!out.some(t=>t.x===tx&&t.y===ty&&t.w===s))out.push({x:tx,y:ty,w:s,h:s});
      if(x+s>=W)break}
      if(y+s>=H)break}
  }
  return out;
}
function iou(a,b){const x1=Math.max(a.x,b.x),y1=Math.max(a.y,b.y),x2=Math.min(a.x+a.w,b.x+b.w),y2=Math.min(a.y+a.h,b.y+b.h);const i=Math.max(0,x2-x1)*Math.max(0,y2-y1);return {iou:i/(a.w*a.h+b.w*b.h-i),inSmall:i/Math.min(a.w*a.h,b.w*b.h)}}
function merge(boxes){
  const out=[];
  for(const b of boxes.sort((p,q)=>q.w*q.h-p.w*p.h)){
    const hit=out.find(o=>{const r=iou(o,b);return r.iou>0.25||r.inSmall>0.6});
    if(hit){const x=Math.min(hit.x,b.x),y=Math.min(hit.y,b.y);hit.w=Math.max(hit.x+hit.w,b.x+b.w)-x;hit.h=Math.max(hit.y+hit.h,b.y+b.h)-y;hit.x=x;hit.y=y}
    else out.push({...b});
  }
  return out;
}
async function detectAll(src,detect,onProgress){
  const all=[],list=tiles(src.width,src.height),total=list.length*ROTATIONS.length;let done=0;
  for(const t of list){
    const piece=(t.w===src.width&&t.h===src.height)?src:crop(src,t.x,t.y,t.w,t.h);
    for(const deg of ROTATIONS){
      const r=rotated(piece,deg);
      let found=[];try{found=await detect(r.canvas)}catch(e){}
      for(const q of found){
        if(q.w<4||q.h<4)continue;
        const pts=[[q.x,q.y],[q.x+q.w,q.y],[q.x,q.y+q.h],[q.x+q.w,q.y+q.h]].map(([u,v])=>r.back(u,v));
        const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
        all.push({x:t.x+Math.min(...xs),y:t.y+Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)});
      }
      done++;
      if(done%6===0){onProgress&&onProgress(done/total);await new Promise(res=>setTimeout(res,0))}
    }
  }
  return merge(all);
}
function pad(q,W,H){
  const s=Math.max(q.w,q.h)*1.5,cx=q.x+q.w/2,cy=q.y+q.h/2; // carré généreux : cheveux, oreilles, profils
  const x=Math.max(0,cx-s/2),y=Math.max(0,cy-s/2);
  return {x,y,w:Math.min(W-x,s),h:Math.min(H-y,s)};
}

autoMaskFaces=async function(){
  const note=document.getElementById("maskNotice");if(!note||!cameraDraft)return;
  const btn=document.getElementById("autoMask");if(btn)btn.disabled=true;
  photoBoxes=[];applyMasks();note.textContent="🔎 Recherche des visages…";
  try{
    const detect=await getBackend();
    const faces=await detectAll(cameraDraft,detect,p=>{note.textContent="🔎 Recherche des visages… "+Math.round(p*100)+" %"});
    if(!photoCanvas)return; // fenêtre fermée entre-temps
    photoBoxes=faces.map(q=>pad(q,cameraDraft.width,cameraDraft.height));
    note.textContent=faces.length
      ?"🤖 "+faces.length+" visage(s) caché(s) automatiquement. Vérifie chaque tête : touche celles qui ne sont pas cachées."
      :"🤖 Aucun visage trouvé automatiquement. Touche chaque tête pour la cacher.";
  }catch(e){
    console.warn("AcroStudio visages :",e);
    note.textContent="Détection automatique indisponible (pas d’Internet ?). Touche chaque tête pour la cacher.";
  }finally{if(btn)btn.disabled=false;applyMasks()}
};

/* --- Masquage au toucher --- */
const SIZE_KEY="acrostudio_mask_size";
const maskSize=()=>{const v=Number(localStorage.getItem(SIZE_KEY));return v>=3&&v<=25?v:9};
const prevBind=bindMaskControls;
bindMaskControls=function(){
  prevBind();
  const c=photoCanvas;if(!c)return;
  const help=document.querySelector(".acro-mask-help");
  if(help)help.innerHTML="👆 <b>Touche une tête</b> pour la cacher · touche un cache pour l’enlever · ou glisse le doigt pour tracer un rectangle.";
  const tools=document.querySelector(".acro-mask-tools");
  if(tools&&!document.getElementById("maskSize")){
    const lab=document.createElement("label");lab.className="acro-mask-size";
    lab.innerHTML='Taille du cache <input type="range" id="maskSize" min="3" max="25" step="1" value="'+maskSize()+'">';
    tools.appendChild(lab);
    lab.querySelector("input").oninput=e=>localStorage.setItem(SIZE_KEY,e.target.value);
  }
  const auto=document.getElementById("autoMask");if(auto)auto.textContent="🤖 Chercher les visages";
  const xy=e=>{const r=c.getBoundingClientRect();return{x:(e.clientX-r.left)*c.width/r.width,y:(e.clientY-r.top)*c.height/r.height}};
  const dragUp=c.onpointerup;
  c.onpointerup=e=>{
    if(!drawing)return;
    const q=xy(e),r=c.getBoundingClientRect(),moved=Math.hypot(q.x-drawing.x,q.y-drawing.y)*r.width/c.width;
    if(moved>12)return dragUp(e); // vrai glisser : rectangle comme avant
    const p=drawing;drawing=null;
    const inside=b=>p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h;
    let i=manualBoxes.findIndex(inside);
    if(i>=0){manualBoxes.splice(i,1);return applyMasks()}
    i=photoBoxes.findIndex(inside);
    if(i>=0){photoBoxes.splice(i,1);return applyMasks()}
    const s=c.width*maskSize()/100,x=Math.max(0,p.x-s/2),y=Math.max(0,p.y-s/2);
    manualBoxes.push({x,y,w:Math.min(c.width-x,s),h:Math.min(c.height-y,s)});
    applyMasks();
  };
};
const st=document.createElement("style");
st.textContent=".acro-mask-size{display:inline-flex;align-items:center;gap:8px;font-size:14px;font-weight:600;margin-left:6px}.acro-mask-size input{width:130px}#photoCanvas{touch-action:none;cursor:crosshair}";
document.head.appendChild(st);
window.AcroVisages={detectAll,tiles,merge,rotated,setBackend:b=>{backend=b}};
console.info("AcroStudio EPS - acro-visages chargé");
})();
