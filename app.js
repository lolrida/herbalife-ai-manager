import {kinds,extract,fromBackup,writeRegister} from "/registers.js";
import {fold,priorities,answerLocal} from "/client-guide.js";
import {film,score,extraShots,isSport,dailyPicks,captionFor} from "/film.js";
import {recoveryState,recoveryUI} from "/recovery.js";
import {steps,extra,parse,pack,unpack,rank,report} from "/retail.js";
import {createSessionStore} from "/session-store.js";
const BASE="https://zmzddynfdnrhcvivbtms.supabase.co", KEY="sb_publishable_G5L4kzD_mPWNYVA7Tf4Pcw_e4rM1a4F";
const store=createSessionStore(window.localStorage,window.sessionStorage);const routes=new Map([["#whatsapp","Messaggi"],["#messaggi","Messaggi"],["#agenda","Calendario"],["#assistente","Sales AI"],["#clienti","CRM"],["#reel","Studio Reel"],["#listino","Listino"]])
let session=null, page=routes.get(location.hash)||"CRM", cache={},sessionEpoch=0; const root=document.querySelector("#root"),nav=document.querySelector("#nav"),logout=document.querySelector("#logout");
const el=(tag,txt,cls)=>{let x=document.createElement(tag);if(txt!==undefined)x.textContent=txt;if(cls)x.className=cls;return x};const add=(p,...xs)=>{p.append(...xs);return p};const button=(txt,fn,cls)=>{const b=el("button",txt,cls);b.type="button";b.onclick=fn;return b};const money=x=>new Intl.NumberFormat("it-IT",{style:"currency",currency:"EUR"}).format(x);const today=()=>new Date().toLocaleDateString("sv-SE",{timeZone:"Europe/Rome"});
let refreshPending=null;
async function refreshSession(){
if(!session?.refresh_token)throw Object.assign(Error("Sessione scaduta: accedi nuovamente."),{authExpired:true});
if(!refreshPending){const epoch=sessionEpoch;const refresh=async()=>{
if(epoch!==sessionEpoch||!session)throw Error("Sessione chiusa.");
const saved=store.read();if(saved&&saved.refresh_token!==session.refresh_token){session=saved;if(saved.expires_at*1000>Date.now()+60000)return;}
const token=session.refresh_token;const r=await fetch(BASE+"/auth/v1/token?grant_type=refresh_token",{method:"POST",headers:{apikey:KEY,"Content-Type":"application/json"},body:JSON.stringify({refresh_token:token})});
if(epoch!==sessionEpoch||!session)throw Error("Sessione chiusa.");
if(!r.ok){const current=store.read();if(current&&current.refresh_token!==token){session=current;return;}throw Object.assign(Error(r.status===400||r.status===401?"Sessione scaduta: accedi nuovamente.":"Connessione non disponibile. Riprova."),{authExpired:r.status===400||r.status===401});}
const next=await r.json();if(epoch!==sessionEpoch||!session)throw Error("Sessione chiusa.");session=store.write(next);
};refreshPending=(navigator.locks?navigator.locks.request("hm-auth-refresh",refresh):refresh()).finally(()=>refreshPending=null);}
return refreshPending;
} async function request(path,method="GET",body,auth=true,prefer="return=representation"){if(auth&&session?.expires_at&&session.expires_at*1000<Date.now()+60000)await refreshSession();const headers={apikey:KEY,...(auth&&session?{Authorization:"Bearer "+session.access_token}:{}),"Content-Type":"application/json",Prefer:prefer};const r=await fetch(BASE+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body)});const t=await r.text();let j;try{j=JSON.parse(t)}catch{j=t}if(!r.ok)throw Object.assign(Error(j?.msg||j?.message||j?.error_description||"Errore "+r.status),{status:r.status});return j}
async function remote(t,method="GET",body,id){if(method==="GET"&&!id){let rows=[],offset=0;while(true){const batch=await request("/rest/v1/"+t+"?select=*&order=created_at.desc,id.desc&limit=100&offset="+offset);rows.push(...batch);if(batch.length<100)return rows;offset+=batch.length;if(offset>=10000)throw Error("Limite locale di 10.000 record: esportazione o archiviazione necessaria.");}}return request("/rest/v1/"+t+(id?"?id=eq."+encodeURIComponent(id):""),method,body)}
function error(e,p=root){p.append(el("p",e.message||String(e),"error"))}
function login(){nav.hidden=true;logout.hidden=true;root.replaceChildren();let wrap=el("section",undefined,"login");add(wrap,document.querySelector(".logo").cloneNode(true),el("h1","Bentornato"),el("p","Accedi per gestire clienti, appuntamenti e ordini. La sessione resta attiva fino alla disconnessione."));const f=el("form");let email=el("input"),pass=el("input");email.type="email";email.required=true;email.autocomplete="username";pass.type="password";pass.required=true;pass.autocomplete="current-password";const submit=el("button","Accedi","primary");submit.type="submit";email.id="login-email";pass.id="login-password";const le=el("label","Email"),lp=el("label","Password");le.htmlFor=email.id;lp.htmlFor=pass.id;add(f,le,email,lp,pass,submit);f.onsubmit=async e=>{e.preventDefault();submit.disabled=true;try{session=await request("/auth/v1/token?grant_type=password","POST",{email:email.value,password:pass.value},false);session=store.write(session);await boot()}catch(e){error(e,f)}finally{submit.disabled=false}};add(wrap,f,button("Password dimenticata?",()=>recovery.request(email.value)));root.append(wrap)}
let localOwner;async function boot(){try{localOwner=(await request("/auth/v1/user")).id;nav.hidden=false;logout.hidden=false;const p=await db("profiles");if(!p.length)await db("profiles","POST",{});const g=await db("goals");if(!g.length)await db("goals","POST",{});await migrateRegisters();await render()}catch(e){if(e.authExpired||e.status===401||e.status===403){++sessionEpoch;session=null;store.clear();login();error(e)}else{root.replaceChildren(el("h1","Connessione non disponibile"));error(e);root.append(button("Riprova",boot,"primary"));logout.hidden=false;}}}
logout.onclick=async()=>{logout.disabled=true;++renderVersion;++sessionEpoch;const token=store.read()?.access_token||session?.access_token;session=null;cache={};store.clear();page="Dashboard";logout.disabled=false;login();if(token)try{await fetch(BASE+"/auth/v1/logout?scope=local",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+token}})}catch{}};
const modules=["CRM","Dashboard","Calendario","Sales AI","Studio Reel","Listino","Contabilità","Team","Supervisore","Statistiche"];

const iconPaths={"Studio Reel":"M3 9h18V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9 M8 3l3 6m3-6 3 6 M10 12l5 3-5 3z",Listino:"M3 4H12L21 13L13 21L3 11Z M8 7a1 1 0 1 0 0 2 1 1 0 1 0 0-2",moon:"M20.5 14.5A9 9 0 0 1 9.5 3.5a9.1 9.1 0 1 0 11 11Z",sun:"M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1",search:"M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6",exit:"M11 4H5v16h6 M10 12h11m-5-5 5 5-5 5",arrow:"M9 6l6 6-6 6","Dashboard":"M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z","CRM":"M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M20 21v-2a4 4 0 0 0-3-3.9","Team":"M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6 M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6 M2 21v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3 M15 14h3a4 4 0 0 1 4 4v3","Supervisore":"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20 M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12 M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4","Calendario":"M4 5h16a1 1 0 0 1 1 1v14H3V6a1 1 0 0 1 1-1 M7 3v4 M17 3v4 M3 10h18 M7 14h2 M12 14h2 M7 17h2","Contabilità":"M3 6h16a2 2 0 0 1 2 2v12H3z M3 6l14-3v3 M16 11h6v5h-6a2.5 2.5 0 0 1 0-5","Sales AI":"M12 3l2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4L12 3 M20 2v4 M18 4h4","Statistiche":"M3 3v18h18 M7 17v-6 M12 17V6 M17 17v-9"};
function uiIcon(name){const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("class","nav-icon");svg.setAttribute("aria-hidden","true");const p=document.createElementNS("http://www.w3.org/2000/svg","path");p.setAttribute("d",iconPaths[name]||iconPaths.Dashboard);svg.append(p);return svg}
const pageDescriptions={"Messaggi":"Schede dai Reel e saluto WhatsApp Business.","Dashboard":"Il tuo business, in un unico posto.","CRM":"Organizza i contatti e gestisci le prossime conversazioni.","Team":"Monitora la tua rete commerciale.","Supervisore":"Segui l’avanzamento verso il tuo obiettivo PV.","Calendario":"Organizza appuntamenti e attività quotidiane.","Contabilità":"Tieni sotto controllo ricavi, costi e margini.","Sales AI":"Pianifica le prossime azioni con il tuo assistente commerciale.","Statistiche":"Esamina i risultati del tuo business."};
function navButton(n){const b=button("",()=>{if(page!==n){page=n;window.scrollTo(0,0);render()}else{nav.classList.remove("expanded");nav.querySelector(".other-pages")?.setAttribute("aria-expanded","false");window.scrollTo(0,0)}},n===page?"active":"");b.setAttribute("aria-current",n===page?"page":"false");add(b,uiIcon(n),el("span",n==="CRM"?"Clienti":n==="Dashboard"?"Oggi":n==="Sales AI"?"Assistente":n==="Calendario"?"Agenda":n==="Supervisore"?"Obiettivo":n==="Contabilità"?"Finanze":n));return b}
function pageHead(){const h=el("div",undefined,"page-head");add(h,el("div","FIRENZE  ·  "+new Date().toLocaleDateString("it-IT",{day:"numeric",month:"long",year:"numeric",timeZone:"Europe/Rome"}),"eyebrow"),el("h1",sectionNames[page]||page),el("p",pageDescriptions[page]||""));return h}
const themeButton=document.querySelector("#theme");function setTheme(t){document.documentElement.dataset.theme=t;document.querySelector('meta[name="theme-color"]').content=t==="dark"?"#0a1427":"#e6f2fd";themeButton.replaceChildren(uiIcon(t==="dark"?"sun":"moon"));themeButton.title=t==="dark"?"Tema chiaro":"Tema scuro";themeButton.setAttribute("aria-label",themeButton.title);try{localStorage.setItem("hm-theme",t)}catch{}}let preferred="light";try{preferred=localStorage.getItem("hm-theme")==="dark"?"dark":"light"}catch{}setTheme(preferred);themeButton.onclick=()=>setTheme(document.documentElement.dataset.theme==="dark"?"light":"dark");

