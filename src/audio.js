'use strict';
// Efeitos sintetizados na hora (Web Audio), sem arquivos de som. A leitura usa a voz do aparelho.
const Som=(()=>{
let ac,out,noise,tickTimer=null;const cfg={som:true,voz:false,vib:true};
function init(){if(!cfg.som||document.hidden)return;try{if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();out=ac.createDynamicsCompressor();const g=ac.createGain();g.gain.value=.8;out.connect(g);g.connect(ac.destination);noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}ac.resume()}catch{}}
const on=()=>cfg.som&&ac&&ac.state==='running'&&!document.hidden,hz=n=>440*2**((n-69)/12);
function tone(f,t,d,v,type='sine',to){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.03)}
function hiss(t,d,v,f,q=1){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;b.type='bandpass';b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b);b.connect(g);g.connect(out);s.start(t,Math.random()*.5);s.stop(t+d+.03)}
const seq=(l,step,d,v,type)=>l.forEach((n,i)=>tone(hz(n),ac.currentTime+i*step,d,v,type));
const FX={
 toque:t=>{tone(420,t,.06,.12,'triangle',640)},
 botao:t=>{tone(150,t,.12,.4,'sine',60);hiss(t,.05,.2,1400)},
 conta:t=>tone(520,t,.16,.2,'triangle'),vai:t=>{seq([72,79],.07,.25,.16,'square')},
 abre:t=>{hiss(t,.12,.25,2600,2);seq([64,67,71,76],.045,.14,.12,'triangle')},
 envia:t=>{tone(700,t,.08,.16,'triangle',980)},
 certo:t=>seq([72,76,79,84],.07,.26,.15,'square'),
 errado:t=>{tone(190,t,.34,.26,'sawtooth',90);tone(140,t+.02,.36,.2,'square',70)},
 outro:t=>seq([69,65],.12,.22,.14,'triangle'),tempo:t=>{seq([60,60,55],.13,.16,.16,'square')},
 ouro:t=>{seq([79,84,88,91,96],.06,.3,.1,'triangle');hiss(t,.4,.08,7000)},
 poder:t=>{tone(300,t,.3,.16,'sawtooth',1500);seq([84,88],.12,.2,.1,'triangle')},
 rufo:t=>{for(let i=0;i<22;i++)hiss(t+i*.055,.05,.05+i*.008,1500)},
 vence:t=>[[67,0],[72,.13],[76,.26],[79,.39],[76,.56],[79,.69],[84,.82]].forEach(([n,a],i)=>{tone(hz(n),t+a,i>5?.9:.2,.15,'square');tone(hz(n-12),t+a,.2,.12,'triangle')}),
 msg:t=>tone(880,t,.09,.09,'sine',1180),tique:(t,f)=>{tone(f||900,t,.035,.1,'square');hiss(t,.02,.06,5000)}};
function fx(k,a){if(on())try{FX[k](ac.currentTime,a)}catch{}}
// Tique-taque que acelera conforme o tempo acaba. left() devolve os segundos restantes.
function relogio(left){parar();let i=0;const go=()=>{const s=left();if(s<=0)return;fx('tique',i++%2?760:980);tickTimer=setTimeout(go,s<3?220:s<6?400:800)};go()}
function parar(){clearTimeout(tickTimer);tickTimer=null}
function vibra(p){if(cfg.vib)try{navigator.vibrate?.(p)}catch{}}
let voz=null;function fala(t,sempre){if(!(cfg.voz||sempre&&cfg.som))return;t=t.replace(/[\u{1F000}-\u{1FAFF}\u2190-\u2BFF\uFE0F\u200D]/gu,' ').trim();if(!/\p{L}|\d/u.test(t))return;if(window.PenseApp)return PenseApp.falar(t);if(!('speechSynthesis' in window))return;try{voz=voz||speechSynthesis.getVoices().find(v=>/^pt[-_]BR/i.test(v.lang))||speechSynthesis.getVoices().find(v=>/^pt/i.test(v.lang));speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='pt-BR';if(voz)u.voice=voz;u.rate=1.15;speechSynthesis.speak(u)}catch{}}
function cala(){if(window.PenseApp)PenseApp.calar?.();try{speechSynthesis.cancel()}catch{}}
document.addEventListener('pointerdown',init,{capture:true,passive:true});document.addEventListener('keydown',init,true);
document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden)ac.suspend().catch(()=>{});else if(cfg.som)ac.resume().catch(()=>{})});
return {cfg,fx,relogio,parar,vibra,fala,cala};
})();
