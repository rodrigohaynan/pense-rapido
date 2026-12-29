import {handle,ROOM_LIFE} from './src/sala.mjs';
const fail=(m,s)=>{throw Object.assign(new Error(m),{status:s})};
// Netlify Blobs com escrita condicional: dois toques ao mesmo tempo nunca se sobrescrevem.
export async function cloudAction(store,b,o={}){
 if(!b||typeof b!=='object'||Array.isArray(b))fail('Pedido inválido.',400);
 const at=Date.now(),opt={grace:900,...o}; // a chegada vale pela hora do pedido, não pela fila de gravação
 if(b.action==='ping')return handle(b,new Map(),opt,at);
 if(b.action==='create'){for(let i=0;i<8;i++){const rooms=new Map(),r=handle(b,rooms,opt,at);if((await store.setJSON(r.code,rooms.get(r.code),{onlyIfNew:true})).modified)return r}fail('Tente criar a sala de novo.',503)}
 const code=String(b.code??'').trim().toUpperCase();if(!/^[A-HJ-NP-Z2-9]{5}$/.test(code))fail('Sala não encontrada. Confira o código.',404);
 for(let i=0;i<30&&Date.now()-at<8000;i++){
  const rec=await store.getWithMetadata(code,{type:'json',consistency:'strong'});if(!rec?.data)fail('Sala não encontrada. Confira o código.',404);
  const room=rec.data,before=JSON.stringify(room),rooms=new Map([[code,room]]),r=handle(b,rooms,opt,b.action==='answer'?at:Date.now());
  if(!rooms.has(code)){await store.delete(code);return r}
  if(JSON.stringify(room)===before)return r;
  if((await store.setJSON(code,room,{onlyIfMatch:rec.etag})).modified)return r;
  if(b.action==='state'&&i>1)return r; // consulta não precisa disputar a gravação
  await new Promise(q=>setTimeout(q,15+Math.random()*Math.min(160,25*(i+1))));
 }
 fail('Sala ocupada. Tente de novo.',409);
}
export async function cleanup(store,now=Date.now()){let n=0;const {blobs}=await store.list();for(const {key} of blobs){const r=await store.get(key,{type:'json'});if(!r||now-(r.touched||0)>ROOM_LIFE){await store.delete(key);n++}}return n}
