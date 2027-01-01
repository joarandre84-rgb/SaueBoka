const KEY="saueboka-v1";
let db=JSON.parse(localStorage.getItem(KEY)||'{"animals":[],"weights":[]}');
const $=id=>document.getElementById(id);
const today=new Date(); $("weightDate").value=[today.getFullYear(),String(today.getMonth()+1).padStart(2,"0"),String(today.getDate()).padStart(2,"0")].join("-");
function save(){localStorage.setItem(KEY,JSON.stringify(db));render()}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function animal(id){return db.animals.find(a=>a.id===id)}
function render(){
 $("animalCount").textContent=db.animals.length;$("weightCount").textContent=db.weights.length;
 $("eweTotal").textContent=db.animals.filter(a=>a.type==="Søye").length;
 $("lambTotal").textContent=db.animals.filter(a=>a.type==="Søyelam"||a.type==="Værlam").length;
 $("animalList").classList.toggle("empty",!db.animals.length);
 $("animalList").innerHTML=db.animals.length?db.animals.map(a=>`<div class="animal"><div><strong>${esc(a.id)}${a.name?" · "+esc(a.name):""}</strong><span class="muted">${esc(a.type||"Sau")}</span>${a.health?`<span class="muted">Helse: ${esc(a.health)}</span>`:""}${a.note?`<span class="muted">${esc(a.note)}</span>`:""}</div><button class="secondary" data-delete="${esc(a.id)}">Slett</button></div>`).join(""):"Ingen dyr registrerte enno.";
 $("weightAnimal").innerHTML='<option value="">Vel øyremerke</option>'+db.animals.map(a=>`<option value="${esc(a.id)}">${esc(a.id)} · ${esc(a.type||"Sau")}${a.name?" · "+esc(a.name):""}</option>`).join("");
 const sorted=[...db.weights].sort((a,b)=>b.date.localeCompare(a.date));
 const html=sorted.map(w=>`<div class="entry"><strong>${esc(w.id)} <span class="kg">${esc(w.kg)} kg</span></strong><small>${esc(w.date)}${w.note?" · "+esc(w.note):""}</small></div>`).join("");
 $("weightHistory").innerHTML=html||"Ingen vekter registrerte enno.";
 $("recentWeights").innerHTML=html?sorted.slice(0,5).map(w=>`<div class="entry"><strong>${esc(w.id)} · <span class="kg">${esc(w.kg)} kg</span></strong><small>${esc(w.date)}</small></div>`).join(""):"Ingen vekter registrerte enno.";
}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".tab,.page").forEach(x=>x.classList.remove("active"));b.classList.add("active");$(b.dataset.page).classList.add("active")}));
$("addAnimalBtn").onclick=()=>{$("animalForm").hidden=false;$("animalId").focus()};
$("cancelAnimal").onclick=()=>{$("animalForm").reset();$("animalForm").hidden=true};
$("animalForm").onsubmit=e=>{e.preventDefault();const id=$("animalId").value.trim();if(db.animals.some(a=>a.id===id)){alert("Dette individnummeret finst frå før.");return}db.animals.push({id,name:$("animalName").value.trim(),type:$("animalType").value,health:$("animalHealth").value.trim(),note:$("animalNote").value.trim()});$("animalForm").reset();$("animalForm").hidden=true;save()};
$("animalList").onclick=e=>{const id=e.target.dataset.delete;if(id&&confirm("Slette "+id+"? Vektregistreringane blir òg sletta.")){db.animals=db.animals.filter(a=>a.id!==id);db.weights=db.weights.filter(w=>w.id!==id);save()}};
$("weightForm").onsubmit=e=>{e.preventDefault();const id=$("weightAnimal").value;if(!id){alert("Vel eit dyr først.");return}db.weights.push({id,date:$("weightDate").value,kg:Number($("weightKg").value),note:$("weightNote").value.trim()});$("weightKg").value="";$("weightNote").value="";save()};
$("exportBtn").onclick=()=>{const blob=new Blob([JSON.stringify(db,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="saueboka-sikkerheitskopi.json";a.click();URL.revokeObjectURL(a.href)};
$("importFile").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const data=JSON.parse(await f.text());if(!Array.isArray(data.animals)||!Array.isArray(data.weights))throw Error();if(confirm("Erstatte data på denne eininga med sikkerheitskopien?")){db=data;save();alert("Sikkerheitskopi importert.")}}catch{alert("Fila ser ikkje ut til å vere ei gyldig SaueBoka-sikkerheitskopi.")}e.target.value=""};
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
let deferredPrompt;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;$("installBtn").hidden=false});$("installBtn").onclick=async()=>{if(deferredPrompt){deferredPrompt.prompt();deferredPrompt=null;$("installBtn").hidden=true}};
render();