export const steps="Nuovo contatto|Interesse confermato|Conversazione avviata|Esigenze comprese|Proposta preparata|Proposta presentata|In attesa di decisione|Ordine confermato|Ordine consegnato|Assistenza post-vendita|Cliente ricorrente|Cliente inattivo|Opportunità persa|Non contattare".split("|")
export const signals=[["explicit_interest","Interesse esplicito",25],["price_request","Richiesta info o prezzo",20],["fit","Compatibilità dichiarata",15],["intention","Intenzione di acquisto",15],["recent","Interazione negli ultimi 7 giorni",10],["meeting","Disponibilità incontro",10],["repeat_interest","Richiesta riordino",5]]
export const extra=[["step","Fase commerciale",steps,true],["source","Provenienza"],["segment","Segmento",["Da definire","Fitness","Lifestyle","Skincare","Benessere","Clienti"]],["interest","Esigenza espressa"],["preferences","Preferenze e canale"],["requested","Prodotti richiesti"],["budget","Budget dichiarato €","number"],["consent_source","Prova, canale e finalità del consenso"],["last_touch","Ultima interazione","date"],["next_action","Azione concordata"],["reorder_on","Riordino previsto","date"],["review_on","Rivedere conservazione","date"],["content_ref","ID contenuto"],["no_reply","Silenzio • sospendi","checkbox"],...signals.filter(s=>s[0]!=="recent").map(([k,l])=>[k,l,"checkbox"])]
export function parse(row){try{return row.notes?.startsWith("RC1 ")?JSON.parse(row.notes.slice(4)):{} }catch{return {}}}
export function unpack(row){const a=parse(row),step=row.stage==="do_not_contact"?steps[13]:a.step||steps[({lead:0,interested:1,presentation:5,customer:8,inactive:11})[row.stage]||0];return {...row,...Object.fromEntries(extra.map(([k])=>[k,a[k]])),step}}
export function pack(d,row,others){
 const normalize=n=>(n||"").replace(/\D/g,"").replace(/^(0039|39)(?=\d{10}$)/,"")
 if(others.some(x=>x.id!==row.id&&((normalize(d.phone)&&normalize(d.phone)===normalize(x.phone))||(d.email&&d.email.trim().toLowerCase()===x.email?.trim().toLowerCase()))))throw Error("Recapito già nel CRM. Aggiorna la scheda esistente.")
 const i=steps.indexOf(d.step);if(i<0)throw Error("Fase mancante")
 d.stage=i===13?"do_not_contact":i>=11?"inactive":i>=7?"customer":i>=4?"presentation":i?"interested":"lead"
 if(i===13){d.consent=false;d.reorder_on=null}
 if(i>=11||d.no_reply||!d.consent)d.next_followup=null
 if(d.consent&&!d.consent_source?.trim()&&(!row.consent||d.next_followup!==row.next_followup))throw Error("Documenta la fonte o sospendi il consenso.")
 const a=parse(row);a.original=a.original??(row.notes?.startsWith("RC1 ")?"":row.notes||"")
 a.changes=[...(a.changes||[]),[new Date().toISOString(),d.step,!!d.consent,Object.keys(d).filter(k=>d[k]!==row[k])]].slice(-40)
 for(const [k] of extra){a[k]=d[k];delete d[k]}d.notes="RC1 "+JSON.stringify(a);return d
}
export function rank(c,day){
 const age=(Date.parse(day)-Date.parse(c.last_touch))/86400000
 const ok=!!(c.consent&&c.consent_at&&c.consent_source?.trim()&&!c.no_reply&&!["inactive","do_not_contact"].includes(c.stage))
 const reasons=signals.filter(([k])=>k==="recent"?age>=0&&age<7:c[k]===true)
 const score=reasons.reduce((s,x)=>s+x[2],0)
 return {ok,score,label:["Bassa","Da coltivare","Interessato","Caldo","Molto alta"][Math.min(4,Math.floor(score/20))],why:reasons.map(x=>x[1]+" +"+x[2]).join(" · ")||"Nessun segnale documentato"}
}
export function report(d,day){
 const month=day.slice(0,7),inside=s=>s?.startsWith(month)&&s<=day
 const orders=d.orders.filter(o=>o.status==="paid"&&inside(o.order_date)),ids=new Set(orders.map(o=>o.id)),rows=d.order_items.filter(i=>ids.has(i.order_id)),costs=d.expenses.filter(e=>inside(e.expense_date))
 const sum=(xs,f)=>xs.reduce((s,x)=>s+Math.round(100*f(x)),0)/100
 const sales=sum(rows,x=>x.quantity*x.unit_price),cost=sum(rows,x=>x.quantity*x.unit_cost)
 const amount=xs=>sum(xs,x=>+x.amount),refund=amount(costs.filter(x=>x.category==="Rimborso parziale")),net=sales-refund,gross=net-cost
 const variable=amount(costs.filter(x=>["Spedizione","Commissione","Campione"].includes(x.category))),contribution=gross-variable,profit=Math.round((sales-cost-amount(costs))*100)/100
 const avg=orders.length?contribution/orders.length:0
 const cash=sum(d.rc_cash.filter(x=>inside(x.day)),x=>x.amount*(x.kind==="Entrata"?1:-1))
 const groups=new Map()
 function inc(k,v){groups.set(k,(groups.get(k)||0)+v)}
 for(const o of orders){
 const lines=rows.filter(x=>x.order_id===o.id),m=sum(lines,x=>x.quantity*(x.unit_price-x.unit_cost))
 const c=d.contacts.find(x=>x.id===o.contact_id)
 inc("Cliente · "+(c?.name||"N/D"),m);inc("Canale · "+(parse(o).channel||c?.source||"N/D"),m)
 inc("Contenuto · "+(parse(o).content_ref||"N/D"),m)
 for(const l of lines)inc("Prodotto · "+(d.products.find(x=>x.id===l.product_id)?.name||"N/D"),l.quantity*(l.unit_price-l.unit_cost))
 }
 const stock=d.products.map(p=>{
 const movements=d.rc_stock.filter(x=>x.product_id===p.id&&x.day<=day)
 const sold=d.order_items.filter(i=>i.product_id===p.id&&d.orders.some(o=>o.id===i.order_id&&o.status==="paid"&&o.order_date<=day))
 const q=movements.reduce((s,x)=>s+(x.kind==="Carico"?1:-1)*x.quantity,0)-sold.reduce((s,x)=>s+x.quantity,0)
 return [p.name,q,q*p.cost]})
 return {sales,net,cost,refund,gross,variable,profit,avg,cash,groups,stock,n:orders.length,missing:Math.max(0,500-profit),ordersNeeded:avg>0?Math.ceil(Math.max(0,500-profit)/avg):null}
}
