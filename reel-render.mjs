import {createCanvas,loadImage} from '@napi-rs/canvas'
import {film,score,isSport,dailyPicks,pickForDay,captionFor} from './film.js'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import fs from 'node:fs'
const day=process.argv[2],out=process.argv[3]||'quiz',ff=process.env.FFMPEG||'ffmpeg'
const proposed=process.argv[4]?JSON.parse(fs.readFileSync(process.argv[4],'utf8')):null
const p=proposed?.sku?dailyPicks.find(v=>v.sku===proposed.sku):pickForDay(day)
if(!p)throw Error('Invalid product')
if(proposed){
 if(!Array.isArray(proposed.quiz)||proposed.quiz.length!==5||!proposed.quiz.every(x=>typeof x==='string'&&x.length>0&&x.length<53)||!proposed.line||proposed.line.length>500)throw Error('Quiz fields')
 // Keep the verified product code even when the daily question changes.
 p.quiz.splice(0,4,...proposed.quiz.slice(0,4));p.line=proposed.line
}
const {sku}=p,base='https://www.herbalife.com/assets/market-reusable-assets/emea/italy/images/canister/pc-'+sku.toLowerCase()+'-it.png'
async function resource(path){
 const r=await fetch(path,{signal:AbortSignal.timeout(20000)})
 if(!r.ok||!r.headers.get('content-type')?.startsWith('image/'))throw Error('Missing product image')
 return Buffer.from(await r.arrayBuffer())
}
const pack=await loadImage(process.env.PACK_DIR?process.env.PACK_DIR+'/'+sku+'_0.png':await resource(base))
const set=await loadImage(fs.readFileSync(new URL('./set2.webp',import.meta.url)))
if(pack.width<p.box[2]||pack.height<p.box[3])throw Error('Check image bounds')
const sport=isSport(sku),w=720,h=1280,canvas=createCanvas(w,h),ctx=canvas.getContext('2d')
const draw=film(ctx,sku,null,set,pack,p.label);const render=t=>draw(t,false)
const sheet=createCanvas(900,400),sc=sheet.getContext('2d')
for(const [i,t] of [.6,4.2,7.3,13.4].entries()){
 render(t);sc.drawImage(canvas,225*i,0,225,400)
 if(!i)fs.writeFileSync(out+'-cover.jpg',canvas.toBuffer('image/jpeg',96))
}
fs.writeFileSync(out+'-proof.jpg',sheet.toBuffer('image/jpeg',90))
fs.writeFileSync(out+'.json',JSON.stringify({day,sku,source:p.source,caption:captionFor(p),seconds:sport?14:15},null,2))
if(!process.env.PREVIEW_ONLY){
 const data=score(sport),stereo=new Float32Array(data[0].length*2)
 for(let i=0;i<stereo.length;i++)stereo[i]=data[i%2][i>>1]
 const file=out+'.pcm'
 fs.writeFileSync(file,Buffer.from(stereo.buffer))
 const args=['-loglevel','error','-xerror','-y','-f','rawvideo','-pix_fmt','rgba','-s',w+'x'+h,'-r','25','-i','pipe:0','-f','f32le','-ar','44100','-ac','2','-i',file,'-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-c:v','libx264','-threads','3','-crf','20','-preset','veryfast','-maxrate','1900k','-bufsize','3600k','-movflags','+faststart','-c:a','aac','-b:a','256k','-af',sport?'lowpass=f=9500,lowpass=f=10800,loudnorm=I=-14:TP=-2.5:LRA=8,aresample=48000,alimiter=limit=0.46:attack=4:release=70:level=false:latency=true':'lowpass=f=10200,lowpass=f=11300,loudnorm=I=-14:TP=-2.5:LRA=8,aresample=48000,alimiter=limit=0.51:attack=4:release=70:level=false:latency=true','-ar','48000',out+'.mp4']
 const p=spawn(ff,args,{stdio:['pipe','ignore','inherit'],windowsHide:true}),exit=once(p,'exit')
 for(let j=0;j<25*(sport?14:15);j++){
  render(j/25)
  if(!p.stdin.write(Buffer.from(canvas.data())))await once(p.stdin,'drain')
 }
 p.stdin.end();const [code]=await exit;fs.unlinkSync(file);if(code!==0)throw Error('encoding');console.log('OK',out,fs.statSync(out+'.mp4').size)
}