const schemas={
activities:[["contact_id","Contatto","contacts",true],["activity_type","Conversazione o obiezione","text",true],["occurred_at","Data","datetime-local",true],["notes","Sintesi pertinente • niente dati sanitari"]],
rc_stock:[["day","Data","date",true],["kind","Movimento",["Carico","Scarico extra"],true],["product_id","Prodotto","products",true],["quantity","Quantità","number",true]],
rc_cash:[["day","Data","date",true],["kind","Direzione",["Entrata","Uscita"],true],["amount","Importo €","number",true],["description","Causale"]],
rc_tests:[["day","Data","date",true],["title","Ipotesi","text",true],["a","Variante A"],["b","Variante B"],["na","Campione A","number"],["nb","Campione B","number"],["ya","Risposte A","number"],["yb","Risposte B","number"],["decision","Conclusione e prossimo test"]],
rc_content:[["day","Data","date",true],["title","Codice contenuto","text",true],["channel","Canale"],["reach","Copertura","number"],["requests","Richieste","number"],["qualified","Qualificati","number"],["proposals","Proposte","number"],["minutes","Minuti impiegati","number"]],
rc_kb:[["product_id","Prodotto","products",true],["day","Verifica","date",true],["url","Fonte ufficiale","url",true],["pack","Formato e categoria"],["ingredients","Ingredienti"],["allergens","Allergeni"],["use","Uso"],["warning","Avvertenze"],["duration","Durata verificata"],["extra","Costi accessori unitari","number"]],
contacts:[["name","Nome","text",true],["email","Email","email"],["phone","Telefono"],...extra,["consent","Consenso contatto","checkbox"],["next_followup","Prossimo follow-up","datetime-local"]],
team_members:[["name","Nome", "text",true],["level","Livello"],["joined_on","Data ingresso","date"],["active","Attivo","checkbox"]],
volume_entries:[["volume_date","Data","date",true],["external_ref","Riferimento univoco","text",true],["pv","PV","number",true],["free_pv","PV liberi","number"],["category","Categoria",["personal","team"]],["confirmed","Verificato su MyHerbalife","checkbox"]],
events:[["title","Titolo","text",true],["starts_at","Inizio","datetime-local",true],["ends_at","Fine","datetime-local",true],["kind","Tipo"]],
tasks:[["title","Attività","text",true],["due_at","Scadenza","datetime-local"],["duration_minutes","Minuti","number"],["category","Categoria"]],
products:[["sku","Codice","text",true],["name","Prodotto","text",true],["pv","PV","number"],["cost","Costo €","number"],["price","Prezzo €","number"]],
orders:[["contact_id","Cliente","contacts"],["order_date","Data ordine","date",true],["status","Stato",["draft","confirmed","paid","cancelled","refunded"]],["external_ref","Riferimento"],["channel","Canale"],["content_ref","ID contenuto"]],
order_items:[["order_id","Ordine","orders",true],["product_id","Prodotto","products"],["quantity","Quantità","number",true],["unit_price","Prezzo unitario","number",true],["unit_cost","Costo unitario","number",true],["unit_pv","PV unitari","number"]],
expenses:[["expense_date","Data","date",true],["category","Categoria","text",true],["amount","Importo €","number",true],["description","Descrizione"]]};
function exportCsv(name,rows){if(!rows.length)return;const keys=Object.keys(rows[0]);const safe=v=>'"'+String(v??"").replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"';const a=el("a");a.href=window.URL.createObjectURL(new Blob([keys.map(safe).join(",")+"\n"+rows.map(r=>keys.map(k=>safe(r[k])).join(",")).join("\n")],{type:"text/csv"}));a.download=name+".csv";a.click();window.URL.revokeObjectURL(a.href)}
function editor(table,title,rows,initial=null){const section=el("section");const head=el("div",undefined,"row");add(head,el("h2",title),button("CSV",()=>exportCsv(table,rows)));section.append(head);const list=el("div",undefined,"list");function form(row={}){const f=el("form");const controls=[];for(const [k,l,t="text",required=false] of schemas[table]){let input;if(Array.isArray(t)||["contacts","orders","products"].includes(t)){input=el("select");input.append(new Option("—",""));for(const v of Array.isArray(t)?t:(cache[t]||[])){input.append(new Option(typeof v==="string"?v:v.name||v.external_ref||v.order_date+" · "+v.id.slice(0,8),typeof v==="string"?v:v.id))}}else{input=el("input");input.type=t;if(t==="number")input.step=k==="quantity"||k==="duration_minutes"?"1":"0.01"}if(t==="number"){input.min=k==="quantity"?1:0;if(["na","nb","ya","yb","reach","requests","qualified","proposals"].includes(k))input.step=1}input.required=required;let v=row[k];if(t==="checkbox")input.checked=v??(k==="active");else if(v!=null){input.value=t==="datetime-local"?new Date(new Date(v).getTime()-new Date(v).getTimezoneOffset()*60000).toISOString().slice(0,16):v}else if(t==="date"&&required&&!row.id||["expense_date","order_date","volume_date"].includes(k)&&!row.id)input.value=today();if(Array.isArray(t)&&!input.value)input.value=t[0];const lab=el("label",l);input.id="field-"+crypto.randomUUID();lab.htmlFor=input.id;if(k==="phone")input.type="tel";add(f,lab,input);controls.push([k,t,input])}const save=el("button","Salva","primary");save.type="submit";add(f,save,button("Annulla",()=>initial?f.reset():f.remove()));f.onsubmit=async e=>{e.preventDefault();save.disabled=true;try{let data={};for(const [k,t,x] of controls){if(t==="checkbox")data[k]=x.checked;else if(x.value!=="")data[k]=t==="number"?Number(x.value):t==="datetime-local"?new Date(x.value).toISOString():x.value;else if(row.id)data[k]=null}if(table==="contacts"){pack(data,row,rows);data.consent_at=data.consent?(row.consent_at||new Date().toISOString()):null}if(table==="orders"){const a=parse(row);data.notes="RC1 "+JSON.stringify({...a,original:a.original??row.notes??"",channel:data.channel,content_ref:data.content_ref});delete data.channel;delete data.content_ref}if(table==="rc_tests"&&(data.ya>data.na||data.yb>data.nb))throw Error("Risposte superiori al campione");await db(table,row.id?"PATCH":"POST",data,row.id);await render()}catch(e){error(e,f)}finally{save.disabled=false}};return f}if(initial)return form(initial);section.append(button("+ Aggiungi",()=>section.insertBefore(form(),list),"primary"));section.append(list);const search=el("input");search.placeholder="Cerca in "+title.toLowerCase();search.setAttribute("aria-label","Cerca in "+title);section.insertBefore(search,list);search.oninput=()=>{for(const a of list.querySelectorAll("article"))a.hidden=!a.textContent.toLowerCase().includes(search.value.toLowerCase());};if(!rows.length)list.append(el("p","Nessun dato registrato."));for(const row of rows){let a=el("article");const h=el("div",undefined,"row");add(h,el("strong",row.name||row.title||row.external_ref||row.category||row.order_date||row.id.slice(0,8)),button("Modifica",()=>a.append(form(row))),button("Elimina",async()=>{if(confirm("Eliminare il record?"))try{await db(table,"DELETE",undefined,row.id);await render()}catch(e){error(e,a)}}));a.append(h);if(table==="contacts"){const r=rank(row,today());a.append(el("p",r.score+" / 100 • "+r.label+" • "+r.why),el("small",r.ok?"Verificare pertinenza prima di ogni contatto":"Sospeso • verifica interna"));const hist=el("details");add(hist,el("summary","Storico modifiche"),el("p",(parse(row).changes||[]).map(x=>x[0].slice(0,10)+" "+x[1]+" · "+x[3].join(", ")).join(" / ")||"Nessuna modifica dal nuovo pannello"));a.append(hist)}const fields=el("div",undefined,"record-fields");for(const [k,l,t] of schemas[table])if(row[k]!=null&&row[k]!==""){const cell=el("div",undefined,"record-field");let value=row[k];if(t==="checkbox")value=value?"Sì":"No";else if(t==="datetime-local")value=new Date(value).toLocaleString("it-IT");else if(["contacts","orders","products"].includes(t)){const found=cache[t]?.find(x=>x.id===value);value=found?.name||found?.external_ref||found?.order_date||String(value).slice(0,8)}add(cell,el("small",l),el("span",String(value)));fields.append(cell)}a.append(fields);if(table==="tasks"&&!row.completed_at)a.append(button("Completa",async()=>{try{await db(table,"PATCH",{completed_at:new Date().toISOString()},row.id);await render()}catch(e){error(e,a)}}));list.append(a)}return section}
logout.replaceChildren(uiIcon('exit'),el('span','Esci'))
logout.title='Esci'
const headerDate=document.querySelector('#localday')
if(headerDate)headerDate.textContent=new Date().toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long',timeZone:'Europe/Rome'})
const pane=document.querySelector('.aurora')
if(pane&&window.matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){
 let nextFrame=0
 document.addEventListener('pointermove',ev=>{
  if(nextFrame)return
  nextFrame=requestAnimationFrame(()=>{nextFrame=0;pane.style.setProperty('--dx',(ev.clientX/innerWidth-.5)*36+'px');pane.style.setProperty('--dy',(ev.clientY/innerHeight-.5)*24+'px')})
 },{passive:true})
}
function renderMenu(){
 const extraBtn=button("",()=>{nav.classList.toggle("expanded");extraBtn.setAttribute("aria-expanded",String(nav.classList.contains("expanded")))},"other-pages")
 const dots=el("span","•••");add(extraBtn,dots,el("span","Altro"))
 nav.classList.remove("expanded");extraBtn.setAttribute("aria-expanded","false")
 const nodes=modules.map(navButton)
 if(modules.indexOf(page)>3)extraBtn.classList.add("active")
 nav.replaceChildren(...nodes.slice(0,4),extraBtn,...nodes.slice(4))
}
async function reelMessages(){
 const frame=el('div',undefined,'reply-hub')
 const wa=el('section',undefined,'card wa-start'),inbox=el('section',undefined,'card dm-start')
 const label=el('span','WhatsApp Business','reply-brand')
 const txt=el('p','Caricamento del testo…','wa-text');txt.tabIndex=0
 const copy=button('Copia messaggio',async()=>{
   try{await navigator.clipboard.writeText(txt.textContent);copy.textContent='Copiato ✓';hint.textContent='Ora incollalo nel messaggio di benvenuto di WhatsApp Business.'}
   catch{const range=document.createRange();range.selectNodeContents(txt);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);hint.textContent='Testo selezionato. Scegli Copia nel menu del telefono.'}
 },'primary')
 copy.disabled=true
 const hint=el('p','Il pulsante copia il testo. L’attivazione avviene sul telefono.','copy-hint');hint.setAttribute('role','status')
 const guide=el('a','Guida WhatsApp ↗');guide.href='https://faq.whatsapp.com/501866148528310/';guide.target='_blank';guide.rel='noopener noreferrer'
 const instructions=el('ol')
 for(const step of ['Apri WhatsApp Business sul telefono e vai in Strumenti → Messaggio di benvenuto.','Attiva l’invio e incolla il testo qui sopra.','In Destinatari scegli “Tutti quelli non in rubrica” e salva.'])instructions.append(el('li',step))
 add(wa,label,el('h2','Mystery Box'),txt,copy,hint,instructions,el('p','Il saluto parte al primo messaggio o dopo 14 giorni di inattività. Il telefono deve essere connesso a Internet.','copy-hint'),guide)
 const series=[{"sku":"511K","word":"GEL","source":"https://www.herbalife.com/it-it/u/products/hl-skin-gel-detergente-levigante-147ml-511k"},{"sku":"1433","word":"SHAKER","source":"https://www.herbalife.com/it-it/u/products/herbalife24-hydrate-arancia-20-x-5-3g-1433"},{"sku":"1466","word":"SPORT","source":"https://www.herbalife.com/it-it/u/products/herbalife24-cr7-drive-bacche-di-acai-540g-1466"},{"sku":"1467","word":"BORSA","source":"https://www.herbalife.com/it-it/u/products/herbalife24-cr7-drive-bacche-di-acai-10-x-27g-1467"},{"sku":"508K","word":"SIERO","source":"https://www.herbalife.com/it-it/u/products/hl-skin-siero-niacinamide-10-30ml-508k"},{"sku":"514K","word":"MANI","source":"https://www.herbalife.com/it-it/u/products/hl-skin-lozione-nutriente-per-mani-corpo-147ml-514k"},{"sku":"538K","word":"GIORNO","source":"https://www.herbalife.com/it-it/u/products/hl-skin-crema-giorno-radiance-spf-30-50ml-538k"},{"sku":"402K","word":"FRAGOLA","source":"https://www.herbalife.com/it-it/u/products/herbalife24-prolong-energy-gel-fragola-10-bustine-402k"}].concat(dailyPicks.map(p=>({word:p.quiz[4],source:p.source,sku:p.sku})))
 const activity=cache.activities.filter(a=>/^(Instagram|Messenger) · [A-Z]{3,15}$/.test(a.activity_type))
 const people=new Set(activity.map(a=>a.contact_id))
 const pending=activity.filter(a=>/invio da verificare/i.test(a.notes||'')).length
 const recent=el('div',undefined,'dm-recent')
 const find=el('input',undefined,'search-people');find.type='search';find.placeholder='Cerca una parola o un prodotto';find.setAttribute('aria-label',find.placeholder)
 const list=el('div',undefined,'dm-codes')
 function refresh(){
  list.replaceChildren()
  for(const entry of series){
   const {word,source,sku}=entry
   const product=cache.products.find(p=>p.sku===sku&&p.active)
   if(!product||!fold(word+' '+product.name+' '+sku).includes(fold(find.value)))continue
   const link=el('a',undefined,'dm-code');link.href=source;link.target='_blank';link.rel='noopener noreferrer'
   add(link,el('strong',word),el('span',product.name),el('span','↗'));list.append(link)
  }
  if(!list.children.length)list.append(el('p','Nessuna scheda trovata.'))
 }
 find.oninput=refresh
 add(inbox,el('span','Instagram e Messenger','reply-brand'),el('h2','Richieste dai Reel'),el('p','Il controllo è orario. Ogni parola apre la scheda italiana inviata in risposta.','copy-hint'),recent,el('h3','Schede prodotto'),find,list)
 add(recent,el('strong',people.size+' contatti'),el('span',activity.length+' richieste · '+pending+' da verificare'))
 for(const item of activity.slice(0,4)){
  const c=cache.contacts.find(c=>c.id===item.contact_id)
  recent.append(el('p',item.activity_type+' · '+(c?.name||'Cliente')+' · '+(/^Scheda inviata/.test(item.notes||'')?'Inviata':'Da verificare')))
 }
 const back=button('‹ Clienti',()=>{location.hash='clienti'})
 add(frame,wa,inbox);add(root,back,frame);refresh()
 try{
  const [tpl]=await request('/rest/v1/channel_templates?slug=eq.mystery-box&select=body&limit=1')
  if(!tpl?.body)throw Error()
  txt.textContent=tpl.body;copy.disabled=false
 }catch{txt.textContent='Testo non disponibile. Riapri la pagina per riprovare.'}
}
function clients(){
 const people=priorities(cache,today())
 const shell=el("div",undefined,"people-shell")
 const toolbar=el("div",undefined,"people-top"),panel=el("div",undefined,"people-grid"),book=el("section",undefined,"directory"),detail=el("section",undefined,"person")
 const formHolder=el("div",undefined,"form-holder")
 const search=el("input",undefined,"search-people");search.type="search";search.placeholder="Nome, numero o prodotto";search.setAttribute("aria-label","Cerca nei clienti")
 const list=el("div",undefined,"people-list"),tabs=el("div",undefined,"people-tabs")
 const dt=x=>new Date(x).toLocaleDateString("it-IT",{day:"numeric",month:"short",year:"numeric",timeZone:"Europe/Rome"})
 const openForm=(table,initial={})=>{
  const form=editor(table,"",cache[table],initial)
  if(table==="contacts"){
   const advanced=el("details",undefined,"history")
   advanced.append(el("summary","Dettagli commerciali e preferenze"))
   const basics=new Set(["Nome","Email","Telefono","Fase commerciale","Esigenza espressa","Prodotti richiesti","Prova, canale e finalità del consenso","Consenso contatto","Prossimo follow-up","Azione concordata","Silenzio • sospendi"])
   for(const label of Array.from(form.querySelectorAll("label"))){
    const field=label.nextElementSibling
    if(field&&!basics.has(label.textContent)){field.oninvalid=()=>{advanced.open=true};advanced.append(label,field)}
   }
   form.insertBefore(advanced,form.querySelector('button[type="submit"]'))
  }
  const close=()=>{formHolder.replaceChildren();panel.hidden=false;toolbar.hidden=false}
  panel.hidden=true;toolbar.hidden=true
  const heading=el("div",undefined,"row")
  add(heading,button("‹ Indietro",close),el("h2",table==="activities"?"Conversazione":initial.id?"Modifica cliente":"Nuovo cliente"))
  form.addEventListener("reset",close)
  formHolder.replaceChildren(heading,form);window.scrollTo(0,0)
 }
 const heading=el("div")
 add(heading,el("h1","Clienti"),el("small",people.length+" schede · "+people.filter(x=>x.late).length+" in agenda"))
 const replies=button("DM",()=>{location.hash="messaggi"},"dm-open");replies.setAttribute("aria-label","Messaggi e WhatsApp");replies.title="Messaggi e WhatsApp"
 add(toolbar,heading,replies,button("+ Nuovo",()=>openForm("contacts"),"primary"))
 const chip=(text,cls)=>el("span",text,"status-pill "+cls)
 function avatar(c){
  const n=c.name.trim().split(/\s+/)
  return el("span",(n[0].slice(0,1)+(n.length>1?n.at(-1)[0]:"")).toUpperCase(),"monogram shade-"+(c.name.codePointAt(0)%4))
 }
 let picked=null,filter=0
 const mobile=()=>window.matchMedia("(max-width:740px)").matches
 function view(x){
  detail.replaceChildren()
  if(!x){detail.append(el("p","Seleziona un cliente per leggere la sua scheda."));return}
  const c=x.c,head=el("div",undefined,"person-head"),identity=el("div"),buttons=el("div",undefined,"person-actions")
  add(identity,el("h2",c.name),el("small",c.step||"Nuovo contatto"))
  add(head,avatar(c),identity)
  const back=button("‹ Clienti",()=>{panel.classList.remove("reading");toolbar.hidden=false;window.scrollTo(0,0)},"people-back")
  add(buttons,button("Modifica",()=>openForm("contacts",c)),button("+ Conversazione",()=>openForm("activities",{contact_id:c.id,occurred_at:new Date().toISOString()}),"primary"))
  add(detail,back,head,buttons)
  const note=el("div",undefined,"next-action")
  add(note,add(el("strong"),uiIcon("Sales AI"),el("span","Prossimo passo")),el("p",x.suggestion),el("small",x.safe?"Verifica la finalità prima di scrivere.":"Nessun invio automatico."))
  detail.append(note)
  function info(label,value){if(!value)return;detail.append(add(el("div",undefined,"info-pair"),el("small",label),el("span",value)))}
  info("Telefono",c.phone);info("Email",c.email);info("Provenienza",c.source);info("Prodotto richiesto",c.requested);info("Esigenza",c.interest);info("Preferenze",c.preferences)
  info("Consenso",x.safe?"Documentato":x.blocked?"Contatto sospeso":"Da verificare")
  info("Prossimo contatto",c.next_followup?new Date(c.next_followup).toLocaleString("it-IT",{dateStyle:"medium",timeStyle:"short",timeZone:"Europe/Rome"}):null)
  info("Riordino previsto",c.reorder_on?dt(c.reorder_on):null);info("Note",parse(c).original??(!c.notes?.startsWith("RC1 ")?c.notes:null))
  const personal=el("details",undefined,"history");personal.append(el("summary","Ordini pagati · "+x.ledger.length+"  /  "+(x.total===null?"Da completare":money(x.total))))
  for(const order of x.ledger)personal.append(el("p",dt(order.order_date)+" · "+(order.total===null?"Righe mancanti":money(order.total))+" · "+order.items.map(i=>i.quantity+" × "+(cache.products.find(p=>p.id===i.product_id)?.name||"Prodotto")).join(", ")))
  if(!x.ledger.length)personal.append(el("p","Nessun ordine pagato."))
  detail.append(personal)
  detail.append(el("h3","Conversazioni"))
  if(!x.actions.length)detail.append(el("p","Nessuna conversazione registrata."))
  for(const a of x.actions)detail.append(add(el("div",undefined,"timeline-entry"),el("small",dt(a.occurred_at)),el("strong",a.activity_type),el("p",a.notes||""),button("Modifica",()=>openForm("activities",a))))
  if(x.review&&c.review_on)detail.append(el("p","Controlla la conservazione dei dati dal "+dt(c.review_on)))
 }
 function draw(){
  list.replaceChildren()
  const t=fold(search.value),num=search.value.replace(/\D/g,"")
  const visible=people.filter(x=>!filter||filter===1&&x.late||filter===2&&!x.safe).filter(({c})=>fold([c.name,c.phone,c.email,c.step,c.requested,c.source,c.interest].filter(Boolean).join(" ")).includes(t)||(num.length>2&&(c.phone||"").replace(/\D/g,"").includes(num)))
  if(!visible.includes(picked))picked=visible[0]
  for(const x of visible){
   const b=button("",()=>{picked=x;draw();panel.classList.add("reading");if(mobile()){window.scrollTo(0,0)}},"person-row")
   const mini=el("span",undefined,"identity")
   add(mini,el("strong",x.c.name),el("small",x.c.requested||x.c.step||"Nuovo"))
   add(b,avatar(x.c),mini,chip(x.late?"In agenda":x.safe?"Attivo":x.blocked?"In pausa":"Verifica",x.safe?"positive":"muted"))
   b.setAttribute("aria-pressed",String(x===picked));list.append(b)
  }
  if(!visible.length)list.append(el("p",people.length?"Nessun cliente per questo filtro.":"Inizia aggiungendo un cliente.","blank"))
  view(picked)
  Array.from(tabs.children).forEach((b,i)=>b.setAttribute("aria-pressed",String(filter===i)))
 }
 for(const [i,title] of ["Tutti","In agenda","Da verificare"].entries())tabs.append(button(title,()=>{filter=i;draw()}))
 search.oninput=draw
 const find=el("div",undefined,"search-bar");add(find,uiIcon("search"),search);add(book,find,tabs,list);add(panel,book,detail)
 const more=el("details",undefined,"history manage")
 more.append(el("summary","Gestione avanzata ed esportazioni"))
 more.ontoggle=()=>{if(more.open&&more.children.length===1)add(more,editor("contacts","Tutte le schede",cache.contacts),editor("activities","Conversazioni",cache.activities))}
 add(shell,toolbar,formHolder,panel,more);root.replaceChildren(shell);draw()
}

