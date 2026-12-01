/* AcroStudio EPS V3.3 — nettoyage non destructif des images de référence.
 * Les illustrations d'origine sont conservées dans les fichiers sources.
 * Ce module produit pour l'affichage un cadrage 4:3 sur fond blanc,
 * atténue les fonds de scan neutres et supprime les petits fragments
 * typographiques isolés lorsque leur identification est suffisamment fiable.
 */
(function(){
"use strict";
const previousArt=art;
const done=new Map();
const waiting=new Map();
let observer=null;
let visibleObserver=null;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
art=function(f){
 const html=previousArt(f);
 if(!f||!f.imageData||!f.id)return html;
 return html.replace("<img ","<img data-acro-clean=\""+escapeHtml(f.id)+"\" ");
};
function generate(source){
 return new Promise((resolve,reject)=>{
  const photo=new Image();
  photo.onload=()=>{
   try{resolve(clean(photo))}catch(e){reject(e)}
  };
  photo.onerror=()=>reject(new Error("Image inaccessible"));
  photo.src=source;
 });
}
function clean(photo){
 // Les figures sont scannées depuis une planche; 900 px suffisent
 // pour préserver la posture et réduire les calculs sur iPad.
 const down=Math.min(1,900/photo.naturalWidth,720/photo.naturalHeight);
 const width=Math.max(2,Math.round(photo.naturalWidth*down));
 const height=Math.max(2,Math.round(photo.naturalHeight*down));
 const temp=document.createElement("canvas");temp.width=width;temp.height=height;
 const c=temp.getContext("2d",{willReadFrequently:true});
 c.drawImage(photo,0,0,width,height);
 const frame=c.getImageData(0,0,width,height);
 const pixels=frame.data;
 const num=width*height;
 const chroma=new Uint8Array(num);
 let left=width,top=height,right=0,bottom=0,colored=0;
 // La couleur des vêtements/peau permet de repérer les acrobates
 // sans prendre le texte noir de la planche comme élément de la figure.
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const idx=y*width+x,k=idx*4;
  const r=pixels[k],g=pixels[k+1],b=pixels[k+2];
  const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;
  const isInk=(mx>60&&mx<249&&d>36&&d/mx>.21);
  const isSkin=(r>90&&r>g+18&&g>b+8&&mx<251);
  if(isInk||isSkin){
   chroma[idx]=1;
   if(x>width*.035&&x<width*.965&&y>height*.015&&y<height*.985){
    left=Math.min(x,left);right=Math.max(x,right);
    top=Math.min(y,top);bottom=Math.max(y,bottom);colored++;
   }
  }
 }
 if(colored<Math.max(40,num*.0005)){
  // Cas particulier : aucune couleur fiable, conserver le cadrage d'origine.
  left=0;top=0;right=width-1;bottom=height-1;
 }
 const bodyWidth=right-left+1,bodyHeight=bottom-top+1;
 let x0=clamp(Math.floor(left-bodyWidth*.09-12),0,width-1);
 let y0=clamp(Math.floor(top-bodyHeight*.07-12),0,height-1);
 let x1=clamp(Math.ceil(right+bodyWidth*.09+12),x0+1,width);
 let y1=clamp(Math.ceil(bottom+bodyHeight*.07+12),y0+1,height);
 // Eviter qu'un recadrage excessif coupe les pieds, mains ou cheveux.
 if(x1-x0<width*.38){x0=0;x1=width}
 if(y1-y0<height*.38){y0=0;y1=height}
 // Conversion du fond gris/blanc en blanc pur, sans toucher aux couleurs
 // identifiables des personnages.
 const original=new Uint8ClampedArray(pixels);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const k=(y*width+x)*4;
  const r=original[k],g=original[k+1],b=original[k+2];
  const hi=Math.max(r,g,b),lo=Math.min(r,g,b);
  if(hi-lo<29&&lo>=164){
   pixels[k]=255;pixels[k+1]=255;pixels[k+2]=255;
  }
 }
 // Retirer les logos et lettres isolés dans la partie basse.
 // Conserver les détails des corps et du matériel proches des couleurs.
 const dark=new Uint8Array(num),seen=new Uint8Array(num),queue=new Int32Array(num);
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
  const idx=y*width+x,k=idx*4;
  if((original[k]+original[k+1]+original[k+2])/3<117)dark[idx]=1;
 }
 const smallH=Math.max(5,Math.round(height*.062));
 const characterArea=Math.max(28,Math.round(num*.008));
 for(let y=Math.max(y0,Math.floor(height*.52));y<y1;y++)for(let x=x0;x<x1;x++){
  const first=y*width+x;
  if(!dark[first]||seen[first])continue;
  let head=0,tail=1;queue[0]=first;seen[first]=1;
  let minx=x,maxx=x,miny=y,maxy=y;
  while(head<tail){
   const current=queue[head++],cx=current%width,cy=(current/width)|0;
   minx=Math.min(minx,cx);maxx=Math.max(maxx,cx);
   miny=Math.min(miny,cy);maxy=Math.max(maxy,cy);
   for(let vy=-1;vy<=1;vy++)for(let vx=-1;vx<=1;vx++){
    if(vx===0&&vy===0)continue;
    const nx=cx+vx,ny=cy+vy;
    if(nx<x0||nx>=x1||ny<y0||ny>=y1)continue;
    const neighbor=ny*width+nx;
    if(dark[neighbor]&&!seen[neighbor]){seen[neighbor]=1;queue[tail++]=neighbor}
   }
  }
  const boxH=maxy-miny+1,boxW=maxx-minx+1;
  if(boxH>smallH||boxW>(x1-x0)*.33||tail>characterArea)continue;
  if(miny<height*.57)continue;
  // Si une composante est près d'une zone de chair ou de tenue,
  // c'est possiblement un pied/une main/un vêtement : ne pas effacer.
  const pad=Math.max(8,Math.round(Math.min(width,height)*.027));
  let touchesPerson=false;
  for(let yy=Math.max(y0,miny-pad);yy<=Math.min(y1-1,maxy+pad)&&!touchesPerson;yy+=2){
   for(let xx=Math.max(x0,minx-pad);xx<=Math.min(x1-1,maxx+pad);xx+=2){
    if(chroma[yy*width+xx]){touchesPerson=true;break}
   }
  }
  if(touchesPerson)continue;
  const removePad=2;
  for(let yy=Math.max(y0,miny-removePad);yy<=Math.min(y1-1,maxy+removePad);yy++)
   for(let xx=Math.max(x0,minx-removePad);xx<=Math.min(x1-1,maxx+removePad);xx++){
    const k=(yy*width+xx)*4;
    pixels[k]=255;pixels[k+1]=255;pixels[k+2]=255;
   }
 }
 c.putImageData(frame,0,0);
 // Image normalisée sur un support blanc unique, sans distorsion.
 const out=document.createElement("canvas");out.width=800;out.height=600;
 const ctx=out.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,800,600);
 const sourceW=x1-x0,sourceH=y1-y0;
 const ratio=Math.min(750/sourceW,548/sourceH);
 const dw=Math.round(sourceW*ratio),dh=Math.round(sourceH*ratio);
 ctx.drawImage(temp,x0,y0,sourceW,sourceH,(800-dw)/2,(600-dh)/2,dw,dh);
 return out.toDataURL("image/jpeg",.9);
}
function apply(el){
 if(!(el instanceof HTMLImageElement)||!el.dataset.acroClean||el.dataset.acroCleanStatus)return;
 const key=el.dataset.acroClean;
 const figure=typeof fig==="function"?fig(key):null;
 if(!figure||!figure.imageData)return;
 el.dataset.acroCleanStatus="pending";
 let promise=done.get(key)||waiting.get(key);
 if(!promise){
  promise=generate(figure.imageData).then(url=>{done.set(key,url);waiting.delete(key);return url}).catch(()=>{waiting.delete(key);return null});
  waiting.set(key,promise);
 }
 promise.then(data=>{
  if(data&&el.isConnected&&el.dataset.acroClean===key){
   el.src=data;
   el.dataset.acroCleanStatus="ready";
  }
 });
}
function scan(root){
 if(!root||root.nodeType!==1)return;
 const register=el=>{if(visibleObserver)visibleObserver.observe(el);else apply(el)};
 if(root.matches?.("img[data-acro-clean]"))register(root);
 root.querySelectorAll?.("img[data-acro-clean]").forEach(register);
}
function boot(){
 if("IntersectionObserver"in window){
  visibleObserver=new IntersectionObserver(entries=>{
   for(const entry of entries)if(entry.isIntersecting){
    visibleObserver.unobserve(entry.target);
    apply(entry.target);
   }
  },{rootMargin:"240px 0px",threshold:0});
 }
 scan(document.body);
 observer=new MutationObserver(records=>{
  for(const record of records)for(const node of record.addedNodes)scan(node);
 });
 observer.observe(document.body,{childList:true,subtree:true});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});
else boot();
})();