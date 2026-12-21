import {createSessionStore} from "/session-store.js"
const storage=createSessionStore(localStorage,sessionStorage)
async function openStudio(){
 const token=storage.read()?.access_token
 if(!token)throw Error()
 const r=await fetch("/api/studio",{headers:{Authorization:"Bearer "+token},cache:"no-store"})
 if(!r.ok)throw Error()
 const doc=new DOMParser().parseFromString(await r.text(),"text/html")
 document.body.removeAttribute("style");document.title=doc.title
 document.head.append(...doc.querySelectorAll("style"))
 document.body.replaceChildren(...doc.body.childNodes)
 await import("/studio.js")
}
openStudio().catch(()=>{document.querySelector("p").textContent="Studio riservato. Accedi al gestionale e riapri la pagina dalla dashboard."})
