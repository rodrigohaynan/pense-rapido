import test from 'node:test';import assert from 'node:assert/strict';
import {handle,draw,config,PADRAO,seeded} from '../src/sala.mjs';import {BANCO,TEMAS} from '../src/banco.mjs';import {cloudAction,cleanup} from '../cloud.mjs';
function lab(cfg={},names=['Ana','Bia','Caio'],opt={grace:250}){
 let now=1e12;const rooms=new Map(),call=(b,at=now)=>handle(b,rooms,opt,at);
 const a=call({action:'create',name:names[0],cfg:{poderes:false,ouro:false,...cfg}}),P={[names[0]]:{code:a.code,token:a.token}};for(const n of names.slice(1)){const j=call({action:'join',code:a.code,name:n});P[n]={code:a.code,token:j.token}}
 const go=(n,action,x={})=>call({...P[n],action,...x}).state,st=n=>go(n,'state'),room=()=>rooms.get(a.code);
 const open=()=>{now=room().openAt+1;return st(names[0])},ok=()=>room().qs[room().qi].o.indexOf('0');
 const ans=(n,ms,right=true)=>{now=Math.max(now,room().openAt+ms);const r=room(),c=right?ok():(ok()+1)%4;return go(n,'answer',{mid:r.mid,q:r.qi,c,ms})};
 const pts=()=>Object.fromEntries(room().players.map(p=>[p.name,p.pts]));
 return {P,go,st,room,open,ok,ans,pts,rooms,call,wait:ms=>{now+=ms},set:t=>{now=t},get now(){return now}};
}
test('banco: quatro alternativas distintas, todos os temas e níveis',()=>{
 assert.ok(BANCO.length>2000);for(const t of TEMAS)for(const n of [1,2,3])assert.ok(BANCO.filter(q=>q.t===t.id&&q.n===n).length>=14,t.id+n);
 for(const q of BANCO)assert.equal(new Set(q.a).size,4,q.p);
});
test('sorteio: sem repetição, respeita nível e temas, posições equilibradas',()=>{
 const pos=[0,0,0,0];for(let i=0;i<60;i++){const c=config({n:30,nivel:'dificil',temas:['esportes','historia']}),l=draw(c);assert.equal(new Set(l.map(x=>x.i)).size,30);for(const x of l){const q=BANCO[x.i];assert.equal(q.n,3);assert.ok(['esportes','historia'].includes(q.t));pos[x.o.indexOf('0')]++}}
 assert.ok(Math.min(...pos)>330,String(pos));
 const c=config({n:12,nivel:'crescente'}),l=draw(c).map(x=>BANCO[x.i].n);assert.deepEqual(l,[1,1,1,1,2,2,2,2,3,3,3,3]);
 assert.deepEqual(draw(c,[],seeded(5)),draw(c,[],seeded(5)));
 const first=draw(config({n:50}));const again=draw(config({n:50}),first.map(x=>x.i));assert.ok(!again.some(x=>first.some(y=>y.i===x.i)));
});
test('rápido: só o primeiro certo pontua; quem errou antes perde; quem errou depois não perde',()=>{
 const L=lab({modo:'rapido',nivel:'facil',n:3});let s=L.go('Ana','start');assert.equal(s.phase,'ler');assert.equal(s.q.ok,undefined);L.open();assert.equal(L.st('Bia').phase,'valendo');
 s=L.ans('Caio',900,false);assert.equal(s.mine.ok,false);assert.equal(s.players.find(p=>p.name==='Caio').st,'errou');assert.equal(L.st('Ana').phase,'valendo');
 s=L.ans('Bia',1500);assert.equal(s.mine.ok,true);assert.equal(s.phase,'valendo');assert.equal(L.st('Ana').players.find(p=>p.name==='Bia').st,'respondeu');
 L.wait(300);s=L.st('Ana');assert.equal(s.phase,'resposta');assert.deepEqual(L.pts(),{Ana:0,Bia:10,Caio:-5});assert.equal(s.q.ok,L.ok());
});
test('rápido: atraso de rede não rouba a vez de quem tocou antes',()=>{
 const L=lab({modo:'rapido',nivel:'facil',n:3});L.go('Ana','start');L.open();const r=L.room(),o=r.openAt;
 L.set(o+1500);L.go('Bia','answer',{mid:r.mid,q:0,c:L.ok(),ms:1450});L.set(o+1700);L.go('Ana','answer',{mid:r.mid,q:0,c:L.ok(),ms:1200});L.wait(300);L.st('Caio');
 assert.deepEqual(L.pts(),{Ana:10,Bia:0,Caio:0});
});
test('tempo informado impossível é ignorado',()=>{
 const L=lab({modo:'rapido',nivel:'facil',n:3,tempo:20});L.go('Ana','start');L.open();const r=L.room();L.set(r.openAt+9000);L.go('Bia','answer',{mid:r.mid,q:0,c:L.ok(),ms:1});assert.equal(L.room().players[1].ans.ms,9000);
});
test('todos pontuam: mais rápido ganha mais; dobro e escudo',()=>{
 const L=lab({modo:'todos',nivel:'facil',n:3,tempo:10,poderes:true});L.go('Ana','start');const r=L.room();L.go('Ana','power',{mid:r.mid,q:0,k:'d'});L.go('Caio','power',{mid:r.mid,q:0,k:'e'});const h=L.go('Bia','power',{mid:r.mid,q:0,k:'m'});assert.equal(h.mine.hide.length,2);assert.ok(!h.mine.hide.includes(L.ok()));
 L.open();L.ans('Ana',2000);L.ans('Bia',6000);const s=L.ans('Caio',7000,false);assert.equal(s.phase,'resposta');assert.deepEqual(L.pts(),{Ana:18,Bia:7,Caio:0});assert.equal(L.room().players[0].pw.d,0);
});
test('sobrevivência: quem perde as três vidas sai e o último vence',()=>{
 const L=lab({modo:'vidas',nivel:'facil',n:20});L.go('Ana','start');for(let i=0;i<3;i++){L.open();L.ans('Ana',800);L.ans('Bia',900,false);L.ans('Caio',1000,false);assert.equal(L.room().phase,'resposta');L.set(L.room().nextAt+1);L.st('Ana')}
 const s=L.st('Ana');assert.equal(s.phase,'final');assert.equal(s.hist.length,3);assert.deepEqual(s.players.map(p=>p.vidas),[3,0,0]);
});
test('partida inteira só com o relógio, revanche sem repetir pergunta',()=>{
 const L=lab({n:5,nivel:'misto'},['Ana','Bia']);L.go('Ana','start');const ids=L.room().qs.map(x=>x.i);for(let i=0;i<400&&L.room().phase!=='final';i++){L.wait(300);L.st('Ana');if(i%30===0)L.st('Bia')}
 assert.equal(L.room().phase,'final');L.go('Ana','start');assert.ok(!L.room().qs.some(x=>ids.includes(x.i)));assert.deepEqual(L.pts(),{Ana:0,Bia:0});
});
test('robôs jogam sozinhos e ficam mais fortes no difícil',()=>{
 const win={};for(const lv of ['facil','dificil']){let sum=0;for(let k=0;k<12;k++){const L=lab({n:10,modo:'todos',nivel:'medio'},['Ana'],{grace:0,solo:true});L.go('Ana','bot',{level:lv});L.go('Ana','start');for(let i=0;i<4000&&L.room().phase!=='final';i++){L.wait(250);L.st('Ana')}assert.equal(L.room().phase,'final');sum+=L.room().players[1].ok}win[lv]=sum}
 assert.ok(win.dificil>win.facil*1.3,JSON.stringify(win));
});
test('sala: apelido repetido, vaga de volta, expulsão, saída de quem organiza, chat',()=>{
 const L=lab({n:5});assert.throws(()=>L.call({action:'join',code:L.P.Ana.code,name:'ana'}),e=>e.status===409&&e.suggest==='ana 2');
 assert.throws(()=>L.go('Bia','start'),/organiza/);assert.throws(()=>L.go('Bia','chat',{text:'vai se ferrar'}),e=>e.status===422);
 L.wait(1000);let s=L.go('Bia','chat',{text:'Bora!'});assert.equal(s.chat.at(-1).t,'Bora!');L.go('Ana','start');assert.throws(()=>L.go('Bia','chat',{text:'x'}),/chat volta/);
 L.go('Ana','kick',{id:L.room().players[2].id});assert.throws(()=>L.st('Caio'),e=>e.status===410);
 L.go('Bia','state');L.call({...L.P.Ana,action:'leave'});assert.equal(L.st('Bia').host,true);L.call({...L.P.Bia,action:'leave'});
 const v=L.call({action:'join',code:L.P.Ana.code,name:'Rodrigo'});assert.equal(v.state.host,true);assert.equal(v.state.phase,'lobby');assert.equal(v.state.players.length,1);
 const w=L.call({action:'join',code:L.P.Ana.code,name:'Rodrigo',old:v.token});assert.equal(w.state.players.length,1);assert.throws(()=>L.call({action:'join',code:L.P.Ana.code,name:'Rodrigo',old:'x'}),e=>e.status===409);
});
test('quem chega no meio entra na próxima pergunta com zero',()=>{
 const L=lab({n:5,nivel:'facil'},['Ana','Bia']);L.go('Ana','start');L.open();const d=L.call({action:'join',code:L.P.Ana.code,name:'Duda'});L.P.Duda={code:d.code,token:d.token};assert.equal(L.ans('Duda',500).mine.c,null);L.ans('Ana',700);L.wait(300);L.st('Ana');L.set(L.room().nextAt+1);L.st('Ana');L.open();assert.notEqual(L.ans('Duda',500).mine.c,null);
});
test('modo kids: só perguntas infantis, erro sem perda, chat livre com filtro',()=>{
 const L=lab({kids:true,modo:'todos',n:10,erro:'duro',tempo:8});assert.equal(L.room().cfg.erro,'sem');assert.ok(L.room().cfg.tempo>=15);L.wait(1000);L.go('Bia','chat',{text:'Eu tenho um gato chamado Pipoca, e você?'});
 for(const t of ['vai p.u.t.a','m3rd4','caraaaalho','você é idiota','fala no 67 99999-1234','olha www.site.com']){L.wait(1000);assert.throws(()=>L.go('Bia','chat',{text:t}),e=>e.status===422,t)}
 for(const t of ['Boston é longe','A computação é legal','Vou custar a chegar','Que cachorro fofo','Minha vó fez pamonha','Eu e o Caio ou a Ana'])assert.ok((L.wait(1000),L.go('Bia','chat',{text:t})),t);
 L.go('Ana','start');assert.equal(L.room().qs.length,10);assert.ok(L.room().qs.every(x=>BANCO[x.i].t==='kids'));L.open();L.ans('Bia',900,false);assert.ok(L.pts().Bia===0);
 for(let i=0;i<40;i++)assert.ok(draw(config({n:20})).every(x=>BANCO[x.i].t!=='kids'));
});
test('quem criou a sala retoma a organização ao voltar',()=>{
 const L=lab({n:5}),dono=()=>L.room().players.find(p=>p.id===L.room().host).name;
 assert.throws(()=>L.go('Bia','claim'),/já voltou/);
 for(let i=0;i<8;i++){L.wait(10000);L.st('Bia');L.st('Caio');L.go('Ana','state',{v:0})} // app em segundo plano não conta como presente
 assert.equal(L.st('Bia').hostAway,true);L.go('Bia','claim');assert.equal(dono(),'Bia');L.go('Ana','state',{v:0});assert.equal(dono(),'Bia');
 assert.equal(L.go('Ana','state',{v:1}).host,true);assert.equal(L.st('Bia').host,false);assert.throws(()=>L.go('Bia','start'),/organiza/);
 L.call({...L.P.Ana,action:'leave'});const h=dono();assert.notEqual(h,'Ana'); // saiu de vez: outro assume, e ela retoma pelo mesmo aparelho
 const v=L.call({action:'join',code:L.P.Bia.code,name:'Ana Paula',old:L.P.Ana.token});assert.equal(v.state.host,true);assert.equal(dono(),'Ana Paula');
 const z=L.call({action:'join',code:L.P.Bia.code,name:'Zeca',old:'falso'});assert.equal(z.state.host,false);
 L.wait(70000);L.st('Bia');L.go('Bia','claim');const w=L.call({action:'join',code:L.P.Bia.code,name:'Ana Paula'});assert.equal(w.state.host,true);
});
test('partida pausa quando ninguém está conectado',()=>{
 const L=lab({n:5},['Ana','Bia']);L.go('Ana','start');L.open();L.wait(300000);const s=L.st('Ana');assert.equal(s.qi,0);assert.equal(s.phase,'valendo');
});
// Imita o Netlify Blobs: atraso de rede e gravação condicional.
function blobs(ms=[25,70]){const m=new Map();let v=0,conf=0;const d=()=>new Promise(r=>setTimeout(r,ms[0]+Math.random()*(ms[1]-ms[0])));return {m,get conf(){return conf},async getWithMetadata(k){await d();const x=m.get(k);return x?{data:JSON.parse(x.s),etag:x.e}:null},async get(k){return m.has(k)?JSON.parse(m.get(k).s):null},async setJSON(k,o,{onlyIfNew,onlyIfMatch}={}){await d();const x=m.get(k);if(onlyIfNew&&x||onlyIfMatch&&x?.e!==onlyIfMatch){conf++;return {modified:false}}m.set(k,{s:JSON.stringify(o),e:'e'+ ++v});return {modified:true}},async delete(k){m.delete(k)},async list(){return {blobs:[...m.keys()].map(key=>({key}))}}}}
test('online: 12 pessoas tocando juntas, nenhuma resposta se perde',async()=>{
 const S=blobs(),a=await cloudAction(S,{action:'create',name:'P0',cfg:{n:3,modo:'todos',nivel:'facil',tempo:30,poderes:false}}),T=[a.token];for(let i=1;i<12;i++)T.push((await cloudAction(S,{action:'join',code:a.code,name:'P'+i})).token);
 await cloudAction(S,{action:'start',code:a.code,token:T[0]});const r=JSON.parse(S.m.get(a.code).s);r.openAt=Date.now()-1000;r.endsAt=r.openAt+30000;S.m.set(a.code,{s:JSON.stringify(r),e:'x'});const ok=r.qs[0].o.indexOf('0'),t=Date.now();
 await Promise.all(T.map((token,i)=>cloudAction(S,{action:'answer',code:a.code,token,mid:r.mid,q:0,c:ok,ms:900+i})));
 const f=JSON.parse(S.m.get(a.code).s);assert.equal(f.phase,'resposta');assert.ok(f.players.every(p=>p.ok===1));assert.equal(f.first,f.players[0].id);console.log('12 respostas em',Date.now()-t,'ms, conflitos',S.conf);
 assert.equal(await cleanup(S,Date.now()+3*3600000),1);
});
