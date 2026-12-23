import test from 'node:test'
import assert from 'node:assert/strict'
import {dailyPicks,pickForDay,captionFor,extraShots} from './film.js'
test('daily quizzes are distinct and contain a complete answer, a public source and a DM keyword',()=>{
 assert.equal(new Set(dailyPicks.map(p=>p.sku)).size,20)
 for(const p of dailyPicks){
  assert.ok(p.source.startsWith('https://www.herbalife.com/it-it/u/products/'))
  assert.ok(p.source.endsWith(p.sku.toLowerCase()))
  assert.equal(p.quiz.length,5)
  assert.ok(p.quiz[2].length<21)
  assert.ok(extraShots[p.sku]===p.quiz)
  assert.doesNotMatch(captionFor(p),/pubblicit|sponsorizz|#adv|Firenze|Rida Carola|@/i)
  assert.match(captionFor(p),/Distributore Indipendente Herbalife/)
  assert.ok(captionFor(p).includes('Scrivimi '+p.quiz[4]+' in DM'))
 }
})
test('date selection crosses the year in the correct order',()=>{
 assert.equal(pickForDay('2026-12-29').sku,'539K')
 assert.equal(pickForDay('2026-12-30').quiz[2],'Ne avanza 1')
 assert.equal(pickForDay('2027-01-01').sku,'3968')
 assert.throws(()=>pickForDay('2026-12-28'))
})
test('January product labels stay separate from the quiz setup',()=>{
 const p=pickForDay('2027-01-05')
 assert.equal(p.sku,'149K')
 assert.match(p.label,/Achieve.*Cioccolato e biscotto/)
 assert.match(p.quiz[0],/6 barrette.*4 amici/)
 assert.match(captionFor(p),/Ne restano|ne restano/)
 assert.doesNotMatch(captionFor(p),/Il quiz di oggi è su Hai /)
 assert.equal(pickForDay('2027-01-01').quiz[2],'No, 7 a testa')
})

test('All 28 Reel codes are single unique words and the renderer keeps the right keyword',()=>{
 const keys=['GEL','SHAKER',...Object.values(extraShots).map(q=>q[4])]
 assert.equal(keys.length,28)
 assert.equal(new Set(keys).size,keys.length)
 for(const key of keys)assert.match(key,/^[A-Z]{3,15}$/)
 for(const item of dailyPicks)assert.equal(captionFor(item).match(/Scrivimi ([A-Z]+) in DM/)[1],item.quiz[4])
})
