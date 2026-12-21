import {rank,unpack} from "../retail.js";
import {analyze,recommendation,SYSTEM_PROMPT} from './sales-intelligence.js';
const specs={goals:"target_pv,target_free_pv,target_discount,start_date,end_date,weekly_targets,rules_verified",profiles:"discount,daily_minutes",volume_entries:"pv,free_pv,volume_date,confirmed",contacts:"stage,consent,consent_at,next_followup,notes",orders:"id,status,order_date",order_items:"order_id,quantity,unit_price,unit_cost,unit_pv",team_members:"active",expenses:"expense_date,amount",products:"pv,cost,price,active",tasks:"due_at,completed_at,duration_minutes"};
export default async function handler(req,res){
res.setHeader("Cache-Control","no-store");
if(req.method!=="POST")return res.status(405).json({error:"Metodo non consentito"});
const token=req.headers.authorization||"";if(!token.startsWith("Bearer "))return res.status(401).json({error:"Accesso richiesto"});
const base=process.env.SUPABASE_URL||"https://zmzddynfdnrhcvivbtms.supabase.co",key=process.env.SUPABASE_PUBLISHABLE_KEY||"sb_publishable_G5L4kzD_mPWNYVA7Tf4Pcw_e4rM1a4F",headers={apikey:key,Authorization:token};
try{
const user=await fetch(base+"/auth/v1/user",{headers,signal:AbortSignal.timeout(10000)});if(!user.ok)return res.status(401).json({error:"Sessione non valida"});
const question=String(req.body?.question||"").trim();if(!question||question.length>2000)return res.status(400).json({error:"Domanda non valida"});
async function load(table,fields){const rows=[];for(let offset=0;offset<10000;offset+=500){const r=await fetch(base+"/rest/v1/"+table+"?select="+fields+"&order=created_at.desc,id.desc&limit=500&offset="+offset,{headers,signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error("Dati non disponibili");const batch=await r.json();rows.push(...batch);if(batch.length<500)return rows}throw Error("Troppi dati per analisi completa")}
const goals=await load("goals",specs.goals);if(!goals.length)return res.status(403).json({error:"Workspace non autorizzato o non inizializzato"});
const entries=Object.entries(specs).filter(([t])=>t!=="goals");const values=await Promise.all(entries.map(([t,f])=>load(t,f)));const d={goals,...Object.fromEntries(entries.map(([t],i)=>[t,values[i]]))};
d.contacts=d.contacts.map(c=>({stage:c.stage,next_followup:c.next_followup,consent:rank(unpack(c),new Date().toISOString().slice(0,10)).ok}));const context=analyze(d);let history=[];try{const r=await fetch(base+"/rest/v1/agent_messages?select=role,content&role=in.(user,assistant)&order=created_at.desc,id.desc&limit=12",{headers,signal:AbortSignal.timeout(5000)});if(r.ok)history=(await r.json()).reverse().map(x=>({role:x.role,content:String(x.content).slice(0,1400)}))}catch{}
const local=recommendation(context,question,history);
const fallback=(notice)=>res.status(200).json({...local,mode:"analytics",context,notice});
if(process.env.AI_ENABLED!=="true"||!process.env.OPENROUTER_API_KEY)return fallback("Analisi dei dati locale; modello generativo non configurato.");
// Free-only routing. Never silently fall back to a billable model or send CRM identity fields.
// Chat history is not sent externally by default because it may contain personal information.
const r=await fetch("https://openrouter.ai/api/v1/chat/completions",{method:"POST",headers:{Authorization:"Bearer "+process.env.OPENROUTER_API_KEY,"Content-Type":"application/json"},signal:AbortSignal.timeout(40000),body:JSON.stringify({model:"openrouter/free",max_tokens:1100,temperature:0.35,messages:[{role:"system",content:SYSTEM_PROMPT},{role:"user",content:JSON.stringify({context,question,localAnalysis:local.answer})}]})}).catch(()=>null);
if(!r?.ok)return fallback("Modello gratuito temporaneamente non disponibile; analisi locale utilizzata.");
const data=await r.json();const answer=data.choices?.[0]?.message?.content;
if(typeof answer!=="string"||!answer.trim())return fallback("Modello senza risposta; analisi locale utilizzata.");
return res.status(200).json({answer,actions:local.actions,mode:"generative",context,model:data.model||"openrouter/free"});
}catch{return res.status(502).json({error:"Impossibile completare l’analisi. Riprova: nessun dato è stato modificato."})}}
