'use strict';
// Fala com a sala: dentro da página (robôs), no Wi-Fi ou pela internet. Mantém o relógio igual para todos.
const Net=(()=>{
const SITE='https://pense-rapido.netlify.app',SEM=!!window.PENSE_SEM_SERVIDOR,App=window.PenseApp||null,local=new Map();
let S=null,off=0,rtt=Infinity;
const hour=()=>performance.now()+off;
function sync(now,t0,t1){const r=t1-t0;if(r<=rtt+5||r<60){rtt=Math.min(rtt,r);off=now-(t0+t1)/2}else rtt+=3}
async function post(base,body){
 const c=new AbortController(),t=setTimeout(()=>c.abort(),9000);let r,j=null;
 try{r=await fetch(base+'/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store',signal:c.signal})}catch{throw Object.assign(Error('Sem conexão. Confira a internet ou o Wi-Fi.'),{rede:true})}finally{clearTimeout(t)}
 try{j=await r.json()}catch{}if(!r.ok||!j)throw Object.assign(Error(j?.error||'A sala não respondeu. Tente de novo.'),{status:r.status,suggest:j?.suggest,rede:!j});return j}
async function call(body,s=S){
 const t0=performance.now();let r;
 if(s.kind==='solo')r=JSON.parse(JSON.stringify(Motor.handle(body,local,{grace:0,solo:true,seed:s.seed??null},Date.now())));else r=await post(s.base,body);
 if(r.state)sync(r.state.now,t0,performance.now());return r}
const keep=s=>{try{s&&s.kind!=='solo'?sessionStorage.setItem('pense-sala',JSON.stringify({code:s.code,token:s.token,base:s.base,kind:s.kind})):sessionStorage.removeItem('pense-sala');if(s&&s.kind!=='solo')localStorage.setItem('pense-vaga',JSON.stringify({code:s.code,token:s.token,base:s.base,kind:s.kind,at:Date.now()}))}catch{}};
// Última sala deste aparelho, para voltar mesmo depois de sair ou de o app fechar.
const vaga=()=>{try{const v=JSON.parse(localStorage.getItem('pense-vaga')||'null');return v&&Date.now()-v.at<2*3600000?v:null}catch{return null}},esquece=()=>{try{localStorage.removeItem('pense-vaga')}catch{}};
const saved=()=>{try{return JSON.parse(sessionStorage.getItem('pense-sala')||'null')}catch{return null}};
async function enter(where,body,cb){stop();off=0;rtt=Infinity;const s={base:'',...where,cb},r=await call(body,s);S=Object.assign(s,{code:r.code,token:r.token});keep(s);s.cb.state(r.state);loop(s);return r.state}
async function resume(cb){const o=saved();if(!o)return null;off=0;rtt=Infinity;const s={...o,cb};const r=await call({action:'state',code:s.code,token:s.token},s);S=s;s.cb.state(r.state);loop(s);return r.state}
// Consulta só quando interessa: mais rápido valendo ponto, quase nada enquanto se lê a pergunta.
function wait(s,st){
 const near=s.kind!=='web',h=hour();if(s.kind==='solo')return 90;if(document.hidden)return 7000;
 if(st.phase==='ler')return Math.max(near?200:500,st.openAt-h+(near?150:450));
 const n=st.players?.length||2;if(st.phase==='valendo')return near?300+n*15:850;
 if(st.phase==='resposta')return Math.max(near?120:180,Math.min(near?700:1900,st.nextAt-h+40));
 return near?900:document.hasFocus()?1250:2600}
async function loop(s){let bad=0;while(S===s){await new Promise(r=>{s.wake=r;s.timer=setTimeout(r,wait(s,s.last||{phase:'lobby'}))});clearTimeout(s.timer);if(S!==s)return;
 try{const r=await call({action:'state',code:s.code,token:s.token,v:document.hidden?0:1},s);if(S!==s)return;if(bad){bad=0;s.cb.link(true)}take(s,r.state)}
 catch(e){if(S!==s)return;if([403,404,410].includes(e.status)){stop();s.cb.gone(e.message);return}if(++bad===2)s.cb.link(false);await new Promise(r=>setTimeout(r,Math.min(2500,300*bad)))}}}
const ORD={ler:0,valendo:1,resposta:2};
function take(s,st){const o=s.last;if(o&&st.now<o.now-1500&&st.mid===o.mid)return;if(o&&st.mid===o.mid&&st.phase in ORD&&o.phase in ORD&&(st.qi<o.qi||st.qi===o.qi&&ORD[st.phase]<ORD[o.phase]))return;s.last=st;s.cb.state(st)}
async function act(action,x={}){const s=S;if(!s)return null;const r=await call({action,code:s.code,token:s.token,...x},s);if(S===s&&r.state)take(s,r.state);return r}
function stop(){const s=S;S=null;if(s){clearTimeout(s.timer);if(s.kind==='solo')local.clear()}}
function leave(){const s=S;stop();keep(null);if(s&&s.kind!=='solo')call({action:'leave',code:s.code,token:s.token},s).catch(()=>{})}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S)S.wake?.()});
return {SITE,SEM,App,hour,enter,resume,saved,act,stop,leave,post,forget:()=>keep(null),vaga,esquece,get on(){return S}};
})();
