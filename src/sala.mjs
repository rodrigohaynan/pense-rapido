import {randomBytes,randomInt} from 'node:crypto';
import {BANCO,TEMAS} from './banco.mjs';
// Regras do Pense Rápido!: a mesma sala roda no site, no computador, no app Android e dentro da página (robôs).
export const ROOM_LIFE=2*3600000,MAX=20;
const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',AWAY=60000,OFFLINE=30000,CHAT=60;
const fail=(m,status=400,extra)=>{throw Object.assign(new Error(m),{status,...extra})};
const hex=n=>randomBytes(n).toString('hex'),clean=(s,n)=>String(s??'').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,n);
const norm=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
export const MODOS=['rapido','todos','vidas'],NIVEIS=['facil','medio','dificil','misto','crescente'],ERROS=['sem','leve','duro'],BOTS=['facil','medio','dificil'];
export const BASE=[10,20,30],PADRAO={modo:'rapido',nivel:'misto',n:10,tempo:12,temas:[],erro:'leve',poderes:true,ouro:true,kids:false};
const PODERES={m:1,d:1,e:1};
// Filtro de palavrões: ignora acentos, números no lugar de letras, letras repetidas e letras separadas (p.u.t.a).
const FEIO=/^(?:caralh|karalh|merd|bucet|bocet|fod[aeiou]|fud[ei]|arombad|piroc|cuza|vagabund|xerec|xoxot|punhet|boquet|escrot|putari|putinh|desgracad|corn[oa]s?$|put[ao]s?$|pora$|poha$|krl$|crl$|cu$|cus$|cacete$|viad[oa]s?$|viadinh|pqp$|fdp$|vsf$|vtnc$|tnc$|tmnc$|xota$|rapariga)/,FEIO_KIDS=/^(?:idiot|imbeci|otari|babac|bosta|bostinh|trouxa|retardad|estupid|ridicul|nojent)/;
const LETRA={'0':'o','1':'i','3':'e','4':'a','@':'a','5':'s','$':'s','7':'t','!':'i','*':''};
export function moderate(t,kids=false){
 const x=norm(t).replace(/[013457@$]/g,c=>LETRA[c]),w=x.split(/[^a-z]+/).filter(Boolean),solta=(x.match(/(?:(?<![a-z])[a-z](?![a-z])[^a-z]*){3,}/g)||[]).map(s=>s.replace(/[^a-z]/g,''));
 const l=[...w,...solta,...solta.flatMap(s=>[...s].map((_,i)=>s.slice(i)))].map(s=>s.replace(/(.)\1+/g,'$1'));
 if(l.some(s=>FEIO.test(s)||kids&&FEIO_KIDS.test(s))||/vai (?:se|te) f[eo]/.test(x))fail('Use uma linguagem respeitosa.',422);
 if(kids&&(/(?:\d[\s().-]*){8,}/.test(t)||/https?:|www\.|\.com\b|\S@\S+\./i.test(t)))fail('No modo kids, não mande telefone, e-mail nem link.',422);
}
export function config(c,old=PADRAO){
 c=c&&typeof c==='object'?c:{};const pick=(v,l,d)=>l.includes(v)?v:d,int=(v,a,b,d)=>Number.isInteger(v)?Math.min(b,Math.max(a,v)):d;
 const ids=TEMAS.map(t=>t.id),temas=Array.isArray(c.temas)?ids.filter(t=>c.temas.includes(t)):old.temas;
 const kids=typeof c.kids==='boolean'?c.kids:!!old.kids;if(kids)return {modo:pick(c.modo,MODOS,old.modo),nivel:'facil',n:int(c.n,3,50,old.n),tempo:int(c.tempo,15,30,Math.max(20,old.tempo)),temas:[],erro:'sem',poderes:false,ouro:typeof c.ouro==='boolean'?c.ouro:old.ouro,kids:true};
 return {kids:false,modo:pick(c.modo,MODOS,old.modo),nivel:pick(c.nivel,NIVEIS,old.nivel),n:int(c.n,3,50,old.n),tempo:int(c.tempo,5,30,old.tempo),temas:temas.length===ids.length?[]:temas,erro:pick(c.erro,ERROS,old.erro),poderes:typeof c.poderes==='boolean'?c.poderes:old.poderes,ouro:typeof c.ouro==='boolean'?c.ouro:old.ouro};
}
// ---------- sorteio das perguntas ----------
export function seeded(seed){let a=seed>>>0;return n=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return Math.floor(((t^t>>>14)>>>0)/4294967296*n)}}
let index=null;
function byThemeLevel(){if(index)return index;index={};BANCO.forEach((q,i)=>{const t=index[q.t]??=[null,{},{},{}],f=t[q.n][q.g||'']??=[];f.push(i)});return index}
export function draw(cfg,avoid=[],rnd=randomInt){
 const ix=byThemeLevel(),temas=cfg.kids?['kids']:cfg.temas.length?cfg.temas:TEMAS.map(t=>t.id),used=new Set(),fam={},out=[],cap=Math.max(1,Math.ceil(cfg.n/8));
 const old=new Set(avoid);let bag=[];
 const level=k=>cfg.nivel==='facil'?1:cfg.nivel==='medio'?2:cfg.nivel==='dificil'?3:cfg.nivel==='crescente'?1+Math.min(2,Math.floor(k*3/cfg.n)):[1,1,1,1,2,2,2,2,3,3][rnd(10)];
 const find=(t,n,strict)=>{
  const fams=Object.entries(ix[t]?.[n]||{}).map(([g,l])=>[g,l.filter(i=>!used.has(i)&&(!strict||!old.has(i)))]).filter(([g,l])=>l.length&&(!strict||!g||(fam[g]||0)<cap));
  if(!fams.length)return -1;const w=fams.flatMap(f=>f[0]?[f]:[f,f,f,f]),[,l]=w[rnd(w.length)];return l[rnd(l.length)];
 };
 for(let k=0;k<cfg.n;k++){
  if(!bag.length)bag=[...temas];const t=bag.splice(rnd(bag.length),1)[0],n=level(k);let i=find(t,n,true);
  if(i<0)for(const x of temas)if((i=find(x,n,true))>=0)break;
  if(i<0)i=find(t,n,false);
  if(i<0)for(const x of temas)for(const m of [n,2,1,3])if(i<0)i=find(x,m,false);
  if(i<0)break;
  used.add(i);const q=BANCO[i];if(q.g)fam[q.g]=(fam[q.g]||0)+1;
  const o=[0,1,2,3];for(let a=3;a>0;a--){const b=rnd(a+1);[o[a],o[b]]=[o[b],o[a]]}
  out.push({i,o:o.join('')});
 }
 if(cfg.ouro&&out.length>4){const g=Math.max(1,Math.round(out.length/10));for(let k=0;k<g;k++)out[1+rnd(out.length-2)].x=1}
 if(out.length>2)out[out.length-1].x=2;
 return out;
}
// ---------- jogadores ----------
const seat=(b,now)=>{const name=clean(b.name,16);if(!name)fail('Digite seu apelido.');moderate(name);return {id:hex(4),token:hex(16),name,av:Number.isInteger(b.av)&&b.av>=0&&b.av<24?b.av:0,seen:now,...zero()}};
const zero=()=>({pts:0,ok:0,no:0,seq:0,best:0,ms:0,win:0,vidas:3,out:0,pw:{...PODERES},from:0,ans:null,use:null,hide:null,d:null});
const PLAY=['ler','valendo','resposta'],humans=r=>r.players.filter(p=>!p.bot);
const present=(p,now)=>p.bot||now-p.seen<OFFLINE,inGame=(r,p)=>p.from<=r.qi&&(r.cfg.modo!=='vidas'||p.vidas>0);
const q=r=>BANCO[r.qs[r.qi].i],right=r=>r.qs[r.qi].o.indexOf('0');
function openQuestion(r,at){
 const len=q(r).p.length;r.phase='ler';r.lerAt=at;r.openAt=at+(r.cfg.kids?Math.min(6500,Math.max(2800,1700+len*62)):Math.min(5200,Math.max(2300,1500+len*34)));r.endsAt=r.openAt+r.cfg.tempo*1000;r.closeAt=null;r.nextAt=null;
 for(const p of r.players){p.ans=p.use=p.hide=p.d=null;if(p.bot&&inGame(r,p))plan(r,p)}
}
function plan(r,p){
 const kid=r.cfg.kids,k=BOTS.indexOf(p.bot),n=q(r).n-1,hit=kid?[45,60,75][k]:[[52,38,28],[74,60,44],[91,82,70]][k][n],roll=randomInt(100),c=right(r),lim=r.cfg.tempo*1000;
 const [a,b]=kid?[[7000,14000],[5000,11000],[3500,8000]][k]:[[3600,8200],[2200,6200],[1200,4000]][k],ms=Math.min(lim-300,a+randomInt(b-a)+n*350);
 if(roll>=hit&&randomInt(100)<35){p.plan=null;return} // às vezes o robô não arrisca
 p.plan={c:roll<hit?c:(c+1+randomInt(3))%4,ms};
}
function resolve(r,at){
 const n=q(r).n,ok=right(r),mult=r.qs[r.qi].x?2:1,base=BASE[n-1]*mult,pen=Math.round(base*({sem:0,leve:.5,duro:1})[r.cfg.erro]),lim=r.cfg.tempo*1000;
 const play=r.players.filter(p=>inGame(r,p)),order=play.filter(p=>p.ans).sort((a,b)=>a.ans.ms-b.ans.ms||a.ans.at-b.ans.at),first=order.find(p=>p.ans.c===ok)||null;
 for(const p of play){
  const a=p.ans,x=p.use==='d'?2:1;let d=0,res='nada';
  if(a&&a.c===ok){
   if(r.cfg.modo==='rapido'&&p!==first)res='tarde';
   else{d=(r.cfg.modo==='rapido'?base:Math.round(base*(1-.5*Math.min(1,a.ms/lim))))*x;res='certo'}
   p.ok++;p.ms+=a.ms;if(p===first)p.win++;
  }else if(a){res=r.cfg.modo==='rapido'&&first&&a.ms>first.ans.ms?'depois':'errado';p.no++;if(res==='errado'&&p.use!=='e')d=-pen*x}
  if(res==='certo'){p.seq++;p.best=Math.max(p.best,p.seq);if(p.seq>=3)d+=5}
  else if(res==='errado'||(res==='nada'&&r.cfg.modo!=='rapido'))p.seq=0;
  if(r.cfg.modo==='vidas'&&(res==='errado'||res==='nada')&&p.use!=='e'){p.vidas--;if(p.vidas<1)p.out=r.qi+1}
  if(p.use==='e'&&res==='errado')res='escudo';
  p.pts+=d;p.d={v:d,r:res};
 }
 r.hist.push({i:r.qs[r.qi].i,w:first?.id||null,ms:first?.ans.ms||0,c:Object.fromEntries(play.map(p=>[p.id,p.ans?+r.qs[r.qi].o[p.ans.c]:-1])),d:Object.fromEntries(play.map(p=>[p.id,p.d.v]))});
 r.first=first?.id||null;r.phase='resposta';r.nextAt=at+(q(r).x?6500:4800);
}
const over=r=>r.qi+1>=r.qs.length||(r.cfg.modo==='vidas'&&r.players.filter(p=>p.vidas>0&&p.from<=r.qi).length<=(r.multi?1:0));
// O tempo é do servidor: as fases avançam pelo relógio, sem depender de quem organiza.
function advance(r,now,grace){
 if(!PLAY.includes(r.phase))return;
 const gap=now-r.touched;if(gap>40000)for(const k of ['lerAt','openAt','endsAt','nextAt','closeAt'])if(r[k])r[k]+=gap; // ninguém por perto: a partida espera
 if(gap>40000){r.touched=now;for(const p of r.players)p.seen+=gap}
 for(let i=0;i<200;i++){
  if(r.phase==='ler'){if(now<r.openAt)return;r.phase='valendo'}
  if(r.phase==='valendo'){
   for(const p of r.players)if(p.bot&&p.plan&&!p.ans&&r.openAt+p.plan.ms<=now){p.ans={c:p.plan.c,ms:p.plan.ms,at:r.openAt+p.plan.ms}}
   const ok=right(r),play=r.players.filter(p=>inGame(r,p)),wait=play.filter(p=>!p.ans&&present(p,now)&&!(p.bot&&!p.plan));
   if(r.cfg.modo==='rapido'){const hit=Math.min(...play.filter(p=>p.ans?.c===ok).map(p=>p.ans.at));if(Number.isFinite(hit))r.closeAt=Math.min(r.closeAt||Infinity,hit+grace)}
   let end=r.closeAt||Infinity;if(!wait.length&&play.some(p=>p.ans))end=Math.min(end,now);if(!play.some(p=>!p.bot&&present(p,now)&&!p.ans)&&!play.some(p=>p.bot&&p.plan&&!p.ans))end=Math.min(end,now);
   end=Math.min(end,r.endsAt+grace);if(now<end)return;resolve(r,Math.max(end,now-1500));
  }
  if(r.phase==='resposta'){if(now<r.nextAt)return;if(over(r)){r.phase='final';r.endedAt=now;return}r.qi++;openQuestion(r,r.nextAt)}
 }
}
function drop(r,p,rooms){
 r.players=r.players.filter(x=>x!==p);const h=humans(r);
 if(!h.length){r.players=[];r.host=null;toLobby(r);return} // sala vazia continua valendo: quem voltar com o código assume
 if(r.host===p.id)r.host=h.slice().sort((a,b)=>b.seen-a.seen)[0].id;
}
// Quem criou a sala é o dono: outro pode organizar na ausência dele, mas ele retoma ao voltar.
function retoma(r,p){if(r.dono===p.id&&r.host!==p.id)r.host=p.id}
function toLobby(r){Object.assign(r,{phase:'lobby',qi:0,qs:[],hist:[],openAt:null,endsAt:null,nextAt:null,closeAt:null,first:null});for(const p of r.players)Object.assign(p,zero())}
const say=(r,p,text,now,k)=>{r.chatSeq++;r.chat.push({n:r.chatSeq,id:p.id,name:p.name,av:p.av,t:text,at:now,...(r.host===p.id?{h:1}:{}),...(k?{k}:{})});r.chat=r.chat.slice(-CHAT)};
function view(r,p,now){
 const play=PLAY.includes(r.phase),s={code:r.code,mid:r.mid,phase:r.phase,cfg:r.cfg,now,me:p.id,host:r.host===p.id,hostId:r.host,hostAway:r.host!==p.id&&!r.players.some(x=>x.id===r.host&&now-x.seen<AWAY),qi:r.qi,total:r.qs.length};
 const showOk=['resposta','final'].includes(r.phase);
 s.players=r.players.map(x=>({id:x.id,name:x.name,av:x.av,bot:x.bot||undefined,on:!!present(x,now),pts:x.pts,vidas:r.cfg.modo==='vidas'?x.vidas:undefined,seq:x.seq,wait:play&&x.from>r.qi||undefined,
  st:r.phase==='valendo'?(x.ans?(r.cfg.modo==='rapido'&&x.ans.c!==right(r)?'errou':'respondeu'):''):undefined,d:r.phase==='resposta'?x.d:undefined,re:x.re&&now-x.re.at<5000?x.re:undefined,
  ...(r.phase==='final'?{ok:x.ok,no:x.no,ms:x.ms,best:x.best,win:x.win,out:x.out}:{})}));
 if(play){const c=r.qs[r.qi],b=BANCO[c.i];s.q={t:b.t,n:b.n,p:b.p,a:[...c.o].map(k=>b.a[k]),x:c.x||0,base:BASE[b.n-1]*(c.x?2:1)};s.lerAt=r.lerAt;s.openAt=r.openAt;s.endsAt=r.endsAt;s.nextAt=r.nextAt;
  s.mine={c:p.ans?.c??null,ok:p.ans&&(showOk||r.cfg.modo==='rapido')?p.ans.c===right(r):null,use:p.use,hide:p.hide,pw:r.cfg.poderes?p.pw:null};
  if(showOk){s.q.ok=right(r);s.q.x2=b.x||'';s.first=r.first;s.firstMs=r.hist[r.hist.length-1]?.ms}}
 if(!play||r.phase==='resposta'){s.chat=r.chat;s.chatSeq=r.chatSeq}
 if(r.phase==='final')s.hist=r.hist.map(h=>{const b=BANCO[h.i];return {i:h.i,p:b.p,a:b.a[0],n:b.n,w:h.w,ms:h.ms,m:h.c[p.id]===undefined?null:h.c[p.id]<0?'':b.a[h.c[p.id]],d:h.d[p.id]||0}});
 return s;
}
const ints=l=>Array.isArray(l)?l.filter(x=>Number.isInteger(x)&&x>=0&&x<BANCO.length).slice(-900):[];
export function handle(b,rooms,{grace=250,lan=false,seed=null,solo=false}={},now=Date.now()){
 if(!b||typeof b!=='object'||Array.isArray(b))fail('Pedido inválido.');
 if(b.action==='ping')return {ok:true,jogo:'pense-rapido',lan:!!lan,total:BANCO.length};
 if(b.action==='rooms'&&lan)return {rooms:[...rooms.values()].filter(r=>r.players.length&&now-r.touched<120000).slice(-6).map(r=>({code:r.code,name:r.players.find(p=>p.id===r.host)?.name||'',n:r.players.length,jogando:PLAY.includes(r.phase)}))};
 if(b.action==='create'){
  if(rooms.size>=1000)fail('Servidor cheio. Tente mais tarde.',503);let code;do code=Array.from({length:5},()=>ABC[randomInt(ABC.length)]).join('');while(rooms.has(code));
  const p=seat(b,now),r={code,mid:1,host:p.id,dono:p.id,donoToken:p.token,players:[p],cfg:config(b.cfg),phase:'lobby',qi:0,qs:[],hist:[],chat:[],chatSeq:0,asked:ints(b.avoid),kicked:[],touched:now};rooms.set(code,r);return {code,token:p.token,state:view(r,p,now)};
 }
 const code=String(b.code||'').trim().toUpperCase(),r=rooms.get(code);if(!r||now-r.touched>ROOM_LIFE)fail('Sala não encontrada. Confira o código.',404);
 if(b.action==='join'){
  advance(r,now,grace);const name=clean(b.name,16);if(!name)fail('Digite seu apelido.');const same=r.players.find(x=>norm(x.name)===norm(name));
  if(same){ // Mesmo apelido e sem contato há mais de 1 minuto, ou o mesmo aparelho: devolve a vaga com os pontos.
   if(!same.bot&&(now-same.seen>AWAY||b.old&&same.token===b.old)){same.token=hex(16);same.seen=r.touched=now;if(r.dono===same.id)r.donoToken=same.token;retoma(r,same);return {code,token:same.token,state:view(r,same,now)}}
   let n=2,s;do s=name.slice(0,16-String(n).length-1).trim()+' '+n++;while(r.players.some(x=>norm(x.name)===norm(s)));fail('Já existe '+name+' nesta sala. Que tal "'+s+'"?',409,{suggest:s});
  }
  if(r.players.length>=MAX){const bot=r.players.findLast(x=>x.bot);if(bot&&!PLAY.includes(r.phase))r.players=r.players.filter(x=>x!==bot);else fail('Sala cheia: o limite é de 20 jogadores.',409)}
  const p=seat(b,now);if(r.donoToken&&b.old===r.donoToken){r.dono=p.id;r.donoToken=p.token;r.host=p.id}
  if(!humans(r).length){r.host=p.id;if(r.phase!=='lobby')toLobby(r)}
  if(PLAY.includes(r.phase)){p.from=r.qi+1;if(r.cfg.modo==='vidas'){p.vidas=0;p.from=999}}
  r.players.push(p);r.touched=now;say(r,p,'entrou na sala',now,'e');return {code,token:p.token,state:view(r,p,now)};
 }
 const p=r.players.find(x=>x.token&&x.token===b.token);if(!p)fail(r.kicked.includes(b.token)?'Você foi retirado da sala por quem organiza.':'Sua vaga nesta sala terminou. Entre de novo.',r.kicked.includes(b.token)?410:403);
 advance(r,now,grace);
 const act=b.action,boss=()=>{if(r.host!==p.id)fail('Só quem organiza pode fazer isso.',403)},lobby=()=>{if(PLAY.includes(r.phase))fail('A partida já começou.',409)};
 const aqui=act!=='state'||b.v!==0; // v:0 = aba ou app em segundo plano: não conta como presente
 if(aqui&&act!=='leave')retoma(r,p);
 if(aqui&&(act!=='state'||now-p.seen>(PLAY.includes(r.phase)?12000:6000))){p.seen=now;r.touched=now}
 switch(act){
 case 'state':break;
 case 'answer':{
  if(!Number.isInteger(b.c)||b.c<0||b.c>3)fail('Resposta inválida.');
  if(b.mid!==r.mid||b.q!==r.qi||p.ans||!inGame(r,p)||!(r.phase==='valendo'||r.phase==='ler'&&r.openAt-now<600))break; // tarde demais: a tela se atualiza sozinha
  if(p.hide?.includes(b.c))fail('Esta alternativa foi eliminada.');
  const real=Math.max(0,now-r.openAt);let ms=Number.isFinite(b.ms)?Math.round(b.ms):real;
  if(real-ms>2500||ms-real>600)ms=real; // só compensa atraso de rede plausível
  if(ms>r.cfg.tempo*1000+300)break;
  p.ans={c:b.c,ms:Math.max(120,ms),at:Math.max(now,r.openAt)};advance(r,Math.max(now,r.openAt),grace);break;
 }
 case 'power':{
  if(!r.cfg.poderes||!['m','d','e'].includes(b.k))fail('Poder indisponível.');
  if(b.mid!==r.mid||b.q!==r.qi||p.ans||p.use||!p.pw[b.k]||!inGame(r,p)||!['ler','valendo'].includes(r.phase))break;
  p.use=b.k;p.pw[b.k]--;if(b.k==='m'){const w=[0,1,2,3].filter(i=>i!==right(r));w.splice(randomInt(3),1);p.hide=w}break;
 }
 case 'react':{if(!Number.isInteger(b.e)||b.e<0||b.e>7)fail('Reação inválida.');if(p.re&&now-p.re.at<700)break;p.re={e:b.e,at:now};break}
 case 'chat':{
  if(['ler','valendo'].includes(r.phase))fail('O chat volta entre as perguntas.',409);const t=clean(b.text,280);if(!t)fail('Digite uma mensagem.');moderate(t,r.cfg.kids);
  if(now-(p.said||0)<600)fail('Espere um instante para mandar outra mensagem.',429);p.said=now;say(r,p,t,now);break;
 }
 case 'config':boss();lobby();r.cfg=config(b.cfg,r.cfg);break;
 case 'bot':{
  boss();lobby();if(b.remove){r.players=r.players.filter(x=>!(x.bot&&x.id===b.remove));break}
  if(r.players.length>=MAX)fail('Sala cheia: o limite é de 20 jogadores.');const names=['Faísca','Turbo','Pixel','Bolota','Cometa','Zunido','Parafuso','Trovão','Foguete','Relâmpago','Bigode','Pipoca','Tornado','Biscoito','Vagalume','Soneca','Raposa','Xereta','Gênio'].filter(n=>!r.players.some(x=>norm(x.name)===norm(n)));
  r.players.push({id:hex(4),name:names[randomInt(names.length)]||'Robô '+hex(1),av:24+randomInt(4),bot:BOTS.includes(b.level)?b.level:'medio',seen:now,...zero()});break;
 }
 case 'start':{
  boss();lobby();if(!solo&&r.players.length<2)fail('Convide alguém ou adicione um robô para começar.');
  toLobby(r);r.asked=[...new Set([...r.asked,...ints(b.avoid)])].slice(-900);r.qs=draw(r.cfg,r.asked,seed===null?randomInt:seeded(seed));if(!r.qs.length)fail('Não há perguntas para esta escolha. Marque mais temas.');
  r.asked=[...r.asked,...r.qs.map(x=>x.i)].slice(-900);r.mid++;r.multi=r.players.length>1;openQuestion(r,now+3200);break;
 }
 case 'lobby':boss();if(PLAY.includes(r.phase))fail('A partida ainda está valendo.',409);toLobby(r);break;
 case 'stop':boss();if(PLAY.includes(r.phase)){r.phase='final';r.endedAt=now}break;
 case 'kick':{boss();const t=r.players.find(x=>x.id===b.id);if(!t||t===p)break;if(t.token)r.kicked=[...r.kicked,t.token].slice(-60);drop(r,t,rooms);break}
 case 'claim':if(r.players.some(x=>x.id===r.host&&now-x.seen<AWAY))fail('Quem organiza já voltou.',409);r.host=p.id;break;
 case 'leave':r.touched=now;drop(r,p,rooms);if(r.players.length)say(r,p,'saiu da sala',now,'e');return {ok:true};
 default:fail('Ação desconhecida.',404);
 }
 return {state:view(r,p,now)};
}
