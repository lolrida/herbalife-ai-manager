import {studio} from './cloud.js';
import http from 'node:http';
import fs from 'node:fs/promises';
import coach from './api/coach.js';
const files={'/recovery.js':['recovery.js','text/javascript; charset=utf-8'],'/studio.js':['studio.js','text/javascript; charset=utf-8'],'/retail.js':['retail.js','text/javascript; charset=utf-8'],'/studio-entry.js':['studio-entry.js','text/javascript; charset=utf-8'],'/studio':['studio-entry.html','text/html; charset=utf-8'],'/session-store.js':['session-store.js','text/javascript; charset=utf-8'],'/icon.png':['icon.png','image/png'],'/':['index.html','text/html; charset=utf-8'],'/app.js':['app.js','text/javascript; charset=utf-8'],'/style.css':['style.css','text/css; charset=utf-8'],'/manifest.webmanifest':['manifest.webmanifest','application/manifest+json']};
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
const file=files[path];if(!file){res.writeHead(404);return res.end('Not found')}
const data=await fs.readFile(new URL(file[0],import.meta.url));res.writeHead(200,{'Content-Type':file[1]});return res.end(req.method==='HEAD'?undefined:data)
}catch{if(!res.headersSent)res.writeHead(500);res.end('Service error')}
});
if(process.env.NODE_ENV!=='test')server.listen(Number(process.env.PORT||10000),process.env.RENDER==='true'?'0.0.0.0':'127.0.0.1');