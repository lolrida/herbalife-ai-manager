import {test} from 'node:test'
import assert from 'node:assert/strict'
import {gzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import {studio} from './cloud.js'
test("Accesso studio solo titolare verificato",async()=>{
const original=globalThis.fetch
try{
 process.env.STUDIO_OWNER_SHA256=createHash("sha256").update("owner").digest("hex")
 process.env.STUDIO_DATA_GZ=gzipSync("private").toString("base64")
 for(const [id,status] of [["invalid",401],["other",403],["owner",200]]){
 globalThis.fetch=async()=>new Response(JSON.stringify({id}),{status:id==="invalid"?401:200})
 let code,body
 await studio({method:"GET",headers:{authorization:"Bearer test"}},{writeHead(n){code=n},end(v){body=v?.toString()}})
 assert.equal(code,status);assert.equal(body,status===200?"private":undefined)
 }
}finally{globalThis.fetch=original}
})
