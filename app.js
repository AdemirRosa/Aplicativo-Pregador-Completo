const STORE_KEY = "meu-pulpito-v1";
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
let state = loadState();
let installPrompt = null;
let timerInterval = null;
let timerRemaining = 30 * 60;
let timerRunning = false;
let presentationSlides = [];
let presentationIndex = 0;

function loadState(){
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {messages:[],events:[]}; }
  catch { return {messages:[],events:[]}; }
}
function saveState(){ localStorage.setItem(STORE_KEY, JSON.stringify(state)); renderAll(); }
function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2,7); }
function escapeHtml(value=""){ return String(value).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function toast(message){ const el=$("#toast"); el.textContent=message; el.classList.add("show"); clearTimeout(toast.timeout); toast.timeout=setTimeout(()=>el.classList.remove("show"),2600); }
const viewNames={home:"Visão geral",messages:"Minhas mensagens",agenda:"Agenda",timer:"Cronômetro",slides:"Apresentações",bible:"Bíblia",settings:"Configurações"};
function showView(name){
  $$(".view").forEach(v=>v.classList.toggle("active",v.id==="view-"+name));
  $$(".nav-item[data-view]").forEach(b=>b.classList.toggle("active",b.dataset.view===name));
  $("#breadcrumb").textContent=viewNames[name]||"Meu Púlpito";
  window.scrollTo({top:0,behavior:"smooth"});
}
function openModal(id){ $("#"+id).classList.remove("hidden"); }
function closeModal(id){ $("#"+id).classList.add("hidden"); }
function openMessage(message=null){
  $("#message-form").reset();
  $("#message-id").value=message?.id||"";
  $("#message-modal-title").textContent=message?"Editar mensagem":"Nova mensagem";
  if(message){ $("#message-title").value=message.title||""; $("#message-category").value=message.category||""; $("#message-reference").value=message.reference||""; $("#message-intro").value=message.intro||""; $("#message-body").value=message.body||""; $("#message-conclusion").value=message.conclusion||""; $("#message-application").value=message.application||""; }
  openModal("message-modal");
}
function renderMessages(){
  const query=($("#message-search")?.value||"").toLowerCase();
  const filtered=state.messages.filter(m=>[m.title,m.category,m.reference,m.body].join(" ").toLowerCase().includes(query));
  $("#message-count").textContent=filtered.length+" mensagem(ns)";
  $("#all-messages").innerHTML=filtered.length?filtered.map(m=>messageCard(m)).join(""):'<div class="panel empty-inline">Nenhuma mensagem encontrada. Crie uma nova mensagem para começar.</div>';
  const recent=[...state.messages].sort((a,b)=>b.updatedAt-a.updatedAt).slice(0,4);
  $("#recent-messages").innerHTML=recent.length?recent.map(m=>'<div class="recent-item"><div><b>'+escapeHtml(m.title)+'</b><small>'+escapeHtml(m.reference||m.category||"Sem referência")+'</small></div><button data-edit-message="'+m.id+'">Abrir →</button></div>').join(""): '<div class="empty-state"><span>▤</span><b>Sua biblioteca começa aqui</b><p>Crie sua primeira mensagem para organizar suas ideias.</p><button class="btn btn-outline" data-action="new-message">Criar mensagem</button></div>';
}
function messageCard(m){
  const excerpt=(m.intro||m.body||"Sem descrição ainda.").slice(0,130);
  return '<article class="message-card"><span class="tag">'+escapeHtml(m.category||"Mensagem")+'</span><h3>'+escapeHtml(m.title)+'</h3><p>'+escapeHtml(excerpt)+(excerpt.length>=130?"…":"")+'</p><div class="message-meta"><span>'+escapeHtml(m.reference||"Sem referência bíblica")+'</span><div class="card-actions"><button class="mini-btn" data-edit-message="'+m.id+'">Editar</button><button class="mini-btn" data-delete-message="'+m.id+'">Excluir</button></div></div></article>';
}
function renderEvents(){
  const sorted=[...state.events].sort((a,b)=>(a.date+" "+(a.time||"")).localeCompare(b.date+" "+(b.time||"")));
  const today=new Date().toISOString().slice(0,10);
  const upcoming=sorted.filter(e=>e.date>=today);
  $("#stat-events").textContent=upcoming.length;
  $("#event-list").innerHTML=sorted.length?sorted.map(e=>{
    const d=new Date(e.date+"T12:00:00");
    const month=d.toLocaleDateString("pt-BR",{month:"short"}).replace(".","");
    return '<div class="event-row"><div class="date-chip"><b>'+d.getDate()+'</b><small>'+month+'</small></div><div><h3>'+escapeHtml(e.title)+'</h3><p>'+escapeHtml([e.time,e.place,e.notes].filter(Boolean).join(" · "))+'</p></div><button class="event-delete" title="Excluir compromisso" data-delete-event="'+e.id+'">×</button></div>';
  }).join(""):'<div class="empty-inline">Sua agenda está vazia. Adicione um compromisso para começar.</div>';
}
function renderSlideSelect(){
  $("#slide-message-select").innerHTML='<option value="">Selecione uma mensagem...</option>'+state.messages.map(m=>'<option value="'+m.id+'">'+escapeHtml(m.title)+'</option>').join("");
}
function renderAll(){
  $("#stat-messages").textContent=state.messages.length;
  $("#stat-slides").textContent="—";
  renderMessages(); renderEvents(); renderSlideSelect();
}
$("#message-form").addEventListener("submit",e=>{
  e.preventDefault();
  const id=$("#message-id").value;
  const message={id:id||uid(),title:$("#message-title").value.trim(),category:$("#message-category").value.trim(),reference:$("#message-reference").value.trim(),intro:$("#message-intro").value.trim(),body:$("#message-body").value.trim(),conclusion:$("#message-conclusion").value.trim(),application:$("#message-application").value.trim(),updatedAt:Date.now()};
  if(id){state.messages=state.messages.map(m=>m.id===id?message:m);toast("Mensagem atualizada.");}
  else{state.messages.unshift(message);toast("Mensagem salva na sua biblioteca.");}
  closeModal("message-modal");saveState();
});
$("#event-form").addEventListener("submit",e=>{
  e.preventDefault();
  state.events.push({id:uid(),title:$("#event-title").value.trim(),date:$("#event-date").value,time:$("#event-time").value,place:$("#event-place").value.trim(),notes:$("#event-notes").value.trim()});
  closeModal("event-modal");$("#event-form").reset();saveState();toast("Compromisso adicionado.");
});
document.addEventListener("click",e=>{
  const nav=e.target.closest("[data-view]"); if(nav){showView(nav.dataset.view);return;}
  const jump=e.target.closest("[data-nav]"); if(jump){showView(jump.dataset.nav);return;}
  const action=e.target.closest("[data-action]")?.dataset.action;
  if(action==="new-message"){openMessage();return;}
  if(action==="new-event"){ $("#event-date").value=new Date().toISOString().slice(0,10);openModal("event-modal");return;}
  const edit=e.target.closest("[data-edit-message]");if(edit){const m=state.messages.find(x=>x.id===edit.dataset.editMessage);if(m)openMessage(m);return;}
  const del=e.target.closest("[data-delete-message]");if(del){if(confirm("Excluir esta mensagem?")){state.messages=state.messages.filter(m=>m.id!==del.dataset.deleteMessage);saveState();toast("Mensagem excluída.");}return;}
  const eventDel=e.target.closest("[data-delete-event]");if(eventDel){if(confirm("Excluir este compromisso?")){state.events=state.events.filter(x=>x.id!==eventDel.dataset.deleteEvent);saveState();}return;}
  const close=e.target.closest("[data-close]");if(close){closeModal(close.dataset.close);return;}
});
$("#message-search").addEventListener("input",renderMessages);

function updateTimer(){
  const mins=Math.floor(timerRemaining/60),secs=timerRemaining%60;
  $("#timer-display").textContent=String(mins).padStart(2,"0")+":"+String(secs).padStart(2,"0");
  $("#timer-status").textContent=timerRemaining<=0?"TEMPO ENCERRADO":timerRemaining<=300?"FINAL DA MENSAGEM":"TEMPO DISPONÍVEL";
  $("#timer-ring").classList.toggle("warning",timerRemaining<=300&&timerRemaining>0);
  $("#timer-ring").classList.toggle("over",timerRemaining<=0);
  $("#timer-start").textContent=timerRunning?"Ⅱ Pausar":"▶ Iniciar";
}
$("#timer-minutes").addEventListener("change",()=>{if(!timerRunning){timerRemaining=Number($("#timer-minutes").value)*60;updateTimer();}});
$("#timer-start").addEventListener("click",()=>{
  if(timerRunning){clearInterval(timerInterval);timerRunning=false;updateTimer();return;}
  if(timerRemaining<=0)timerRemaining=Number($("#timer-minutes").value)*60;
  timerRunning=true;updateTimer();
  timerInterval=setInterval(()=>{timerRemaining--;if(timerRemaining<=0){timerRemaining=0;clearInterval(timerInterval);timerRunning=false;toast("Tempo da mensagem encerrado.");}updateTimer();},1000);
});
$("#timer-reset").addEventListener("click",()=>{clearInterval(timerInterval);timerRunning=false;timerRemaining=Number($("#timer-minutes").value)*60;updateTimer();});
updateTimer();

function makeSlides(m){
  const topics=(m.body||"").split(/\n+/).map(s=>s.trim()).filter(Boolean);
  const slides=[{title:m.title,reference:m.reference||"",body:m.intro||"Mensagem preparada com o Meu Púlpito."}];
  topics.forEach((t,i)=>slides.push({title:"Ponto "+(i+1),reference:m.reference||"",body:t.replace(/^\d+[.)-]?\s*/,"")}));
  if(m.conclusion)slides.push({title:"Conclusão",reference:m.reference||"",body:m.conclusion});
  if(m.application)slides.push({title:"Aplicação prática",reference:m.reference||"",body:m.application});
  return slides;
}
function showSlide(){
  const s=presentationSlides[presentationIndex];if(!s)return;
  $("#presenter-title").textContent=s.title;$("#presenter-reference").textContent=s.reference;$("#presenter-body").textContent=s.body;
  $("#slide-counter").textContent=(presentationIndex+1)+" / "+presentationSlides.length;
}
function openPresenter(){presentationIndex=0;showSlide();$("#presenter").classList.remove("hidden");}
$("#create-slides").addEventListener("click",()=>{
  const m=state.messages.find(x=>x.id===$("#slide-message-select").value);
  if(!m){toast("Selecione uma mensagem primeiro.");return;}
  presentationSlides=makeSlides(m);
  $("#slide-preview").classList.remove("hidden");
  $("#slide-preview").innerHTML='<div class="slide-preview-card"><div><b>'+escapeHtml(m.title)+'</b><p class="muted tiny">'+presentationSlides.length+' slides preparados · '+escapeHtml(m.reference||"Sem referência")+'</p></div><button class="btn btn-primary" id="start-presentation">▶ Apresentar</button></div>';
  $("#start-presentation").addEventListener("click",openPresenter);
});
$("#presenter-close").addEventListener("click",()=>$("#presenter").classList.add("hidden"));
$("#slide-prev").addEventListener("click",()=>{presentationIndex=Math.max(0,presentationIndex-1);showSlide();});
$("#slide-next").addEventListener("click",()=>{presentationIndex=Math.min(presentationSlides.length-1,presentationIndex+1);showSlide();});
document.addEventListener("keydown",e=>{if($("#presenter").classList.contains("hidden"))return;if(e.key==="Escape")$("#presenter").classList.add("hidden");if(e.key==="ArrowRight")$("#slide-next").click();if(e.key==="ArrowLeft")$("#slide-prev").click();});
$("#bible-form").addEventListener("submit",e=>{e.preventDefault();const q=$("#bible-query").value.trim();if(q)window.open("https://www.bible.com/pt/search/bible?q="+encodeURIComponent(q),"_blank","noopener");});
$("#export-data").addEventListener("click",()=>{
  const blob=new Blob([JSON.stringify({...state,exportedAt:new Date().toISOString()},null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="backup-meu-pulpito.json";a.click();URL.revokeObjectURL(url);toast("Backup preparado.");
});
$("#import-data").addEventListener("change",async e=>{
  const file=e.target.files[0];if(!file)return;
  try{const data=JSON.parse(await file.text());if(!Array.isArray(data.messages)||!Array.isArray(data.events))throw new Error("Arquivo inválido");if(!confirm("Importar este backup? Os dados atuais serão substituídos."))return;state={messages:data.messages,events:data.events};saveState();toast("Backup importado.");}
  catch{toast("Não foi possível ler esse arquivo de backup.");}e.target.value="";
});
$("#clear-data").addEventListener("click",()=>{if(confirm("Isso apagará todas as mensagens e compromissos salvos neste navegador. Exporte um backup antes. Continuar?")){state={messages:[],events:[]};saveState();toast("Dados locais apagados.");}});
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;$("#install-app").disabled=false;$("#install-help").textContent="Seu navegador permite instalar o aplicativo.";});
$("#install-app").addEventListener("click",async()=>{if(!installPrompt){toast("Use o menu do navegador e escolha 'Instalar aplicativo'.");return;}installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$("#install-app").disabled=true;});
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("/sw.js").catch(()=>{}));
renderAll();