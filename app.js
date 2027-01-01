const KEY="saueboka-v1";
let db=JSON.parse(localStorage.getItem(KEY)||'{"animals":[],"weights":[]}');
db.animals ||= []; db.weights ||= []; db.rams ||= [];
const $=id=>document.getElementById(id);
const today=new Date();
$("weightDate").value=[today.getFullYear(),String(today.getMonth()+1).padStart(2,"0"),String(today.getDate()).padStart(2,"0")].join("-");
$("ramYear").value=today.getFullYear();
function save(){localStorage.setItem(KEY,JSON.stringify(db));render()}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function ramsForYear(year){return db.rams.filter(r=>String(r.year)===String(year))}
function render(){
 $("animalCount").textContent=db.animals.length;$("weightCount").textContent=db.weights.length;
 $("eweTotal").textContent=db.animals.filter(a=>a.type==="Søye").length;
 const lambs=db.animals.filter(a=>a.type==="Søyelam"||a.type==="Værlam");
 $("lambTotal").textContent=lambs.length;$("lambPageTotal").textContent=lambs.length;
 const ewes=db.animals.filter(a=>a.type==="Søye");
 $("animalList").classList.toggle("empty",!ewes.length);
 $("animalList").innerHTML=ewes.length?ewes.map(a=>{const kids=lambs.filter(l=>l.motherId===a.id);return `<div class="animal"><div><strong>${esc(a.id)}${a.name?" · "+esc(a.name):""}</strong><span class="muted">Søye · ${kids.length} lam registrert</span>${a.health?`<span class="muted">Helse: ${esc(a.health)}</span>`:""}${a.note?`<span class="muted">${esc(a.note)}</span>`:""}${kids.length?`<span class="muted">Lam: ${kids.map(k=>esc(k.id)).join(", ")}</span>`:""}</div><button class="secondary" data-delete-ewe="${esc(a.id)}">Slett</button></div>`}).join(""):"Ingen søyer registrerte enno.";
 $("lambMother").innerHTML='<option value="">Vel mor</option>'+ewes.map(a=>`<option value="${esc(a.id)}">${esc(a.id)}${a.name?" · "+esc(a.name):""}</option>`).join("");
 $("lambFather").innerHTML='<option value="">Vel far (valfritt)</option>'+[...db.rams].sort((a,b)=>b.year-a.year).map(r=>`<option value="${esc(r.id)}">${esc(r.year)} · ${esc(r.name)} · ${esc(r.tag)}</option>`).join("");
 $("lambList").classList.toggle("empty",!lambs.length);
 $("lambList").innerHTML=lambs.length?lambs.map(l=>{const mom=ewes.find(e=>e.id===l.motherId);const dad=db.rams.find(r=>r.id===l.fatherId);return `<div class="animal"><div><strong>${esc(l.id)}${l.name?" · "+esc(l.name):""}</strong><span class="muted">${esc(l.type)}</span><span class="muted">Mor: ${mom?esc(mom.id)+(mom.name?" · "+esc(mom.name):""):"Ikkje registrert"}</span><span class="muted">Far: ${dad?esc(dad.name)+" · "+esc(dad.tag)+" ("+esc(dad.year)+")":"Ikkje registrert"}</span>${l.note?`<span class="muted">${esc(l.note)}</span>`:""}</div><button class="secondary" data-delete-lamb="${esc(l.id)}">Slett</button></div>`}).join(""):"Ingen lam registrerte enno.";
 $("ramList").classList.toggle("empty",!db.rams.length);
 $("ramList").innerHTML=db.rams.length?[...db.rams].sort((a,b)=>b.year-a.year).map(r=>{const n=lambs.filter(l=>l.fatherId===r.id).length;return `<div class="animal"><div><strong>${esc(r.year)} · ${esc(r.name)}</strong><span class="muted">Øyremerke/tag: ${esc(r.tag)}</span><span class="muted">${n} lam registrert som avkom</span>${r.note?`<span class="muted">${esc(r.note)}</span>`:""}</div></div>`}).join(""):"Ingen værar registrerte enno.";
 $("weightAnimal").innerHTML='<option value="">Vel lam</option>'+lambs.map(a=>`<option value="${esc(a.id)}">${esc(a.id)} · ${esc(a.type)}${a.name?" · "+esc(a.name):""}</option>`).join("");
 const sorted=[...db.weights].sort((a,b)=>b.date.localeCompare(a.date));
 const html=sorted.map(w=>`<div class="entry"><strong>${esc(w.id)} <span class="kg">${esc(w.kg)} kg</span></strong><small>${esc(w.date)}${w.note?" · "+esc(w.note):""}</small></div>`).join("");
 $("weightHistory").innerHTML=html||"Ingen vekter registrerte enno.";
 $("recentWeights").innerHTML=html?sorted.slice(0,5).map(w=>`<div class="entry"><strong>${esc(w.id)} · <span class="kg">${esc(w.kg)} kg</span></strong><small>${esc(w.date)}</small></div>`).join(""):"Ingen vekter registrerte enno.";
}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".tab,.page").forEach(x=>x.classList.remove("active"));b.classList.add("active");$(b.dataset.page).classList.add("active")}));
$("addAnimalBtn").onclick=()=>{$("animalForm").hidden=false;$("animalId").focus()};
$("cancelAnimal").onclick=()=>{$("animalForm").reset();$("animalForm").hidden=true};
$("animalForm").onsubmit=e=>{e.preventDefault();const id=$("animalId").value.trim();if(db.animals.some(a=>a.id===id)){alert("Dette individnummeret finst frå før.");return}db.animals.push({id,name:$("animalName").value.trim(),type:$("animalType").value,health:$("animalHealth").value.trim(),note:$("animalNote").value.trim()});$("animalForm").reset();$("animalForm").hidden=true;save()};
$("animalList").onclick=e=>{const id=e.target.dataset.deleteEwe;if(id&&confirm("Slette søya "+id+"? Lamma blir ikkje sletta, men mor-koplinga deira blir ståande utan treff.")){db.animals=db.animals.filter(a=>a.id!==id);db.weights=db.weights.filter(w=>w.id!==id);save()}};
$("addLambBtn").onclick=()=>{if(!db.animals.some(a=>a.type==="Søye")){alert("Registrer ei søye først, slik at lammet kan koplast til mora.");return}$("lambForm").hidden=false;$("lambId").focus()};
$("cancelLamb").onclick=()=>{$("lambForm").reset();$("lambForm").hidden=true};
$("lambForm").onsubmit=e=>{e.preventDefault();const id=$("lambId").value.trim();if(db.animals.some(a=>a.id===id)){alert("Dette individnummeret finst frå før.");return}db.animals.push({id,name:$("lambName").value.trim(),type:$("lambType").value,motherId:$("lambMother").value,fatherId:$("lambFather").value,note:$("lambNote").value.trim(),health:""});$("lambForm").reset();$("lambForm").hidden=true;save()};
$("lambList").onclick=e=>{const id=e.target.dataset.deleteLamb;if(id&&confirm("Slette lammet "+id+"? Vektregistreringane blir òg sletta.")){db.animals=db.animals.filter(a=>a.id!==id);db.weights=db.weights.filter(w=>w.id!==id);save()}};
$("addRamBtn").onclick=()=>{$("ramForm").hidden=false;$("ramName").focus()};
$("cancelRam").onclick=()=>{$("ramForm").reset();$("ramYear").value=today.getFullYear();$("ramForm").hidden=true};
$("ramForm").onsubmit=e=>{e.preventDefault();const tag=$("ramTag").value.trim();const year=Number($("ramYear").value);if(db.rams.some(r=>r.tag===tag&&Number(r.year)===year)){alert("Denne væren er allereie registrert for året.");return}db.rams.push({id:"ram-"+Date.now(),year,name:$("ramName").value.trim(),tag,note:$("ramNote").value.trim()});$("ramForm").reset();$("ramYear").value=today.getFullYear();$("ramForm").hidden=true;save()};
$("weightForm").onsubmit=e=>{e.preventDefault();const id=$("weightAnimal").value;if(!id){alert("Vel eit lam først.");return}if(!["Søyelam","Værlam"].includes(db.animals.find(a=>a.id===id)?.type)){alert("Vekt kan berre registrerast på lam.");return}db.weights.push({id,date:$("weightDate").value,kg:Number($("weightKg").value),note:$("weightNote").value.trim()});$("weightKg").value="";$("weightNote").value="";save()};
$("exportBtn").onclick=()=>{const blob=new Blob([JSON.stringify(db,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="saueboka-sikkerheitskopi.json";a.click();URL.revokeObjectURL(a.href)};
$("importFile").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const data=JSON.parse(await f.text());if(!Array.isArray(data.animals)||!Array.isArray(data.weights))throw Error();data.rams ||= [];if(confirm("Erstatte data på denne eininga med sikkerheitskopien?")){db=data;save();alert("Sikkerheitskopi importert.")}}catch{alert("Fila ser ikkje ut til å vere ei gyldig SaueBoka-sikkerheitskopi.")}e.target.value=""};
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
let deferredPrompt;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;$("installBtn").hidden=false});$("installBtn").onclick=async()=>{if(deferredPrompt){deferredPrompt.prompt();deferredPrompt=null;$("installBtn").hidden=true}};
render();
