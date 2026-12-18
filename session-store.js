const key="hm-session";
function safe(fn){try{return fn()}catch{return null}}
export function createSessionStore(persistent,temporary){
function parse(value){return safe(()=>{const s=JSON.parse(value||"null");return s?.access_token&&s?.refresh_token?s:null})}
function read(){return parse(safe(()=>persistent.getItem(key)))||parse(safe(()=>temporary.getItem(key)))}
function write(value){const s={access_token:value.access_token,refresh_token:value.refresh_token,expires_at:value.expires_at||Math.floor(Date.now()/1000)+Number(value.expires_in||3600)};const raw=JSON.stringify(s);let saved=false;try{persistent.setItem(key,raw);saved=true}catch{}if(saved)safe(()=>temporary.removeItem(key));else safe(()=>temporary.setItem(key,raw));return s}
function clear(){safe(()=>persistent.removeItem(key));safe(()=>temporary.removeItem(key))}
function restore(){const s=read();return s?write(s):null}
return {read,write,clear,restore};
}
