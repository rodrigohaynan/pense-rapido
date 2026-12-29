// Junta tudo em um único index.html (site) e gera a versão para abrir sem servidor.
import fs from 'node:fs';import {createHash} from 'node:crypto';
const r=f=>fs.readFileSync(f,'utf8'),b64=f=>fs.readFileSync(f).toString('base64'),SITE='https://pense-rapido.netlify.app';
export const plain=f=>{const s=r(f).replace(/^import [^;]*;\s*$/gm,'').replace(/^export (?=(?:async )?function|const|let)/gm,'');if(/^\s*(import|export)\s/m.test(s))throw Error('Módulo não convertido: '+f);return s};
export const motor=()=>[r('src/cripto.js'),plain('src/banco.mjs'),plain('src/sala.mjs')].join('\n');
if(process.argv[1]?.endsWith('build.mjs')){
const fonts=`@font-face{font-family:"Kanit";font-style:italic;font-weight:900;font-display:swap;src:url(data:font/woff2;base64,${b64('fonts/kanit-latin-900-italic.woff2')}) format("woff2")}@font-face{font-family:"Figtree";font-weight:300 900;font-display:swap;src:url(data:font/woff2;base64,${b64('fonts/figtree-latin-wght-normal.woff2')}) format("woff2")}`;
const js=[r('vendor/qrcode.js'),`const Motor=(()=>{${motor()}\nreturn {handle,draw,config,seeded,moderate,BANCO,TEMAS,PADRAO,BASE}})();`,r('src/audio.js'),r('src/net.js'),r('src/app.js')].join('\n').replace(/<\/script/gi,'<\\/script');
const make=(head,pre='')=>r('src/index.html').replace('<!--CABECA-->',()=>head).replace('/*CSS*/',()=>r('src/style.css').replace('/*FONTES*/',()=>fonts)).replace('/*JS*/',()=>pre+js);
const og=(p,c)=>`<meta property="og:${p}" content="${c}">`,desc='O primeiro a acertar leva o ponto. Entre na sala e mostre que é o mais rápido!';
const site=make(`<link rel="manifest" href="/manifest.webmanifest"><link rel="icon" href="/icon-192.png"><link rel="apple-touch-icon" href="/icon-192.png">${og('title','Pense Rápido! O quiz da turma')}${og('description',desc)}${og('type','website')}${og('locale','pt_BR')}${og('url',SITE+'/')}${og('image',SITE+'/convite.jpg')}${og('image:type','image/jpeg')}${og('image:width','1200')}${og('image:height','630')}${og('image:alt','Pense Rápido! Botão vermelho de resposta em fundo amarelo')}<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${SITE}/convite.jpg">`);
fs.mkdirSync('public',{recursive:true});fs.writeFileSync('public/index.html',site);
fs.writeFileSync('public/manifest.webmanifest',JSON.stringify({id:'/',name:'Pense Rápido! O quiz da turma',short_name:'Pense Rápido!',start_url:'/',scope:'/',display:'standalone',orientation:'any',background_color:'#1c3090',theme_color:'#1c3090',lang:'pt-BR',icons:[192,512].map(s=>({src:`/icon-${s}.png`,sizes:`${s}x${s}`,type:'image/png',purpose:'any'}))},null,1));
const v=createHash('sha256').update(site).digest('hex').slice(0,10);
fs.writeFileSync('public/sw.js',`// Guarda o jogo no aparelho para abrir sem internet.
const C='pense-${v}',F=['/','/manifest.webmanifest','/icon-192.png','/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname==='/api'||u.pathname.startsWith('/baixar/'))return;const nav=e.request.mode==='navigate';
 e.respondWith(nav?Promise.race([fetch(e.request),new Promise((_,r)=>setTimeout(r,3000))]).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put('/',k))}return r}).catch(()=>caches.match('/')):caches.match(e.request).then(r=>r||fetch(e.request)))});
`);
fs.mkdirSync('avulso',{recursive:true});fs.writeFileSync('avulso/pense-rapido.html',make('','window.PENSE_SEM_SERVIDOR=true;'));
console.log('index.html',(site.length/1024|0)+' KB','versão',v);
}
