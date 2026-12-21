const site="https://herbalife-ai-manager.onrender.com/"
export function recoveryState(hash){
 const p=new URLSearchParams(hash.slice(1))
 if(p.has("error")||p.has("error_code"))return {invalid:true}
 if(p.get("type")!=="recovery")return null
 const token=p.get("access_token")
 return token?{token}:{invalid:true}
}
export function extractHash(value,base){
 const u=new URL(value.trim())
 const p=u.searchParams
 if(u.origin!==base||u.username||u.password||u.pathname!=="/auth/v1/verify"||p.get("type")!=="recovery"||!p.get("token"))throw Error("Link non valido")
 return p.get("token")
}
export function recoveryApi(base,key,send=fetch){
 async function call(path,method,payload,token){
 const headers={apikey:key,"Content-Type":"application/json"}
 if(token)headers.Authorization="Bearer "+token
 const response=await send(base+"/auth/v1/"+path,{method,headers,body:payload===undefined?undefined:JSON.stringify(payload),cache:"no-store",redirect:"error",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(18000)})
 if(!response.ok)throw Object.assign(Error("Operazione non riuscita"),{status:response.status})
 return response
 }
 return {
 request:email=>call("recover?redirect_to="+encodeURIComponent(site),"POST",{email:email.trim()}),
 async exchange(link){
 const r=await call("verify","POST",{token_hash:extractHash(link,base),type:"recovery"})
 const data=await r.json()
 if(!data.access_token)throw Error("Link non valido")
 return data.access_token
 },
 async verify(token){if(!token)throw Error("Accesso mancante");await call("user","GET",undefined,token)},
 async save(token,password){
 if(!token||password.length<12)throw Error("Dati incompleti")
 await call("user","PUT",{password},token)
 try{await call("logout?scope=global","POST",undefined,token);return true}catch{return false}
 }
 }
}
export function recoveryUI({root,base,key,login,clear}){
 const api=recoveryApi(base,key)
 const make=(tag,text)=>{const a=document.createElement(tag);if(text)a.textContent=text;return a}
 function action(text,fn){const b=make("button",text);b.type="button";b.onclick=fn;return b}
 function screen(title,copy){
 const s=make("section");s.className="login"
 const f=make("form"),msg=make("p");msg.setAttribute("role","status")
 s.append(make("h1",title),make("p",copy),f,msg,action("Torna all’accesso",login))
 root.replaceChildren(s);return {f,msg}
 }
 function field(f,name,type,autocomplete){
 const l=make("label",name),x=make("input");x.type=type;x.required=true;x.autocomplete=autocomplete
 x.id="recovery-"+f.elements.length;l.htmlFor=x.id;f.append(l,x);return x
 }
 function bind(f,label,fn){
 const b=make("button",label);b.type="submit";b.className="primary";f.append(b)
 f.onsubmit=async e=>{e.preventDefault();if(b.disabled)return;b.disabled=true;try{await fn()}finally{b.disabled=false}}
 }
 function failed(){
 const {f}=screen("Link non valido","Il link potrebbe essere scaduto o già utilizzato. Richiedi una nuova email.")
 f.append(action("Richiedi un nuovo link",()=>request()))
 }
 async function change(token){
 const {f,msg}=screen("Nuova password","Verifica del link in corso…")
 try{await api.verify(token)}catch{if(f.isConnected)failed();return}
 if(!f.isConnected)return
 f.previousElementSibling.textContent="Usa almeno 12 caratteri e una password diversa dalla precedente."
 const a=field(f,"Nuova password","password","new-password"),b=field(f,"Conferma password","password","new-password")
 a.minLength=b.minLength=12;a.focus()
 bind(f,"Salva nuova password",async()=>{
 if(a.value!==b.value){msg.textContent="Le password non coincidono.";return}
 try{
 const revoked=await api.save(token,a.value)
 clear();token=null;a.value=b.value=""
 screen("Password aggiornata",revoked?"Accedi con la nuova password.":"Accedi con la nuova password. Non ho potuto confermare la chiusura delle altre sessioni.")
 }catch(e){if(e.status===401||e.status===403)failed();else msg.textContent="Salvataggio non confermato. Controlla la rete e scegli una password diversa e robusta."}
 })
 }
 function manual(){
 const {f,msg}=screen("Verifica il link","Copia il collegamento originale da una tua email di recupero ancora inutilizzata e incollalo solo qui. Non condividerlo in chat.")
 const input=field(f,"Link di recupero","password","off")
 bind(f,"Verifica link",async()=>{const v=input.value;input.value="";try{const token=await api.exchange(v);if(f.isConnected)await change(token)}catch{msg.textContent="Link non valido o scaduto. Richiedi una nuova email."}})
 }
 function request(email=""){
 const {f,msg}=screen("Recupera password","Inserisci l’email del gestionale per ricevere il link di recupero.")
 const x=field(f,"Email","email","email");x.value=email;x.focus()
 bind(f,"Invia link di recupero",async()=>{
 try{await api.request(x.value);if(!f.isConnected)return
 const next=screen("Controlla la posta","Se l’indirizzo è registrato riceverai un link. Controlla anche lo spam. Se il reindirizzamento non funziona, utilizza qui il link di una nuova email prima di aprirlo.")
 next.f.append(action("Ho già un link",manual))
 }catch(e){msg.textContent=e.status===429?"Troppe richieste. Attendi prima di riprovare.":"Richiesta non riuscita. Controlla la connessione o riprova più tardi."}
 })
 f.append(action("Ho già un link",manual))
 }
 return {request,change,failed}
}
