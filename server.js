import {studio} from './cloud.js';
import http from 'node:http';
import fs from 'node:fs/promises';
import coach from './api/coach.js';
const packs=new Map()
const files={'/registers.js':['registers.js','text/javascript; charset=utf-8'],'/client-guide.js':['client-guide.js','text/javascript; charset=utf-8'],'/film.js':['film.js','text/javascript; charset=utf-8'],'/set0.webp':['set0.webp','image/webp'],'/set1.webp':['set1.webp','image/webp'],'/set2.webp':['set2.webp','image/webp'],'/recovery.js':['recovery.js','text/javascript; charset=utf-8'],'/studio.js':['studio.js','text/javascript; charset=utf-8'],'/retail.js':['retail.js','text/javascript; charset=utf-8'],'/studio-entry.js':['studio-entry.js','text/javascript; charset=utf-8'],'/studio':['studio-entry.html','text/html; charset=utf-8'],'/session-store.js':['session-store.js','text/javascript; charset=utf-8'],'/icon.png':['icon.png','image/png'],'/':['index.html','text/html; charset=utf-8'],'/app.js':['app.js','text/javascript; charset=utf-8'],'/style.css':['style.css','text/css; charset=utf-8'],'/manifest.webmanifest':['manifest.webmanifest','application/manifest+json']};
const security={'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','Cache-Control':'no-store','Content-Security-Policy':"default-src 'self'; connect-src 'self' https://zmzddynfdnrhcvivbtms.supabase.co; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"};
export const server=http.createServer(async(req,res)=>{
for(const [k,v] of Object.entries(security))res.setHeader(k,v);
const path=new URL(req.url,'http://localhost').pathname;
try{
if(path==='/api/studio')return await studio(req,res);
if(path==='/healthz'&&req.method==='GET'){res.writeHead(200,{'Content-Type':'application/json'});return res.end(JSON.stringify({ok:true}))}
if(path==='/api/coach'){
let body='';if(req.method==='POST'){for await(const chunk of req){body+=chunk;if(body.length>12000){res.writeHead(413);return res.end()}}try{req.body=JSON.parse(body)}catch{res.writeHead(400);return res.end(JSON.stringify({error:'JSON non valido'}))}}
res.status=function(code){this.statusCode=code;return this};res.json=function(data){this.setHeader('Content-Type','application/json');return this.end(JSON.stringify(data))};return await coach(req,res)}
if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end()}
const match=/^\/pack\/(511K|1433|508K|1466|514K|1467|538K|402K|539K|141K|515K|3968|2561|150K|2564|149K|2562|142K|513K|403K|2565|012K|1065|228K|178K|048K|3976|2600)$/.exec(path)
if(match){
 const code=match[1].toLowerCase()
 let img=packs.get(code)
 if(!img||Date.now()-img.time>86400000){
  const u="https://www.herbalife.com/assets/market-reusable-assets/emea/italy/images/canister/pc-"+code+"-it.png"
  try{
   const r=await fetch(u,{redirect:"error",signal:AbortSignal.timeout(10000)})
   if(!r.ok||!r.headers.get("content-type")?.startsWith("image/png")||Number(r.headers.get("content-length"))>5000000)throw Error()
   const bytes=Buffer.from(await r.arrayBuffer())
   if(bytes.length>5000000||bytes.readUInt32BE(0)!==0x89504e47)throw Error()
   img={time:Date.now(),bytes};packs.set(code,img)
  }catch{if(!img){res.writeHead(502);return res.end()}}
 }
 res.writeHead(200,{'Content-Type':'image/png','Cache-Control':'private, max-age=3600'});return res.end(req.method==='HEAD'?undefined:img.bytes)
}
const file=files[path];if(!file){res.writeHead(404);return res.end('Not found')}
const data=await fs.readFile(new URL(file[0],import.meta.url));res.writeHead(200,{'Content-Type':file[1]});return res.end(req.method==='HEAD'?undefined:data)
}catch{if(!res.headersSent)res.writeHead(500);res.end('Service error')}
});
if(process.env.NODE_ENV!=='test')server.listen(Number(process.env.PORT||10000),process.env.RENDER==='true'?'0.0.0.0':'127.0.0.1');
