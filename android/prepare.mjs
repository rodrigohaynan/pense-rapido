// Monta os arquivos do APK a partir do mesmo código do site.
import fs from 'node:fs';import path from 'node:path';import {motor} from '../build.mjs';
const out=process.argv[2];fs.mkdirSync(path.join(out,'web'),{recursive:true});
for(const f of ['index.html','manifest.webmanifest','icon-192.png','icon-512.png','convite.jpg'])fs.copyFileSync('public/'+f,path.join(out,'web',f));
const engine=motor()+`
// Salas do celular que hospeda. Uma cópia fica salva: se o Android fechar o app, a sala continua ao abrir de novo.
const salas=new Map();try{for(const r of JSON.parse(localStorage.getItem('salas')||'[]'))if(Date.now()-r.touched<ROOM_LIFE)salas.set(r.code,r)}catch{}
let salvo=0;const guarda=()=>{salvo=Date.now();try{localStorage.setItem('salas',JSON.stringify([...salas.values()]))}catch{}};
globalThis.nativeDispatch=raw=>{try{const b=JSON.parse(raw);for(const [k,r] of salas)if(Date.now()-r.touched>ROOM_LIFE)salas.delete(k);const body=handle(b,salas,{lan:true,grace:250});if(!['ping','rooms'].includes(b.action)&&(b.action!=='state'||Date.now()-salvo>4000))guarda();return JSON.stringify({status:200,body})}catch(e){return JSON.stringify({status:e.status||500,body:{error:e.status?e.message:'Erro na sala deste celular.',suggest:e.suggest}})}};`;
fs.writeFileSync(path.join(out,'engine.js'),engine);fs.writeFileSync(path.join(out,'engine.html'),'<!doctype html><meta charset="utf-8"><script>'+engine.replace(/<\/script/gi,'<\\/script')+'</script>');
