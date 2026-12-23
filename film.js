// Original stereo score. Synthesized offline, identical in the browser and in the masters.
export function score(sport,rate=44100){
 const duration=sport?14:15, frames=duration*rate,tau=2*Math.PI
 const out=[new Float32Array(frames),new Float32Array(frames)]
 let seed=9427
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1)
 const sin=x=>Math.sin(tau*x),hz=n=>440*2**((n-69)/12)
 function add(start,len,amp,fn,pan=0){
  let base=Math.round(rate*start)
  for(let j=0;j<len*rate && j+base<frames;j++){
   let t=j/rate,v=amp*fn(t,t/len)*Math.min(1,t*900,(len-t)*90)
   if(j+base>=0){out[0][j+base]+=v*(1-pan);out[1][j+base]+=v*(1+pan)}
  }
 }
 function tone(time,n,len,g,pan=0,mode=0){
  const f=hz(n)
  add(time,len,g,(t,x)=>{
   const ph=f*t
   if(mode===1)return (sin(ph+.03*sin(ph*2))+.28*sin(ph*2))*Math.exp(-2.8*x)
   const hit=sin(ph+.16*sin(ph*2)*Math.exp(-6*t))+.22*sin(ph*2.002)+.085*sin(ph*3.01)
   return hit*Math.exp(-4*x)*Math.min(1,t*200)
  },pan)
 }
 function rush(start,len,g,pan=0,reverse=false){
  let low=0,soft=0
  add(start,len,g,(t,x)=>{
   let a=reverse?x:1-x
   low+=(noise()-low)*(.012+.32*a*a);soft+=(low-soft)*.079
   return (low-soft*.7)*a**1.5
  },pan)
 }
 function kick(t,g){
  add(t,.38,g,(s,x)=>sin(49*s+2.6*(1-Math.exp(-42*s)))*Math.exp(-10*s)+.15*noise()*Math.exp(-450*s))
 }
 function tap(t,g,p){
  let prev=0
  add(t,.073,g,(s,x)=>{const a=noise(),b=a-prev;prev=a;return b*Math.exp(-61*s)},p)
 }
 function clap(t,g){
  for(const p of [-.3,.3])rush(t+(p+.3)*.016,.13,g,p)
  add(t,.14,g*.45,s=>sin(195*s)*Math.exp(-38*s))
  tap(t,.08,.2)
 }
 function drop(t,g,f,p){
  add(t,.24,g,(s,x)=>sin(f*s*(1+.7*x))*Math.exp(-25*s),p)
 }
 const step=sport?.5:.625
 const accords=sport?[[38,50,53,57,64],[34,50,53,57,62],[36,48,55,60,64],[33,48,52,55,59]]:[[41,57,60,64,67],[40,55,59,62,67],[38,53,57,60,64],[43,55,59,62,69]]
 for(let i=0;i<duration/step;i++){
  const t=i*step,ch=accords[Math.floor(i/4)%4],quiet=sport?t>=3&&t<6:t>=3.25&&t<6.25
  if(quiet)continue
  if(i%4===0){
   ch.slice(1).forEach((n,j)=>tone(t+j*.012,n,step*4,.081,(j-1.5)*.24))
   if(sport)rush(t,1,.21)
  }
  if(sport||i%2===0)kick(t,sport?.67:.46)
  if(i%2)clap(t,.32)
  tap(t+step*.5,.087,.33);tap(t+step*.78,.038,-.32)
  if(sport||!(i%2))tone(t+step*(sport?.34:.05),ch[0]-((sport&&i%2===0)?12:0),step*.78,.29,0,1)
  if(i%4===3)tone(t+.75*step,ch[0]+7,.18,.16,0,1)
  const lead=ch[[4,2,3,1,3,4,2,3][i%8]]+(sport?0:12)
  if(i%4!==1){
   tone(t+step*.5,lead,.52,.094,-.2);tone(t+step*.5+.225,lead,.5,.031,.45)
  }
 }
 if(sport){
  for(let n=0;n<3;n++){const t=3+n;add(t,.15,.23,s=>sin(740*s)*Math.exp(-20*s));kick(t,.37);tap(t+.5,.09,-.25)}
  rush(5.5,.5,.52,0,true);tone(6,86,.88,.17);kick(6,.27)
  for(const m of [0,1,1.5,6,8,10,11.5]){rush(m-.18,.18,.42,.3,true);rush(m,.4,.37,-.3)}
  for(let i=0;i<52;i++)drop(8+Math.abs(noise())*1.35,.04,460+Math.abs(noise())*1050,noise()*.65)
 }else{
  for(const t of [0,1.625,3.25,8.125,10,12.5]){
   rush(t-.215,.215,.26,.18,true);rush(t,.33,.2,-.12)
  }
  for(let i=0;i<3;i++){
   const time=3.25+i
   kick(time,.31);tone(time,76+i*2,.4,.21,0);tap(time,.105,-.18);tap(time+.5,.06,.22)
  }
  rush(5.78,.47,.29,0,true);tone(6.25,83,.86,.21,-.13);tone(6.38,88,1.05,.17,.12)
  for(const at of [6.25,6.52])rush(at,.34,.25)
  for(let i=0;i<42;i++)drop(10+Math.abs(noise())*1.5,.025,540+Math.abs(noise())*660,noise()*.67)
  rush(10,1.4,.15,.3)
  tone(12.5,84,1.65,.18,-.2);tone(12.56,88,1.42,.12,.25)
 }
 for(const channel of out)for(let k=0;k<frames;k++)channel[k]=.92*Math.tanh(channel[k]*1.6)*Math.min(1,(frames-k)/(.18*rate),k/55)
 return out
}
export const extraShots={"1466":["20 porzioni in 4","Quante ne spettano a testa?","5 a testa","20 porzioni divise per 4 persone.","SPORT"],"1467":["Hai lasciato a casa il misurino.","Barattolo o bustine?","Bustine","Il formato da 10 è già porzionato.","BORSA"],"508K":["10% oppure 30 ml?","Quanto siero c’è?","30 ml","Il 10% si riferisce alla niacinamide.","SIERO"],"514K":["Mani o corpo?","Dove usi la lozione?","Su entrambi","Un flacone da 147 ml per due usi.","MANI"],"538K":["30 oppure 50?","Qual è il fattore di protezione?","SPF 30","50 ml è la quantità nel tubetto.","GIORNO"],"402K":["10 bustine da 45 g","Quanto gel c’è in tutto?","450 g","45 g è il peso di una bustina.","FRAGOLA"]}
const boxes={
 "511K":[679,118,821,653],"1433":[518,171,1000,709],"508K":[668,177,832,593],
 "1466":[524,148,979,696],"514K":[677,112,823,659],"1467":[573,142,920,679],
 "538K":[802,493,1239,1800],"402K":[519,217,987,696]
}
export const dailyPicks=[
{"sku":"539K","box":[600,404,909,652],"sport":false,"label":"HL/Skin · Crema notte","quiz":["30 ml + 15 ml","Bastano per riempire il vasetto?","Mancano 5 ml","45 ml in tutto. Il vasetto è da 50.","NOTTE"],"line":"Hai contato anche tu il siero e il contorno occhi? Qui sommiamo solo i volumi delle confezioni. La crema da notte HL/Skin è da 50 ml.","source":"https://www.herbalife.com/it-it/u/products/hl-skin-crema-da-notte-rivitalizzante-50ml-539k"},
{"sku":"141K","box":[517,347,983,695],"sport":true,"label":"Protein Chips · Barbecue","quiz":["10 sacchetti. Siete in 3.","Chi si prende l’ultimo?","Ne avanza 1","3 a testa. Per l’ultimo, morra cinese.","BBQ"],"line":"L’amico che dice «io non ne voglio» adesso è il quarto giocatore. La scatola di Protein Chips Barbecue contiene 10 sacchetti da 30 g.","source":"https://www.herbalife.com/it-it/u/products/protein-chips-barbecue-10-x-30g-141k"},
{"sku":"515K","box":[701,227,799,544],"sport":false,"label":"HL/Skin · Contorno occhi","quiz":["Il doppio di questo tubetto","È il siero o la crema notte?","Il siero","15 ml × 2 = 30 ml. La crema è da 50.","OCCHI"],"line":"Il flacone più alto non sempre contiene di più. Il contorno occhi HL/Skin è da 15 ml, il siero alla niacinamide da 30 ml.","source":"https://www.herbalife.com/it-it/u/products/hl-skin-crema-nutriente-per-il-contorno-occhi-15ml-515k"},
{"sku":"3968","box":[595,52,909,721],"sport":true,"label":"Barrette · Mandorla e vaniglia","quiz":["14 barrette. Siete in due.","Ne hai 6. Divisione giusta?","No, 7 a testa","Il tuo coinquilino ne ha 8. Indaga.","MANDORLA"],"line":"Quello che ha detto «solo un morso» ha lasciato la carta vuota. La confezione mandorla e vaniglia contiene 14 barrette.","source":"https://www.herbalife.com/it-it/u/products/barretta-proteica-arricchita-con-vitamine-vaniglia-14-x-35g-3968"},
{"sku":"2561","box":[612,50,890,717],"sport":false,"label":"Herbal Aloe · Bagnoschiuma","quiz":["Un litro di bagnoschiuma","Quanti tubi come questo?","Quattro","Ogni tubo è da 250 ml.","DOCCIA"],"line":"Tre tubi ancora pieni e uno appena comprato. A 250 ml l’uno hai già fatto un litro.","source":"https://www.herbalife.com/it-it/u/products/herbal-aloe-bagnoschiuma-250ml-2561"},
{"sku":"150K","box":[537,147,975,694],"sport":true,"label":"H24 Achieve · Dark Chocolate","quiz":["Mezzo chilo o meno?","6 barrette da 60 g","360 grammi","Mancano 140 g per mezzo chilo.","DARK"],"line":"La scatola sembra grande. Il dato utile, però, è in piccolo. Sei barrette da 60 g fanno 360 g in totale.","source":"https://www.herbalife.com/it-it/u/products/herbalife24-achieve-barretta-proteica-dark-chocolate-6-x-60g-150k"},
{"sku":"2564","box":[611,48,892,719],"sport":false,"label":"Herbal Aloe · Shampoo","quiz":["Due tubi da 250 ml","Insieme fanno mezzo litro?","Esatto","250 + 250 = 500 ml.","CAPELLI"],"line":"Quel momento in cui ricompri lo shampoo e ne trovi un altro in fondo al cassetto. Adesso hai mezzo litro.","source":"https://www.herbalife.com/it-it/u/products/herbal-aloe-shampoo-fortificante-250ml-2564"},
{"sku":"149K","box":[522,330,1676,1808],"sport":true,"label":"H24 Achieve · Cioccolato e biscotto","quiz":["6 barrette. Tu e 4 amici.","Una a testa. Quante ne restano?","Ne resta 1","Ti eri contato anche tu?","BISCOTTO"],"line":"Se la tua risposta era due, ti sei dimenticato di te. La confezione H24 Achieve cioccolato e biscotto contiene 6 barrette.","source":"https://www.herbalife.com/it-it/u/products/herbalife24-achieve-barretta-proteica-cioccolato-e-biscotto-6-x-60g-149k"},
{"sku":"2562","box":[619,47,882,719],"sport":false,"label":"Herbal Aloe · Gel","quiz":["200 ml contro 250 ml","Quanto manca al gel?","50 ml","È la differenza con il bagnoschiuma.","ALOE"],"line":"Sembrano due tubi della stessa misura. Il gel Herbal Aloe è da 200 ml e il bagnoschiuma da 250 ml.","source":"https://www.herbalife.com/it-it/u/products/herbal-aloe-gel-lenitivo-200ml-2562"},
{"sku":"142K","box":[518,345,983,694],"sport":true,"label":"Protein Chips · Sour Cream","quiz":["10 sacchetti da 30 g","Tre etti o trenta?","Tre etti","300 g. Lo zero stava bene lì.","Dieci per trenta è facile. Il difficile arriva quando qualcuno chiede il peso in etti. La confezione contiene 10 sacchetti."],"line":"Se in testa hai fatto 10 × 30 e poi sei andato in crisi con gli etti, siamo in due. La confezione contiene 10 sacchetti.","source":"https://www.herbalife.com/it-it/u/products/protein-chips-sour-cream-onion-10-x-30g-142k"},
{"sku":"513K","box":[596,260,904,510],"sport":false,"label":"HL/Skin · Ultimate Tension","quiz":["Due vasetti da 50 ml","Più o meno di una lozione?","Meno","100 ml. La lozione mani e corpo è da 147.","CREMA"],"line":"Quarantasette millilitri di differenza. È il motivo per cui confronto le quantità scritte sulle confezioni.","source":"https://www.herbalife.com/it-it/u/products/hl-skin-crema-ultimate-tension-50ml-513k"},
{"sku":"403K","box":[549,159,955,720],"sport":true,"label":"H24 · Rebuild Strength","quiz":["1.000 grammi","Quanti etti sono?","10 etti","Un chilo. Quello zero era un indizio.","Sulla confezione di Herbalife24 Rebuild Strength al cioccolato è scritto 1.000 g. Quale numero hai pensato al primo sguardo?"],"line":"La confezione di Herbalife24 Rebuild Strength al cioccolato indica 1.000 g. Lo zero finale ti ha fatto esitare?","source":"https://www.herbalife.com/it-it/u/products/herbalife24-rebuild-strength-cioccolato-1000g-403k"},
{"sku":"2565","box":[613,49,894,719],"sport":false,"label":"Herbal Aloe · Balsamo","quiz":["Shampoo o balsamo?","Quale dei due contiene di più?","Pari","Entrambi da 250 ml.","BALSAMO"],"line":"Eppure uno dei due finisce sempre prima. Sulla tua mensola chi vince?","source":"https://www.herbalife.com/it-it/u/products/herbal-aloe-balsamo-fortificante-250ml-2565"},
{"sku":"012K","box":[563,146,950,625],"sport":true,"label":"Iced Coffee · Latte Macchiato","quiz":["308 g sul sacchetto","È il peso del caffè pronto?","No","È il peso del prodotto in polvere.","CAFFE"],"line":"Sul sacchetto trovi il peso della polvere. Per sapere come preparare il Latte Macchiato servono le indicazioni in etichetta.","source":"https://www.herbalife.com/it-it/u/products/high-protein-iced-coffee-latte-macchiato-308g-012k"},
{"sku":"1065","box":[645,50,850,721],"sport":false,"label":"Aloe · Mango","quiz":["Se lo leggi in fretta è mezzo litro.","Ma quanti ml mancano?","27 ml","473 ml. Il mezzo litro è a 500.","MANGO"],"line":"Quel «quasi mezzo litro» ha un numero preciso. Controlla se avevi indovinato prima del conto alla rovescia.","source":"https://www.herbalife.com/it-it/u/products/aloe-concentrate-alle-erbe-mango-473ml-1065"},
{"sku":"228K","box":[520,127,980,697],"sport":true,"label":"Formula 1 · Biscotto","quiz":["7 bustine da 26 g","Superi i 200 grammi?","No, sono 182 g","7 × 26. Mancano ancora 18 g.","SETTE"],"line":"Chi ha fatto 7 × 25 e poi ha aggiunto 7? Il calcolo riguarda il peso totale della confezione di Formula 1 Biscotto Croccante.","source":"https://www.herbalife.com/it-it/u/products/formula-1-nutrtional-shake-mix-biscotto-croccante-7-x-26g-228k"},
{"sku":"178K","box":[582,81,927,713],"sport":false,"label":"Infuso · Naturale","quiz":["Due piccoli da 51 g","O uno grande da 102 g?","Stesso peso","51 + 51. Stavolta è un pareggio.","INFUSO"],"line":"Stesso gusto naturale, due formati. Basta confrontare il peso sul fronte dei barattoli.","source":"https://www.herbalife.com/it-it/u/products/infuso-a-base-di-erbe-naturale-51g-178k"},
{"sku":"048K","box":[585,202,1461,1796],"sport":true,"label":"Formula 1 · Vaniglia","quiz":["550 g oppure 780 g","La differenza supera i 200 g?","Sì, è di 230 g","Stesso gusto, due formati.","VANIGLIA"],"line":"Quando cerchi Formula 1 Vaniglia Crème, prima di confrontare le confezioni guarda i grammi. I due formati qui sono 550 e 780 g.","source":"https://www.herbalife.com/it-it/u/products/formula-1-nutritional-shake-mix-vaniglia-creme-780g-048k"},
{"sku":"3976","box":[598,57,906,716],"sport":false,"label":"Barrette · Agrumi","quiz":["14 barrette. Siete in 5.","Due a testa. Ne restano?","Quattro","Dieci distribuite, quattro nella scatola.","AGRUMI"],"line":"La confezione agli agrumi ne contiene 14. Dopo il secondo giro ne restano quattro. Chi si offre di fare il giudice?","source":"https://www.herbalife.com/it-it/u/products/barretta-proteica-arricchita-con-vitamine-agrumi-14-x-3-5g-3976"},
{"sku":"2600","box":[618,205,1442,1795],"sport":true,"label":"Protein Drink Mix · Vaniglia","quiz":["A occhio diresti 600 g.","Di quanto hai sbagliato?","12 grammi","La confezione è da 588 g.","Qui è facile arrotondare ancora prima di leggere. Il formato di Protein Drink Mix Vaniglia è da 588 g."],"line":"Anche tu hai arrotondato prima di leggere? Il formato di Protein Drink Mix Vaniglia è da 588 g.","source":"https://www.herbalife.com/it-it/u/products/protein-drink-mix-vaniglia-588g-2600"}
]
for(const p of dailyPicks){boxes[p.sku]=p.box;extraShots[p.sku]=p.quiz}
export const pickForDay=date=>{const day=Math.floor((Date.parse(date+'T00:00:00Z')-Date.UTC(2026,11,29))/86400000);if(day<0||!Number.isFinite(day))throw Error('Data fuori piano');return dailyPicks[day%dailyPicks.length]}
export function captionFor(p){
 const introduction=['Da Distributore Indipendente Herbalife ti presento ','Il quiz di oggi è su '+p.label+'. Te lo propongo come Distributore Indipendente Herbalife.','Tra i prodotti che propongo come Distributore Indipendente Herbalife c’è ']
 const i=dailyPicks.indexOf(p)%3
 const role=i===1?introduction[1]:introduction[i]+p.label+'.'
 return p.quiz[0]+'\n'+p.quiz[1]+'\n\n'+role+' '+p.line+'\n\nScrivimi '+p.quiz[4]+' in DM per la scheda italiana.'
}
export const isSport=k=>dailyPicks.find(p=>p.sku===k)?.sport??["1433","1466","1467","402K"].includes(k)
const min=Math.min,max=Math.max,pi=Math.PI,cl=x=>max(0,min(1,x)),ease=x=>1-(1-cl(x))**3
const mod=x=>x-Math.floor(x)
export function film(ctx,sku,photos,set,pack,name=""){
 const sport=isSport(sku),hero=sku==="511K"||sku==="1433",W=1080,H=1920,cx=506
 const [x0,y0,x1,y1]=boxes[sku],pw=x1-x0,ph=y1-y0
 const white="#fffaf0",yellow="#ffe273",orange="#ff8c17",dark="#26190d"
 const rnd=i=>mod(Math.sin(i*133.551)*934.951)
 function rect(color,x=0,y=0,w=W,h=H){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 function shade(a,b,top=0,base=H){
  const g=ctx.createLinearGradient(0,top,0,base);g.addColorStop(0,a);g.addColorStop(1,b);rect(g,0,top,W,base-top);if(base<H&&!b.endsWith("00"))rect(b,0,base,W,H-base)
 }
 function glow(x,y,r,ink){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,ink);g.addColorStop(1,"rgba(255,215,100,0)")
  ctx.save();ctx.globalCompositeOperation="screen";rect(g,x-r,y-r,2*r,2*r);ctx.restore()
 }
 function txt(str,x,y,size,style="b",color=white,width=860,align="center",track=0){
  ctx.save()
  ctx.font=(style==="e"?"italic "+size+'px Georgia, serif':style==="d"?size+'px Impact, "Arial Black", sans-serif':style==="r"?size+'px Arial, sans-serif':"bold "+size+'px Arial, sans-serif')
  ctx.textAlign=align;ctx.textBaseline="middle";ctx.fillStyle=color
  if(track)ctx.letterSpacing=track+"px"
  const w=ctx.measureText(str).width
  ctx.translate(x,y);ctx.scale(min(1,width/w),1);ctx.fillText(str,0,0);ctx.restore()
 }
 function shot(which,z,fx=.5,fy=.5){
  const w=photos.width/2,h=photos.height/2,sh=min(h-10,(w-10)*H/W)/max(1,z),sw=sh*W/H
  ctx.drawImage(photos,(which%2)*w+5+(w-sw-10)*cl(fx),Math.floor(which/2)*h+5+(h-sh-10)*cl(fy),sw,sh,0,0,W,H)
 }
 function drop(x,y,r,alpha,foam=false){
  if(x< -r||x>W+r||y<0||y>H)return
  ctx.save();ctx.translate(x,y);ctx.globalAlpha*=alpha
  const g=ctx.createRadialGradient(0,0,0,0,0,r)
  g.addColorStop(0,"#ffffff00");g.addColorStop(.68,"#ffffff08");g.addColorStop(.9,foam?"#fffce28c":"#ff8b1770");g.addColorStop(1,"#ffffffbf")
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,2*pi);ctx.fill()
  ctx.beginPath();ctx.arc(0,0,.78*r,-2.75,-1.69);ctx.lineWidth=max(1,r*.11);ctx.strokeStyle=white;ctx.stroke()
  ctx.restore()
 }
 function spray(t,foam=false){
  const count=foam?38:108
  for(let i=1;i<=count;i++){
   const k=rnd(i+5),life=mod(rnd(i*3)+t*(.33+.36*k)),dir=i%2?1:-1
   const x=foam?rnd(i*66)*W+Math.sin(k*7+t*2)*30:cx+dir*(60+rnd(i*35)*310+life*(185+420*k))
   const y=foam?1930-life*2050:1330-(850+rnd(i*11)*4400)*life+4100*life*life
   if(foam&&Math.abs(x-cx)<190)continue
   drop(x,y,foam?5+40*k*k:2+13*k*k,Math.sin(pi*life)*.81,foam)
  }
 }
 function stage(t,scale=1,center=cx,floor=1280,height=800){
  const w=set.width/2-8,h=w*H/W
  ctx.drawImage(set,sport?set.width/2+4:4,(set.height-h)*.56,w,h,0,0,W,H)
  if(sport)glow(563,1100,550+Math.cos(t*2)*50,"#ff45005f")
  else glow(195+200*Math.sin(t),685,650,"#fff4bf72")
  const hh=height*scale,ww=pw/ph*hh,xx=center-ww/2
  ctx.save();ctx.translate(center,floor-8);ctx.scale(1,.132)
  let g=ctx.createRadialGradient(0,0,0,0,0,ww*.88);g.addColorStop(0,"#160804ec");g.addColorStop(1,"#32150000")
  rect(g,-ww,-ww,ww*2,ww*2);ctx.restore()
  // Rippled mirror on the wet floor
  ctx.save();ctx.translate(center,floor);ctx.scale(1,-1)
  for(let j=0;j<min(310,hh-5);j+=5){
   ctx.globalAlpha=(sport?.42:.28)*(1-j/310)
   ctx.drawImage(pack,x0,y1-(j+5)*ph/hh,pw,5*ph/hh,-ww/2+(2+j*.062)*Math.sin(j*.19+t*7),j,ww,5.25)
  }
  ctx.restore()
  ctx.drawImage(pack,x0,y0,pw,ph,xx,floor-hh,ww,hh)
  glow(center+ww*.42,floor-hh*.76,65+12*Math.cos(3*t),sport?"#ff732557":"#ffde8d59")
  spray(t,!sport)
 }
 function flash(delta,strength=.65){
  if(delta>=0&&delta<.18){ctx.save();ctx.globalAlpha=strength*(1-delta/.18)**2;rect("#ffedc5");ctx.restore()}
 }
 function countdown(u,x,y,r){
  const k=Math.floor(u),fraction=u-k
  ctx.save()
  ctx.beginPath();ctx.arc(x,y,r+11,0,2*pi);ctx.fillStyle="#101816ed";ctx.fill()
  ctx.lineWidth=7;ctx.strokeStyle="#fff6de44";ctx.beginPath();ctx.arc(x,y,r,0,pi*2);ctx.stroke()
  ctx.strokeStyle=yellow;ctx.lineCap="round"
  ctx.beginPath();ctx.arc(x,y,r,-pi/2,-pi/2+2*pi*(1-fraction));ctx.stroke()
  txt(String(3-k),x,y+3,r*(1.15+.22*(1-ease(fraction*5))),"d")
  ctx.restore()
 }
 // Keep both time slots in view while the three-second clock runs.
 function compare(t,answer){
  const u=t-3.25
  const w=photos.width/2,h=photos.height/2
  rect("#141a18")
  for(let i=0;i<2;i++){
   const sy=i?0.544:0.555
   const middle=i?1390:500
   const sw=(w-14)*(.985-.016*min(u,3.8)),sh=sw*1000/W
   ctx.drawImage(photos,w*i+(w-sw)/2,h*sy-sh/2,sw,sh,0,middle-500,W,1000)
  }
  shade("#0000006a","#00000000",0,300)
  shade("#07040000","#080808a3",1550,1920)
  function timeStamp(y,s){
   rect("#0a1413dc",78,y-38,176,77)
   txt(s,166,y+2,46,"b",white,157)
  }
  timeStamp(201,"08:00");timeStamp(1132,"23:00")
  rect("#0d2421",0,827,W,210)
  rect(yellow,0,825,W,4);rect(yellow,0,1036,W,4)
  if(!answer){
   txt("COSA HA SALTATO?",430,936,94,"d",white,703)
   countdown(u,895,931,73)
  }else{
   txt("IL COLLO.",cx,938,138,"d",yellow)
   for(let i=0;i<2;i++){
    const a=cl((t-6.25-.27*i)*2.8)
    if(!a)continue
    ctx.save();ctx.translate(i?526:399,i?1533:635)
    ctx.rotate(i?-.1:-.21)
    for(const [color,line] of [["#47290b80",15],[yellow,9]]){
     ctx.strokeStyle=color;ctx.lineWidth=line;ctx.lineCap="round"
     ctx.beginPath();ctx.ellipse(0,0,i?208:177,i?94:126,0,-1.7,-1.7+6.6*ease(a));ctx.stroke()
    }
    ctx.restore()
   }
  }
 }
 function skin(t){
  if(t<1.625){
   shot(0,1.02+.063*t,.34,.64)
   shade("#08060100","#100e0bea",887,1722)
   txt("TROVA",cx,1220,125,"d",white)
   txt("L’ERRORE.",cx,1410,173,"d",yellow,841)
  }else if(t<3.25){
   const u=t-1.625
   shot(1,1.18-.092*u,.48,.56)
   shade("#060e0e00","#031e1af5",886,1710)
   txt("HAI SOLO",cx,1215,105,"d",white)
   txt("3 SECONDI.",cx,1395,165,"d",yellow)
   flash(u,.22)
  }else if(t<8.125){
   compare(t,t>=6.25);flash(t-6.25,.42)
  }else if(t<10){
   const u=t-8.125
   shot(0,1.36-.092*u,.22,.85)
   shade("#1e0a0200","#120800ea",845,1680)
   txt("SE SFUMI IL TRUCCO",cx,1273,92,"d",white,833)
   txt("SUL COLLO…",cx,1422,135,"d",yellow,839)
  }else if(t<12.5){
   const u=t-10
   shot(2,1.09+.035*u,.70,.97)
   shade("#08030000","#130800ed",1100,1630)
   txt("PERCHÉ TOGLIERLO",cx,1320,97,"d",white,832)
   txt("SOLO DAL VISO?",cx,1455,117,"d",yellow,837)
   flash(u,.26)
  }else{
   const u=t-12.5
   stage(u,1.022+.033*u,510,1310,803)
   txt("HL/Skin",cx,315,110,"b",dark)
   txt("Gel Detergente Levigante",cx,415,56,"r",dark,824)
   txt("VISO E COLLO.",cx,1451,102,"d",dark)
   flash(u,.38)
  }
 }
 function sportFilm(t){
  if(t<1.5){
   const shoe=t>=1
   shot(shoe?2:1,shoe?1.28-(t-1)*.39:1.04+t*.155,.6,.36)
   if(shoe)spray(t)
   shade("#03020000","#030100c2",800,1720)
   txt("HAI SOLO",cx,1170,108,"d",white)
   txt("3 SECONDI.",cx,1365,186,"d",shoe?white:orange,867)
   flash(t-1,.38)
  }else if(t<3){
   const u=t-1.5
   stage(u,1.085-.085*ease(u/.57),cx,1315,769)
   txt("1 BUSTINA",cx,353,135,"d",white)
   txt("QUANTA ACQUA?",cx,1445,126,"d",white)
   flash(u)
  }else if(t<6){
   let u=t-3,k=Math.floor(u),fraction=u-k
   shot(0,1.05+u*.068);rect("#13070292")
   ctx.lineWidth=12;ctx.strokeStyle=orange;ctx.beginPath();ctx.arc(cx,503,170,-pi/2,-pi/2+(1-fraction)*pi*2);ctx.stroke()
   txt(String(3-k),cx,510,199+45*(1-ease(fraction*4)),"d")
   txt("QUANTA ACQUA?",cx,795,100,"d")
   for(let i=0;i<3;i++){
    const y=1000+i*176
    rect("#100d0bdb",174,y-69,668,142);rect(orange,174,y-69,12,142)
    txt("ABC"[i],265,y,66,"b",orange);txt(["250 ml","500 ml","750 ml"][i],551,y,89,"d")
   }
  }else if(t<8){
   const u=t-6
   shot(0,1+.42*(1-ease(u/.53))+.04*u);rect("#00000046");spray(u)
   shade("#00000000","#040100bc",660,1580)
   txt("B",cx,565,119,"d",white)
   txt("500",cx,910,470,"d",white,810)
   txt("ml D’ACQUA",cx,1270,141,"d",white,825)
   flash(u,.85)
  }else if(t<11){
   const u=t-8
   shot(3,1.05+.042*u+.02*Math.sin(20*u)*Math.exp(-2*u),.58,.48)
   glow(760,715,400,"#ff9b183d");shade("#00000000","#090300db",850,1660)
   txt("VERSA LA BUSTINA",cx,1208,97,"d",white,830)
   txt("E AGITA BENE.",cx,1374,159,"d",orange,860)
   flash(u,.29)
  }else{
   const u=t-11
   stage(u,.93+.028*u,cx,1310,765)
   txt("HYDRATE",cx,344,135,"d",white,840)
   txt("GUSTO ARANCIA",cx,451,40,"b",orange,820,"center",7)
   shade("#02000000","#060403c2",1200,1640)
   txt("1 BUSTINA",cx,1390,98,"d",white,842)
   txt("500 ml di acqua",cx,1480,64,"b",white,845)
   txt("Integratore alimentare per adulti",cx,1550,36,"r",white,850)
   flash(u)
  }
 }
 function still(t){
  const [detail,question,result,why]=extraShots[sku],ink=sport?white:dark,pick=dailyPicks.find(p=>p.sku===sku)
  const start=sport?3:3.25,reveal=start+3,last=sport?11:12.5
  const guessing=t>=start&&t<reveal,answer=t>=reveal&&t<last
  const h=Math.min(sport?625:pick?635:725,730*ph/pw)
  const lift=pick?1+.055*Math.cos(2.4*t)*Math.exp(-t*.5):1
  stage(t,((answer?1.09:1)+.045*Math.cos(t*1.6))*lift,cx,1275-(h<530?(530-h)*.45:0),h)
  if(pick){
   const dur=sport?14:15
   rect(sport?"#ffffff33":"#20150826",129,212,754,6)
   rect(sport?yellow:"#60371d",129,212,754*cl(t/dur),6)
   if(t<start)txt("SCEGLI A MENTE",cx,470,34,"b",ink,750,"center",4)
   if(answer)txt("LA RISPOSTA",cx,460,35,"b",ink,695,"center",5)
  }
  if(sport)shade("#04020000","#080401ee",1220,1450)
  if(guessing){
   countdown(t-start,cx,351,106)
   txt(detail,cx,1385,72,"b",ink,838)
   txt(question,cx,1480,67,"b",ink,833)
  }else if(answer){
   txt(result,cx,354,128,"d",ink,803)
   txt(why,cx,1420,64,"b",ink,833);flash(t-reveal,.51)
  }else if(t<start){
   txt("HAI 3 SECONDI",cx,350,112,"d",ink,823)
   txt(detail,cx,1390,75,"b",ink,840)
   txt(question,cx,1492,65,"b",ink,838)
  }else{
   const shortTitle={"1466":"CR7 Drive · Barattolo","1467":"CR7 Drive · Bustine","402K":"H24 Prolong Energy Gel","508K":"HL/Skin · Siero","514K":"HL/Skin · Lozione","538K":"HL/Skin · Crema giorno"}
   txt(pick?.label||shortTitle[sku]||name,cx,368,73,"b",ink,845)
   txt(result,cx,1420,94,"d",ink,834)
   flash(t-last,.4)
  }
 }
 return (t,promo=false)=>{
  ctx.save();ctx.scale(ctx.canvas.width/W,ctx.canvas.height/H)
  if(hero){if(sport)sportFilm(t);else skin(t)}else still(t)
  // Optional commercial export. The clean master never draws a byline.
  if(promo&&t<3){
   rect("#0a100ff2",77,160,346,75)
   txt("ADV · Herbalife",250,198,41,"b",white,318)
  }
  ctx.restore()
 }
}
