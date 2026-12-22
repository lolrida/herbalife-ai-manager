import test from 'node:test'
import assert from 'node:assert/strict'
import {extract,fromBackup,writeRegister} from './registers.js'
const schemas={rc_cash:[["amount","Importo","number",true]]}
const id='da5e5bb6-ca0f-4514-913a-dd01b574a10f'
const row={id,amount:6.25}
test('legacy rows round trip with their original ids and no owner fields',()=>{
 const records=fromBackup({rc_cash:[row]},schemas)
 assert.deepEqual(records,[{kind:"rc_cash",fields:{amount:6.25},id}])
 const data=extract(records)
 assert.deepEqual(data.rc_cash,[row])
 assert.deepEqual(data.rc_stock,[])
})
test('untrusted backups and unexpected fields are rejected',()=>{
 for(const data of [{contacts:[]},{rc_cash:[row,row]},{rc_cash:[{...row,user_id:"x"}]},{rc_cash:[{...row,amount:{}}]}])assert.throws(()=>fromBackup(data,schemas))
})
test('updates address the selected type and row and detect missing records',async()=>{
 const calls=[]
 const send=async(...args)=>{calls.push(args);return [row]}
 await writeRegister(send,'rc_cash','PATCH',{amount:6.25},id)
 assert.deepEqual(calls[0],['/rest/v1/retail_records?kind=eq.rc_cash&id=eq.'+id,'PATCH',{fields:{amount:6.25}}])
 await assert.rejects(writeRegister(async()=>[],'rc_cash','DELETE',undefined,id))
})
