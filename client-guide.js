import {rank} from './retail.js'
export function fold(value){
 return String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
}
const euro=x=>x.toLocaleString('it-IT',{style:'currency',currency:'EUR'})
const itDate=value=>new Date(value).toLocaleDateString('it-IT',{day:'numeric',month:'short',year:'numeric',timeZone:'Europe/Rome'})
export function guidance(c,d,day){
 const {ok,score}=rank(c,day)
 const blocked=c.stage==='do_not_contact'||c.step==='Non contattare'||c.no_reply||c.stage==='inactive'
 const safe=ok&&!blocked
 const dueAt=[c.next_followup?new Date(c.next_followup).toLocaleDateString('sv-SE',{timeZone:'Europe/Rome'}):null,c.reorder_on].filter(Boolean).sort()[0]
 const late=!!(safe&&dueAt&&dueAt<=day)
 const actions=d.activities.filter(x=>x.contact_id===c.id).sort((a,b)=>Date.parse(b.occurred_at)-Date.parse(a.occurred_at))
 const orders=d.orders.filter(o=>o.contact_id===c.id&&o.status==='paid').sort((a,b)=>b.order_date.localeCompare(a.order_date))
 const ledger=orders.map(o=>{
  const items=d.order_items.filter(x=>x.order_id===o.id)
  return {...o,items,total:items.length?items.reduce((s,i)=>s+Math.round(i.unit_price*i.quantity*100),0)/100:null}
 })
 const total=ledger.every(x=>x.total!==null)?ledger.reduce((s,x)=>s+x.total,0):null
 const review=!!(c.review_on&&c.review_on<=day)
 let state=late?'In agenda':safe?'Attivo':blocked?'In pausa':'Da verificare'
 let suggestion
 if(blocked)suggestion=c.no_reply?'Nessuna risposta. Attendi una nuova richiesta spontanea.':'Contatto sospeso. Non programmare messaggi.'
 else if(!safe)suggestion=c.consent?'Il consenso è incompleto. Verifica data, origine, canale e finalità prima di contattare la persona.':'Manca il consenso al contatto. Mantieni la scheda in pausa.'
 else if(review)suggestion='Controlla se i dati sono ancora necessari prima di usarli.'
 else if(dueAt&&dueAt>day)suggestion='Attendi la scadenza del '+itDate(dueAt)+'. '+(c.next_action||'Verifica la richiesta prima di procedere.')
 else if(c.next_action)suggestion=c.next_action
 else if(c.reorder_on&&c.reorder_on<=day)suggestion='Controlla il riordino previsto e verifica che sia stato richiesto.'
 else if(c.requested)suggestion='Verifica la scheda di '+c.requested+' e rispondi solo alla domanda ricevuta.'
 else if(ledger.length)suggestion='Verifica la consegna dell’ultimo ordine e le eventuali richieste di assistenza.'
 else suggestion='Registra l’esigenza espressa e concorda il prossimo passo.'
 return {c,actions,ledger,total,safe,blocked,score,dueAt,late,review,state,suggestion}
}
export function priorities(d,day){
 return d.contacts.map(c=>guidance(c,d,day)).sort((a,b)=>Number(b.late)-Number(a.late)||Number(b.safe)-Number(a.safe)||(a.dueAt||'9999').localeCompare(b.dueAt||'9999')||b.score-a.score||a.c.name.localeCompare(b.c.name,'it'))
}
export function answerLocal(question,d,day){
 const q=fold(question),terms=q.split(' '),rows=priorities(d,day)
 if(!q)return
 const candidates=d.products.filter(p=>p.active!==false&&p.discount_base!=null)
 const rate=Number(d.profiles[0]?.discount??35)
 const margin=p=>Math.round(Number(p.discount_base)*rate)
 const top=/margini? (piu alti|maggiori)|margine (piu alto|migliore|maggiore)|rende di piu|guadagno di piu|confronta margini/.test(q)
 const exact=candidates.filter(p=>p.sku&&terms.includes(fold(p.sku)))
 const tokens=terms.filter(t=>t.length>=3&&!['quanto','guadagno','guadagnerei','costo','prezzo','prezzi','listino','vendita','del','della','per','con','sul','sulla','prodotto','margine','margini','costa','qual','quale','sono','come','pezzi','confezioni','unita','flaconi','vendo','vendendo','due','tre','euro','mostrami','codice'].includes(t))
 const byName=candidates.filter(p=>tokens.length&&tokens.every(t=>fold(p.name).includes(t)))
 const selection=exact.length?exact:top?[...candidates].sort((a,b)=>margin(b)-margin(a)).slice(0,5):byName
 if(selection.length&&(top||exact.length||/\b(prezzo|prezzi|costa|margine|margini|guadagno|guadagnerei|listino|costo|pv|prodotto)\b/.test(q)||tokens.length===terms.length)){
  const amount=q.match(/\b(\d{1,3}) (?:pezzi|confezioni|unita|flaconi|bustine)\b/)?.[1]
  const qty=Number(amount||1)
  if(!qty)return 'Indica almeno un pezzo.'
  const line=p=>{
   const discount=margin(p),price=Math.round(Number(p.price)*100)
   return p.sku+' · '+p.name+'\nListino '+euro(price/100)+' · '+Number(p.pv).toLocaleString('it-IT')+' PV · sconto teorico '+euro(discount/100)+'\nCosto stimato '+euro((price-discount)/100)+(qty>1?'\n'+qty+' pezzi al listino · totale '+euro(qty*price/100)+' · margine teorico '+euro(qty*discount/100):'')
  }
  return (top&&!exact.length?'Margini per pezzo in ordine decrescente\n\n':'')+selection.slice(0,5).map(line).join('\n\n')+'\n\nStima al '+rate+'% sulla base sconto, prima di spese e rettifiche. '+(selection.length>5?'Specifica il codice per limitare i risultati.':'')
 }
 const named=rows.filter(({c})=>fold(c.name).split(' ').some(x=>x.length>2&&terms.includes(x)))
 if(named.length===1){
  const x=named[0]
  return x.c.name+' · '+x.state+'\n'+x.suggestion+'\n'+x.ledger.length+' ordini pagati · '+(x.total===null?'Righe ordine incomplete':euro(x.total))+(x.actions.length?'\nUltima conversazione del '+itDate(x.actions[0].occurred_at):'')
 }
 if(named.length>1)return 'Più contatti corrispondono. Apri la scheda corretta in Clienti.'
 if(/acquisire clienti|trova(re)? clienti|strategia social|piano operativo|piano di oggi/.test(q))return
 const check=/consens|verifica|sospes|pausa/.test(q),reorder=/riordin/.test(q)
 if(check||reorder||/chi devo|chi contatt|chi richiam|priorit|scadenz|oggi|follow up|clienti/.test(q)){
  const pick=rows.filter(x=>check?!x.safe:reorder?x.safe&&x.c.reorder_on&&x.c.reorder_on<=day:x.late)
  const blocked=rows.filter(x=>!x.safe).length
  return (check?'Schede da verificare o sospese':reorder?'Riordini da verificare':'Scadenze attive fino a oggi')+' · '+pick.length+'\n'+pick.slice(0,6).map(x=>x.c.name+' — '+x.suggestion).join('\n')+(!check&&blocked?'\n'+blocked+' schede escluse per consenso incompleto o sospensione.':'')+(!pick.length?'\nNessuna azione in questa categoria.':'')
 }
}
