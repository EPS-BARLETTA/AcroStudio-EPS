"use strict";
if(sessionMode){
 const gate=document.createElement("dialog");
 gate.style.cssText="border:0;border-radius:20px;max-width:min(92vw,510px);padding:24px;color:#142744";
 gate.innerHTML='<h2>AcroStudio · Séance élève</h2><p id="loadText">Ouverture de la séance…</p><label hidden id="getPack" class="btn">Importer la séance<input hidden type="file" accept=".json,application/json"></label>';
 document.body.append(gate);gate.oncancel=e=>e.preventDefault();gate.showModal();
 const picker=gate.querySelector("input");
 const fail=()=>{gate.querySelector("p").textContent="Lien incomplet ou fichier différent. Ouvrez le lien complet ou importez le fichier de séance fourni avec ce lien.";picker.parentElement.hidden=false;picker.value=""};
 async function loadSession(file){
 try{
 if(!/^[a-f0-9]{32}$/.test(sessionId)||file?.size>24000000)throw Error();
 let raw=file?await file.text():await Studio.db("session-"+sessionId).catch(()=>null);
 if(!raw)raw=Studio.decode(location.hash.slice(1));
 if(await Studio.hash(raw)!==sessionId)throw Error();
 const data=Studio.read(raw);
 await Studio.db("session-"+sessionId,raw).catch(()=>toast("Conservez le lien et le fichier pour rouvrir cette séance."));
 Object.assign(studentSession,data);
 const splash=document.querySelector("#acro-splash");
 splash.querySelector(".acro-splash-subtitle").textContent=data.title;
 document.querySelector("#lockStatus").textContent=data.version===1?"Ancien lien · sans déverrouillage":(data.lock?"Code personnel":"Validation libre")+" · "+data.reserve.length+" figures prévues à débloquer";
 document.getElementById("acro-splash-enter").disabled=false;
 navigate("accueil");gate.close();gate.remove();
 }catch(err){console.error(err);fail()}
 }
 picker.onchange=()=>{if(picker.files[0])loadSession(picker.files[0])};
 loadSession();
 window.addEventListener("hashchange",()=>location.reload());
}
