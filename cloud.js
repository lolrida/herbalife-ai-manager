import {gunzipSync} from "node:zlib"
import {createHash} from "node:crypto"
export async function studio(req,res){
 const token=req.headers.authorization||""
 function stop(code){res.writeHead(code);res.end()}
 if(req.method!=="GET")return stop(405)
 if(!/^Bearer [^\s]+$/.test(token))return stop(401)
 const base="https://zmzddynfdnrhcvivbtms.supabase.co"
 const auth=await fetch(base+"/auth/v1/user",{headers:{apikey:process.env.SUPABASE_PUBLISHABLE_KEY||"sb_publishable_G5L4kzD_mPWNYVA7Tf4Pcw_e4rM1a4F",Authorization:token},redirect:"error",signal:AbortSignal.timeout(9000)})
 if(!auth.ok)return stop(401)
 const {id}=await auth.json()
 if(!id||createHash("sha256").update(id).digest("hex")!==process.env.STUDIO_OWNER_SHA256)return stop(403)
 if(!process.env.STUDIO_DATA_GZ)return stop(503)
 const html=gunzipSync(Buffer.from(process.env.STUDIO_DATA_GZ,"base64"),{maxOutputLength:400000})
 res.writeHead(200,{"content-type":"text/html; charset=utf-8"})
 res.end(html)
}
