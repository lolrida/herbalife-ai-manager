import test from 'node:test'
import assert from 'node:assert/strict'
import {priorities,answerLocal} from './client-guide.js'
const day='2026-12-22'
const c={id:'a',name:'Maria G.',stage:'customer',next_followup:'2026-12-21T23:23:00Z',consent:true,consent_at:'2026-11-09',consent_source:'fonte e canale',requested:'HL/Skin'}
const d={contacts:[{...c,id:'b',name:'Marco T.',consent_source:null},c,{...c,id:'c',name:'Luca R.',stage:'do_not_contact'}],activities:[],orders:[{contact_id:'a',status:'paid',id:1,order_date:day},{contact_id:'a',status:'draft',id:2,order_date:day}],order_items:[{order_id:1,quantity:2,unit_price:14.11}],profiles:[{discount:35}],products:[{sku:'511K',name:'Detergente',pv:21.3,price:31.46,discount_base:28.35}]}
test('Only eligible contacts enter the agenda, using Rome dates',()=>{let x=priorities(d,day);assert.equal(x[0].dueAt,day);assert.deepEqual(x.filter(r=>r.late).map(r=>r.c.id),['a']);assert.equal(x[0].total,28.22)})
test('Private guide answers for named contacts and distinguishes paid orders with missing rows',()=>{assert.match(answerLocal('Maria',d,day),/28,22/);assert.match(answerLocal('Maria',{...d,order_items:[]},day),/incomplete/);assert.match(answerLocal('Luca',d,day),/sospeso/)})
test('Discount is based on the SKU basis and a blank query stays blank',()=>{assert.match(answerLocal('prezzo 511K',d,day),/9,92/);assert.equal(answerLocal(' ',d,day),undefined)})
test('No reply and undocumented consent must not be suggested',()=>{let text=answerLocal('Chi devo ricontrollare oggi?',d,day);assert.match(text,/Maria/);assert.doesNotMatch(text,/Marco|Luca/);assert.equal(priorities({...d,contacts:[{...c,no_reply:true}]},day)[0].late,false)})
test('quantities use cents, catalogue names work and plans reach the strategy engine',()=>{
 assert.match(answerLocal('Margine per 3 pezzi 511K',d,day),/29,76/)
 assert.match(answerLocal('Detergente',d,day),/21,54/)
 assert.equal(answerLocal('Trova clienti',d,day),undefined)
 assert.equal(answerLocal('Preparami un piano operativo per oggi in base ai dati',d,day),undefined)
})
test('top margin only considers active products',()=>{
 const data={...d,products:[...d.products,{...d.products[0],sku:'9999',discount_base:45,active:false}]}
 assert.match(answerLocal('Quali prodotti hanno i margini più alti?',data,day),/511K/)
 assert.doesNotMatch(answerLocal('Quali prodotti hanno i margini più alti?',data,day),/9999/)
})