function metrics(){const g=cache.goals[0]||{},valid=cache.volume_entries.filter(v=>v.confirmed&&v.volume_date>=g.start_date&&v.volume_date<=g.end_date),pv=valid.reduce((s,v)=>s+Number(v.pv),0),free=valid.reduce((s,v)=>s+Number(v.free_pv),0),paid=new Set(cache.orders.filter(o=>o.status==="paid").map(o=>o.id)),items=cache.order_items.filter(i=>paid.has(i.order_id)),revenue=items.reduce((s,i)=>s+i.quantity*i.unit_price,0),cost=items.reduce((s,i)=>s+i.quantity*i.unit_cost,0),expenses=cache.expenses.reduce((s,i)=>s+Number(i.amount),0);return {pv,free,revenue,cost,expenses,profit:revenue-cost-expenses,clients:cache.contacts.filter(c=>c.stage==="customer").length,team:cache.team_members.filter(t=>t.active).length,paid:paid.size,g}}
function cards(values){const grid=el("div",undefined,"grid");for(const [k,v] of values){const c=el("div",undefined,"card");const glyph=el("span",undefined,"metric-icon");glyph.append(uiIcon(k==="Clienti"?"CRM":k==="Team"?"Team":k==="Ordini pagati"?"Dashboard":"Contabilità"));add(c,glyph,el("span",k,"metric-label"),el("div",String(v),"metric"));grid.append(c)}return grid}
function tracker(m){const c=el("div",undefined,"card hero"),target=Number(m.g.target_pv||4000),p=el("div",undefined,"progress"),i=el("i");i.style.width=Math.max(0,Math.min(100,m.pv/target*100))+"%";p.append(i);add(c,el("div","ROAD TO SUPERVISOR","eyebrow"),el("h2",m.pv+" / "+target+" PV"),p,el("p","PV liberi: "+m.free+" / "+(m.g.target_free_pv??1000)+" · Scadenza: "+(m.g.end_date||"2027-02-28")),el("small","Volume confermato nel periodo; condizioni di qualifica da verificare. Nessuna garanzia di qualifica."));return c}
function coach(m){
const c=el("section",undefined,"card coach-card");const head=el("div",undefined,"row"),status=el("small","Analisi privata","coach-status");
add(head,el("h2","Chiedi al gestionale"),status);add(c,head,el("p","Scegli una domanda oppure scrivi il nome di un prodotto o il suo codice."));
const suggestions=el("div",undefined,"coach-prompts");const q=el("textarea");q.maxLength=2000;q.placeholder="Chi ha una scadenza oggi? Oppure chiedi il margine di un prodotto con il codice.";q.setAttribute("aria-label","Domanda per Sales Director");
const out=el("div",undefined,"coach-thread"),notice=el("small","");const actionBox=el("div",undefined,"coach-actions");
function addMessage(role,value){const message=el("article",undefined,"coach-message "+role);add(message,el("small",role==="user"?"Tu":"Sales Director"),el("p",value,"coach-text"));out.append(message);return message}
const recent=[...(cache.agent_messages||[])].sort((a,b)=>a.created_at.localeCompare(b.created_at)).slice(-8);for(const r of recent)if(r.role==="user"||r.role==="assistant")addMessage(r.role,r.content);
async function ask(question){const value=question.trim();if(!value||send.disabled)return;send.disabled=true;q.disabled=true;q.value="";actionBox.replaceChildren();notice.textContent="Analisi in corso…";addMessage("user",value);try{
const direct=answerLocal(value,cache,today())
if(direct){status.textContent="Analisi sul dispositivo";notice.textContent="Risposta privata basata sulle schede sincronizzate. Non viene salvata in chat.";const answer=addMessage("assistant",direct);answer.scrollIntoView?.({block:"center"});return}
if(session?.expires_at&&session.expires_at*1000<Date.now()+60000)await refreshSession();const r=await fetch("/api/coach",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+session.access_token},body:JSON.stringify({question:value})});const j=await r.json();if(!r.ok)throw Error(j.error);status.textContent=j.mode==="generative"?"Modello generativo attivo":"Analisi locale · 0 €";notice.textContent=j.notice||"Risposta basata sul contesto del progetto.";addMessage("assistant",j.answer);
try{let sid=cache.agent_sessions[0]?.id;if(!sid){const s=await db("agent_sessions","POST",{});sid=s[0].id;cache.agent_sessions=s}const saved=await db("agent_messages","POST",[{session_id:sid,role:"user",content:value},{session_id:sid,role:"assistant",content:j.answer}]);cache.agent_messages=[...(cache.agent_messages||[]),...saved]}catch(e){notice.textContent+=" · Cronologia non salvata."}
const tasks=Array.isArray(j.actions)?j.actions.filter(a=>typeof a.title==="string"&&Number.isInteger(a.minutes)&&a.minutes>0):[];
if(tasks.length){const title=el("strong","Attività suggerite");actionBox.append(title);for(const t of tasks)add(actionBox,el("p",t.minutes+" min — "+t.title));const apply=button("Aggiungi alla mia agenda",async()=>{apply.disabled=true;try{const d=today();const existing=await db("tasks");const names=new Set(existing.filter(t=>t.due_at&&new Date(t.due_at).toLocaleDateString("sv-SE",{timeZone:"Europe/Rome"})===d).map(t=>t.title));let remaining=Math.max(0,Number(cache.profiles[0]?.daily_minutes??120)-existing.filter(t=>t.due_at&&new Date(t.due_at).toLocaleDateString("sv-SE",{timeZone:"Europe/Rome"})===d).reduce((s,t)=>s+Number(t.duration_minutes||0),0));const rows=[];for(const t of tasks){if(names.has(t.title)||t.minutes>remaining)continue;remaining-=t.minutes;names.add(t.title);rows.push({title:t.title,duration_minutes:t.minutes,category:"sales_coach",due_at:d+"T12:00:00Z"})}if(rows.length){await db("tasks","POST",rows);apply.textContent=rows.length+" attività aggiunte"}else apply.textContent="Nessuna nuova attività compatibile"}catch(e){error(e,actionBox);apply.disabled=false}},"primary");actionBox.append(apply)}
}catch(e){notice.textContent=e.message||"Analisi non disponibile";q.value=value}finally{send.disabled=false;q.disabled=false}}
const send=button("Analizza e rispondi",()=>ask(q.value),"primary");
for(const [label,prompt] of [["Riordini","Chi è in scadenza per un riordino?"],["Priorità clienti","Chi devo ricontrollare oggi?"],["Consensi","Quali schede devo verificare per il consenso?"],["Prezzo e margine","Prezzo e margine 511K"],["Confronta margini","Quali prodotti hanno i margini più alti?"],["Piano di oggi","Preparami un piano operativo per oggi in base ai dati"],["Obiettivo PV","Quanto mi manca per diventare Supervisore e che ritmo PV serve?"],["Trova clienti","Analizza la mia pipeline e proponi strategie per acquisire clienti"],["Margini e costi","Analizza i miei ricavi, costi e margini"],["Contenuti social","Proponi una strategia social per trovare clienti"],["Sviluppo team","Come sviluppo il team in maniera sostenibile?"]])suggestions.append(button(label,()=>ask(prompt)));
const privacy=el("small","Non inserire nomi, email, numeri di telefono o dati sanitari dei clienti. Se attivato, il modello esterno riceve la domanda e indicatori aggregati.");
add(c,suggestions,out,q,send,notice,actionBox,privacy);return c}

