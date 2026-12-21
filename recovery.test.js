import test from "node:test"
import assert from "node:assert/strict"
import {recoveryState,extractHash,recoveryApi} from "./recovery.js"
const base="https://project.supabase.co"
test("Solo link di recupero per il progetto previsto",()=>{
 assert.equal(recoveryState("#access_token=x&type=signup"),null)
 assert.deepEqual(recoveryState("#error=access_denied"),{invalid:true})
 assert.deepEqual(recoveryState("#type=recovery&access_token=test"),{token:"test"})
 for(const link of ["https://example.org/auth/v1/verify?token=sample&type=recovery",base+"/auth/v1/verify?token=x&type=invite",base+"/auth/v1/verify?type=recovery"])assert.throws(()=>extractHash(link,base))
})
test("Recupero email, verifica sessione, nuova password e disconnessione",async()=>{
 const calls=[]
 const api=recoveryApi(base,"public",async(url,config)=>{calls.push({url,...config});return new Response(JSON.stringify({access_token:"test"}))})
 await api.request("prova@example.org")
 assert.equal(new URL(calls[0].url).searchParams.get("redirect_to"),"https://herbalife-ai-manager.onrender.com/")
 assert.equal(calls[0].headers.Authorization,undefined)
 const token=await api.exchange(base+"/auth/v1/verify?type=recovery&token=example")
 assert.equal(JSON.parse(calls[1].body).type,"recovery")
 await api.verify(token);await assert.rejects(api.save(token,"short"))
 assert.equal(await api.save(token,"example-test-only"),true)
 assert.deepEqual(calls.map(x=>x.method),["POST","POST","GET","PUT","POST"])
 assert.equal(calls[3].headers.Authorization,"Bearer test")
 assert.ok(calls.every(x=>!x.url.includes("example-test-only")&&x.cache==="no-store"))
})
test("Link scaduto e limite email non diventano successi",async()=>{
 const api=recoveryApi(base,"public",async()=>new Response(null,{status:429}))
 await assert.rejects(api.request("a@example.org"),{status:429})
 await assert.rejects(api.verify("invalid"),{status:429})
})
