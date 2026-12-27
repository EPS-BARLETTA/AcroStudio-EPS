/* AcroStudio EPS — rotation des rôles : informe le groupe et le professeur, ne bloque jamais rien.
   Un rôle compte dès que la pyramide a une photo ; les pyramides abandonnées ne comptent pas. */
(function(){
"use strict";
const ROLES=[["P","Porteur"],["V","Voltigeur"],["A","Aide"],["S","Pareur"]];
const people=()=>Array.from({length:Math.max(4,Math.min(6,Number(state.members)||5))},(_,i)=>String(state.prenoms?.[i]||"").trim()||"Élève "+(i+1));
function counts(i,except){
 const c={P:0,V:0,A:0,S:0};
 for(const [id,a] of Object.entries(state.attempts||{})){
  if(id===except||a?.reviewStatus==="abandoned")continue;
  const r=state.rolesByFigure?.[id]?.[i];if(Object.hasOwn(c,r))c[r]++;
 }
 return c;
}
function table(){
 const rows=people().map((name,i)=>{
  const c=counts(i),done=ROLES.every(([k])=>c[k]);
  return '<tr><th scope="row">'+escapeHtml(name)+(done?' <span class="acro-rot-all">✓ Tous</span>':'')+'</th>'+ROLES.map(([k,label])=>'<td class="'+(c[k]?'done':'todo')+'"'+(c[k]?'':' aria-label="'+label+' : à faire"')+'>'+(c[k]?'✓'+(c[k]>1?' ×'+c[k]:''):'À faire')+'</td>').join("")+'</tr>';
 }).join("");
 return '<section class="card acro-rotation"><h3>🔄 Chacun essaie tous les rôles</h3><p>Un rôle est coché quand la pyramide a été photographiée.</p><table><thead><tr><th scope="col">Élève</th>'+ROLES.map(([k,l])=>'<th scope="col" class="acro-role-'+k+'">'+l+'</th>').join("")+'</tr></thead><tbody>'+rows+'</tbody></table></section>';
}
const previousRender=render;
render=function(){
 previousRender();
 const view=document.getElementById("view");if(!view)return;
 if(tab==="accueil")view.querySelector(".acro-home-end")?.insertAdjacentHTML("beforebegin",table());
 if(tab==="prof"&&(teacherUnlocked||!studentSession.lock)&&Object.keys(state.attempts||{}).length)view.insertAdjacentHTML("beforeend",table());
};
/* Dans la fiche : rappel sous chaque prénom des rôles encore jamais tenus. */
const previousDetail=detail;
detail=function(id){
 previousDetail(id);
 if(photoLock(id))return;
 document.querySelectorAll("#modal-root .acro-role-person").forEach((el,i)=>{
  const c=counts(i,id),todo=ROLES.filter(([k])=>!c[k]).map(([,l])=>l);
  if(todo.length&&todo.length<4)el.querySelector(".acro-role-firstname")?.insertAdjacentHTML("beforeend",'<small class="acro-role-todo">Pas encore : '+todo.join(", ").toLowerCase()+'</small>');
 });
};
})();
