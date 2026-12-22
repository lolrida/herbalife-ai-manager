export const kinds=['rc_stock','rc_cash','rc_content','rc_tests','rc_kb']
export function extract(rows){
 const data=Object.fromEntries(kinds.map(kind=>[kind,[]]))
 for(const row of rows)if(kinds.includes(row.kind))data[row.kind].push({...row.fields,id:row.id})
 return data
}
export function fromBackup(value,schemas){
 const invalid=()=>{throw Error("Backup dei registri non valido. Nessun dato modificato.")}
 if(!value||typeof value!=="object"||Array.isArray(value))invalid()
 const rows=[],ids=new Set()
 for(const [kind,list] of Object.entries(value)){
  if(!kinds.includes(kind)||!Array.isArray(list))invalid()
  for(const item of list){
   if(!item||typeof item.id!=="string"||!(/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(item.id))||ids.has(item.id))invalid()
   const {id,...fields}=item
   ids.add(id)
   if(!Object.keys(fields).every(k=>schemas[kind].some(([name])=>name===k)))invalid()
   for(const [key,,type,required] of schemas[kind]){
    const v=fields[key]
    if(v==null||v===""){if(required)invalid();continue}
    if(type==="number"?typeof v!=="number"||!Number.isFinite(v)||v<0:typeof v!=="string")invalid()
    if(Array.isArray(type)&&!type.includes(v))invalid()
    if(type==="date"&&(!/^\d{4}-\d{2}-\d{2}$/.test(v)||!Number.isFinite(Date.parse(v))))invalid()
   }
   rows.push({kind,id,fields})
  }
 }
 return rows
}
export async function writeRegister(request,kind,method,fields,id){
 if(!kinds.includes(kind))throw Error("Registro sconosciuto")
 const path="/rest/v1/retail_records"
 if(method==="POST")return request(path,"POST",{kind,fields})
 if(!id||!["PATCH","DELETE"].includes(method))throw Error("Operazione non valida")
 const rows=await request(path+"?kind=eq."+kind+"&id=eq."+encodeURIComponent(id),method,method==="PATCH"?{fields}:undefined)
 if(!rows?.length)throw Error("Riga assente o già eliminata. Aggiorna la pagina.")
 return rows
}