const sectionNames={"Dashboard":"Oggi","Calendario":"Agenda","Contabilità":"Finanze","Sales AI":"Assistente","Supervisore":"Obiettivo"}
let renderVersion=0;async function render(){const version=++renderVersion;root.replaceChildren(el("div","Caricamento…","loading"));try{const tables=["profiles","goals","agent_sessions","agent_messages","retail_records",...Object.keys(schemas).filter(t=>!kinds.includes(t))];const vals=await Promise.all(tables.map(t=>db(t)));if(version!==renderVersion||!session)return;cache=Object.fromEntries(tables.map((t,i)=>[t,vals[i]]));Object.assign(cache,extract(cache.retail_records));delete cache.retail_records;root.dataset.view=page;const m=metrics();if(routes.has(location.hash)&&routes.get(location.hash)!==page)history.replaceState(null,"",location.pathname);renderMenu();root.replaceChildren(pageHead());if(page==="Messaggi"){await reelMessages();return}if(page==="CRM"){clients();return}catalogue();retailView();if(page==="Dashboard"||page==="Statistiche"){add(root,tracker(m),cards([["Clienti",m.clients],["Team",m.team],["Ricavi",money(m.revenue)],["Risultato stimato",money(m.profit)],["Ordini pagati",m.paid],["Spese",money(m.expenses)]]));if(page==="Dashboard")add(root,overviewColumns(dailyOverview(),followups()),monthChart(),coach(m));else add(root,monthChart(),overviewColumns(weeklyPlan(m),funnel()),el("p","Risultato stimato prima delle imposte; i resi parziali e i tributi non sono ancora modellati."))}if(page==="Supervisore"){add(root,tracker(m),goalSettings(m),weeklyPlan(m),volumeImport(),editor("volume_entries","Registro PV",cache.volume_entries))}if(page==="Team")root.append(editor("team_members","Distributori",cache.team_members));if(page==="Calendario"){reelPlan();root.append(calendarTools());add(root,editor("events","Appuntamenti",cache.events),editor("tasks","Attività",cache.tasks));root.append(el("p","Esporta gli eventi in formato ICS per importarli in Calendario Apple. Sincronizzazione diretta non attiva."))}if(page==="Contabilità"){for(const [t,n] of [["orders","Ordini"],["order_items","Righe ordine"],["expenses","Spese"],["products","Catalogo"]]){const e=editor(t,n,cache[t]);if(t==="products")root.append(add(el("details",undefined,"card"),el("summary","Gestisci il catalogo · "+cache.products.length),e));else root.append(e)}}if(page==="Sales AI")root.append(overviewColumns(coach(m),conversationHistory()))}catch(e){if(version!==renderVersion||!session)return;root.replaceChildren();error(e);root.append(button("Riprova",render))}}


