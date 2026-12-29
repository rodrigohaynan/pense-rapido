// Três jogadores simulados falando com a sala que roda dentro do APK.
import assert from 'node:assert/strict';import {BANCO} from '../src/banco.mjs';
const U='http://127.0.0.1:8799',api=async(b,h={})=>{const r=await fetch(U+'/api',{method:'POST',headers:{'Content-Type':'application/json',...h},body:JSON.stringify(b)});return {s:r.status,...await r.json().catch(()=>({}))}},dorme=ms=>new Promise(r=>setTimeout(r,ms));
assert.match(await (await fetch(U+'/')).text(),/Pense Rápido/);const p=await api({action:'ping'});assert.equal(p.jogo,'pense-rapido');console.log('ping',p);
const a=await api({action:'create',name:'Ana',cfg:{n:3,modo:'rapido',nivel:'facil',ouro:false}}),j=async name=>({code:a.code,token:(await api({action:'join',code:a.code,name})).token}),A={code:a.code,token:a.token},B=await j('Bia');await j('Caio');
assert.equal((await api({action:'rooms'})).rooms[0].n,3);assert.equal((await api({action:'join',code:a.code,name:'Bia'})).s,409);assert.equal((await api({action:'ping'},{Origin:'http://mal.com'})).s,403);
let s=(await api({...A,action:'start'})).state;while(s.phase!=='valendo'){await dorme(200);s=(await api({...A,action:'state'})).state}
const c=BANCO.find(q=>q.p===s.q.p&&s.q.a.includes(q.a[0])),ok=s.q.a.indexOf(c.a[0]);await api({...B,action:'answer',mid:s.mid,q:0,c:ok,ms:400});await dorme(500);s=(await api({...A,action:'state'})).state;assert.equal(s.phase,'resposta');assert.equal(s.players[1].pts,10);
const t=Date.now();for(let i=0;i<100;i++)await api({...A,action:'state'});console.log('consulta média',(Date.now()-t)/100,'ms');console.log('SERVIDOR_OK');
