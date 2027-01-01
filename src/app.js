'use strict';
{
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const app=$('#app'),folha=$('#folha'),aviso=$('#aviso'),App=Net.App,{TEMAS,PADRAO,BASE}=Motor,ic=n=>`<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const AV=[...'🦁🐯🦊🐼🐸🐙🦉🐺🐨🐵🦄🐷🐔🦖🐢🐝🦈🐶🐱🐰🦜🐮🐹🦋','🤖','👾','🛸','🚀'],COR=['#ffd18a','#ffb38a','#ffc27a','#c9d3ea','#b9e8a0','#ffb7c5','#d9c3a3','#b8c6d9','#c3cfe0','#e3c19a','#e6c8ff','#ffc4d0','#ffe08a','#a9e5bd','#bfe3a4','#ffe066','#a9d4f5','#e8cba6','#ffd59c','#e7dff5','#a5ecc9','#dfe3ee','#f3d3a8','#a8cdfb','#cfd8f5','#d7c8ff','#bfeaf2','#ffd2c2'];
const av=n=>`<span class="av" style="--c:${COR[n]||COR[0]}" aria-hidden="true">${AV[n]||AV[0]}</span>`;
const REAGE=['👏','😂','😱','🔥','🤯','😭','😎','🐌'],LET='ABCD',NIV=['Fácil','Médio','Difícil'];
const MODO={rapido:['Quem acerta primeiro leva','Só o primeiro toque certo pontua. Errou, perde ponto.'],todos:['Todos pontuam','Cada um responde. Quanto mais rápido, mais pontos.'],vidas:['Sobrevivência','Três vidas. Errou ou não respondeu, perde uma.']};
const NIVEL={facil:'Fácil',medio:'Médio',dificil:'Difícil',misto:'Misturado',crescente:'Vai ficando difícil'},ERRO={duro:'O valor da pergunta',leve:'Metade do valor',sem:'Nada'},ERRO_EX={duro:'Errou uma que vale 20, perde 20 pontos.',leve:'Errou uma que vale 20, perde 10 pontos.',sem:'Errar não tira pontos.'},FORCA={facil:'Fraco',medio:'Médio',dificil:'Forte'};
const tema=id=>TEMAS.find(t=>t.id===id)?.nome||'',num=n=>(n>0?'+':n<0?'−':'')+Math.abs(n),seg=ms=>(ms/1000).toFixed(2).replace('.',',')+' s',plural=(n,a,b)=>n+' '+(n===1?a:b);

// ---------- guardado neste aparelho ----------
const KEY='pense-v1';let P={nome:'',av:Math.floor(Math.random()*24),cfg:{...PADRAO},vistos:[],rec:{jogos:0,vit:0,ok:0},dia:null,seq:0,som:true,voz:false,vib:true,duelo:null,forca:'medio'};
try{const o=JSON.parse(localStorage.getItem(KEY)||'null');if(o&&typeof o==='object')P={...P,...o,cfg:Motor.config(o.cfg)}}catch{}
const salva=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch{}},som=()=>{Som.cfg.som=P.som;Som.cfg.voz=P.voz;Som.cfg.vib=P.vib};som();
const viu=l=>{const s=new Set(l);P.vistos=[...P.vistos.filter(i=>!s.has(i)),...l].slice(-900);salva()};

// ---------- telas, folha e aviso ----------
let st=null,avT,wifi=null,redes=null,meuCod='';
function tela(nome,html){Som.parar();if(!['jogo','duelo'].includes(nome))document.body.classList.remove('azulao');document.body.dataset.tela=nome;app.innerHTML=html;window.scrollTo(0,0);}
function diz(t,ms){aviso.textContent=t;aviso.hidden=false;clearTimeout(avT);avT=setTimeout(()=>aviso.hidden=true,ms||Math.max(2600,t.length*62))}
function abre(html){folha.innerHTML=`<div role="dialog" aria-modal="true">${html}</div>`;folha.hidden=false;$('button,input',folha)?.focus({preventScroll:true});return folha}
const fecha=()=>{folha.hidden=true;folha.innerHTML=''};folha.addEventListener('click',e=>{if(e.target===folha||e.target.closest('[data-fecha]'))fecha()});
const topo=(t,x='')=>`<div class="fila"><button class="rd" data-volta aria-label="Voltar">${ic('voltar')}</button><h2 class="cresce">${t}</h2>${x}</div>`;
function pergunta(t,sub,sim,fn){abre(`<h2>${t}</h2><p>${sub}</p><button class="bt ver" id="sim">${sim}</button><button class="bt claro" data-fecha>Continuar aqui</button>`);$('#sim').onclick=()=>{fecha();fn()}}
document.addEventListener('click',e=>{if(e.target.closest('[data-volta]'))voltar();if(e.target.closest('button')&&!e.target.closest('.alt,.bz'))Som.fx('toque')});
function voltar(){
 if(!folha.hidden){fecha();return true}const t=document.body.dataset.tela;
 if(Net.on){const jogando=st&&['ler','valendo','resposta'].includes(st.phase),solo=Net.on.kind==='solo';if(solo&&!jogando){sai();return true}if(t==='final'){praSala();return true}pergunta(jogando?'Sair da partida?':'Sair da sala?',solo?'Os pontos desta partida serão perdidos.':jogando?`Seus pontos somem do placar. Dá para voltar com o código ${st.code}.`:`Dá para voltar com o código ${st.code} nas próximas 2 horas.`,'Sair',sai);return true}
 if(t==='duelo'){pergunta('Encerrar a partida?','O placar desta partida será perdido.','Encerrar',()=>{duelo?.fim();inicio()});return true}
 if(t!=='inicio'){inicio();return true}return false}
function sai(){Net.leave();rascunho='';indo=[];lidas=0;papoAberto=true;st=null;gm=null;wifi=null;App?.hospedar?.(false);Som.cala();inicio()}

// ---------- início ----------
function inicio(){
 const vg=Net.SEM?null:Net.vaga(),hoje=dia(),feito=P.dia?.d===hoje;
 tela('inicio',`<div class="pg casa"><div class="fila entre"><button class="quem" id="eu">${av(P.av)}<span>${esc(P.nome||'Seu apelido')}</span></button><button class="rd" id="cfg" aria-label="Ajustes">${ic('cfg')}</button></div>
 <h1 class="marca"><span>Pense</span><span>Rápido!</span></h1>
 <button class="cig" id="criar"><b>Criar sala</b></button>
 <div class="op" id="ent">${vg?`<button class="bt ama" id="volta">${ic('voltar')}Voltar à sala ${esc(vg.code)}</button>`:''}<button class="bt" id="entrar">${ic('porta')}Entrar com código</button></div>
 <div><div class="trio"><button id="robos">${ic('robo')}Contra robôs</button><button id="duelo" class="t2">${ic('cel')}Mesmo celular</button><button id="diario" class="t3">${ic('dia')}Desafio do dia${feito?`<small>${P.dia.p} pts hoje</small>`:P.seq>1?`<small>${P.seq} dias seguidos</small>`:''}</button><button id="kids" class="azul">${ic('kids')}Modo kids</button></div>
 <div style="text-align:center;margin-top:6px"><button class="lk" id="como">Como jogar</button></div></div></div>`);
 if(vg)$('#volta').onclick=()=>comNome(()=>entra({kind:vg.kind,base:vg.base},vg.code));$('#eu').onclick=()=>perfil();$('#cfg').onclick=ajustes;$('#como').onclick=como;$('#criar').onpointerdown=()=>{Som.fx('botao');Som.vibra(25)};
 $('#criar').onclick=()=>setTimeout(()=>{poeKids(false);comNome(ondeCriar)},90);$('#entrar').onclick=()=>comNome(entrar);$('#robos').onclick=()=>{poeKids(false);comNome(robos)};$('#duelo').onclick=()=>{poeKids(false);configDuelo()};$('#kids').onclick=kids;$('#diario').onclick=()=>comNome(diario)}
const comKids=(c,on)=>on===!!c.kids?c:on?{...c,kids:true,modo:'todos',tempo:20}:{...c,kids:false,modo:'rapido',nivel:'misto',tempo:12,erro:'leve',poderes:true};
function poeKids(on){P.cfg=Motor.config(comKids(P.cfg,on));P.duelo={q:2,nivel:'misto',n:10,nomes:['','','',''],...P.duelo,kids:on};salva()}
function kids(){abre(`<h2>Modo kids</h2><p>Perguntas para crianças, com figuras e leitura em voz alta. Errar não tira pontos.</p><button class="bt ver" id="k1">${ic('robo')}Jogar com robôs</button><button class="bt" id="k2">${ic('cel')}No mesmo celular</button><button class="bt" id="k3">${ic('mais')}Criar sala</button><button class="lk" data-fecha>Voltar</button>`);
 for(const [id,fn] of [['k1',()=>comNome(robos)],['k2',configDuelo],['k3',()=>comNome(ondeCriar)]])$('#'+id).onclick=()=>{fecha();poeKids(true);fn()}}
const comNome=fn=>P.nome?fn():perfil(fn);
function perfil(fn){
 let a=P.av;abre(`<h2>Quem vai jogar?</h2><label class="cp">Apelido<input type="text" id="nm" maxlength="16" autocomplete="nickname" enterkeyhint="done" value="${esc(P.nome)}" placeholder="Ex.: Bia"></label><div class="avs" role="group" aria-label="Personagem">${AV.slice(0,24).map((_,i)=>`<button aria-pressed="${i===a}" data-a="${i}" aria-label="Personagem ${i+1}">${av(i)}</button>`).join('')}</div><button class="bt ver" id="ok">Salvar</button>`);
 $$('[data-a]',folha).forEach(b=>b.onclick=()=>{a=+b.dataset.a;$$('[data-a]',folha).forEach(x=>x.setAttribute('aria-pressed',x===b))});
 const ok=()=>{const n=$('#nm').value.replace(/\s+/g,' ').trim();if(!n){$('#nm').focus();return diz('Digite um apelido.')}try{Motor.moderate(n)}catch(e){return diz(e.message)}P.nome=n;P.av=a;salva();fecha();if(fn)fn();else inicio()};$('#ok').onclick=ok;$('#nm').onkeydown=e=>{if(e.key==='Enter')ok()}}
const chave=(id,t,v)=>`<button class="sw" role="switch" aria-checked="${!!v}" id="${id}">${t}<i></i></button>`;
function ajustes(){
 const r=P.rec;abre(`<h2>Ajustes</h2>${chave('sSom','Sons',P.som)}${chave('sVoz','Ler as perguntas em voz alta',P.voz)}${chave('sVib','Vibrar',P.vib)}<p class="mini">${r.jogos?`Neste aparelho: ${plural(r.jogos,'partida','partidas')}, ${plural(r.vit,'vitória','vitórias')} e ${plural(r.ok,'acerto','acertos')}.`:'Suas partidas e vitórias vão aparecer aqui.'}</p><button class="bt" data-fecha>Pronto</button>`);
 for(const [id,k] of [['sSom','som'],['sVoz','voz'],['sVib','vib']])$('#'+id).onclick=e=>{P[k]=!P[k];e.currentTarget.setAttribute('aria-checked',P[k]);salva();som();if(k==='vib')Som.vibra(40);if(!P.voz)Som.cala()}}
function como(){abre(`<h2>Como jogar</h2><ul class="txto"><li>A pergunta aparece primeiro. Quando as alternativas abrirem, <b>toque na certa antes de todo mundo</b>.</li><li>Pergunta fácil vale <b>10</b>, média <b>20</b> e difícil <b>30</b>. Quem erra perde pontos, conforme o ajuste da sala.</li><li><b>Pergunta de ouro</b> e a última pergunta valem o dobro.</li><li>Três acertos seguidos dão <b>+5</b> por pergunta, até errar.</li><li>Cada jogador tem três poderes por partida: <b>50:50</b> elimina duas erradas, <b>2×</b> dobra o ganho e a perda, <b>escudo</b> evita o desconto.</li><li>No modo Sobrevivência, são três vidas. Quem sobrar vence.</li><li>O <b>modo kids</b> tem perguntas para crianças, com figuras e leitura em voz alta.</li></ul><p class="mini">São ${Motor.BANCO.length.toLocaleString('pt-BR')} perguntas em ${TEMAS.length} temas, mais o modo kids. As que você já viu ficam para o fim da fila.</p><button class="bt" data-fecha>Entendi</button>`)}

// ---------- ajustes da partida ----------
const seg3=(nome,l,v)=>`<div class="sg" role="group" data-k="${nome}">${l.map(([k,t])=>`<button data-v="${k}" aria-pressed="${k===v}">${t}</button>`).join('')}</div>`;
function painel(c){const todos=!c.temas.length;return `${chave('sKids','<span>Modo kids<br><span class="mini">Para crianças: figuras, voz e erro sem perda</span></span>',c.kids)}<div class="md" role="group" data-k="modo">${Object.entries(MODO).map(([k,[t,d]])=>`<button data-v="${k}" aria-pressed="${k===c.modo}"><b>${t}</b><span>${c.kids&&k==='rapido'?'Só o primeiro toque certo pontua.':d}</span></button>`).join('')}</div>
 ${c.kids?'':`<div class="op"><h3>Dificuldade</h3>${seg3('nivel',Object.entries(NIVEL),c.nivel)}</div>`}<div class="op"><h3>Perguntas</h3>${seg3('n',[5,10,15,20,30,50].map(n=>[n,n]),c.n)}</div>${c.kids?`<div class="op"><h3>Tempo para responder</h3>${seg3('tempo',[15,20,30].map(n=>[n,n+' s']),c.tempo)}</div>`:`
 <details class="mais"${maisAberto?' open':''}><summary>Mais ajustes</summary><div><div class="op"><h3>Tempo para responder</h3>${seg3('tempo',[8,12,15,20,30].map(n=>[n,n+' s']),c.tempo)}</div><div class="op"><h3>Quem erra perde</h3>${seg3('erro',Object.entries(ERRO),c.erro)}<p class="mini">${ERRO_EX[c.erro]}</p></div>
 <div class="op"><h3>Temas</h3><div class="sg" data-k="temas"><button data-v="" aria-pressed="${todos}">Todos</button>${TEMAS.map(t=>`<button data-v="${t.id}" aria-pressed="${c.temas.includes(t.id)}">${t.nome}</button>`).join('')}</div></div>${chave('sPod','Poderes (50:50, dobro e escudo)',c.poderes)}${chave('sOuro','Pergunta de ouro',c.ouro)}</div></details>`}`}
let maisAberto=false;
function ligaPainel(el,get,set){
 const dm=$('details.mais',el);if(dm)dm.ontoggle=e=>maisAberto=e.target.open;
 el.onclick=e=>{const b=e.target.closest('button');if(!b)return;let c={...get()};if(b.id==='sKids')c=comKids(c,!c.kids);else if(b.id==='sPod')c.poderes=!c.poderes;else if(b.id==='sOuro')c.ouro=!c.ouro;else{const k=b.closest('[data-k]')?.dataset.k,v=b.dataset.v;if(!k)return;if(k==='temas')c.temas=v?c.temas.includes(v)?c.temas.filter(x=>x!==v):[...c.temas,v]:[];else c[k]=['n','tempo'].includes(k)?+v:v}P.cfg=Motor.config(c,c);salva();set(P.cfg)}}
const resumo=c=>c.kids?`Modo kids. ${MODO[c.modo][0]}. ${plural(c.n,'pergunta','perguntas')} para crianças, ${c.tempo} segundos cada. Errar não tira pontos.`:`${MODO[c.modo][0]}. ${plural(c.n,'pergunta','perguntas')}, ${NIVEL[c.nivel].toLowerCase()}, ${c.tempo} segundos cada. ${c.temas.length?'Temas: '+c.temas.map(tema).join(', ')+'.':'Todos os temas.'} ${c.erro==='sem'?'Errar não tira pontos.':c.erro==='leve'?'Quem erra perde metade do valor da pergunta.':'Quem erra perde o valor da pergunta.'}`;

// ---------- robôs e desafio do dia ----------
function robos(){
 let q=2;const go=()=>{tela('robos',`<div class="pg">${topo('Contra robôs')}<div class="cx" id="pn">${painel(P.cfg)}</div><div class="cx"><div class="op"><h3>Quantos robôs</h3>${seg3('q',[1,2,3,5].map(n=>[n,n]),q)}</div><div class="op"><h3>Força dos robôs</h3>${seg3('f',Object.entries(FORCA),P.forca)}</div></div><div class="pe"><button class="bt ver" id="ir">Começar</button></div></div>`);
  ligaPainel($('#pn'),()=>P.cfg,()=>{const y=scrollY;go();scrollTo(0,y)});
  $$('[data-k=q] button').forEach(b=>b.onclick=()=>{q=+b.dataset.v;const y=scrollY;go();scrollTo(0,y)});$$('[data-k=f] button').forEach(b=>b.onclick=()=>{P.forca=b.dataset.v;salva();const y=scrollY;go();scrollTo(0,y)});
  $('#ir').onclick=async()=>{await Net.enter({kind:'solo'},{action:'create',name:P.nome,av:P.av,cfg:P.cfg,avoid:P.vistos},cb);for(let i=0;i<q;i++)await Net.act('bot',{level:P.forca});await Net.act('start')}};go()}
const dia=()=>{const d=new Date();return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()},ontem=()=>{const d=new Date();d.setDate(d.getDate()-1);return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()},dataBr=n=>String(n%100).padStart(2,'0')+'/'+String(Math.floor(n/100)%100).padStart(2,'0');
const textoDia=()=>`Pense Rápido! Desafio de ${dataBr(P.dia.d)}: ${P.dia.p} pontos\n${P.dia.g}\nTente ganhar de mim: ${Net.SITE}`;
function diario(){
 const d=dia(),f=P.dia?.d===d;tela('diario',`<div class="pg">${topo('Desafio do dia')}<div class="cx"><p>Dez perguntas iguais para todo mundo, da mais fácil à mais difícil. Quem responde mais rápido ganha mais pontos, e errar não desconta.</p>${f?`<div><p class="cod">${P.dia.p} pts</p><p class="grade" aria-label="Seu resultado">${P.dia.g}</p></div><p>${P.seq>1?plural(P.seq,'dia seguido','dias seguidos')+'. ':''}Volte amanhã para o próximo.</p><button class="bt ver" id="env">${ic('parte')}Desafiar amigos</button>`:`<button class="bt ver" id="ir">Jogar o de hoje</button>`}</div></div>`);
 if(f)$('#env').onclick=()=>manda(textoDia());
 else $('#ir').onclick=async()=>{await Net.enter({kind:'solo',seed:d,dia:d},{action:'create',name:P.nome,av:P.av,cfg:{modo:'todos',nivel:'crescente',n:10,tempo:15,temas:[],erro:'sem',poderes:false,ouro:false}},cb);await Net.act('start')}}

// ---------- criar e entrar ----------
const semSala=()=>abre(`<h2>As salas ficam no site e no app</h2><p>Esta página é uma demonstração e não tem servidor. Aqui funcionam as partidas contra robôs, no mesmo celular e o desafio do dia.</p><button class="bt" data-fecha>Entendi</button>`);
const local=()=>location.protocol==='http:';
async function cria(where){try{if(where.kind==='lan')App?.hospedar?.(true);else App?.internet?.();await Net.enter(where,{action:'create',name:P.nome,av:P.av,cfg:P.cfg,avoid:P.vistos},cb)}catch(e){diz(e.message)}}
function ondeCriar(){
 if(Net.SEM)return semSala();if(!App)return cria({kind:local()?'lan':'web'});
 abre(`<h2>Onde está a turma?</h2><button class="bt ver" id="web">${ic('net')}Cada um em um lugar</button><p class="mini">Usa a internet. Convide pelo WhatsApp.</p><button class="bt" id="lan">${ic('wifi')}Todos aqui, sem internet</button><p class="mini">Este celular vira o servidor. Os outros entram pelo mesmo Wi-Fi, no app ou no navegador.</p>`);
 $('#web').onclick=()=>{fecha();cria({kind:'web',base:Net.SITE})};$('#lan').onclick=()=>{fecha();cria({kind:'lan'})}}
async function entra(where,code){try{if(where.kind==='web')App?.internet?.();else if(!where.base)App?.hospedar?.(true);const vg=Net.vaga();await Net.enter(where,{action:'join',code,name:P.nome,av:P.av,old:vg?.code===code?vg.token:undefined},cb);history.replaceState(null,'',location.pathname)}catch(e){if(e.status===404){if(Net.vaga()?.code===code)Net.esquece();if(document.body.dataset.tela==='inicio')inicio();abre(`<h2>Sala ${esc(code)} não encontrada</h2><p>Confira o código. As salas fecham depois de 2 horas sem ninguém.</p><button class="bt ver" id="nv">Criar uma sala nova</button><button class="bt claro" data-fecha>Tentar outro código</button>`);$('#nv').onclick=()=>{fecha();ondeCriar()}}else if(e.suggest){const antigo=P.nome;P.nome=e.suggest;abre(`<h2>Apelido em uso</h2><p>${esc(e.message)}</p><button class="bt ver" id="us">Entrar como ${esc(e.suggest)}</button><button class="bt claro" data-fecha>Cancelar</button>`);P.nome=antigo;$('#us').onclick=()=>{P.nome=e.suggest;fecha();entra(where,code)}}else diz(e.message)}}
function entrar(cod=''){
 if(Net.SEM)return semSala();cod=typeof cod==='string'?cod:'';
 tela('entrar',`<div class="pg">${topo(cod?'Você foi desafiado':'Entrar na sala')}<form class="cx" id="f"><label class="cp">Código da sala<input type="text" id="cd" maxlength="5" autocapitalize="characters" autocomplete="off" spellcheck="false" enterkeyhint="go" value="${esc(cod)}" placeholder="ABC23" style="font-size:28px;letter-spacing:.15em;text-transform:uppercase"></label><button class="bt ver">Entrar como ${esc(P.nome)}</button></form>${App?`<div class="cx"><h3>Sala no mesmo Wi-Fi</h3><p class="mini">Conecte este celular ao Wi-Fi de quem criou a sala.</p><div id="ach" class="op"></div><button class="bt" id="proc">${ic('wifi')}Procurar salas por perto</button></div>`:''}</div>`);
 if(!cod)$('#cd').focus();$('#f').onsubmit=e=>{e.preventDefault();const c=$('#cd').value.trim().toUpperCase();if(!/^[A-HJ-NP-Z2-9]{5}$/.test(c))return diz('O código tem 5 letras ou números.');entra(App?{kind:'web',base:Net.SITE}:{kind:local()?'lan':'web'},c)};
 if(App)$('#proc').onclick=()=>{$('#proc').disabled=true;$('#ach').innerHTML='<p>Procurando…</p>';App.procurar()}}
window.onAchados=async l=>{const el=$('#ach');if(!el)return;$('#proc').disabled=false;const out=[];await Promise.all((Array.isArray(l)?l:[]).map(async ip=>{const base=`http://${ip}:8799`;try{for(const r of (await Net.post(base,{action:'rooms'})).rooms)out.push({...r,base})}catch{}}));
 el.innerHTML=out.length?out.map((r,i)=>`<button class="bt claro" data-i="${i}">Sala de ${esc(r.name)} (${plural(r.n,'pessoa','pessoas')})</button>`).join(''):'<p>Nenhuma sala encontrada. Confira se os dois celulares estão na mesma rede e se a sala está aberta.</p>';$$('button',el).forEach(b=>b.onclick=()=>{const r=out[b.dataset.i];entra({kind:'lan',base:r.base},r.code)})};