function overviewColumns(...items){const wrap=el("div",undefined,"overview-columns");wrap.append(...items);return wrap}
function dailyOverview(){const c=el("section",undefined,"card daily-card");const rows=cache.tasks.filter(t=>t.due_at&&new Date(t.due_at).toLocaleDateString("sv-SE",{timeZone:"Europe/Rome"})===today());const done=rows.filter(t=>t.completed_at).length;const minutes=rows.reduce((s,t)=>s+Number(t.duration_minutes||0),0);const h=el("div",undefined,"row");add(h,el("h2","Il tuo piano di oggi"),button("Apri agenda",()=>{page="Calendario";window.scrollTo(0,0);render()}));c.append(h);const progress=el("div",undefined,"progress"),bar=el("i");bar.style.width=(rows.length?done/rows.length*100:0)+"%";progress.append(bar);add(c,el("p",done+" / "+rows.length+" attività completate · "+minutes+" min pianificati"),progress);if(!rows.length)c.append(el("small","Apri l’agenda per creare la routine."));for(const t of rows.slice(0,5)){const line=el("div",undefined,"task-line");add(line,el("span",t.title),el("small",t.completed_at?"Completata":(t.duration_minutes||0)+" min"));c.append(line)}return c}
function monthChart(){const c=el("section",undefined,"card chart-card");const [year,mon]=today().slice(0,7).split("-").map(Number);let keys=[];for(let i=5;i>=0;i--)keys.push(new Date(Date.UTC(year,mon-1-i,1)).toISOString().slice(0,7));const series=keys.map(key=>({key,rev:0,cost:0}));const index=new Map(series.map(s=>[s.key,s]));const paid=new Map(cache.orders.filter(o=>o.status==="paid").map(o=>[o.id,o]));for(const item of cache.order_items){const order=paid.get(item.order_id);if(!order)continue;const s=index.get(String(order.order_date).slice(0,7));if(s){s.rev+=Number(item.quantity)*Number(item.unit_price);s.cost+=Number(item.quantity)*Number(item.unit_cost)}}for(const ex of cache.expenses){const s=index.get(String(ex.expense_date).slice(0,7));if(s)s.cost+=Number(ex.amount)}const max=Math.max(1,...series.flatMap(s=>[s.rev,s.cost]));add(c,el("h2","Andamento ultimi 6 mesi"),el("p","Ricavi ordini pagati per data ordine, costi e spese registrati."));const legend=el("div",undefined,"chart-legend");add(legend,el("span","● Ricavi","legend-revenue"),el("span","● Costi e spese","legend-cost"));c.append(legend);for(const s of series){const row=el("div",undefined,"chart-row"),label=new Intl.DateTimeFormat("it-IT",{month:"short",year:"2-digit",timeZone:"UTC"}).format(new Date(s.key+"-01T00:00:00Z"));const bars=el("div",undefined,"chart-bars");for(const [v,cls] of [[s.rev,"revenue"],[s.cost,"cost"]]){const track=el("div",undefined,"chart-track"),fill=el("div",undefined,"chart-fill "+cls);fill.style.width=Math.max(0,v/max*100)+"%";track.setAttribute("aria-label",cls==="revenue"?"Ricavi "+money(v):"Costi e spese "+money(v));track.append(fill);bars.append(track)}const nums=el("div",undefined,"chart-numbers");add(nums,el("small",money(s.rev)),el("small",money(s.cost)));add(row,el("small",label),bars,nums);c.append(row)}return c}

function calendarTools(){const c=el("section",undefined,"card");const esc=s=>String(s??"").replaceAll("\\","\\\\").replace(/\r?\n/g,"\\n").replaceAll(",","\\,").replaceAll(";","\\;");const stamp=s=>new Date(s).toISOString().replace(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z");const download=()=>{const lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//H Manager//IT","CALSCALE:GREGORIAN"];for(const e of cache.events){lines.push("BEGIN:VEVENT","UID:"+e.id+"@h-manager","DTSTAMP:"+stamp(e.created_at),"DTSTART:"+stamp(e.starts_at),"DTEND:"+stamp(e.ends_at),"SUMMARY:"+esc(e.title),"END:VEVENT")}lines.push("END:VCALENDAR");const a=el("a");a.href=window.URL.createObjectURL(new Blob([lines.join("\r\n")+"\r\n"],{type:"text/calendar;charset=utf-8"}));a.download="herbalife-calendario.ics";a.click();setTimeout(()=>window.URL.revokeObjectURL(a.href),1000)};add(c,el("h2","Routine giornaliera"),el("p","120 minuti · 30 acquisizione, 30 presentazioni, 20 social, 25 follow-up, 15 analisi"),button("Esporta calendario Apple (.ics)",download),button("Crea attività di oggi",async()=>{try{const d=today();const plan=[["Acquisizione",30],["Presentazioni",30],["Social",20],["Follow-up",25],["Analisi",15]];const existing=new Set(cache.tasks.filter(t=>t.category==="routine"&&t.due_at&&new Date(t.due_at).toLocaleDateString("sv-SE",{timeZone:"Europe/Rome"})===d).map(t=>t.title));const rows=plan.filter(([title])=>!existing.has(title)).map(([title,duration_minutes])=>({title,duration_minutes,category:"routine",due_at:d+"T12:00:00Z"}));if(rows.length)await db("tasks","POST",rows);await render()}catch(e){error(e,c)}}));return c}
function weeklyPlan(m){const c=el("section",undefined,"card");c.append(el("h2","Obiettivi settimanali"));const targets=m.g.weekly_targets||[250,350,450,550,500,600,600,700];let cum=0;targets.forEach((v,i)=>{cum+=Number(v);const p=el("div",undefined,"progress"),bar=el("i");bar.style.width=Math.max(0,Math.min(100,m.pv/cum*100))+"%";p.append(bar);add(c,el("p","Settimana "+(i+1)+" · "+v+" PV · cumulativo "+cum),p)});c.append(el("small","Confronto con il volume complessivo confermato, non volume per singola settimana."));return c}
function funnel(){const c=el("section",undefined,"card");c.append(el("h2","Pipeline commerciale"));for(const s of ["lead","interested","presentation","customer"]){const n=cache.contacts.filter(x=>x.stage===s).length;const p=el("div",undefined,"progress"),bar=el("i");bar.style.width=(cache.contacts.length?n/cache.contacts.length*100:0)+"%";p.append(bar);add(c,el("p",s+" · "+n),p)}return c}


