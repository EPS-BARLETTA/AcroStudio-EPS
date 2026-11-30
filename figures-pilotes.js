/* Illustrations originales de démonstration - validation enseignant obligatoire. */
const pilotDefs=[
["DUO-A1","Duo à quatre appuis",2,"A","quad"],["DUO-A2","Duo en contrepoids assis",2,"A","counter"],["DUO-A3","Duo bas en équilibre",2,"A","floor"],["DUO-B1","Duo sur deux plans",2,"B","two"],["DUO-B2","Duo en gainage",2,"B","plank"],["DUO-B3","Duo avec support quadrupédique",2,"B","quadstand"],["DUO-C1","Duo en contrepoids debout",2,"C","standing"],["DUO-D1","Duo avec inversion (réservé)",2,"D","inverse"],
["TRIO-A1","Trio symétrique bas",3,"A","trilow"],["TRIO-A2","Trio en étoile basse",3,"A","tristar"],["TRIO-B1","Trio en contrepoids",3,"B","trileans"],["TRIO-B2","Trio sur deux plans",3,"B","trilevel"],["TRIO-C1","Trio dissymétrique",3,"C","triasym"],["TRIO-D1","Trio avec inversion (réservé)",3,"D","triup"],
["QUAT-A1","Quatuor bas",4,"A","fourlow"],["QUAT-B1","Quatuor symétrique",4,"B","foursym"],
["CINQ-A1","Quintette en étoile",5,"A","fivelow"],["CINQ-B1","Quintette collectif",5,"B","fivehigh"]];
const pilotFigures=pilotDefs.map(function(d){return {id:d[0],name:d[1],n:d[2],level:d[3],visual:d[4],kind:"Statique · Prototype",demo:false,pilot:true,description:"Modèle schématique de progression, non certifié. Contrôler les appuis, le montage, le démontage, les aides et la parade avant toute réalisation. Maintien : 3 secondes."}});
function pilotArt(f){
const bodies={
q:'<path d="M7 -42 L4 0 M30 -40 L38 0 M29 -38 L62 -33 L77 -1" class="limb"/><path d="M9 -48 L39 -47 L42 -33 L10 -29 Z" class="shirt"/><circle cx="4" cy="-57" r="10" class="face"/>',
lay:'<path d="M16 -16 L-8 -8 M57 -17 L82 -8" class="limb"/><path d="M14 -27 L58 -27 L61 -14 L13 -14Z" class="shirt"/><circle cx="3" cy="-22" r="10" class="face"/>',
stand:'<path d="M2 -45 L-4 -1 M20 -45 L28 -1 M3 -83 L-28 -69 M20 -83 L51 -69" class="limb"/><path d="M0 -90 L24 -90 L23 -43 L0 -43Z" class="shirt"/><circle cx="12" cy="-103" r="11" class="face"/>',
sit:'<path d="M3 -43 L2 -20 L41 -18 L50 0 M0 -80 L-20 -61 M20 -80 L45 -59" class="limb"/><path d="M2 -91 L23 -88 L22 -42 L1 -40Z" class="shirt"/><circle cx="13" cy="-103" r="11" class="face"/>',
kneel:'<path d="M3 -43 L6 -15 L-23 -7 M20 -43 L41 -17 L57 -9 M1 -82 L-26 -59 M23 -82 L49 -57" class="limb"/><path d="M0 -92 L24 -90 L23 -42 L0 -42Z" class="shirt"/><circle cx="12" cy="-105" r="10" class="face"/>',
plank:'<path d="M7 -34 L-15 -1 M22 -34 L12 -1 M23 -32 L73 -29 L92 0" class="limb"/><path d="M4 -47 L53 -45 L56 -30 L5 -30Z" class="shirt"/><circle cx="-7" cy="-43" r="10" class="face"/>',
fly:'<path d="M6 -35 L-19 -34 M24 -34 L73 -39 L96 -40 M16 -34 L11 -1" class="limb"/><path d="M1 -48 L54 -51 L55 -33 L3 -29Z" class="shirt"/><circle cx="-8" cy="-43" r="10" class="face"/>',
inv:'<path d="M0 -40 L-6 -86 M20 -40 L26 -86 M2 -2 L-9 37 M20 -2 L32 37" class="limb"/><path d="M0 -42 L23 -42 L23 2 L0 2Z" class="shirt"/><circle cx="12" cy="17" r="10" class="face"/>'};
const colors={P:"#2563eb",V:"#f97316",A:"#16a34a",S:"#9333ea"};
function p(type,x,y,scale,role,flip){return '<g transform="translate('+x+' '+y+') scale('+(flip?-scale:scale)+' '+scale+')" style="--c:'+colors[role]+'">'+bodies[type]+'</g>'}
const b=function(t,x,y,s,flip){return p(t,x,y,s,"P",flip)};
const v=function(t,x,y,s,flip){return p(t,x,y,s,"V",flip)};
const h=function(t,x,y,s,flip){return p(t,x,y,s,"A",flip)};
const g=function(t,x,y,s,flip){return p(t,x,y,s,"S",flip)};
let a="";
switch(f.visual){
case "quad":a=b("q",62,173,.88)+v("fly",100,92,.79);break;
case "counter":a=b("sit",57,181,.83)+v("stand",157,160,.8,true);break;
case "floor":a=b("lay",61,184,.91)+v("sit",135,151,.82);break;
case "two":a=b("kneel",59,184,.82)+v("stand",132,124,.74);break;
case "plank":a=b("plank",47,181,.84)+v("plank",112,127,.77,true);break;
case "quadstand":a=b("q",70,182,.85)+v("stand",138,113,.75);break;
case "standing":a=b("stand",76,185,.82)+v("stand",170,183,.8,true);break;
case "inverse":a=b("kneel",78,183,.83)+v("inv",130,98,.78);break;
case "trilow":a=b("q",26,181,.73)+h("q",181,181,.73,true)+v("stand",118,121,.7);break;
case "tristar":a=b("sit",32,182,.7)+h("sit",183,182,.7,true)+v("stand",115,130,.75);break;
case "trileans":a=b("sit",25,183,.72)+h("sit",199,183,.72,true)+v("stand",118,127,.71);break;
case "trilevel":a=b("kneel",34,183,.73)+h("kneel",174,183,.73,true)+v("stand",112,109,.72);break;
case "triasym":a=b("plank",28,181,.8)+h("stand",200,181,.73,true)+v("fly",92,94,.66);break;
case "triup":a=b("kneel",32,183,.77)+h("kneel",184,183,.75,true)+v("inv",113,100,.72);break;
case "fourlow":a=b("q",14,183,.65)+h("q",161,183,.65,true)+v("stand",104,119,.62)+g("kneel",223,183,.61,true);break;
case "foursym":a=b("kneel",17,184,.65)+h("kneel",186,184,.65,true)+v("stand",92,131,.59)+g("stand",225,182,.54,true);break;
case "fivelow":a=b("q",12,184,.6)+h("q",155,184,.6,true)+v("stand",113,129,.61)+g("kneel",230,184,.56,true)+b("kneel",57,184,.55);break;
case "fivehigh":a=b("kneel",12,184,.59)+h("kneel",161,184,.59,true)+v("stand",106,116,.64)+g("stand",231,183,.54,true)+b("q",60,184,.57);break;
}
return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 270 210" role="img" aria-label="'+f.name+'"><style>.limb{fill:none;stroke:#d69c70;stroke-width:9;stroke-linecap:round;stroke-linejoin:round}.shirt{fill:var(--c);stroke:#203044;stroke-width:1.6}.face{fill:#e2af88;stroke:#7b5036;stroke-width:1.4}</style><rect width="270" height="210" rx="14" fill="#f7fafc"/><path d="M10 192 H260" stroke="#bdcbd8" stroke-width="2"/>'+a+'<rect x="10" y="9" width="70" height="28" rx="8" fill="#fff" stroke="#d4deed"/><text x="45" y="29" text-anchor="middle" fill="#17304f" font-size="16" font-family="system-ui,sans-serif" font-weight="800">'+f.id.split("-")[1]+'</text></svg>';
}