window.onRede=r=>{if(r?.nome){wifi=r;convite()}else diz(r?.erro||'A rede foi desligada.');if(!r?.nome)wifi=null};

// ---------- convite ----------
function qr(c,t){const q=qrcode(0,'M');q.addData(t);q.make();const n=q.getModuleCount(),z=6;c.width=c.height=(n+6)*z;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.fillStyle='#14204a';for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(q.isDark(i,j))g.fillRect((j+3)*z,(i+3)*z,z,z)}
async function enderecos(){if(App){try{return JSON.parse(App.enderecos()).map(ip=>`http://${ip}:8799`)}catch{return []}}if(!/^(localhost|127\.)/.test(location.hostname))return [location.origin];try{return (await Net.post('',{action:'ping'})).enderecos||[]}catch{return []}}
const link=async()=>Net.on?.kind==='web'?`${Net.on.base||location.origin}/?sala=${st.code}`:(b=>b?`${b}/?sala=${st.code}`:'')(Net.on.base||(await enderecos())[0]||'');
async function manda(t){if(App)return App.compartilhar(t);if(navigator.share)try{return await navigator.share({text:t})}catch(e){if(e.name==='AbortError')return}copia(t)}
async function copia(t){try{await navigator.clipboard.writeText(t);diz('Copiado. Cole na conversa da turma.')}catch{abre(`<h2>Copie o texto</h2><p style="user-select:all;-webkit-user-select:all;white-space:pre-wrap;overflow-wrap:anywhere">${esc(t)}</p><button class="bt" data-fecha>Pronto</button>`)}}
async function convite(){
 if(!st||!Net.on)return;const l=await link(),lan=Net.on.kind==='lan',dono=App&&lan&&!Net.on.base;
 abre(`<h2>Chame a turma</h2>${dono?`<div class="op"><h3>1. Todos no mesmo Wi-Fi</h3>${wifi?`<canvas class="qr" id="qw"></canvas><p>Rede <b>${esc(wifi.nome)}</b><br>Senha <b>${esc(wifi.senha||'sem senha')}</b></p>`:`<p class="mini">Se não houver Wi-Fi por perto, este celular cria uma rede.</p><button class="bt" id="rede">${ic('wifi')}Criar rede Wi-Fi</button>`}</div><h3>2. Entrar na sala</h3>`:''}${l?`<canvas class="qr" id="ql" aria-label="QR Code do convite"></canvas><p style="text-align:center;overflow-wrap:anywhere">${esc(l.replace(/^https?:\/\//,''))}</p>`:'<p>Conecte este aparelho a um Wi-Fi para gerar o convite.</p>'}${l?`<button class="bt ver" id="env">${ic('parte')}Enviar convite</button><button class="bt claro" id="cop">${ic('copia')}Copiar link</button>`:''}<button class="lk" data-fecha>Fechar</button>`);
 if(l){qr($('#ql'),l);const t=`Pense Rápido! Entre na minha sala ${st.code}: ${l}`;$('#env').onclick=()=>manda(t);$('#cop').onclick=()=>copia(l)}if(wifi&&dono){const e=s=>String(s).replace(/([\\;,:"])/g,'\\$1');qr($('#qw'),`WIFI:T:${wifi.senha?'WPA':'nopass'};S:${e(wifi.nome)};${wifi.senha?`P:${e(wifi.senha)};`:''};`)}if($('#rede'))$('#rede').onclick=()=>{$('#rede').disabled=true;App.rede()}}

// ---------- sala de espera ----------
const faz=async(a,x)=>{try{return await Net.act(a,x)}catch(e){diz(e.message)}};
let falasN=0,cfgT=null,cfgLocal=null;
const gente=()=>st.players.map(p=>`<li class="${p.on?'':'off '}${p.id===st.hostId?'dono':''}">${p.id===st.hostId?`<span class="coroa">${ic('coroa')}</span>`:''}${av(p.av)}<span>${esc(p.name)}</span><span class="pt">${[p.id===st.me?'você':'',p.id===st.hostId?'organiza':'',p.bot?'robô '+FORCA[p.bot].toLowerCase():'',p.on?'':'sem contato'].filter(Boolean).join(', ')||'na sala'}</span>${st.host&&p.id!==st.me?`<button class="tira" data-tira="${p.id}" data-bot="${p.bot?1:''}" aria-label="Tirar ${esc(p.name)}">${ic('x')}</button>`:''}</li>`).join('')+(st.players.length<2?'<li class="vaga">Esperando mais gente…</li>':'');
// Conversa em balões, como no STOP: autor, hora, mensagens não lidas e envio imediato.
let papoAberto=true,rascunho='',lidas=0,indo=[];
const hora=t=>new Date(t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}),soFigura=t=>t.length<13&&!/[\p{L}\p{N}]/u.test(t)&&/\p{Extended_Pictographic}/u.test(t);
function falas(){
 const l=[...(st.chat||[]),...indo.map(x=>({id:st.me,name:eu().name,av:eu().av,h:st.host,t:x.t,at:x.at,indo:1}))];let ant=null;
 return l.map(m=>{if(m.k){ant=null;return `<p class="ev">${esc(m.name)} ${esc(m.t)}</p>`}const jt=ant&&ant.id===m.id&&m.at-ant.at<120000;ant=m;return `<div class="fala${m.id===st.me?' eu':''}${jt?' jt':''}${m.indo?' indo':''}${soFigura(m.t)?' so':''}">${av(m.av)}<div class="b"><span class="q">${esc(m.name)}<em>${m.h?', organiza':''}</em></span><p>${esc(m.t)}<time>${m.indo?'enviando':hora(m.at)}</time></p></div></div>`}).join('')||`<div class="vz"><span aria-hidden="true">👋</span><p>Ninguém falou ainda.<br>Comece a provocação!</p></div>`}
const papo=()=>`<details class="cx chat" id="ch"${papoAberto?' open':''}><summary>${ic('papo')}<span class="cresce">Chat da sala</span><span class="nao" id="nl" hidden></span><span class="seta">${ic('baixo')}</span></summary><div><div class="falas" id="fl" role="log" aria-label="Mensagens da sala" aria-live="polite"></div><div class="emo6">${['😂','👏','🔥','🏆','🧠','😱','❤️'].map(e=>`<button type="button" data-m="${e}" aria-label="Colocar ${e} na mensagem">${e}</button>`).join('')}</div><div class="rap">${['Bora!','Tô pronto','Hoje eu ganho','Cadê todo mundo?','Peraí!','Mais uma!','Valeu!'].map(t=>`<button type="button" data-r="${t}">${t}</button>`).join('')}</div><form id="fp"><input type="text" id="tx" maxlength="280" autocomplete="off" enterkeyhint="send" placeholder="Digite sua mensagem" aria-label="Mensagem" value="${esc(rascunho)}"><button class="bt ama">Enviar${ic('mandar')}</button></form><p class="erro" id="er" role="status"></p></div></details>`;
function pintaPapo(){const f=$('#fl');if(!f)return;const h=falas();if(f.dataset.h!==h){const fim=f.scrollHeight-f.scrollTop-f.clientHeight<70||!f.dataset.h||indo.length;f.innerHTML=h;f.dataset.h=h;if(fim)f.scrollTop=f.scrollHeight}
 if($('#ch').open)lidas=st.chatSeq||0;const n=(st.chat||[]).filter(m=>m.n>lidas&&!m.k&&m.id!==st.me).length,e=$('#nl');e.hidden=!n;e.textContent=n}
async function envia(t,campo){t=t.trim();if(!t)return;const x={t,at:Date.now()};indo.push(x);$('#er').textContent='';if(campo){$('#tx').value='';rascunho=''}pintaPapo();
 try{for(let i=0;;i++)try{await Net.act('chat',{text:t});break}catch(e){if(e.status!==429||i>2)throw e;await new Promise(r=>setTimeout(r,650))}}
 catch(e){if($('#er'))$('#er').textContent=e.message;if(campo&&$('#tx')&&!$('#tx').value){$('#tx').value=t;rascunho=t}}finally{indo=indo.filter(y=>y!==x);if(st)pintaPapo()}}
function ligaPapo(){falasN=st.chatSeq||0;pintaPapo();const f=$('#fl'),tx=$('#tx');f.scrollTop=f.scrollHeight;$('#ch').ontoggle=e=>{papoAberto=e.target.open;if(st){pintaPapo();f.scrollTop=f.scrollHeight}};tx.oninput=()=>rascunho=tx.value;
 $$('[data-m]').forEach(b=>b.onclick=()=>{if(tx.value.length<276){tx.value+=b.dataset.m;rascunho=tx.value}});$$('[data-r]').forEach(b=>b.onclick=()=>envia(b.dataset.r));$('#fp').onsubmit=e=>{e.preventDefault();envia(tx.value,true)}}
function atualizaPapo(){const novo=(st.chat||[]).some(m=>m.n>falasN&&!m.k&&m.id!==st.me);falasN=Math.max(falasN,st.chatSeq||0);pintaPapo();if(novo){Som.fx('msg');Som.vibra(15)}}
const cab=()=>`<div class="cab"><span class="lg">Pense Rápido!</span><span class="pil ok" id="sinal" data-on="${Net.on.kind==='web'?'Online':'Rede local'}"><i></i><span>${Net.on.kind==='web'?'Online':'Rede local'}</span></span></div>`;
const conf=()=>cfgLocal||st.cfg;
function sala(){
 tela('sala',`<div class="pg">${cab()}<div class="fila entre"><h2>Sala de espera</h2><button class="bt claro baixo" data-volta>Sair</button></div><div id="aus"></div>
 ${papo()}
 <section class="cx"><div class="fila entre"><div><h3>Código da sala</h3><p class="cod">${esc(st.code)}</p></div><button class="bt claro baixo" id="conv">${ic('qr')}QR</button></div><input type="text" class="lnk" id="lk" readonly aria-label="Link do convite" value="Preparando o link…"><div class="dois"><button class="bt" id="cpl" disabled>${ic('copia')}Copiar</button><button class="bt ama" id="evl" disabled>${ic('parte')}Convidar</button></div></section>
 <section class="cx"><div class="fila entre"><h3>Jogadores</h3><span class="tag" id="qt"></span></div><ul class="gente" id="gt"></ul>${st.host?`<div class="fila quebra"><button class="bt claro baixo" id="rb">${ic('robo')}Adicionar robô</button><div class="sg" id="fr" role="group" aria-label="Força do robô">${Object.entries(FORCA).map(([k,t])=>`<button data-v="${k}" aria-pressed="${k===P.forca}">${t}</button>`).join('')}</div></div>`:''}</section>
 <section class="cx" id="aj">${st.host?painel(conf()):`<h3>Como vai ser</h3><p id="rs"></p>`}</section><div class="pe">${st.host?'<button class="bt ver" id="ini">Começar a partida</button>':'<p id="esp" style="text-align:center;font-weight:800"></p>'}</div></div>`);
 link().then(l=>{const c=$('#lk');if(!c||!st)return;c.value=l?l:'Conecte este aparelho a um Wi-Fi';if(!l)return;$('#cpl').disabled=$('#evl').disabled=false;const t=`Pense Rápido! Entre na minha sala ${st.code}: ${l}`;$('#cpl').onclick=()=>copia(t);$('#evl').onclick=()=>manda(t);c.onclick=()=>c.select()});
 $('#conv').onclick=convite;ligaPapo();
 if(st.host){$('#rb').onclick=()=>faz('bot',{level:P.forca});$$('#fr button').forEach(b=>b.onclick=()=>{P.forca=b.dataset.v;salva();$$('#fr button').forEach(x=>x.setAttribute('aria-pressed',x===b))});$('#ini').onclick=async()=>{$('#ini').disabled=true;if(cfgT){clearTimeout(cfgT);cfgT=null;await faz('config',{cfg:cfgLocal})}cfgLocal=null;await faz('start',{avoid:P.vistos});if($('#ini'))$('#ini').disabled=false};ligaAjuste()}
 atualizaSala()}
function ligaAjuste(){ligaPainel($('#aj'),conf,c=>{cfgLocal=c;$('#aj').innerHTML=painel(c);ligaAjuste();clearTimeout(cfgT);cfgT=setTimeout(async()=>{cfgT=null;await faz('config',{cfg:c});if(!cfgT)cfgLocal=null},450)})}
function atualizaSala(){
 const g=gente();if($('#gt').dataset.h!==g){$('#gt').innerHTML=g;$('#gt').dataset.h=g;$$('[data-tira]').forEach(b=>b.onclick=()=>b.dataset.bot?faz('bot',{remove:b.dataset.tira}):pergunta('Tirar da sala?','A pessoa precisa do código para voltar.','Tirar',()=>faz('kick',{id:b.dataset.tira})))}
 $('#qt').textContent=plural(st.players.length,'jogador','jogadores');if($('#rs'))$('#rs').textContent=resumo(st.cfg);const h=st.players.find(p=>p.id===st.hostId);if($('#esp'))$('#esp').textContent=`${h?h.name:'Quem criou a sala'} vai começar a partida`;if($('#ini')&&!$('#ini').dataset.b)$('#ini').disabled=st.players.length<2;ausente();atualizaPapo()}
function ausente(){const a=$('#aus');if(!a)return;const h=st.hostAway?'1':'';if(a.dataset.h===h)return;a.dataset.h=h;a.innerHTML=h?`<div class="cx"><p>Quem organiza a sala está sem contato.</p><button class="bt" id="ass">Organizar no lugar</button></div>`:'';if(h)$('#ass').onclick=()=>faz('claim')}

// ---------- partida ----------
// Figuras no fim da pergunta aparecem grandes, em linha própria.
const textoP=(p,K)=>{const m=K&&p.match(/^(.*?[?.])\s*([^\p{L}\d?]+)$/u);return m?`<p class="txt">${esc(m[1])}</p><p class="fig${[...m[2]].length>6?' muitas':''}">${esc(m[2].trim())}</p>`:`<p class="txt${p.length>85?' lg':''}">${esc(p)}</p>`},ELOGIO=['Muito bem!','Arrasou!','Isso aí!','Mandou bem!','Que demais!'];
let gm=null;const eu=()=>st.players.find(p=>p.id===st.me)||{};
const fase=()=>{const h=Net.hour();if(st.phase==='ler')return h>=st.openAt?'valendo':h<st.lerAt?'conta':'ler';return st.phase};
function monta(){
 const q=st.q,K=st.cfg.kids,emo=q.a.every(a=>!/[\p{L}\d]/u.test(a));gm={k:st.mid+':'+st.qi,f:'',esc:null,ok:null,done:false};
 tela('jogo',`<div class="jg${K?' kids':''}" id="jg"><div class="topo"><button class="rd" data-volta aria-label="Sair">${ic('x')}</button><span class="n">${st.qi+1} de ${st.total}</span><span class="selo" id="sinal" hidden>Reconectando…</span><span class="meus" id="mp" aria-label="Seus pontos">${eu().pts}</span></div><div class="tempo"><div class="barra" id="br"><i></i></div><b id="sg"></b></div>
 <div class="perg${q.x?' ouro':''}"><div class="sobre"><span>${K?'Modo kids':esc(tema(q.t))}</span><span>${q.x===1?'Pergunta de ouro: vale '+q.base:q.x===2?'Última: vale '+q.base:K?'Vale '+q.base:NIV[q.n-1]+', vale '+q.base}</span></div>${textoP(q.p,K)}</div>
 <div class="alt${emo?' emo':''}" id="alt">${q.a.map((a,i)=>`<button data-c="${i}" disabled><i>${LET[i]}</i><span>${esc(a)}</span></button>`).join('')}</div><div class="meio" id="me"></div><ul class="pista" id="ps"></ul></div>`);
 const alt=$('#alt');alt.onpointerdown=e=>{const b=e.target.closest('button');if(b&&e.button===0){e.preventDefault();responde(+b.dataset.c)}};alt.onclick=e=>{const b=e.target.closest('button');if(b&&e.detail===0)responde(+b.dataset.c)};alt.oncontextmenu=e=>e.preventDefault();
 if(q.x)Som.fx('ouro');document.body.classList.toggle('azulao',!!K);if((P.voz||K)&&fase()!=='valendo')setTimeout(()=>gm&&gm.k===st?.mid+':'+st?.qi&&Som.fala(q.p,K),Math.max(0,st.lerAt-Net.hour()))}
async function responde(c){
 if(!gm||gm.f!=='valendo'||gm.esc!==null||st.mine.c!==null||st.mine.hide?.includes(c)||joga()===false)return;const ms=Math.round(Net.hour()-st.openAt);if(ms>st.cfg.tempo*1000)return;
 const g=gm;g.esc=c;Som.fx('envia');Som.vibra(18);pinta();
 for(let i=0;i<4&&gm===g;i++)try{const r=await Net.act('answer',{mid:st.mid,q:st.qi,c,ms});if(gm===g&&r?.state?.phase==='valendo'&&r.state.mine.c===null)g.esc=null;break}catch(e){if(!e.rede&&e.status!==409){if(gm===g){g.esc=null;diz(e.message)}break}await new Promise(r=>setTimeout(r,250))}
 if(gm===g)pinta()}
const joga=()=>{const p=eu();return !(p.wait||st.cfg.modo==='vidas'&&p.vidas<1&&st.phase!=='resposta')};
function poderes(){const m=st.mine;if(!m.pw||!joga()||m.c!==null||gm.esc!==null)return '';const L=[['m','<b>50:50</b>','Tira duas'],['d','<b>2×</b>','Vale o dobro'],['e',ic('escudo'),'Erro sem perda']];
 return `<div class="pod">${L.map(([k,b,t])=>`<button data-p="${k}" class="${m.use===k?'uso':''}" ${m.use||!m.pw[k]?'disabled':''}>${b}${m.use===k?'Usando':t}</button>`).join('')}</div>`}
const outro=id=>st.players.find(p=>p.id===id)?.name||'Alguém';
function resultado(){
 const p=eu(),d=p.d,f=st.first,q=st.q;let c='',t='',s='';
 if(!d)t=st.cfg.modo==='vidas'?'Você está assistindo':'Você entra na próxima';
 else if(d.r==='certo'){c='bom';t=(st.cfg.modo==='rapido'?'Você tocou primeiro! ':'Acertou! ')+num(d.v)}else if(d.r==='tarde')t='Certo, mas outro tocou antes';
 else if(d.r==='errado'){c='mau';t=st.cfg.modo==='vidas'?(p.vidas>0?'Errou e perdeu uma vida':'Fim das suas vidas'):d.v?'Errou: '+num(d.v):'Errou'}else if(d.r==='escudo'){c='bom';t='Errou, mas o escudo segurou'}else if(d.r==='depois')t='Errou, mas sem desconto';
 else if(st.cfg.modo==='vidas'){c='mau';t=p.vidas>0?'Não respondeu: menos uma vida':'Fim das suas vidas'}else t='Você não respondeu';
 if(st.cfg.kids&&d){if(d.r==='certo')t=ELOGIO[st.qi%5]+' '+num(d.v);else if(d.r==='errado'&&st.cfg.modo!=='vidas'){c='';t='Quase! Na próxima você acerta'}else if(d.r==='nada'&&st.cfg.modo!=='vidas')t='O tempo acabou'}
 if(f&&f!==st.me)s=`${outro(f)} acertou em ${seg(st.firstMs)}.`;else if(f&&d?.r==='certo')s=`Seu tempo: ${seg(st.firstMs)}.`;else if(!f)s='Ninguém acertou.';if(p.seq>=3&&d?.r==='certo')s=`${p.seq} acertos seguidos! `+s;
 return `<p class="res ${c}">${esc(t)}</p><p class="sub">${esc(s)}${q.x2?' '+esc(q.x2):''}</p>${Net.on?.kind==='solo'?'':`<div class="rea">${REAGE.map((r,i)=>`<button data-e="${i}" aria-label="Reagir com ${r}">${r}</button>`).join('')}</div>`}`}
function pinta(){
 if(!gm||!$('#jg'))return;const f=fase(),m=st.mine,jg=$('#jg'),c=m.c??gm.esc,q=st.q,novo=f!==gm.f;
 if(novo){const ant=gm.f;gm.f=f;jg.dataset.fase=f;
  if(f==='conta'){if(!$('.tresdois'))jg.insertAdjacentHTML('beforeend','<div class="tresdois"><b></b><h2>Prepare o dedo!</h2></div>')}else $('.tresdois')?.remove();
  if(f==='ler'&&ant==='conta')Som.fx('vai');
  if(f==='valendo'){$$('#alt button').forEach(b=>{b.classList.add('vem');b.disabled=!joga()});Som.fx('abre');Som.vibra(12);if(st.cfg.kids)Som.fala(q.a.join(', '),true);const g=gm;Som.relogio(()=>gm===g&&g.f==='valendo'&&g.esc===null&&st.mine.c===null?(st.endsAt-Net.hour())/1000:0)}else if(f==='resposta')$$('#alt button').forEach(b=>b.disabled=true);
  if(f==='resposta'){Som.parar();Som.cala();const r=eu().d?.r;if(r==='certo'){Som.fx('certo');Som.vibra([30,40,30])}else if(!st.cfg.kids&&(r==='errado'&&!gm.err||r==='nada'&&st.cfg.modo==='vidas')){Som.fx('errado')}else if(r!=='errado')Som.fx(st.first?'outro':'tempo')}}
 jg.classList.toggle('espera',c!==null&&f==='valendo');
 $$('#alt button').forEach((b,i)=>{b.classList.toggle('fora',!!m.hide?.includes(i));if(m.hide?.includes(i))b.disabled=true;b.classList.toggle('eu',c===i&&f==='valendo'&&m.ok!==false);b.classList.toggle('certa',f==='resposta'&&i===q.ok);b.classList.toggle('ruim',c===i&&(m.ok===false||f==='resposta'&&i!==q.ok))});
 if(m.ok===false&&f==='valendo'&&!gm.err){gm.err=true;if(st.cfg.kids)Som.fx('outro');else{Som.fx('errado');Som.vibra(160);jg.classList.add('treme')}}
 let h='';if(f==='resposta')h=resultado();else if(!joga())h=`<p class="sub">${st.cfg.modo==='vidas'?'Suas vidas acabaram. Torça por alguém!':'Você entra na próxima pergunta.'}</p>`;
 else if(c!==null)h=st.cfg.modo==='rapido'?(m.ok===true?'<p class="res bom">Certo!</p><p class="sub">Vendo quem tocou primeiro…</p>':m.ok===false?'<p class="res mau">'+(st.cfg.kids?'Quase!':'Errou!')+'</p><p class="sub">Agora é com os outros.</p>':'<p class="sub">Conferindo…</p>'):'<p class="res">Resposta enviada</p><p class="sub">Esperando os outros.</p>';else h=poderes();
 const me=$('#me');if(me.dataset.h!==h){me.innerHTML=h;me.dataset.h=h;$$('[data-p]',me).forEach(b=>b.onclick=()=>{Som.fx('poder');faz('power',{mid:st.mid,q:st.qi,k:b.dataset.p})});$$('[data-e]',me).forEach(b=>b.onclick=()=>faz('react',{e:+b.dataset.e}))}
 $('#mp').textContent=eu().pts??0;
 const ord=ranking(st.players,st.cfg.modo),p=ord.map(p=>`<li class="${p.id===st.me?'eu ':''}${p.on?'':'off '}${p.vidas===0?'sai ':''}${f==='resposta'&&p.d?p.d.r:p.st||''}">${p.d&&p.d.v?`<span class="d ${p.d.v<0?'neg':''}">${num(p.d.v)}</span>`:''}${p.re?`<span class="re">${REAGE[p.re.e]}</span>`:''}${av(p.av)}<span class="nm">${esc(p.name)}</span>${p.vidas===undefined?`<span class="p">${p.pts}</span>`:`<span class="vd" aria-label="${p.vidas} vidas">${[1,2,3].map(i=>`<i class="${i>p.vidas?'g':''}"></i>`).join('')}</span>`}</li>`).join('');
 const ps=$('#ps');if(ps.dataset.h!==p){const x=ps.scrollLeft;ps.innerHTML=p;ps.dataset.h=p;ps.scrollLeft=x}}
setInterval(()=>{
 if(!st||!gm||!['ler','valendo','resposta'].includes(st.phase)||!$('#jg'))return;const h=Net.hour(),f=fase();if(f!==gm.f)pinta();
 const i=$('#br i');let k=1;if(f==='ler')k=Math.min(1,(h-st.lerAt)/(st.openAt-st.lerAt));else if(f==='valendo'){k=Math.max(0,(st.endsAt-h)/(st.cfg.tempo*1000));$('#br').classList.toggle('fim',k<.3);if(k===0&&!gm.done){gm.done=true;$$('#alt button').forEach(b=>b.disabled=true)}}else if(f==='resposta')k=Math.max(0,Math.min(1,(st.nextAt-h)/5000));if(f!=='valendo')$('#br').classList.remove('fim');i.style.transform=`scaleX(${k})`;const sg=f==='valendo'?String(Math.max(0,Math.ceil((st.endsAt-h)/1000))):'';if($('#sg').textContent!==sg)$('#sg').textContent=sg;
 if(f==='conta'){const n=Math.min(3,Math.max(1,Math.ceil((st.lerAt-h)/1000))),b=$('.tresdois b');if(b&&b.textContent!==String(n)){b.textContent=n;b.replaceWith(b.cloneNode(true));Som.fx('conta')}}},50);
document.addEventListener('keydown',e=>{if(!folha.hidden){if(e.key==='Escape')fecha();return}if(e.repeat||e.target.matches?.('input'))return;const k='1234'.indexOf(e.key)>=0?'1234'.indexOf(e.key):'abcd'.indexOf(e.key.toLowerCase());if(k>=0&&e.key.length===1&&gm&&document.body.dataset.tela==='jogo')responde(k)});

// ---------- final ----------
function ranking(l,modo){return [...l].sort((a,b)=>(modo==='vidas'?((b.vidas>0)-(a.vidas>0))||(b.out||0)-(a.out||0)||(b.vidas-a.vidas):0)||b.pts-a.pts||(b.ok||0)-(a.ok||0)||(a.ms||0)-(b.ms||0))}
function medalhas(l){
 const m=[],de=(e,p,t)=>p&&m.push([e,`<b>${esc(p.name)}</b>${t}`]),top=(f,v)=>[...l].filter(f).sort((a,b)=>v(b)-v(a))[0],md=p=>p.ms/p.ok;
 const r=top(p=>p.ok>=2,p=>-md(p));de('⚡',r,r&&`: dedo mais rápido, ${seg(md(r))} em média`);const c=top(p=>p.best>=3,p=>p.best);de('🔥',c,c&&`: ${c.best} pontuadas seguidas`);const a=top(p=>p.ok>=3,p=>p.ok/(p.ok+p.no)+p.ok/1000);de('🎯',a,a&&`: melhor pontaria, ${Math.round(100*a.ok/(a.ok+a.no))}% de acerto`);const x=top(p=>p.no>=2,p=>p.no);de('🙈',x,x&&`: apertou sem pensar, ${x.no} erros`);return m}
// Depois do resultado, cada um volta à sala quando quiser; parado, volta sozinho.
let contado='',naSala='',volT=null;
function praSala(){clearInterval(volT);volT=null;if(!Net.on||!st)return;naSala=st.code+st.mid;meuCod=st.code+st.host+!!st.cfg.kids;sala()}
function voltaSozinho(){clearInterval(volT);let n=25;const pg=$('.pg'),para=()=>{clearInterval(volT);volT=null;const c=$('#ct');if(c)c.textContent=''};volT=setInterval(()=>{if(document.body.dataset.tela!=='final')return para();if(document.hidden)return;const c=$('#ct');if(--n<1)return praSala();if(c)c.textContent=` (${n})`},1000);for(const e of ['pointerdown','keydown'])pg.addEventListener(e,x=>{if(!x.target.closest?.('#mu'))para()},{once:true})}
const noSaguao=s=>s.phase==='lobby'||s.phase==='final'&&naSala===s.code+s.mid;
function final(){
 const l=ranking(st.players,st.cfg.modo),solo=Net.on.kind==='solo',d=Net.on.dia,pos=l.findIndex(p=>p.id===st.me),k=st.code+st.mid,emp=l.length>1&&st.cfg.modo!=='vidas'&&l[0].pts===l[1].pts,ganhou=pos===0&&l.length>1&&!emp,p=eu();gm=null;
 if(contado!==k){contado=k;if(!d)viu(st.hist.map(h=>h.i));P.rec.jogos++;P.rec.ok+=p.ok||0;if(ganhou)P.rec.vit++;if(d&&P.dia?.d!==d){P.seq=P.dia?.d===ontem()?(P.seq||0)+1:1;P.dia={d,p:p.pts,g:st.hist.map(h=>h.m===h.a?'✅':h.m?'❌':'⬜').join('')}}salva();Som.fx('rufo');setTimeout(()=>Som.fx(ganhou||l.length<2?'vence':'outro'),1150)}
 if(d){Net.leave();st=null;return diario()}
 const pod=[l[1],l[0],l[2]],vid=st.cfg.modo==='vidas',m=medalhas(st.players).filter(x=>!st.cfg.kids||x[0]!=='🙈');
 tela('final',`<div class="pg">${solo?'':cab()}<div class="fila"><button class="rd" data-volta aria-label="Sair">${ic('voltar')}</button><h2>Fim de jogo</h2></div><h1>${emp?'Empate!':ganhou?'Você venceu!':esc(l[0].name)+' venceu!'}</h1>
 <div class="podio">${pod.map((x,i)=>x?`<div>${av(x.av)}<span class="nm">${esc(x.name)}</span><div class="b">${[2,1,3][i]}</div></div>`:'<div></div>').join('')}</div>
 <section class="cx"><table class="tab"><thead><tr><th></th><th>Jogador</th><th>Certas</th><th>Erradas</th><th>Pontos</th></tr></thead><tbody>${l.map((x,i)=>`<tr class="${x.id===st.me?'eu':''}"><td>${i+1}º</td><td>${esc(x.name)}${vid&&x.vidas>0?` <span class="pt">${plural(x.vidas,'vida','vidas')}</span>`:''}</td><td>${x.ok}</td><td>${x.no}</td><td>${x.pts}</td></tr>`).join('')}</tbody></table>${m.length?`<ul class="mdl">${m.map(([e,t])=>`<li><span aria-hidden="true">${e}</span><p>${t}</p></li>`).join('')}</ul>`:''}</section><div id="aus"></div>
 <button class="bt claro" id="env">${ic('parte')}Mandar o resultado</button>${solo?'':papo()}
 <details class="mais cx"><summary>Ver as respostas da partida</summary><ol class="rev">${st.hist.map(h=>`<li class="${h.m===h.a?'s':h.m?'n':''}"><span>${esc(h.p)}</span><b>${esc(h.a)}</b>${h.m&&h.m!==h.a?`<span class="mini">Você marcou ${esc(h.m)}</span>`:''}</li>`).join('')}</ol></details>
 <div class="pe" id="rod"></div></div>`);
 $('#env').onclick=()=>manda(`Pense Rápido! Resultado:\n${l.slice(0,5).map((x,i)=>`${i+1}º ${x.name}: ${x.pts} pontos`).join('\n')}\nJogue também: ${Net.SITE}`);rodape();if(!solo){ligaPapo();voltaSozinho()}}
function rodape(){const r=$('#rod'),h=st.host?'h':'g'+st.hostId;if(!r||r.dataset.h===h)return;r.dataset.h=h;const mu=Net.on.kind==='solo'?'Ajustes':'Voltar à sala<span id="ct"></span>';r.innerHTML=st.host?`<div class="dois"><button class="bt ver" id="rv">Revanche</button><button class="bt" id="mu">${mu}</button></div>`:`<button class="bt ver" id="mu">${mu}</button>`;
 if(st.host){$('#rv').onclick=async()=>{$('#rv').disabled=true;await faz('start',{avoid:P.vistos});if($('#rv'))$('#rv').disabled=false}}$('#mu').onclick=()=>{if(Net.on.kind==='solo'){Net.leave();st=null;return robos()}praSala()}}

// ---------- chegada do estado ----------
const cb={
 state(s){
  const antes=st;st=s;const t=document.body.dataset.tela;
  if(antes&&antes.hostId!==s.hostId&&s.host&&antes.code===s.code)diz('Agora você organiza a sala.');
  if(antes&&antes.host&&!s.host&&antes.code===s.code)diz(`${s.players.find(p=>p.id===s.hostId)?.name||'Quem criou a sala'} voltou e organiza a sala.`);
  if(noSaguao(s)){if(Net.on?.kind==='solo'||!Net.on&&s.players.length===1&&t==='robos')return;const k=s.code+s.host+!!s.cfg.kids;if(t!=='sala'||meuCod!==k){meuCod=k;setTimeout(()=>{if(st===s||st?.code===s.code&&noSaguao(st)){if(Net.on)sala()}},0)}else if($('#gt'))atualizaSala();return}
  if(s.phase==='final'){if(t!=='final'||contado!==s.code+s.mid)setTimeout(()=>{if(Net.on&&st?.phase==='final'&&!noSaguao(st))final()},0);else{rodape();ausente();if($('#fl'))atualizaPapo()}return}
  if(!folha.hidden&&!$('#sim'))fecha();if(!gm||gm.k!==s.mid+':'+s.qi||t!=='jogo')monta();pinta()},
 link(ok){const e=$('#sinal');if(!e)return;if(e.classList.contains('pil')){e.classList.toggle('ok',ok);$('span',e).textContent=ok?e.dataset.on:'Reconectando'}else e.hidden=ok},
 gone(m){Net.forget();st=null;gm=null;fecha();inicio();diz(m,5000)}};

// ---------- no mesmo celular ----------
let duelo=null;const CORES=[['Vermelho','#e3293a'],['Azul','#1f74dd'],['Verde','#0b8f58'],['Roxo','#8342d6']];
function configDuelo(){
 const D=P.duelo||{q:2,nivel:'misto',n:10,nomes:['','','','']},go=()=>{P.duelo=D;salva();const y=document.body.dataset.tela==='cduelo'?scrollY:0;
  tela('cduelo',`<div class="pg">${topo('No mesmo celular')}<p>Deixe o celular no meio da mesa. Quando as alternativas abrirem, bata no seu botão e responda em ${D.kids?8:5} segundos.</p><div class="cx"><div class="op"><h3>Jogadores</h3>${seg3('q',[2,3,4].map(n=>[n,n]),D.q)}</div>${CORES.slice(0,D.q).map(([n,c],i)=>`<label class="jd" style="--c:${c}"><i></i><input type="text" maxlength="12" data-n="${i}" value="${esc(D.nomes[i])}" placeholder="${n}" aria-label="Nome do jogador ${n.toLowerCase()}"></label>`).join('')}</div><div class="cx">${chave('dKids','<span>Modo kids<br><span class="mini">Perguntas para crianças e erro sem perda</span></span>',D.kids)}${D.kids?'':`<div class="op"><h3>Dificuldade</h3>${seg3('nivel',Object.entries(NIVEL),D.nivel)}</div>`}<div class="op"><h3>Perguntas</h3>${seg3('n',[5,10,15,20,30].map(n=>[n,n]),D.n)}</div></div><div class="pe"><button class="bt ver" id="ir">Começar</button></div></div>`);scrollTo(0,y);
  $$('[data-n]').forEach(i=>i.oninput=()=>{D.nomes[i.dataset.n]=i.value;salva()});$$('[data-k] button').forEach(b=>b.onclick=()=>{const k=b.closest('[data-k]').dataset.k;D[k]=k==='nivel'?b.dataset.v:+b.dataset.v;go()});
  $('#dKids').onclick=()=>{D.kids=!D.kids;go()};
  $('#ir').onclick=()=>{try{D.nomes.slice(0,D.q).forEach(n=>n.trim()&&Motor.moderate(n))}catch(e){return diz(e.message)}jogaDuelo(D)}};go()}
function jogaDuelo(D){
 const J=CORES.slice(0,D.q).map(([n,c],i)=>({n:D.nomes[i].trim()||n,c,p:0,ok:0,no:0,fora:false})),qs=Motor.draw(Motor.config({n:D.n,nivel:D.nivel,temas:P.cfg.temas,ouro:true,kids:!!D.kids}),P.vistos),B=Motor.BANCO;
 let i=-1,f='',vez=-1,fimT=0,resta=0,total=1,T=[],vivo=true;const depois=(ms,fn)=>T.push(setTimeout(()=>vivo&&fn(),ms)),limpa=()=>{T.forEach(clearTimeout);T=[];Som.parar()};
 const bz=k=>`<button class="bz" data-j="${k}" style="--c:${J[k].c}"><span>${esc(J[k].n)}</span><b>${J[k].p}</b></button>`,cima=D.q===2?[1]:D.q===3?[2]:[3,2],baixo=D.q===2?[0]:[0,1];
 document.body.classList.toggle('azulao',!!D.kids);tela('duelo',`<div class="du"><div class="lado vira">${cima.map(bz).join('')}</div><div class="centro" id="ce"></div><div class="lado">${baixo.map(bz).join('')}</div></div>`);
 const placar=()=>$$('.bz').forEach(b=>{const j=J[b.dataset.j];$('b',b).textContent=j.p;b.classList.toggle('apaga',j.fora&&f!=='fim');b.classList.toggle('vez',+b.dataset.j===vez);b.disabled=f!=='bate'||j.fora});
 const Q=()=>B[qs[i].i],certa=()=>qs[i].o.indexOf('0'),vale=()=>BASE[Q().n-1]*(qs[i].x?2:1),meio=t=>$('#me').innerHTML=t;
 function prox(){
  limpa();i++;vez=-1;J.forEach(j=>j.fora=false);if(i>=qs.length)return fim();const q=Q();f='ler';
  $('#ce').innerHTML=`<div class="barra" id="br"><i></i></div><div class="perg${qs[i].x?' ouro':''}"><div class="sobre"><span>${i+1} de ${qs.length}. ${D.kids?'Modo kids':esc(tema(q.t))}</span><span>${qs[i].x===1?'Ouro: vale ':qs[i].x===2?'Última: vale ':'Vale '}${vale()}</span></div>${D.kids?textoP(q.p,true):`<p class="txt lg">${esc(q.p)}</p>`}</div><div id="fz" data-fase="ler"><div class="alt${q.a.every(a=>!/[\p{L}\d]/u.test(a))?' emo':''}" id="alt">${[...qs[i].o].map((k,n)=>`<button data-c="${n}" disabled><i>${LET[n]}</i><span>${esc(q.a[k])}</span></button>`).join('')}</div></div><div class="meio" id="me"><p class="sub">Leiam a pergunta…</p></div>`;
  $$('#alt button').forEach(b=>b.onclick=()=>escolhe(+b.dataset.c));if(qs[i].x)Som.fx('ouro');Som.fala(q.p,D.kids);placar();depois(D.kids?Math.min(6000,Math.max(2800,1600+q.p.length*60)):Math.min(4800,Math.max(2200,1300+q.p.length*32)),()=>{resta=20000;bate();Som.fx('abre')})}
 function bate(){f='bate';vez=-1;$('#fz').dataset.fase='valendo';$$('#alt button').forEach(b=>b.disabled=true);meio('<p class="res">Bata no seu botão!</p>');total=20000;fimT=Date.now()+resta;Som.relogio(()=>f==='bate'?(fimT-Date.now())/1000:0);placar()}
 function buzina(k){if(f!=='bate'||J[k].fora)return;resta=Math.max(4000,fimT-Date.now());f='escolhe';vez=k;Som.parar();Som.fx('botao');Som.vibra(60);total=D.kids?8000:5000;fimT=Date.now()+total;meio(`<p class="res">${esc(J[k].n)}, responda!</p>`);$$('#alt button').forEach(b=>b.disabled=b.classList.contains('ruim'));placar()}
 function escolhe(c){
  if(f!=='escolhe')return;const j=J[vez],ok=c===certa();if(ok){j.p+=vale();j.ok++;Som.fx('certo');Som.vibra([30,40,30]);mostra(`<p class="res bom">${esc(j.n)} acertou! ${num(vale())}</p>`);return}
  const d=D.kids?0:Math.round(vale()/2);j.p-=d;j.no++;j.fora=true;Som.fx(D.kids?'outro':'errado');if(!D.kids)Som.vibra(160);if(c>=0)$(`#alt [data-c="${c}"]`).classList.add('ruim');
  if(J.every(x=>x.fora))mostra(`<p class="res mau">Ninguém acertou</p>`);else{f='pausa';vez=-1;$$('#alt button').forEach(b=>b.disabled=true);meio(`<p class="res mau">${esc(j.n)} ${c<0?'demorou':D.kids?'quase acertou':'errou'}${d?': '+num(-d):''}</p>`);placar();depois(1300,bate)}}
 function mostra(t){f='mostra';Som.parar();$('#fz').dataset.fase='resposta';$$('#alt button').forEach((b,n)=>{b.disabled=true;b.classList.toggle('certa',n===certa())});meio(t+(Q().x?`<p class="sub">${esc(Q().x)}</p>`:''));placar();vez=-1;total=4200;fimT=Date.now()+(Q().x?5600:4000);depois(Q().x?5600:4000,prox)}
 const rel=setInterval(()=>{if(!vivo)return clearInterval(rel);const e=$('#br i');if(!e)return;const r=fimT-Date.now();e.style.transform=`scaleX(${f==='ler'?1:Math.max(0,Math.min(1,r/total))})`;if(r<=0){if(f==='bate'){Som.fx('tempo');mostra('<p class="res">Tempo esgotado</p>')}else if(f==='escolhe')escolhe(-1)}},60);
 function fim(){limpa();vivo=false;clearInterval(rel);duelo=null;viu(qs.map(x=>x.i));const l=[...J].sort((a,b)=>b.p-a.p),emp=l[0].p===l[1].p;Som.fx('vence');
  tela('fduelo',`<div class="pg">${topo('Fim de jogo')}<h1>${emp?'Empate!':esc(l[0].n)+' venceu!'}</h1><section class="cx"><table class="tab"><thead><tr><th></th><th>Jogador</th><th>Certas</th><th>Erradas</th><th>Pontos</th></tr></thead><tbody>${l.map((x,k)=>`<tr><td><span style="display:inline-block;width:18px;height:18px;border-radius:50%;background:${x.c}"></span></td><td>${esc(x.n)}</td><td>${x.ok}</td><td>${x.no}</td><td>${x.p}</td></tr>`).join('')}</tbody></table></section><button class="bt ver" id="rv">Revanche</button><button class="bt" id="mu">Mudar ajustes</button></div>`);$('#rv').onclick=()=>jogaDuelo(D);$('#mu').onclick=configDuelo}
 $$('.bz').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();buzina(+b.dataset.j)};b.onclick=e=>{if(e.detail===0)buzina(+b.dataset.j)};b.oncontextmenu=e=>e.preventDefault()});
 duelo={fim(){limpa();vivo=false;clearInterval(rel);duelo=null}};prox()}

// ---------- começo ----------
window.PENSE={voltar,get st(){return st},Net,hoje:dia};
const cod=(new URLSearchParams(location.search).get('sala')||'').toUpperCase();inicio();
(async()=>{const o=Net.saved();if(o&&(!cod||cod===o.code)){try{if(await Net.resume(cb))return}catch{Net.forget()}}if(/^[A-HJ-NP-Z2-9]{5}$/.test(cod))comNome(()=>entrar(cod))})();
if('serviceWorker' in navigator&&!Net.SEM&&!App&&isSecureContext)navigator.serviceWorker.register('/sw.js').catch(()=>{});
}
