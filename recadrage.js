/* AcroStudio EPS - recadrage des figures à partir des planches complètes.
   Source visuelle des planches : illustrations reproduites par l'enseignant.
   Prototype nécessitant Internet pour les images nettes ; les images intégrées font secours. */
(function(){
"use strict";
const SRC={
 DUO:{url:"https://i.pinimg.com/originals/65/e6/39/65e639e35bcff4c9e80ad947916d95d8.jpg",w:736,h:1041},
 TRIO:{url:"https://i.pinimg.com/originals/a9/4b/5b/a94b5b4aa216b3942e11903013d55391.jpg",w:736,h:1041}
};
const BOX={
 "DUO-A1":[49,104,194,249],"DUO-A2":[218,108,363,254],"DUO-A3":[378,69,558,254],
 "DUO-B1":[57,264,289,372],"DUO-B2":[309,263,556,372],"DUO-B3":[563,183,716,376],
 "DUO-C1":[44,380,195,582],"DUO-C2":[202,379,374,582],"DUO-C3":[380,385,514,583],"DUO-C4":[535,387,719,584],
 "DUO-D1":[69,607,174,793],"DUO-D2":[219,581,365,793],"DUO-D3":[374,578,516,793],"DUO-D4":[534,643,712,793],
 "TRIO-A1":[43,98,177,258],"TRIO-A2":[301,94,455,258],"TRIO-A3":[563,93,708,258],
 "TRIO-B1":[69,262,164,397],"TRIO-B2":[300,270,459,397],"TRIO-B3":[527,272,724,397],
 "TRIO-C1":[53,420,187,584],"TRIO-C2":[286,422,496,585],"TRIO-C3":[576,419,702,584],
 "TRIO-D1":[39,584,217,758],"TRIO-D2":[317,583,470,758],"TRIO-D3":[525,585,720,762]
};
const oldArt=art;
art=function(f){
 if(!f || !BOX[f.id])return oldArt(f);
 const b=BOX[f.id],s=SRC[f.id.split("-")[0]],w=b[2]-b[0],h=b[3]-b[1];
 const sx=(s.w/w*100).toFixed(3),px=(b[0]/(s.w-w)*100).toFixed(3),py=(b[1]/(s.h-h)*100).toFixed(3);
 const original=oldArt(f);
 return '<div class="sheet-figure" style="aspect-ratio:'+w+'/'+h+';background-image:url('+s.url+');background-size:'+sx+'% auto;background-position:'+px+'% '+py+'%;background-repeat:no-repeat">'+
 '<div class="sheet-fallback">'+original+'</div></div>';
};
const css=document.createElement("style");
css.textContent=".illustration{aspect-ratio:1.55;display:flex;align-items:center;justify-content:center;padding:9px;background:#fff}.sheet-figure{height:100%;width:auto;max-width:100%;position:relative;flex-shrink:0;background-color:#fff;overflow:hidden}.sheet-fallback{position:absolute;inset:0;z-index:-1;display:grid;place-items:center}.sheet-fallback img{width:100%;height:100%;object-fit:contain}.figure .details{padding:16px}.figure h3{margin-top:11px}.modal .illustration{height:320px;max-height:42vh}.modal .illustration .sheet-figure{height:100%}";
document.head.appendChild(css);
console.info("AcroStudio EPS : recadrage complet de 26 pyramides installé");
})();