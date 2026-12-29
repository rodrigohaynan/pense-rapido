import {getStore} from '@netlify/blobs';
import {cloudAction} from '../../cloud.mjs';
export const config={path:'/api'};
// O aplicativo Android abre o jogo de dentro do próprio celular e usa as salas deste site.
const APP='http://127.0.0.1:8799';
export default async function handler(req){
 const cors=req.headers.get('origin')===APP?{'Access-Control-Allow-Origin':APP,'Access-Control-Allow-Headers':'Content-Type','Access-Control-Allow-Methods':'POST','Access-Control-Max-Age':'86400','Vary':'Origin'}:{};
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
 const send=(d,status=200)=>Response.json(d,{status,headers:{...cors,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
 if(req.method!=='POST')return send({error:'Método não permitido.'},405);
 try{const raw=await req.text();if(raw.length>16384)return send({error:'Pedido muito grande.'},413);let b;try{b=JSON.parse(raw)}catch{return send({error:'JSON inválido.'},400)}
  return send(await cloudAction(getStore({name:'pense-salas-v1',consistency:'strong'}),b));
 }catch(e){if(!e.status)console.error('Pense API',e);return send({error:e.status?e.message:'Erro interno. Tente de novo.',suggest:e.suggest},e.status||500)}
}
