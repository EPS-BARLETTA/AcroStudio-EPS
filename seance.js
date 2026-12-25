"use strict";
const Studio=(()=>{
 const standard=builtInFigures.filter(f=>!["DUO-B2","DUO-NV1"].includes(f.id)&&!/^duo complément 2$/i.test(f.name.trim()));
 const uid=()=>Array.from(crypto.getRandomValues(new Uint8Array(10)),b=>b.toString(16).padStart(2,"0")).join("");
 const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,"0")).join("").slice(0,32);
 function valid(x){if(!x)throw Error("Fichier incomplet ou incompatible. Utilisez le fichier fourni par le professeur.")}
 function photo(url){
 valid(typeof url==="string"&&url.length<2000000&&/^data:image\/(jpeg|webp|png);base64,[a-zA-Z0-9+/]+=*$/.test(url));return url;
 }
 function custom(f){
 valid(f&&/^PS-[0-9a-f]{20}$/.test(f.id)&&typeof f.name==="string"&&f.name.trim()&&f.name.length<=70&&[2,3,4,5].includes(f.n)&&/^[ABCDE]$/.test(f.level)&&typeof f.description==="string"&&f.description.length<=1200);
 return {id:f.id,name:f.name,n:f.n,level:f.level,description:f.description,imageData:photo(f.imageData),extra:f.extra?photo(f.extra):"",kind:"Statique"};
 }
 function read(raw){
 valid(raw.length<24000000);const s=JSON.parse(raw);
 valid((s.v===1||s.v===2)&&typeof s.title==="string"&&s.title.length<=60&&typeof s.lock==="boolean"&&Array.isArray(s.ids)&&Array.isArray(s.add)&&s.add.length<=150);
 const list=standard.filter(f=>s.ids.includes(f.id)).concat(s.add.map(custom));
 valid(list.length&&list.length===s.ids.length+s.add.length&&new Set(list.map(f=>f.id)).size===list.length);
 if(s.v===1)return {title:s.title,lock:s.lock,list,reserve:[],version:1};
 valid(Array.isArray(s.reserve)&&s.reserve.length<list.length&&s.reserve.every(id=>list.some(f=>f.id===id)));
 valid(/^[a-f0-9]{20}$/.test(s.key)&&(!(s.lock||s.reserve.length)||typeof s.proof==="string"&&/^[a-zA-Z0-9+/]{43}=$/.test(s.proof)));
 valid(s.auto===undefined||(s.auto===true&&!s.lock&&!s.reserve.length&&!s.proof));
 return {auto:s.auto===true,title:s.title,lock:s.lock,list,reserve:s.reserve,key:s.key,proof:s.proof,version:2};
 }
 async function db(key,value){
 const conn=await new Promise((ok,no)=>{const a=indexedDB.open("AcroStudioPreparation",1);a.onupgradeneeded=()=>a.result.createObjectStore("data");a.onsuccess=()=>ok(a.result);a.onerror=()=>no(a.error)});
 try{return await new Promise((ok,no)=>{const t=conn.transaction("data",value===undefined?"readonly":"readwrite"),store=t.objectStore("data"),r=value===undefined?store.get(key):store.put(value,key);t.oncomplete=()=>ok(r.result);t.onabort=()=>no(t.error)})}finally{conn.close()}
 }
 function encode(raw){return btoa(unescape(encodeURIComponent(raw))).replaceAll("+","-").replaceAll("/","_").replace(/=+$/,"")}
 // Stable order for shared links. Append only, never reorder.
 const codes=['DUO-A1', 'DUO-A2', 'PL-DUOS-A3', 'DUO-B3', 'DUO-A3', 'DUO-B1', 'DUO-C1', 'DUO-C2', 'DUO-C3', 'DUO-C4', 'DUO-D1', 'PL-DUOS-D2', 'DUO-D4', 'PL-DUOS-E1', 'PL-DUOS-E2', 'PL-DUOS-E3', 'DUO-D2', 'TRIO-A1', 'PL-TRIOS-A2', 'TRIO-A3', 'PL-XT-ESCALIER', 'PL-XT-PLANCHE-PYR', 'TRIO-B1', 'TRIO-B2', 'TRIO-B3', 'TRIO-A2', 'TRIO-C2', 'TRIO-C1', 'PL-XT-PORTIQUE-GENOUX', 'TRIO-D2', 'TRIO-D1', 'PL-TRIOS-D2', 'TRIO-C3', 'PL-TRIOS-E1', 'TRIO-D3', 'PL-TRIOS-E3', 'PL-QUATUORS-A1', 'PL-QUATUORS-A2', 'PL-QUATUORS-A3', 'PL-XQ-LIGNE', 'PL-XQ-CUISSES', 'PL-XQ-DEUX-DEBOUT', 'PL-QUATUORS-B1', 'PL-QUATUORS-B2', 'PL-QUATUORS-B3', 'PL-XQ-ESCALIER', 'PL-XQ-CHAINE', 'PL-QUATUORS-C1', 'PL-QUATUORS-C2', 'PL-QUATUORS-C3', 'PL-XQ-EPAULES', 'PL-QUATUORS-D1', 'PL-QUATUORS-D2', 'PL-QUINTETS-A1', 'PL-QUINTETS-A2', 'PL-QUINTETS-B1', 'PL-QUINTETS-B2', 'PL-QUINTETS-C1', 'PL-QUINTETS-C2', 'PL-QUINTETS-D1', 'PL-QUINTETS-D2'];
 function compact(raw){
  const c=JSON.parse(raw);
  if(c.v!==2||c.add.length)return encode(raw);
  let flags=0n;
  codes.forEach((id,i)=>{if(c.ids.includes(id))flags|=(c.reserve.includes(id)?2n:1n)<<BigInt(i*2)});
  const token="~"+encode(JSON.stringify([c.key,c.title,c.auto?2:+c.lock,c.proof,flags.toString(16)]));
  return decode(token)===raw?token:encode(raw);
 }
 function decode(s){
 if(s.startsWith("~")){
  const [key,title,lock,proof,bits]=JSON.parse(unpack(s.slice(1)));
  const flags=BigInt("0x"+bits),ids=[],reserve=[];
  codes.forEach((id,i)=>{const mode=(flags>>BigInt(i*2))&3n;if(mode)ids.push(id);if(mode===2n)reserve.push(id)});
  return JSON.stringify({v:2,key,title,lock:lock===1,ids,add:[],reserve,proof,...(lock===2?{auto:true}:{})});
 }
 return unpack(s);
 }
 function unpack(s){return decodeURIComponent(escape(atob(s.replaceAll("-","+").replaceAll("_","/"))))}
 async function derive(value,salt){
 if(!/^\d{4,8}$/.test(value))return false;
 const enc=new TextEncoder();
 const key=await crypto.subtle.importKey("raw",enc.encode(value),"PBKDF2",false,["deriveBits"]);
 const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt:enc.encode(salt),iterations:600000,hash:"SHA-256"},key,256);
 return btoa(String.fromCharCode(...new Uint8Array(bits)));
 }
 async function check(value){return (await derive(value,"AcroStudio-EPS-2026-lock"))==="5x2stEm0mjcbCLdXxOoV0qyUYDOthJqtSc298DqfbGA=";
 }
 return {standard,uid,hash,custom,read,db,encode,compact,decode,check,derive};
})();
