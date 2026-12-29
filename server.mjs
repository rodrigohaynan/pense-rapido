// Servidor local: jogo no Wi-Fi de casa, com ou sem internet. Uso: npm start
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {fileURLToPath} from 'node:url';
import {handle,ROOM_LIFE} from './src/sala.mjs';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'public'),port=Number(process.env.PORT)||3000,rooms=new Map();
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.webmanifest':'application/manifest+json','.txt':'text/plain; charset=utf-8'};
const lan=()=>Object.values(os.networkInterfaces()).flat().filter(a=>a&&a.family==='IPv4'&&!a.internal).map(a=>`http://${a.address}:${port}`);
const server=http.createServer((req,res)=>{
 const send=(s,d)=>{res.writeHead(s,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(d))},url=new URL(req.url,'http://x').pathname;
 if(url==='/api'){if(req.method!=='POST')return send(405,{error:'Método não permitido.'});let raw='';req.on('data',c=>{raw+=c;if(raw.length>32768)req.destroy()});
  req.on('end',()=>{try{const b=JSON.parse(raw),r=handle(b,rooms,{lan:true,grace:250});send(200,b.action==="ping"?{...r,enderecos:lan()}:r)}catch(e){send(e.status||400,{error:e.status?e.message:'Pedido inválido.',suggest:e.suggest})}});return}
 const file=path.join(root,path.normalize(url==='/'?'/index.html':decodeURIComponent(url)));if(!file.startsWith(root+path.sep))return send(404,{error:'Não encontrado.'});
 fs.readFile(file,(e,d)=>{if(e)return send(404,{error:'Não encontrado.'});res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff'});res.end(d)})});
server.keepAliveTimeout=30000;setInterval(()=>{for(const [k,r] of rooms)if(Date.now()-r.touched>ROOM_LIFE)rooms.delete(k)},60000).unref();
server.listen(port,'0.0.0.0',()=>{console.log('Pense Rápido! no ar:');for(const u of [`http://localhost:${port}`,...lan()])console.log('  '+u)});
