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
 return {title:s.title,lock:s.lock,list,reserve:s.reserve,key:s.key,proof:s.proof,version:2};
 }
 async function db(key,value){
 const conn=await new Promise((ok,no)=>{const a=indexedDB.open("AcroStudioPreparation",1);a.onupgradeneeded=()=>a.result.createObjectStore("data");a.onsuccess=()=>ok(a.result);a.onerror=()=>no(a.error)});
 try{return await new Promise((ok,no)=>{const t=conn.transaction("data",value===undefined?"readonly":"readwrite"),store=t.objectStore("data"),r=value===undefined?store.get(key):store.put(value,key);t.oncomplete=()=>ok(r.result);t.onabort=()=>no(t.error)})}finally{conn.close()}
 }
 function encode(raw){return btoa(unescape(encodeURIComponent(raw))).replaceAll("+","-").replaceAll("/","_").replace(/=+$/,"")}
 function decode(s){return decodeURIComponent(escape(atob(s.replaceAll("-","+").replaceAll("_","/"))))}
 async function derive(value,salt){
 if(!/^\d{4}$/.test(value))return false;
 const enc=new TextEncoder();
 const key=await crypto.subtle.importKey("raw",enc.encode(value),"PBKDF2",false,["deriveBits"]);
 const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt:enc.encode(salt),iterations:600000,hash:"SHA-256"},key,256);
 return btoa(String.fromCharCode(...new Uint8Array(bits)));
 }
 async function check(value){return (await derive(value,"AcroStudio-EPS-2026-lock"))==="5x2stEm0mjcbCLdXxOoV0qyUYDOthJqtSc298DqfbGA=";
 }
 return {standard,uid,hash,custom,read,db,encode,decode,check,derive};
})();
