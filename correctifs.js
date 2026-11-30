/* AcroStudio EPS - correctifs v1.1 : illustrations source et masquage iPad.
   Les photos d'élèves ne quittent jamais l'iPad. La détection réseau charge uniquement le modèle. */
"use strict";
const previousProfView = profView;
profView = function(){
  const html=previousProfView();
  if(!teacherUnlocked)return html;
  return html + '<section class="section"><h2>Importer tes planches de figures</h2><div class="card"><p>Importez le fichier <strong>AcroStudio_26_figures_reelles_a_importer.json</strong> fourni avec le projet. Les 26 véritables figures des planches fournies sont ajoutées en une seule opération. <strong>Contrôle pédagogique obligatoire :</strong> la difficulté et la sécurité doivent être vérifiées individuellement avant toute réalisation.</p><input type="file" id="importFigurePack" accept=".json,application/json"><p class="muted" id="importPackInfo">Les illustrations restent sur cet iPad. Aucune photo d’élève n’est publiée.</p></div></section><section class="section"><h2>Vérifier le classement des références</h2><div class="card"><p class="muted">Corriger l’effectif et le niveau provisoires de chaque fiche issue des fichiers source.</p><div style="max-height:420px;overflow:auto">'+state.figures.filter(f=>(f.id.startsWith("SRC")||/^(DUO|TRIO|QUAT|CINQ)-/.test(f.id))).map(f=>'<div class="listitem"><div style="flex:1"><strong>'+escapeHtml(f.name)+'</strong><br><small>'+escapeHtml(f.source||"")+'</small></div><select data-pack-n="'+escapeHtml(f.id)+'">'+[2,3,4,5].map(n=>'<option value="'+n+'" '+(n===f.n?'selected':'')+'>'+n+' élèves</option>').join("")+'</select><select data-pack-level="'+escapeHtml(f.id)+'">'+LEVELS.map(l=>'<option '+(l===f.level?'selected':'')+'>'+l+'</option>').join("")+'</select></div>').join("")+'</div></div></section>';
};
document.addEventListener("change",async e=>{
 const el=e.target;
 if(el.id==="importFigurePack"){
   const status=document.getElementById("importPackInfo");
   try{
     const file=el.files?.[0];if(!file)return;
     const pack=JSON.parse(await file.text());
     if(pack.format!=="acrostudio-figures-v1"||!Array.isArray(pack.figures)||pack.figures.length>200)throw Error("Fichier de figures non reconnu");
     if(!teacherUnlocked)throw Error("Espace professeur verrouillé");
     let imported=0;
     for(const f of pack.figures){
       if(!(/^(SRC[2-5]-\d{3}|(?:DUO|TRIO|QUAT|CINQ)-[A-D]\d{1,2})$/.test(f.id))||![2,3,4,5].includes(f.n)||!["A","B","C","D"].includes(f.level)||!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(f.imageData||""))continue;
       if(state.figures.some(x=>x.id===f.id))continue;
       await dbSet("illustration-"+f.id,f.imageData);
       state.figures.push({id:f.id,name:String(f.name||"Référence").slice(0,100),n:f.n,level:f.level,img:"illustration-"+f.id,description:String(f.description||"À vérifier par le professeur"),kind:"Référence non validée",source:String(f.source||"").slice(0,150),demo:false});
       imported++;
     }
     save();render();toast(imported+" illustrations importées · classement à vérifier");
   }catch(err){if(status)status.textContent="Échec d’import : "+err.message;toast("Impossible d’importer ce lot")}
 }
 if(el.dataset.packN){const f=state.figures.find(x=>x.id===el.dataset.packN);if(f){f.n=Number(el.value);save();toast("Effectif modifié")}}
 if(el.dataset.packLevel){const f=state.figures.find(x=>x.id===el.dataset.packLevel);if(f){f.level=el.value;save();toast("Niveau modifié")}}
});
const originalOpenCaptureV11=openCapture;
openCapture=function(id){
 originalOpenCaptureV11(id);
 const note=document.querySelector("#modal-root .modal > p.muted");
 if(note)note.textContent="Sur iPad, la détection automatique peut nécessiter Internet lors du premier usage. Vérifiez CHAQUE tête, y compris les profils. Tracez un rectangle au doigt pour masquer les visages oubliés. Une photo n'est jamais anonymisée de manière garantie par la seule détection.";
};
let faceDetectorV11=null;
async function getFaceDetectorV11(){
 if(faceDetectorV11)return faceDetectorV11;
 if(typeof FaceDetector!=="undefined"){
   try{faceDetectorV11={detect:async source=>(await new FaceDetector({fastMode:false,maxDetectedFaces:20}).detect(source)).map(r=>({x:r.boundingBox.x,y:r.boundingBox.y,w:r.boundingBox.width,h:r.boundingBox.height}))};return faceDetectorV11}catch{}
 }
 const api=await import("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22/+esm");
 const fs=await api.FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22/wasm");
 const detector=await api.FaceDetector.createFromOptions(fs,{baseOptions:{modelAssetPath:"https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite",delegate:"CPU"},runningMode:"IMAGE",minDetectionConfidence:0.35});
 faceDetectorV11={detect:async source=>detector.detect(source).detections.map(d=>({x:d.boundingBox.originX,y:d.boundingBox.originY,w:d.boundingBox.width,h:d.boundingBox.height}))};
 return faceDetectorV11;
}
autoMaskFaces=async function(){
 const note=document.getElementById("maskNotice");if(!note||!cameraDraft)return;
 photoBoxes=[];note.textContent="Recherche des visages…";
 try{
  const detector=await getFaceDetectorV11();
  const faces=await detector.detect(cameraDraft);
  photoBoxes=faces.map(q=>{const padX=q.w*.28,padY=q.h*.32;const x=Math.max(0,q.x-padX),y=Math.max(0,q.y-padY);return{x,y,w:Math.min(cameraDraft.width-x,q.w+padX*2),h:Math.min(cameraDraft.height-y,q.h+padY*2)}});
  note.textContent=faces.length?faces.length+" visage(s) détecté(s) et masqué(s). Vérifiez aussi chaque profil et tête penchée ; ajoutez les zones manquantes au doigt.":"Aucun visage détecté. Masquez TOUS les visages au doigt, puis vérifiez avant de sauvegarder.";
 }catch(e){note.textContent="Détection automatique indisponible sur cet appareil ou hors ligne. Masquez les têtes au doigt, la sauvegarde nécessite votre confirmation.";console.warn("AcroStudio face detection:",e)}
 applyMasks();
};
const originalBindMaskControlsV11=bindMaskControls;
bindMaskControls=function(){
 originalBindMaskControlsV11();
 const c=photoCanvas;
 const xy=e=>{const r=c.getBoundingClientRect();return{x:Math.max(0,Math.min(c.width,(e.clientX-r.left)*c.width/r.width)),y:Math.max(0,Math.min(c.height,(e.clientY-r.top)*c.height/r.height))}};
 c.onpointerdown=e=>{e.preventDefault();drawing=xy(e);c.setPointerCapture(e.pointerId)};
 c.onpointermove=e=>{if(!drawing)return;const q=xy(e);applyMasks();const x=Math.min(drawing.x,q.x),y=Math.min(drawing.y,q.y),w=Math.abs(q.x-drawing.x),h=Math.abs(q.y-drawing.y);photoCtx.fillStyle="#13243caa";photoCtx.fillRect(x,y,w,h);photoCtx.strokeStyle="#fff";photoCtx.lineWidth=Math.max(2,c.width/400);photoCtx.strokeRect(x,y,w,h)};
 c.onpointercancel=()=>{drawing=null;applyMasks()};
 c.onpointerup=e=>{if(!drawing)return;const q=xy(e);let x=Math.min(drawing.x,q.x),y=Math.min(drawing.y,q.y),w=Math.abs(q.x-drawing.x),h=Math.abs(q.y-drawing.y);if(w>8&&h>8){const pad=Math.min(w,h)*.08;manualBoxes.push({x:Math.max(0,x-pad),y:Math.max(0,y-pad),w:Math.min(c.width-x+pad,w+2*pad),h:Math.min(c.height-y+pad,h+2*pad)})}drawing=null;applyMasks()};
};
console.info("AcroStudio EPS - mise à jour visages et références chargée");