function conversationHistory(){const c=el("section",undefined,"card");c.append(el("h2","Cronologia Sales Coach"));const rows=[...(cache.agent_messages||[])].sort((a,b)=>a.created_at.localeCompare(b.created_at));if(!rows.length)c.append(el("p","Nessuna conversazione salvata."));for(const r of rows.slice(-40)){const a=el("article");add(a,el("small",(r.role==="user"?"Tu":"Sales Coach")+" · "+new Date(r.created_at).toLocaleString("it-IT")),el("p",r.content));c.append(a)}return c}
function goalSettings(m){const c=el("section",undefined,"card"),f=el("form");c.append(el("h2","Impostazioni obiettivo"));const fields=[["target_pv","PV obiettivo","number"],["target_free_pv","PV liberi","number"],["start_date","Inizio","date"],["end_date","Scadenza","date"]];const inputs=fields.map(([k,label,type])=>{const x=el("input");x.type=type;x.required=true;x.value=m.g[k];if(type==="number"){x.min=k==="target_pv"?1:0;x.step=".01"}add(f,el("label",label),x);return [k,type,x]});const b=el("button","Aggiorna obiettivo","primary");b.type="submit";f.append(b);f.onsubmit=async e=>{e.preventDefault();b.disabled=true;try{const data=Object.fromEntries(inputs.map(([k,t,x])=>[k,t==="number"?Number(x.value):x.value]));if(data.end_date<data.start_date||data.target_free_pv>data.target_pv)throw Error("Controlla date e PV.");data.rules_verified=false;data.weekly_targets=[.0625,.0875,.1125,.1375,.125,.15,.15,.175].map(v=>Math.round(v*data.target_pv*100)/100);await db("goals","PATCH",data,m.g.id);await render()}catch(e){error(e,f)}finally{b.disabled=false}};c.append(f);return c}


function followups(){const c=el("section",undefined,"card");c.append(el("h2","Follow-up da fare"));const rows=cache.contacts.filter(x=>rank(x,today()).ok&&x.stage!=="do_not_contact"&&x.next_followup&&new Date(x.next_followup)<=new Date()).sort((a,b)=>a.next_followup.localeCompare(b.next_followup));if(!rows.length)c.append(el("p","Nessun follow-up in scadenza con consenso."));for(const r of rows){const a=el("article");add(a,el("strong",r.name),el("p",new Date(r.next_followup).toLocaleString("it-IT")),button("Posticipa di 24 ore",async()=>{try{await db("contacts","PATCH",{next_followup:new Date(Date.now()+86400000).toISOString()},r.id);await render()}catch(e){error(e,a)}}));c.append(a)}return c}
function volumeImport(){const c=el("section",undefined,"card");add(c,el("h2","Importazione PV"),el("p","Formato CSV semplificato: date,reference,pv,free_pv,category (personal oppure team). I volumi importati restano non confermati fino a verifica manuale."));const f=el("input");f.type="file";f.accept=".csv,text/csv";const preview=el("pre");const commit=button("Importa righe valide",async()=>{if(!pending.length)return;commit.disabled=true;try{await db("volume_entries","POST",pending);await render()}catch(e){error(e,c)}finally{commit.disabled=false}},"primary");commit.disabled=true;let pending=[];f.onchange=async()=>{pending=[];commit.disabled=true;try{const file=f.files[0];if(!file)return;if(file.size>250000)throw Error("File troppo grande.");const lines=(await file.text()).replace(/^\uFEFF/,"").trim().split(/\r?\n/);if(lines.shift()?.trim()!=="date,reference,pv,free_pv,category")throw Error("Intestazione non valida.");const existing=new Set(cache.volume_entries.filter(x=>x.source==="csv").map(x=>x.external_ref));const seen=new Set();for(const line of lines){if(!line.trim())continue;const parts=line.split(",").map(x=>x.trim());const [volume_date,external_ref,p,fv,category]=parts;const pv=Number(p),free_pv=Number(fv);if(parts.length!==5||!/^\d{4}-\d{2}-\d{2}$/.test(volume_date)||!external_ref||!p||!fv||!Number.isFinite(pv)||!Number.isFinite(free_pv)||Math.abs(free_pv)>Math.abs(pv)||!["personal","team"].includes(category)||seen.has(external_ref)||existing.has(external_ref))throw Error("Riga non valida o duplicata: "+external_ref);seen.add(external_ref);pending.push({volume_date,external_ref,pv,free_pv,category,source:"csv",confirmed:false})}if(pending.length>500)throw Error("Massimo 500 righe per importazione.");preview.textContent=pending.length+" righe pronte, "+pending.reduce((s,x)=>s+x.pv,0)+" PV da verificare.";commit.disabled=!pending.length}catch(e){pending=[];preview.textContent=e.message}};add(c,f,preview,commit);return c}

