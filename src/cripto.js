// Funções do Node usadas pelas regras, recriadas para o navegador e o WebView.
function randomBytes(n){const a=new Uint8Array(n);crypto.getRandomValues(a);return {toString(){return Array.from(a,b=>b.toString(16).padStart(2,'0')).join('')}}}
function randomInt(n){const a=new Uint32Array(1),lim=Math.floor(4294967296/n)*n;do crypto.getRandomValues(a);while(a[0]>=lim);return a[0]%n}
