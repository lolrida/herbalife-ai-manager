// Server-only optional AI integration. Never send customer PII to the model.
export default async function handler(req,res){
res.setHeader("Cache-Control","no-store");
if(req.method!=="POST")return res.status(405).json({error:"Metodo non consentito"});
const token=req.headers.authorization||"";if(!token.startsWith("Bearer "))return res.status(401).json({error:"Accesso richiesto"});
const base=process.env.SUPABASE_URL||"https://zmzddynfdnrhcvivbtms.supabase.co",key=process.env.SUPABASE_PUBLISHABLE_KEY||"sb_publishable_G5L4kzD_mPWNYVA7Tf4Pcw_e4rM1a4F";
const headers={apikey:key,Authorization:token};
try{
const user=await fetch(base+"/auth/v1/user",{headers});if(!user.ok)return res.status(401).json({error:"Sessione non valida"});
if(process.env.AI_ENABLED!=="true"||!process.env.AI_GATEWAY_API_KEY||!process.env.AI_MODEL)return res.status(503).json({error:"Modello AI non attivato. Nessun costo AI autorizzato."});
const question=String(req.body?.question||"").trim();if(!question||question.length>2000)return res.status(400).json({error:"Domanda non valida"});
const paths=["goals?select=target_pv,target_free_pv,start_date,end_date","volume_entries?select=pv,free_pv,volume_date,confirmed","contacts?select=stage","orders?select=status","team_members?select=active"];
const rows=await Promise.all(paths.map(async p=>{const r=await fetch(base+"/rest/v1/"+p,{headers});if(!r.ok)throw Error("Dati non disponibili");return r.json()}));
const [goals,vol,contacts,orders,team]=rows;const g=goals[0]||{};const relevant=vol.filter(v=>v.confirmed&&v.volume_date>=g.start_date&&v.volume_date<=g.end_date);
const context={goal:g,pv:relevant.reduce((s,v)=>s+Number(v.pv),0),freePv:relevant.reduce((s,v)=>s+Number(v.free_pv),0),clients:contacts.filter(c=>c.stage==="customer").length,orders:orders.filter(o=>o.status==="paid").length,team:team.filter(t=>t.active).length};
const r=await fetch("https://ai-gateway.vercel.sh/v1/chat/completions",{method:"POST",headers:{Authorization:"Bearer "+process.env.AI_GATEWAY_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({model:process.env.AI_MODEL,max_tokens:600,messages:[{role:"system",content:"Sei un coach commerciale indipendente per un distributore Herbalife. Rispondi in italiano. Usa solo dati forniti, distingui fatti e stime, non promettere guadagni o benefici medici, non spingere reclutamento o scorte, niente spam, nessuna azione esterna. Obiettivo: vendite reali sostenibili, massimo 120 minuti al giorno."},{role:"user",content:JSON.stringify({context,question})}]})});
if(!r.ok)return res.status(502).json({error:"Provider AI non disponibile"});const data=await r.json();return res.status(200).json({answer:data.choices?.[0]?.message?.content||"Nessuna risposta"});
}catch{return res.status(502).json({error:"Servizio non disponibile"})}}
