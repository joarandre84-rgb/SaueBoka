const KEY="saueboka-v1";
let db=JSON.parse(localStorage.getItem(KEY)||'{"animals":[],"weights":[]}');
db.animals ||= []; db.weights ||= []; db.rams ||= [];
const $=id=>document.getElementById(id);
const today=new Date();
const isoToday=[today.getFullYear(),String(today.getMonth()+1).padStart(2,"0"),String(today.getDate()).padStart(2,"0")].join("-");
$("weightDate").value=isoToday;$("lambDate").value=isoToday;$("ramYear").value=today.getFullYear();
let editingLambId=null;
function save(){localStorage.setItem(KEY,JSON.stringify(db));render()}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function label(a){return a.tag||a.id}
function isLamb(a){return ["Søyelam","Værlam","Ukjent"].includes(a.type)}
function nextLambId(){const year=today.getFullYear();let n=1;while(db.animals.some(a=>a.id===`LAM-${year}-${String(n).padStart(3,"0")}`))n++;return `LAM-${year}-${String(n).padStart(3,"0")}`}
function showPage(id){document.querySelectorAll(".tab,.page").forEach(x=>x.classList.remove("active"));document.querySelector(`.tab[data-page="${id}"]`).classList.add("active");$(id).classList.add("active")}
function render(){
 const ewes=db.animals.filter(a=>a.type==="Søye");
 const lambs=db.animals.filter(isLamb);
 $("animalCount").textContent=db.animals.length;$("weightCount").textContent=db.weights.length;
 $("eweTotal").textContent=ewes.length;$("lambTotal").textContent=lambs.length;$("lambPageTotal").textContent=lambs.length;
 $("animalList").classList.toggle("empty",!ewes.length);
 $("animalList").innerHTML=ewes.length?ewes.map(a=>{const kids=db.animals.filter(l=>l.motherId===a.id);return `<div class="animal"><div><strong>${esc(label(a))}${a.name?" · "+esc(a.name):""}</strong><span class="muted">Søye · ${kids.length} avkom registrert</span>${a.health?`<span class="muted">Helse: ${esc(a.health)}</span>`:""}${a.note?`<span class="muted">${esc(a.note)}</span>`:""}${kids.length?`<span class="muted">Lam: ${kids.map(k=>esc(label(k))).join(", ")}</span>`:""}</div><button class="secondary" data-add-lamb-to="${esc(a.id)}">Registrer lam</button></div>`}).join(""):"Ingen søyer registrerte enno.";
 $("lambMother").innerHTML='<option value="">Vel mor</option>'+ewes.map(a=>`<option value="${esc(a.id)}">${esc(label(a))}${a.name?" · "+esc(a.name):""}</option>`).join("");
 $("lambFather").innerHTML='<option value="">Vel far (valfritt)</option>'+[...db.rams].sort((a,b)=>b.year-a.year).map(r=>`<option value="${esc(r.id)}">${esc(r.year)} · ${esc(r.name)} · ${esc(r.tag)}</option>`).join("");
 $("lambList").classList.toggle("empty",!lambs.length);
 $("lambList").innerHTML=lambs.length?lambs.map(l=>{const mom=ewes.find(e=>e.id===l.motherId);const dad=db.rams.find(r=>r.id===l.fatherId);return `<div class="animal"><div><strong>${esc(label(l))}${l.name?" · "+esc(l.name):""}</strong><span class="muted">${esc(l.type)} · Fødd: ${esc(l.birthDate||"Ikkje registrert")}</span><span class="muted">Mor: ${mom?esc(label(mom)):"Ikkje registrert"}</span><span class="muted">Far: ${dad?esc(dad.name)+" · "+esc(dad.tag)+" ("+esc(dad.year)+")":"Ikkje registrert"}</span>${l.note?`<span class="muted">${esc(l.note)}</span>`:""}</div><div class="actions"><button class="secondary" data-edit-lamb="${esc(l.id)}">Endre</button></div></div>`}).join(""):"Ingen lam registrerte enno.";
 $("ramList").classList.toggle("empty",!db.rams.length);
 $("ramList").innerHTML=db.rams.length?[...db.rams].sort((a,b)=>b.year-a.year).map(r=>{const n=db.animals.filter(l=>l.fatherId===r.id).length;return `<div class="animal"><div><strong>${esc(r.year)} · ${esc(r.name)}</strong><span class="muted">Øyremerke/tag: ${esc(r.tag)}</span><span class="muted">${n} lam registrert som avkom</span>${r.note?`<span class="muted">${esc(r.note)}</span>`:""}</div></div>`}).join(""):"Ingen værar registrerte enno.";
 $("weightAnimal").innerHTML='<option value="">Vel lam</option>'+lambs.map(a=>`<option value="${esc(a.id)}">${esc(label(a))} · ${esc(a.type)}${a.name?" · "+esc(a.name):""}</option>`).join("");
 const sorted=[...db.weights].sort((a,b)=>b.date.localeCompare(a.date));
 const html=sorted.map(w=>{const a=db.animals.find(x=>x.id===w.id);return `<div class="entry"><strong>${esc(a?label(a):w.id)} <span class="kg">${esc(w.kg)} kg</span></strong><small>${esc(w.date)}${w.note?" · "+esc(w.note):""}</small></div>`}).join("");
 $("weightHistory").innerHTML=html||"Ingen vekter registrerte enno.";
 $("recentWeights").innerHTML=html?sorted.slice(0,5).map(w=>{const a=db.animals.find(x=>x.id===w.id);return `<div class="entry"><strong>${esc(a?label(a):w.id)} · <span class="kg">${esc(w.kg)} kg</span></strong><small>${esc(w.date)}</small></div>`}).join(""):"Ingen vekter registrerte enno.";
}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
$("addAnimalBtn").onclick=()=>{$("animalForm").hidden=false;$("animalId").focus()};
$("cancelAnimal").onclick=()=>{$("animalForm").reset();$("animalForm").hidden=true};
$("animalForm").onsubmit=e=>{e.preventDefault();const id=$("animalId").value.trim();if(db.animals.some(a=>a.id===id||a.tag===id)){alert("Dette individnummeret finst frå før.");return}db.animals.push({id,tag:id,name:$("animalName").value.trim(),type:"Søye",health:$("animalHealth").value.trim(),note:$("animalNote").value.trim()});$("animalForm").reset();$("animalForm").hidden=true;save()};
$("animalList").onclick=e=>{const id=e.target.dataset.addLambTo;if(id){openLambForm(id)}};
function openLambForm(motherId=""){editingLambId=null;$("lambForm").reset();$("lambForm").querySelector("h3").textContent="Nytt lam";$("lambTag").value="";$("lambType").value="Ukjent";$("lambDate").value=isoToday;$("lambMother").value=motherId;$("lambForm").hidden=false;$("lambId").value="";$("lambId").placeholder="Blir laga automatisk";$("lambId").required=false;showPage("lambs")}
$("addLambBtn").onclick=()=>{if(!db.animals.some(a=>a.type==="Søye")){alert("Registrer ei søye først.");return}openLambForm()};
$("cancelLamb").onclick=()=>{$("lambForm").reset();$("lambForm").hidden=true;editingLambId=null;$("lambId").required=false};
$("lambForm").onsubmit=e=>{e.preventDefault();const tag=$("lambTag").value.trim();if(tag&&db.animals.some(a=>a.id!==editingLambId&&(a.tag===tag||(!a.tag&&a.id===tag)))){alert("Dette øyremerket er allereie registrert.");return}if(editingLambId){const l=db.animals.find(a=>a.id===editingLambId);if(!l)return;l.tag=tag||l.tag||"";l.name=$("lambName").value.trim();l.type=$("lambType").value;l.motherId=$("lambMother").value;l.fatherId=$("lambFather").value;l.birthDate=$("lambDate").value;l.note=$("lambNote").value.trim();if(l.type==="Søye"){l.health=l.health||"";alert("Lammet er no registrert som søye. Alle tidlegare opplysningar og vekter er tekne vare på.")}}else{const id=nextLambId();db.animals.push({id,tag,name:$("lambName").value.trim(),type:$("lambType").value,motherId:$("lambMother").value,fatherId:$("lambFather").value,birthDate:$("lambDate").value,note:$("lambNote").value.trim(),health:""})} $("lambForm").reset();$("lambForm").hidden=true;editingLambId=null;save()};
$("lambList").onclick=e=>{const id=e.target.dataset.editLamb;if(!id)return;const l=db.animals.find(a=>a.id===id);if(!l)return;editingLambId=id;$("lambForm").querySelector("h3").textContent="Endre lam / oppdater øyremerke";$("lambTag").value=l.tag||(!String(l.id).startsWith("LAM-")?l.id:"");$("lambName").value=l.name||"";$("lambType").innerHTML='<option value="Ukjent">Ikkje bestemt enno</option><option value="Søyelam">Søyelam</option><option value="Værlam">Værlam</option><option value="Søye">Søye – beholdt i buskapen</option>'; $("lambType").value=l.type;$("lambDate").value=l.birthDate||isoToday;$("lambMother").value=l.motherId||"";$("lambFather").value=l.fatherId||"";$("lambNote").value=l.note||"";$("lambForm").hidden=false;showPage("lambs")};
$("addRamBtn").onclick=()=>{$("ramForm").hidden=false;$("ramName").focus()};
$("cancelRam").onclick=()=>{$("ramForm").reset();$("ramYear").value=today.getFullYear();$("ramForm").hidden=true};
$("ramForm").onsubmit=e=>{e.preventDefault();const tag=$("ramTag").value.trim();const year=Number($("ramYear").value);if(db.rams.some(r=>r.tag===tag&&Number(r.year)===year)){alert("Denne væren er allereie registrert for året.");return}db.rams.push({id:"ram-"+Date.now(),year,name:$("ramName").value.trim(),tag,note:$("ramNote").value.trim()});$("ramForm").reset();$("ramYear").value=today.getFullYear();$("ramForm").hidden=true;save()};
$("weightForm").onsubmit=e=>{e.preventDefault();const id=$("weightAnimal").value;if(!id){alert("Vel eit lam først.");return}if(!isLamb(db.animals.find(a=>a.id===id))){alert("Vekt kan berre registrerast på lam.");return}db.weights.push({id,date:$("weightDate").value,kg:Number($("weightKg").value),note:$("weightNote").value.trim()});$("weightKg").value="";$("weightNote").value="";save()};
$("exportBtn").onclick=()=>{const blob=new Blob([JSON.stringify(db,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="saueboka-sikkerheitskopi.json";a.click();URL.revokeObjectURL(a.href)};
$("importFile").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const data=JSON.parse(await f.text());if(!Array.isArray(data.animals)||!Array.isArray(data.weights))throw Error();data.rams ||= [];if(confirm("Erstatte data på denne eininga med sikkerheitskopien?")){db=data;save();alert("Sikkerheitskopi importert.")}}catch{alert("Fila ser ikkje ut til å vere ei gyldig SaueBoka-sikkerheitskopi.")}e.target.value=""};
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
let deferredPrompt;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;$("installBtn").hidden=false});$("installBtn").onclick=async()=>{if(deferredPrompt){deferredPrompt.prompt();deferredPrompt=null;$("installBtn").hidden=true}};
render();