window.addEventListener("storage",e=>{if(e.key!=="hm-session"&&e.key!==null)return;const next=store.read();if(!next){++sessionEpoch;++renderVersion;session=null;cache={};page="CRM";login()}else if(session){session=next;boot()}else{session=next;boot()}});function localKey(){if(!session||!localOwner)throw Error("Accedi di nuovo");return "retail1."+localOwner}
async function db(t,method="GET",body,id){
 if(!t.startsWith("rc_")){
 let a=await remote(t,method,body,id)
 if(method==="GET"&&t==="contacts")return a.map(unpack)
 if(method==="GET"&&t==="orders")return a.map(o=>({...o,channel:parse(o).channel,content_ref:parse(o).content_ref}))
 return a}
 return writeRegister(request,t,method,body,id)
}
let migrationNote=""
async function importRegisters(rows){
 if(!rows.length)return 0
 const created=await request("/rest/v1/retail_records?on_conflict=user_id,id","POST",rows,true,"resolution=ignore-duplicates,return=representation")
 return created.length
}
async function migrateRegisters(){
 migrationNote=""
 try{
  const key=localKey(),marker=key+".copied",raw=localStorage.getItem(key)
  if(!raw||localStorage.getItem(marker)==="1")return
  const rows=fromBackup(JSON.parse(raw),schemas)
  if(!rows.length)return
  const count=await importRegisters(rows)
  localStorage.setItem(marker,"1")
  migrationNote=count+" righe importate. Copia originale conservata su questo dispositivo."
 }catch{migrationNote="Importazione automatica non riuscita. I registri originali restano sul dispositivo."}
}
function retailView(){
 const d=cache,day=today(),r=report(d,day),month=day.slice(0,7),len=new Date(+day.slice(0,4),+day.slice(5,7),0).getDate()
 const box=(title,desc)=>{let b=el("section",undefined,"card");add(b,el("h2",title),el("p",desc));root.append(b);return b}
 const link=el("a","Apri studio editoriale ↗","primary");link.href="/studio";link.onclick=async e=>{if(session?.expires_at*1000<Date.now()+60000){e.preventDefault();try{await refreshSession();location.assign("/studio")}catch(ex){error(ex)}}};link.target="_blank";link.rel="noopener"
 const scored=d.contacts.map(c=>({...c,...rank(c,day)})).sort((a,b)=>b.score-a.score)
 if(page==="Dashboard"){
 const b=box("Utile operativo • "+month,"Fase 1   /   "+money(500)+"   ·   "+(r.profit/5).toFixed(1)+"%   ·   Mancano "+money(r.missing))
 const bar=el("progress");bar.max=500;bar.value=Math.max(0,r.profit);bar.style.width="100%"
 add(b,bar,cards([["Utile ante imposte",money(r.profit)],["Proiezione lineare",r.n?money(r.profit*len/Number(day.slice(8))):"N/D"],["Ordini residui stimati",r.ordersNeeded??"N/D"],["Nuovi oggi",scored.filter(c=>new Date(c.created_at).toLocaleDateString("sv-SE",{timeZone:"Europe/Rome"})===day).length],["Prioritari ≥ 80 con prova",scored.filter(c=>c.ok&&c.score>=80).length],["Riordini entro fine mese",scored.filter(c=>c.ok&&c.reorder_on?.startsWith(month)&&c.reorder_on>=day).length]]),el("p",scored.some(c=>c.consent&&!c.ok)?"Verifica prima le fonti dei consensi sospesi.":"Confronta richieste qualificate e margine per contenuto."),link,el("p","Sotto trovi i totali storici e l’obiettivo PV separato."))
 }
 if(page==="CRM"){
 const b=box("Pipeline • adulti","Priorità di analisi. Nessun invio automatico. Conferma sempre fonte, finalità e canale.")
 for(const step of steps){let a=scored.filter(c=>c.step===step);add(b,el("p",step+" · "+a.length+"  "+a.map(c=>c.name+" ("+c.score+")").join(", ")))}
 for(const c of scored.filter(c=>c.review_on&&c.review_on<=day))b.append(el("p","Verifica conservazione • "+c.name))}
 if(page==="Contabilità"||page==="Statistiche"){
 box("Vendite • "+month,"Usa solo ordini pagati con righe complete. Reso totale con merce recuperata → refunded. Per le spese usa le categorie esatte Spedizione, Commissione, Campione, Rimborso parziale, Pubblicità, Software o Altro. Non duplicare i resi.")
 root.append(cards([["Vendite",money(r.sales)],["Rimborsi parziali",money(r.refund)],["Ricavi netti",money(r.net)],["Costo venduto",money(r.cost)],["Margine lordo",money(r.gross)],["Costi variabili diretti",money(r.variable)],["Contributo medio",r.n?money(r.avg):"N/D"],["Utile",money(r.profit)],["Cassa registrata",money(r.cash)]]))
 const b=box("Margine lordo per voce","Prima di spese e rimborsi parziali. Non sommare raggruppamenti diversi.")
 for(const [k,v] of [...r.groups].sort((a,b)=>b[1]-a[1]))b.append(el("p",k+" · "+money(v)))
 const s=box("Registri sincronizzati","Salvati su Supabase. Cassa manuale, separata dall’utile. Carica anche la giacenza iniziale. Le righe pagate scaricano automaticamente i pezzi. Valore indicativo al costo corrente.")
 const inventory=el("details",undefined,"history")
 inventory.append(el("summary","Giacenze · "+r.stock.filter(([,q])=>q!==0).length+" prodotti con movimenti netti"))
 for(const [n,q,v] of r.stock)inventory.append(el("p",n+" · "+q+" pezzi · "+(q<0?"Controlla i carichi":money(v))))
 s.append(inventory)
 if(migrationNote)s.append(el("p",migrationNote))
 s.append(button("Esporta registri JSON",()=>{const a=el("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(Object.fromEntries(kinds.map(t=>[t,d[t]])))],{type:"application/json"}));a.download="Registri-"+day+".json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}))
 const f=el("input");f.type="file";f.accept=".json";add(s,el("label","Importa le righe mancanti da un backup personale"),f)
 f.onchange=async()=>{try{
  if(!f.files.length)return
  const rows=fromBackup(JSON.parse(await f.files[0].text()),schemas)
  if(!rows.length)throw Error("Non ci sono righe da importare.")
  if(confirm("Aggiungere le righe mancanti su Supabase? Le righe esistenti verranno mantenute.")){
   const count=await importRegisters(rows)
   migrationNote=count+" nuove righe importate su "+rows.length+"."
   await render()
  }
 }catch(e){error(e,s)}}
 for(const [t,n] of (page==="Contabilità"?[["rc_stock","Magazzino"],["rc_cash","Cassa"],["rc_kb","Schede ufficiali"]]:[["rc_content","Rendimento social"],["rc_tests","Esperimenti A/B"]]))root.append(editor(t,n,d[t]))
 }
 if(page==="Statistiche"){
 const b=box("Conversioni • "+month,"Aggregati dei contenuti inseriti. Confronta a parità di pubblico e durata.")
 const rows=d.rc_content.filter(x=>x.day?.startsWith(month)),sum=k=>rows.reduce((s,x)=>s+Number(x[k]||0),0),ratio=(a,b)=>b?(a*100/b).toFixed(1)+"%":"N/D"
 for(const [x,y] of [["requests","reach"],["qualified","requests"],["proposals","qualified"]])b.append(el("p",x+" / "+y+" · "+ratio(sum(x),sum(y))))
 const paid=d.orders.filter(o=>o.status==="paid"&&o.order_date<=day&&o.contact_id),current=paid.filter(o=>o.order_date.startsWith(month)),clients=[...new Set(current.map(o=>o.contact_id))],acquired=clients.filter(id=>!paid.some(o=>o.contact_id===id&&o.order_date<month+"-01")).length
 const repeat=clients.filter(id=>paid.filter(o=>o.contact_id===id).length>1).length
 const ads=d.expenses.filter(e=>e.category==="Pubblicità"&&e.expense_date?.startsWith(month)&&e.expense_date<=day).reduce((s,e)=>s+Number(e.amount),0)
 root.append(cards([["Clienti paganti mese",clients.length],["Primo acquisto",acquired],["Ricorrenti",repeat],["Quota con riordino",ratio(repeat,clients.length)],["CAC solo pubblicità",acquired?money(ads/acquired):"N/D"],["Ordine medio netto",r.n?money(r.net/r.n):"N/D"]]))
 const count=new Map()
 for(const a of d.activities.filter(x=>x.occurred_at?.startsWith(month)))count.set(a.activity_type,(count.get(a.activity_type)||0)+1)
 for(const [k,v] of [...count].sort((a,b)=>b[1]-a[1]))b.append(el("p",k+" · "+v))
 b.append(el("p","CLV e abbandono non stimati senza una finestra di riacquisto verificata."))

 for(const x of d.rc_tests)b.append(el("p",x.title+" · A "+ratio(x.ya||0,x.na)+" · B "+ratio(x.yb||0,x.nb)+" · Verificare numerosità e incertezza"))
 b.append(link)}
}


// Catalog data comes exclusively from the signed-in workspace.
function unitEstimate(p,rate){
 const price=Math.round(Number(p.price)*100),base=Math.round(Number(p.discount_base)*100)
 const saving=Math.round(base*rate/100)
 return {price,base,saving,cost:price-saving}
}
let chosenFilm=""
const campaigns=[["511K"],["1433"],["508K"],["1466"],["514K"],["1467"],["538K"],["402K"],...dailyPicks.map(p=>[p.sku])]
function reelPlan(){
 const items=cache.events.filter(e=>e.external_id?.startsWith("reel-quiz-it-")).sort((a,b)=>Date.parse(a.starts_at)-Date.parse(b.starts_at))
 if(!items.length)return
 const panel=el("section",undefined,"card reel-plan")
 add(panel,el("h2","Piano Reel"),el("p","Orari italiani. Gli stati indicano l’ultima verifica su Facebook. Le modifiche in agenda non cambiano la programmazione Meta."))
 for(const e of items){
  const sku=e.external_id.split("-").pop(),p=cache.products.find(p=>p.sku===sku&&p.active)
  const row=el("div",undefined,"planned-row")
  const time=new Date(e.starts_at).toLocaleString("it-IT",{timeZone:"Europe/Rome",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})
  const info=add(el("div"),el("small",time),el("strong",e.title),el("small",p?.name||"Prodotto non attivo"))
  const fb=e.external_id.match(/-fb\.(\d{10,22})-/)
  if(fb){
   const link=el("a","Pubblicato su Facebook ↗")
   link.href="https://www.facebook.com/reel/"+fb[1]+"/";link.rel="noopener noreferrer";link.target="_blank";info.append(link)
  }else if(e.kind==="Programmato su Facebook"){
   info.append(el("small",Date.parse(e.starts_at)>Date.now()?"Programmato su Facebook":"Programmazione passata · verifica su Facebook"))
  }else info.append(el("small","In preparazione"))
  row.append(info)
  if(p&&campaigns.some(c=>c[0]===sku)){
   const show=button("Video",()=>{chosenFilm=sku;page="Studio Reel";window.scrollTo(0,0);render()})
   show.setAttribute("aria-label","Apri Reel "+sku)
   row.append(show)
  }
  panel.append(row)
 }
 root.append(panel)
}
function catalogue(){
 const products=cache.products.filter(p=>p.discount_base!=null).sort((a,b)=>a.name.localeCompare(b.name,'it'))
 if(!products.length)return
 if(page==="Dashboard"||page==="Contabilità"){
  root.append(add(el("div",undefined,"row"),button("Studio Reel",()=>{page="Studio Reel";render();window.scrollTo(0,0)},"primary"),button("Listino · Margini e Reel",()=>{page="Listino";render();window.scrollTo(0,0)})));return
 }
 if(page!=="Listino"&&page!=="Studio Reel")return
 const rate=Number(cache.profiles[0]?.discount??35)
 const panel=el("section",undefined,"card"),q=el("input"),mode=el("select"),qty=el("input"),list=el("div"),summary=el("p")
 q.placeholder="Cerca prodotto o codice";q.setAttribute("aria-label",q.placeholder)
 qty.type="number";qty.min="1";qty.max="999";qty.value="1";qty.setAttribute("aria-label","Pezzi per articolo")
 for(const label of ["Nome","Margine decrescente","Senza sconto","Prodotti social"])mode.add(new Option(label,label))
 mode.setAttribute("aria-label","Ordine e filtri")
 const euros=c=>money(c/100)
 const view=()=>{
  const units=Number(qty.value)
  if(!qty.checkValidity()||!units){list.replaceChildren();summary.textContent="Indica da 1 a 999 pezzi interi.";return}
  let rows=products.filter(p=>(p.sku+" "+p.name).toLowerCase().includes(q.value.toLowerCase().trim())).map(p=>({p,...unitEstimate(p,rate)}))
  if(mode.selectedIndex===1)rows.sort((a,b)=>b.saving-a.saving)
  if(mode.selectedIndex===2)rows=rows.filter(x=>!x.base)
  if(mode.selectedIndex===3)rows=rows.filter(x=>campaigns.some(c=>c[0]===x.p.sku))
  summary.textContent=rows.length+" articoli · importi per "+units+" pz di ciascun articolo"
  const table=el("table");table.style.cssText="min-width:760px;width:100%;text-align:left;border-spacing:10px"
  const tr=el("tr")
  for(const name of ["Codice","Articolo","Listino","Base","Costo stimato","Margine teorico","% su listino"])tr.append(el("th",name))
  table.append(tr)
  for(const {p,price,base,saving,cost} of rows){
   const line=el("tr")
   for(const v of [p.sku,p.name,euros(price*units),euros(base*units),euros(cost*units),euros(saving*units),price?(100*saving/price).toFixed(1)+"%":"—"])line.append(el("td",v))
   line.cells[5].style.fontWeight="bold";table.append(line)
  }
  list.replaceChildren(table)
 }
 list.style.cssText="overflow:auto;max-height:58vh";panel.style.minWidth="0"
 add(panel,el("h2","Listino privato · "+rate+"%"),el("p","Simulazione con vendita al listino. Margine teorico = base × sconto, arrotondato per unità. Costo stimato = listino meno sconto. Prima di rettifiche fiscali, logistica, spese e sconti al cliente. Per gli ordini usa il costo effettivo in fattura."),q,mode,el("label","Pezzi per articolo"),qty,summary,list)
 q.oninput=mode.onchange=qty.oninput=view;view();if(page==="Listino")root.append(panel)
 const pool=campaigns.map(c=>c[0]).filter(id=>products.some(p=>p.active&&p.sku===id))
 if(!pool.length)return
 const area=el("section",undefined,"card"),select=el("select"),copy=el("textarea"),stage=el("canvas"),status=el("p")
 const product=id=>products.find(p=>p.sku===id)
 for(const id of pool)select.add(new Option((id==="511K"?"Trova l’errore · ":id==="1433"?"3 secondi · ":"Quiz · ")+product(id).name,id))
 if(pool.includes(chosenFilm))select.value=chosenFilm
 chosenFilm=""
 select.setAttribute("aria-label","Scegli il filmato")
 copy.rows=11;copy.readOnly=true;copy.setAttribute("aria-label","Didascalia del Reel")
 const shell=el("div"),options=el("div"),actions=el("div")
 shell.style.cssText="display:flex;flex-wrap:wrap;gap:24px;align-items:center"
 options.style.cssText="flex:1 1 270px;min-width:0"
 actions.style.cssText="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"
 stage.width=1080;stage.height=1920;stage.style.cssText="width:100%;max-width:330px;height:auto;aspect-ratio:9/16;border-radius:20px;display:block;background:#191512;margin:auto"
 const ctx=stage.getContext("2d",{alpha:false})
 const captions={"1433":"250, 500 o 750 ml? Scegli prima che finisca il conto alla rovescia. ⏱️\n\nDa Distributore Indipendente Herbalife ti presento Hydrate all’arancia. Una bustina in 500 ml d’acqua. Versa, agita energicamente e verifica le indicazioni in etichetta. Una volta al giorno, al bisogno.\n\nScrivimi SHAKER in DM per l’etichetta italiana.\n\nIntegratore alimentare per adulti. Non superare la dose giornaliera consigliata. Non sostituisce una dieta varia ed equilibrata e uno stile di vita sano. Tenere fuori dalla portata dei bambini sotto i tre anni.\n\n#VitaAttiva #NutrizioneSportiva\n\nScene realizzate con IA.","1466":"Siete in quattro. Il barattolo dice 20 porzioni. Chi prende la sesta sta barando? 😄\n\nDa Distributore Indipendente Herbalife ti presento CR7 Drive alle bacche di acai nel formato da 540 g. Diviso in parti uguali fa cinque porzioni a testa.\n\nScrivimi SPORT in DM per ingredienti e preparazione.","1467":"Borsa pronta, scarpe prese, misurino rimasto sul tavolo. 😅\n\nDa Distributore Indipendente Herbalife ti propongo CR7 Drive alle bacche di acai in 10 bustine da 27 g, già porzionate.\n\nScrivimi BORSA in DM per confrontare i due formati.","511K":"Qual è il gesto che fai alle 8 e ti dimentichi alle 23? 👀\n\nUn indizio. Ripensa a dove hai passato il pennello stamattina.\n\nDa Distributore Indipendente Herbalife ti presento il Gel Detergente Levigante HL/Skin. Fai una schiuma leggera sulle mani bagnate, massaggia delicatamente viso e collo, risciacqua con acqua tiepida e tampona.\n\nScrivimi GEL in DM per la scheda italiana.\n\n#Detersione #Skincare\n\nScene realizzate con IA.","508K":"10% o 30 ml? Se devi fare il beauty da viaggio, quale numero ti serve?\n\nDa Distributore Indipendente Herbalife ti presento il siero HL/Skin. Il 10% si riferisce alla niacinamide. Il flacone contiene 30 ml.\n\nScrivimi SIERO in DM per la scheda italiana.","514K":"Hai spazio per un solo flacone. Porti la lozione per le mani o quella per il corpo?\n\nDa Distributore Indipendente Herbalife ti presento la lozione HL/Skin da 147 ml. È per entrambi.\n\nScrivimi MANI in DM per la scheda italiana.","538K":"Hai visto il 50 sul tubetto. Hai letto anche le due lettere che vengono dopo?\n\nDa Distributore Indipendente Herbalife ti presento la crema giorno Radiance HL/Skin. I 50 ml indicano la quantità. Il fattore di protezione è SPF 30.\n\nScrivimi GIORNO in DM per la scheda e le indicazioni d’uso.","402K":"Dieci bustine da 45 grammi. Quanto pesa il contenuto della scatola? 🍓\n\nDa Distributore Indipendente Herbalife ti presento Prolong Energy Gel alla fragola. I 45 g si riferiscono a una bustina, 450 g a tutta la confezione.\n\nScrivimi FRAGOLA in DM per ingredienti e indicazioni d’uso."}
 const img=url=>new Promise((resolve,reject)=>{const a=new Image();a.onload=()=>resolve(a);a.onerror=()=>reject(Error("Immagine non disponibile"));a.src=url})
 let token=0,paint,track,seconds,current,raf,started
 const ad=el("input"),choice=el("label")
 ad.type="checkbox";ad.checked=false;ad.style.width="auto"
 add(choice,ad,el("span"," Aggiungi «ADV · Herbalife» nei primi 3 secondi per la versione promozionale"))
 ad.onchange=()=>{if(paint&&!current)paint(.55)}
 const stop=()=>{
  cancelAnimationFrame(raf)
  if(current){
   const o=current;current=null
   if(o.rec&&o.rec.state!=="inactive")o.rec.stop()
   o.stream?.getTracks().forEach(x=>x.stop())
   o.audio.close().catch(()=>{})
  }
  play.textContent="Riproduci con audio"
  ad.disabled=save.disabled=select.disabled=false
 }
 const play=button("Riproduci con audio",()=>{if(current){stop();paint(0);status.textContent="Riproduzione interrotta."}else run(false)})
 const save=button("Esporta video",()=>run(true),"primary")
 async function run(exporting){
  stop()
  const id=select.value,n=token
  try{
   const audio=new AudioContext(),job={audio};current=job
   ad.disabled=true;select.disabled=true;save.disabled=true
   await audio.resume()
   if(n!==token||!stage.isConnected||current!==job){if(current===job)stop();return}
   const buffer=audio.createBuffer(2,track[0].length,44100)
   track.forEach((v,i)=>buffer.copyToChannel(v,i))
   const source=audio.createBufferSource(),gain=audio.createGain()
   source.buffer=buffer;gain.gain.value=.78;source.connect(gain);gain.connect(audio.destination)
   if(exporting){
    const type=["video/mp4;codecs=avc1.42E028,mp4a.40.2","video/mp4","video/webm;codecs=vp8,opus","video/webm"].find(t=>MediaRecorder.isTypeSupported(t))
    if(!type)throw Error()
    const dest=audio.createMediaStreamDestination();gain.connect(dest)
    const stream=job.stream=stage.captureStream(30);stream.addTrack(dest.stream.getAudioTracks()[0])
    const rec=job.rec=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:8500000,audioBitsPerSecond:192000})
    const parts=[]
    rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)}
    rec.onstop=()=>{
     if(!stage.isConnected||token!==n||!job.complete||!parts.length){status.textContent="Registrazione interrotta. Riprova lasciando la pagina visibile.";return}
     const a=el("a");a.href=URL.createObjectURL(new Blob(parts,{type:rec.mimeType||type}))
     a.download="Quiz-"+id+(ad.checked?"-ADV":"")+(type.includes("mp4")?".mp4":".webm");a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
     status.textContent="Esportazione completata · "+a.download
    }
    rec.onerror=()=>{job.complete=false;if(current===job)stop()}
    paint(0);rec.start()
   }
   status.textContent=exporting?"Registrazione in corso. Tieni la scheda visibile.":"In riproduzione"
   play.textContent=exporting?"Annulla":"Ferma";started=audio.currentTime;source.start()
   const loop=()=>{
    if(current!==job)return
    if(!stage.isConnected||document.hidden){stop();return}
    const t=audio.currentTime-started
    if(t>=seconds){job.complete=true;stop();paint(.5);if(!exporting)status.textContent="Anteprima completata.";return}
    paint(t);raf=requestAnimationFrame(loop)
   }
   loop()
  }catch{stop();status.textContent="Il browser non supporta questa funzione. Prova con un browser aggiornato."}
 }
 async function update(){
  const n=++token,id=select.value,sport=isSport(id),detail=extraShots[id]
  stop();paint=null;play.disabled=save.disabled=true;ctx.clearRect(0,0,1080,1920)
  seconds=sport?14:15;status.textContent="Caricamento delle immagini…"
  copy.value=captions[id]||captionFor(dailyPicks.find(p=>p.sku===id))
  try{
   const [frames,set,pack]=await Promise.all([detail?null:img("/set"+Number(sport)+".webp"),img("/set2.webp"),img("/pack/"+id)])
   if(n!==token||!stage.isConnected)return
   const frame=film(ctx,id,frames,set,pack,product(id).name);paint=t=>frame(t,ad.checked);track=score(sport)
   paint(.55);play.disabled=save.disabled=false
   status.textContent=seconds+" s · 1080 × 1920 · Musica originale · "+(detail?"Quiz di 3 secondi con confezione ufficiale":"Scene fotografiche IA e confezione ufficiale")
  }catch{if(n===token)status.textContent="Caricamento non riuscito. Riprova selezionando il prodotto."}
 }
 select.onchange=update
 const copyBtn=button("Copia didascalia",async()=>{try{await navigator.clipboard.writeText(copy.value);status.textContent="Didascalia copiata"}catch{copy.select();status.textContent="Copia il testo selezionato"}})
 add(actions,play,save,copyBtn);add(options,select,status,choice,copy,actions)
 add(shell,stage,options);add(area,el("h2",page==="Studio Reel"?"Scegli un video":"Studio Reel"),shell);root.append(area)
 const watcher=new MutationObserver(()=>{if(!stage.isConnected){watcher.disconnect();document.removeEventListener("visibilitychange",pause);++token;stop()}})
 function pause(){if(document.hidden&&current)stop()}
 document.addEventListener("visibilitychange",pause);watcher.observe(root,{childList:true})
 update()
}

const recovery=recoveryUI({root,base:BASE,key:KEY,login,clear:()=>{++sessionEpoch;session=null;cache={};store.clear()}})
window.addEventListener("hashchange",()=>{const next=routes.get(location.hash);if(next&&page!==next){page=next;if(session){window.scrollTo(0,0);render()}}})
const callback=recoveryState(location.hash)
if(callback){history.replaceState(null,"",location.pathname);nav.hidden=true;logout.hidden=true;if(callback.invalid)recovery.failed();else {const token=callback.token;delete callback.token;recovery.change(token)}}
else if(location.hash==="#recupero"){history.replaceState(null,"",location.pathname);recovery.request()}
else {session=store.restore();if(session){root.replaceChildren(el("div","Ripristino della sessione…","loading"));boot()}else login();}
