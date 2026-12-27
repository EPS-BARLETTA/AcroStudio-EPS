"use strict";
if(sessionMode&&!window.acroRouting){
 const gate=document.createElement("dialog");
 gate.style.cssText="border:0;border-radius:20px;max-width:min(92vw,510px);padding:24px;color:#142744";
 gate.innerHTML='<h2>AcroStudio · Séance élève</h2><p id="loadText">Ouverture de la séance…</p><label hidden id="getPack" class="btn">Importer la séance<input hidden type="file" accept=".json,application/json"></label> <button type="button" hidden id="gateScan" class="btn">📷 Scanner le QR du professeur</button>';
 document.body.append(gate);gate.oncancel=e=>e.preventDefault();gate.showModal();
 const picker=gate.querySelector("input");
 const fail=()=>{gate.querySelector("p").textContent="Lien incomplet ou fichier différent. Ouvrez le lien complet ou importez le fichier de séance fourni avec ce lien.";picker.parentElement.hidden=false;gate.querySelector("#gateScan").hidden=false;picker.value=""};
 gate.querySelector("#gateScan").onclick=()=>window.acroScan(token=>location.replace(location.pathname+"#depot="+token));
 let toSend=false;
 async function loadSession(file,transfer){
 let work=transfer;
 try{
 if(!/^[a-f0-9]{32}$/.test(sessionId)||file?.size>120*1024*1024)throw Error();
 let raw=file?await file.text():await Studio.db("session-"+sessionId).catch(()=>null);
 if(!file&&!raw)try{raw=localStorage.getItem("acrostudio_pack_"+sessionId)}catch{}
 if(file&&raw){
   const candidate=JSON.parse(raw);
   if(candidate.format==="acrostudio-session-v1"&&candidate.cycle===sessionId&&candidate.cyclePack){raw=candidate.cyclePack;work=file}
   else if(candidate.format==="acrostudio-session-v1"){
    fail();gate.querySelector("p").textContent=candidate.cycle===sessionId?"Ce fichier contient le travail du groupe, mais pas la séance. Ouvrez d’abord le lien ou le QR complet donné par le professeur, puis touchez « Reprendre ma séance » et choisissez ce fichier.":"Ce travail appartient à une autre séance. Ouvrez son lien d’origine.";return
   }
  }
  if(transfer)raw=JSON.parse(await transfer.text()).cyclePack;
  if(!raw)raw=Studio.decode(location.hash.slice(1));
 if(await Studio.hash(raw)!==sessionId)throw Error();
 const data=Studio.read(raw);
 await Studio.db("session-"+sessionId,raw).catch(()=>toast("Conservez le lien et le fichier pour rouvrir cette séance."));
 // Double de la séance : si l’iPad perd l’un des deux stockages, elle se rouvre quand même.
 if(raw.length<60000)try{localStorage.setItem("acrostudio_pack_"+sessionId,raw)}catch{}
 Object.assign(studentSession,data,{raw});
 const splash=document.querySelector("#acro-splash");
 splash.querySelector(".acro-splash-subtitle").textContent=data.title;
 document.querySelector("#lockStatus").textContent=data.version===1?"Ancien lien · sans déverrouillage":(data.lock?"Code personnel":"Validation libre")+" · "+data.reserve.length+" figures prévues à débloquer";
 document.getElementById("acro-splash-enter").disabled=false;
 navigate("accueil");gate.close();gate.remove();window.acroGroupGate?.();
 if(work)await window.acroRestoreFromCarnet(work);
 else if(toSend||sessionStorage.getItem("acro_envoi")){sessionStorage.removeItem("acro_envoi");document.getElementById("acro-splash").hidden=true;navigate("sauvegarde")}
 }catch(err){
  // Lien court ouvert pour la première fois : étape normale, pas une erreur.
  if(!file&&!transfer&&!location.hash&&/^[a-f0-9]{32}$/.test(sessionId)){fail();gate.querySelector("p").textContent=(toSend?"La séance ne se rouvre pas ici. Revenez à l’onglet AcroStudio de votre groupe, touchez « Fin de séance » puis « Scanner le QR et envoyer ».":"Première ouverture sur cette tablette : scannez le QR complet du professeur, ou importez le fichier de séance qu’il vous a donné.");return}
  console.error(err);fail()}
 }
 picker.onchange=()=>{if(picker.files[0])loadSession(picker.files[0])};
 async function recover(token){
  try{
   const [id,n,secret]=token.split('.');
   if(!/^\d{13}-[a-f0-9]{48}$/.test(id)||!/^([1-9]|[1-3]\d|4[01])$/.test(n)||!/^[a-f0-9]{64}$/.test(secret))throw Error();
   const key=await crypto.subtle.importKey('raw',Uint8Array.from(secret.match(/../g),v=>parseInt(v,16)),'AES-GCM',false,['decrypt']);
   const chunks=[];
   for(let i=0;i<Number(n);i++){
    gate.querySelector('p').textContent='Réception du travail du groupe · '+(i+1)+' / '+n;
    const r=await fetch('https://carnetepsconnect.vercel.app/api/acro',{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',headers:{'X-Acro-Id':id,'X-Acro-Part':String(i)}});
    if(!r.ok)throw Error();
    chunks.push(await crypto.subtle.decrypt({name:'AES-GCM',iv:Uint8Array.of(0,0,0,0,0,0,0,0,0,0,0,i),additionalData:new TextEncoder().encode(id+'.'+n)},key,await r.arrayBuffer()));
   }
   const file=new File(chunks,'AcroStudio.json',{type:'application/json'});
   const info=JSON.parse(await file.text());
   if(info.cycle!==sessionId||info.format!=='acrostudio-session-v1'||!info.cyclePack)throw Error();
   await loadSession(null,file);
  }catch{fail();gate.querySelector('p').textContent='Retour indisponible. Reviens au lien du carnet pour télécharger le fichier et sélectionne-le ici.'}
 }
 if(location.hash.startsWith('#depot=')){
  toSend=window.acroOpenDepot(location.hash.slice(7));
  history.replaceState(null,'',location.pathname+location.search);
  loadSession();
 }else if(location.hash.startsWith('#retour=')){
  const token=location.hash.slice(8);
  history.replaceState(null,'',location.pathname+location.search);
  recover(token);
 }else loadSession();
 window.addEventListener("hashchange",()=>location.reload());
}
