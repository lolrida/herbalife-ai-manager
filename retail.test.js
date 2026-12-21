import test from 'node:test'
import assert from 'node:assert/strict'
import {rank,report,pack,unpack,steps,signals} from './retail.js'
const day="2026-12-21"
test("Punteggi e sospensioni",()=>{
const x={...Object.fromEntries(signals.map(s=>[s[0],true])),consent:true,consent_at:day,last_touch:day,consent_source:"prova",stage:"lead"}
assert.equal(rank(x,day).score,100);assert.equal(rank(x,day).ok,true)
for(const v of [{consent:false},{consent_source:" "},{no_reply:true},{stage:"do_not_contact"},{stage:"inactive"}])assert.equal(rank({...x,...v},day).ok,false)
assert.equal(rank(x,"2026-12-28").score,90)
assert.equal(rank({},day).score,0)
})
test("14 fasi, note e deduplicazione",()=>{
for(const step of steps){
const x=pack({step,consent:true,consent_source:"test",next_followup:day},{notes:"originale"},[])
assert.equal(unpack(x).step,step);assert.equal(JSON.parse(x.notes.slice(4)).original,"originale")
if(step===steps[13]){assert.equal(x.consent,false);assert.equal(x.next_followup,null)}}
assert.throws(()=>pack({phone:"+39 3330000000"},{},[{id:"a",phone:"3330000000"}]))
})
test("Separazione cassa, vendite, resi, magazzino e costi",()=>{
const input={orders:["paid","refunded","draft","cancelled","confirmed"].map((status,id)=>({id,status,order_date:day})),order_items:Array.from({length:5},(_,order_id)=>({order_id,quantity:2,unit_price:40,unit_cost:20,product_id:1})),contacts:[],products:[{id:1,cost:20}],expenses:[["Spedizione",4],["Rimborso parziale",6],["Software",10]].map(([category,amount])=>({category,amount,expense_date:day})),rc_cash:[{day,kind:"Uscita",amount:140}],rc_stock:[{product_id:1,kind:"Carico",quantity:7,day}]}
const r=report(input,day);assert.equal(r.n,1);assert.equal(r.sales,80);assert.equal(r.profit,20);assert.equal(r.cash,-140);assert.equal(r.stock[0][2],100);assert.equal(r.ordersNeeded,16);assert.equal(report(input,"2027-01-02").ordersNeeded,null)
})

