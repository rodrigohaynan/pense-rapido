// Junta os .txt e cria perguntas a partir de tabelas. Saída: src/banco.mjs. Uso: node perguntas/gerar.mjs
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url));
const TEMAS=[['geografia','Geografia'],['brasil','Brasil'],['historia','História'],['ciencias','Ciências'],['natureza','Animais e natureza'],['corpo','Corpo e saúde'],['esportes','Esportes'],['cinema','Cinema, TV e música'],['artes','Livros e artes'],['portugues','Português'],['ingles','Inglês'],['matematica','Matemática'],['tecnologia','Tecnologia'],['comida','Comida'],['curiosidades','Curiosidades']];
let seed=20261229;const rnd=n=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return Math.floor(((t^t>>>14)>>>0)/4294967296*n)};
const mix=l=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=rnd(i+1);[l[i],l[j]]=[l[j],l[i]]}return l};
const out=[];const add=(t,n,p,a,g,x='')=>out.push({t,n,p,a,g,x});
const three=(ok,pool,avoid=[])=>mix([...new Set(pool)].filter(x=>x!==ok&&!avoid.includes(x))).slice(0,3);
const rows=s=>s.trim().split('\n').map(l=>l.split('|').map(x=>x.trim()));
for(const [id] of TEMAS){const f=path.join(dir,id+'.txt');if(!fs.existsSync(f))continue;
 fs.readFileSync(f,'utf8').split('\n').forEach((l,i)=>{l=l.trim();if(!l||l[0]==='#')return;const c=l.split('|').map(x=>x.trim());if(c.length<6||c.length>7||!/^[123]$/.test(c[0]))throw Error(`${id}.txt linha ${i+1}: ${l}`);add(id,+c[0],c[1],c.slice(2,6),'',c[6]||'')})}

// ---------- países: nome com artigo|capital|continente|nível ----------
const PAISES=rows(`da Argentina|Buenos Aires|América do Sul|1
do Uruguai|Montevidéu|América do Sul|1
do Paraguai|Assunção|América do Sul|1
do Chile|Santiago|América do Sul|1
do Peru|Lima|América do Sul|1
da Colômbia|Bogotá|América do Sul|2
da Venezuela|Caracas|América do Sul|2
do Equador|Quito|América do Sul|2
da Guiana|Georgetown|América do Sul|3
do Suriname|Paramaribo|América do Sul|3
do México|Cidade do México|América do Norte|1
dos Estados Unidos|Washington|América do Norte|1
do Canadá|Ottawa|América do Norte|2
de Cuba|Havana|América Central|1
do Panamá|Cidade do Panamá|América Central|1
da Costa Rica|San José|América Central|2
da Jamaica|Kingston|América Central|2
do Haiti|Porto Príncipe|América Central|2
da República Dominicana|Santo Domingo|América Central|3
de Honduras|Tegucigalpa|América Central|3
da Nicarágua|Manágua|América Central|3
de El Salvador|San Salvador|América Central|3
de Portugal|Lisboa|Europa|1
da Espanha|Madri|Europa|1
da França|Paris|Europa|1
da Itália|Roma|Europa|1
da Alemanha|Berlim|Europa|1
da Inglaterra|Londres|Europa|1
da Rússia|Moscou|Europa|1
da Grécia|Atenas|Europa|1
da Holanda|Amsterdã|Europa|2
da Bélgica|Bruxelas|Europa|2
da Suíça|Berna|Europa|2
da Áustria|Viena|Europa|2
da Polônia|Varsóvia|Europa|2
da Suécia|Estocolmo|Europa|2
da Noruega|Oslo|Europa|2
da Dinamarca|Copenhague|Europa|2
da Finlândia|Helsinque|Europa|2
da Irlanda|Dublin|Europa|2
da Hungria|Budapeste|Europa|2
da Ucrânia|Kiev|Europa|2
da Croácia|Zagreb|Europa|2
da República Tcheca|Praga|Europa|2
da Romênia|Bucareste|Europa|3
da Bulgária|Sófia|Europa|3
da Sérvia|Belgrado|Europa|3
da Islândia|Reykjavik|Europa|3
da Eslováquia|Bratislava|Europa|3
da Eslovênia|Liubliana|Europa|3
da Albânia|Tirana|Europa|3
da Letônia|Riga|Europa|3
da Lituânia|Vilnius|Europa|3
da Estônia|Tallinn|Europa|3
do Japão|Tóquio|Ásia|1
da China|Pequim|Ásia|1
da Coreia do Sul|Seul|Ásia|1
da Índia|Nova Délhi|Ásia|2
da Turquia|Ancara|Ásia|2
da Tailândia|Bangcoc|Ásia|2
do Vietnã|Hanói|Ásia|2
do Irã|Teerã|Ásia|2
do Iraque|Bagdá|Ásia|2
da Arábia Saudita|Riad|Ásia|2
da Coreia do Norte|Pyongyang|Ásia|2
das Filipinas|Manila|Ásia|2
do Afeganistão|Cabul|Ásia|2
do Líbano|Beirute|Ásia|2
da Síria|Damasco|Ásia|2
do Catar|Doha|Ásia|2
do Nepal|Katmandu|Ásia|3
do Paquistão|Islamabad|Ásia|3
de Bangladesh|Daca|Ásia|3
da Mongólia|Ulan Bator|Ásia|3
da Jordânia|Amã|Ásia|3
do Camboja|Phnom Penh|Ásia|3
da Malásia|Kuala Lumpur|Ásia|3
do Cazaquistão|Astana|Ásia|3
do Egito|Cairo|África|1
de Angola|Luanda|África|1
de Moçambique|Maputo|África|2
do Marrocos|Rabat|África|2
do Quênia|Nairóbi|África|2
da Nigéria|Abuja|África|3
do Senegal|Dacar|África|2
da Etiópia|Adis Abeba|África|3
de Gana|Acra|África|3
da Tunísia|Túnis|África|2
da Argélia|Argel|África|2
da Líbia|Trípoli|África|3
de Cabo Verde|Praia|África|2
da Guiné-Bissau|Bissau|África|2
do Sudão|Cartum|África|3
de Uganda|Kampala|África|3
de Madagascar|Antananarivo|África|3
do Zimbábue|Harare|África|3
da Zâmbia|Lusaka|África|3
da Namíbia|Windhoek|África|3
da Austrália|Camberra|Oceania|2
da Nova Zelândia|Wellington|Oceania|2
de Fiji|Suva|Oceania|3
de Papua-Nova Guiné|Port Moresby|Oceania|3`);
const O=p=>p.replace(/^das /,'As ').replace(/^dos /,'Os ').replace(/^da /,'A ').replace(/^do /,'O ').replace(/^de /,''),nome=p=>p.replace(/^d[aeo]s? /,'');
const perto=(c)=>{const l=PAISES.filter(p=>p[2]===c);return l.length>7?l:PAISES.filter(p=>p[2]===c||(c==='Oceania'?p[2]==='Ásia':/América/.test(p[2])))};
for(const [p,c,k,n] of PAISES){
 if(!nome(p).split(/[ -]/).some(w=>w.length>4&&c.includes(w)))add('geografia',+n,`Qual é a capital ${p}?`,[c,...three(c,perto(k).filter(x=>x[0]!==p).map(x=>x[1]))],'capital');
 if(!c.includes(nome(p))&&p!=='da Inglaterra')add('geografia',Math.min(3,+n+1),`${c} é a capital de qual país?`,[nome(p),...three(nome(p),perto(k).map(x=>nome(x[0])))],'pais');
 if(!/Rússia|Turquia|Cazaquistão|Egito/.test(p))if(p!=='da Malásia')add('geografia',Math.min(2,+n),`Em que ${/América/.test(k)?'parte das Américas':'continente'} fica ${O(p).replace(/^[AO]s? /,m=>m.toLowerCase())}?`,/América/.test(k)?[k,...['América do Sul','América Central','América do Norte'].filter(x=>x!==k),'Nenhuma delas']:[k,...three(k,['Europa','Ásia','África','Oceania','América do Sul'])],'continente');
}
const MOEDAS=rows(`do Japão|Iene|1
dos Estados Unidos|Dólar|1
da Inglaterra|Libra esterlina|1
da China|Yuan|2
da Rússia|Rublo|2
da Índia|Rupia|2
da Argentina|Peso|1
do Paraguai|Guarani|1
do Peru|Sol|2
da Suíça|Franco|2
da França|Euro|1
da Coreia do Sul|Won|2
da Bolívia|Boliviano|2
de Israel|Shekel|3
da Polônia|Zloty|3
da Turquia|Lira|3
da Suécia|Coroa|2
da África do Sul|Rand|3
da Tailândia|Baht|3
de Angola|Kwanza|3
da Venezuela|Bolívar|2
da Hungria|Forint|3
da Costa Rica|Colón|3
do Vietnã|Dong|3`);
for(const [p,m,n] of MOEDAS)add('geografia',+n,`Qual é a moeda ${p}?`,[m,...three(m,MOEDAS.map(x=>x[1]))],'moeda');

// ---------- estados ----------
const UF=rows(`Acre|AC|Rio Branco|Norte|acriano|2|do
Alagoas|AL|Maceió|Nordeste|alagoano|1|de
Amapá|AP|Macapá|Norte|amapaense|2|do
Amazonas|AM|Manaus|Norte|amazonense|1|do
Bahia|BA|Salvador|Nordeste|baiano|1|da
Ceará|CE|Fortaleza|Nordeste|cearense|1|do
Espírito Santo|ES|Vitória|Sudeste|capixaba|1|do
Goiás|GO|Goiânia|Centro-Oeste|goiano|1|de
Maranhão|MA|São Luís|Nordeste|maranhense|1|do
Mato Grosso|MT|Cuiabá|Centro-Oeste|mato-grossense|1|de
Mato Grosso do Sul|MS|Campo Grande|Centro-Oeste|sul-mato-grossense|1|de
Minas Gerais|MG|Belo Horizonte|Sudeste|mineiro|1|de
Pará|PA|Belém|Norte|paraense|1|do
Paraíba|PB|João Pessoa|Nordeste|paraibano|2|da
Paraná|PR|Curitiba|Sul|paranaense|1|do
Pernambuco|PE|Recife|Nordeste|pernambucano|1|de
Piauí|PI|Teresina|Nordeste|piauiense|2|do
Rio de Janeiro|RJ|Rio de Janeiro|Sudeste|fluminense|1|do
Rio Grande do Norte|RN|Natal|Nordeste|potiguar|2|do
Rio Grande do Sul|RS|Porto Alegre|Sul|gaúcho|1|do
Rondônia|RO|Porto Velho|Norte|rondoniense|2|de
Roraima|RR|Boa Vista|Norte|roraimense|2|de
Santa Catarina|SC|Florianópolis|Sul|catarinense|1|de
São Paulo|SP|São Paulo|Sudeste|paulista|1|de
Sergipe|SE|Aracaju|Nordeste|sergipano|2|de
Tocantins|TO|Palmas|Norte|tocantinense|2|do`);
for(const [e,s,c,r,g,n,d] of UF){
 if(e!==c){add('brasil',+n,`Qual é a capital ${d} ${e}?`,[c,...three(c,UF.map(x=>x[2]))],'capital-uf');add('brasil',+n,`${c} é a capital de qual estado?`,[e,...three(e,UF.map(x=>x[0]))],'uf')}
 const parecidas=UF.filter(x=>x[1]!==s).sort((a,b)=>(b[1][0]===s[0])-(a[1][0]===s[0])||(b[1][1]===s[1])-(a[1][1]===s[1])).slice(0,5).map(x=>x[1]);
 add('brasil',1,`Qual é a sigla ${d} ${e}?`,[s,...three(s,parecidas)],'sigla');
 add('brasil',+n,`Em qual região do Brasil fica ${({do:'o',da:'a',de:''})[d]} ${e}?`.replace('  ',' '),[r,...three(r,['Norte','Nordeste','Sul','Sudeste','Centro-Oeste'])],'regiao');
 const cap=e===c||['capixaba','fluminense'].includes(g);add('brasil',cap||g==='potiguar'?2:Math.min(3,+n+0),`Quem nasce no estado ${d} ${e} é…`,[g[0].toUpperCase()+g.slice(1),...three(g[0].toUpperCase()+g.slice(1),UF.filter(x=>x[3]===r||x[0][0]===e[0]||x[0][0]==='P').map(x=>x[4][0].toUpperCase()+x[4].slice(1)))],'gentilico');
}

// ---------- elementos químicos ----------
const EL=rows(`Hidrogênio|H|1
Hélio|He|1
Carbono|C|1
Nitrogênio|N|1
Oxigênio|O|1
Sódio|Na|2
Magnésio|Mg|2
Alumínio|Al|2
Silício|Si|2
Fósforo|P|2
Enxofre|S|2
Cloro|Cl|2
Potássio|K|2
Cálcio|Ca|2
Ferro|Fe|2
Cobre|Cu|2
Zinco|Zn|2
Prata|Ag|2
Ouro|Au|2
Mercúrio|Hg|3
Chumbo|Pb|3
Estanho|Sn|3
Iodo|I|2
Flúor|F|2
Neônio|Ne|2
Titânio|Ti|3
Níquel|Ni|2
Cobalto|Co|3
Urânio|U|2
Platina|Pt|3
Tungstênio|W|3
Lítio|Li|2
Boro|B|3
Argônio|Ar|3
Manganês|Mn|3
Crômio|Cr|3
Bromo|Br|3
Antimônio|Sb|3
Arsênio|As|3
Rádio|Ra|3`);
const sy=EL.map(e=>e[1]);
for(const [e,s,n] of EL){const like=[...new Set([e[0].toUpperCase()+e[1],e[0].toUpperCase()+(e.replace(/[^a-z]/g,'')[1]||'o'),e[0]].concat(sy.filter(x=>x[0]===s[0]||x[0]===e[0]),mix(sy)))].map(x=>x.normalize('NFD').replace(/\p{M}/gu,'')).filter(x=>x!==s);
 add('ciencias',+n,`Qual é o símbolo químico do elemento ${e.toLowerCase()}?`,[s,...[...new Set(like)].slice(0,3)],'simbolo');add('ciencias',Math.min(3,+n+1),`O símbolo ${s} representa qual elemento químico?`,[e,...three(e,EL.map(x=>x[0]))],'elemento')}

// ---------- animais ----------
const VOZ=rows(`O cachorro|Late|1
O gato|Mia|1
A vaca|Muge|1
O cavalo|Relincha|1
A ovelha|Bale|1
O leão|Ruge|1
O lobo|Uiva|1
O sapo|Coaxa|1
O galo|Canta e cocorica|1
A galinha|Cacareja|1
O porco|Grunhe|1
O elefante|Barre|2
A abelha|Zumbe|1
O pato|Grasna|2
A cobra|Sibila|2
O burro|Zurra|2
O pombo|Arrulha|3
A cigarra|Chia e estridula|3
O peru|Gruguleja|3
O corvo|Crocita|3
A coruja|Pia e chirria|3
O bode|Bodeja|3`);
for(const [a,v,n] of VOZ)add('natureza',+n,`Que som faz ${a[0].toLowerCase()+a.slice(1)}?`,[v,...three(v,VOZ.map(x=>x[1]),({'O bode':['Bale'],'A ovelha':['Bodeja'],'O corvo':['Grasna'],'O pato':['Crocita'],'A cigarra':['Zumbe'],'A abelha':['Chia e estridula']})[a]||[])],'voz');
const CLASSE=rows(`Baleia|Mamífero|1
Morcego|Mamífero|1
Pinguim|Ave|1
Tartaruga|Réptil|1
Jacaré|Réptil|1
Rã|Anfíbio|1
Tubarão|Peixe|1
Salmão|Peixe|1
Cavalo-marinho|Peixe|2
Avestruz|Ave|1
Cobra|Réptil|1
Perereca|Anfíbio|2
Salamandra|Anfíbio|2
Iguana|Réptil|1
Foca|Mamífero|1
Arraia|Peixe|2
Peixe-boi|Mamífero|2
Lagartixa|Réptil|1
Coruja|Ave|1
Capivara|Mamífero|1
Boto-cor-de-rosa|Mamífero|2
Ornitorrinco|Mamífero|2
Moreia|Peixe|3
Cobra-cega (cecília)|Anfíbio|3
Tuatara|Réptil|3
Orca|Mamífero|2`);
for(const [a,c,n] of CLASSE)add('natureza',+n,`${a}: é ave, peixe, réptil, anfíbio ou mamífero?`,[c,...three(c,['Mamífero','Ave','Réptil','Anfíbio','Peixe'])],'classe');
const FILHO=rows(`da ovelha|Cordeiro|1
da cabra|Cabrito|1
da porca|Leitão|1
da galinha|Pintinho|1
da cadela|Cachorrinho|1
da rã|Girino|2
da borboleta|Lagarta|1
da baleia|Baleote|3
da lebre|Lebracho|3
da pomba|Borracho|3
do cervo|Cervato|3
da águia|Aguioto|3`);
for(const [a,f,n] of FILHO)add('natureza',+n,`Como se chama o filhote ${a}?`,[f,...three(f,FILHO.map(x=>x[1]))],'filhote');

// ---------- história: anos ----------
const ANOS=rows(`a queda do Muro de Berlim|1989|2
o início da Segunda Guerra Mundial|1939|2
o fim da Primeira Guerra Mundial|1918|2
a independência dos Estados Unidos|1776|2
o naufrágio do Titanic|1912|2
o golpe militar que iniciou a ditadura no Brasil|1964|2
a fuga da família real portuguesa para o Brasil|1807|3
a chegada de Colombo à América|1492|1
a chegada de Cabral ao Brasil|1500|1
a morte de Tiradentes|1792|3
a Revolução Russa|1917|3
o ataque às Torres Gêmeas em Nova York|2001|2
o lançamento do Plano Real|1994|2
a Proclamação da República no Brasil|1889|1
o acidente nuclear de Chernobyl|1986|3
a morte de Getúlio Vargas|1954|3
o fim da União Soviética|1991|3
a bomba atômica de Hiroshima|1945|2
a morte de Ayrton Senna|1994|2
o início da Guerra do Paraguai|1864|3
o Dia do Fico|1822|3
a Lei do Ventre Livre|1871|3
a criação da Petrobras|1953|3
o movimento das Diretas Já nas ruas|1984|3
a fundação da cidade de São Paulo|1554|3
a fundação da cidade do Rio de Janeiro|1565|3
a eleição de Nelson Mandela na África do Sul|1994|3
a morte da princesa Diana|1997|3
a ida do primeiro homem ao espaço|1961|3
a Revolução Constitucionalista de São Paulo|1932|3
a chegada da pandemia de Covid-19 ao Brasil|2020|1
a fundação de Campo Grande, hoje capital de MS|1872|3`);
for(const [e,a,n] of ANOS){const y=+a,s=y>1980?[-6,-3,3,5,-10,8]:y>1850?[-10,-5,4,10,15,-15]:[-30,-22,12,30,45,-50];const w=mix(s).map(d=>y+d).filter(v=>v<2025).slice(0,3);add('historia',+n,`Em que ano aconteceu ${e}?`,[a,...w.map(String)],'ano')}

// ---------- copas ----------
const COPAS=rows(`1930|Uruguai|Uruguai
1934|Itália|Itália
1938|Itália|França
1950|Uruguai|Brasil
1954|Alemanha|Suíça
1958|Brasil|Suécia
1962|Brasil|Chile
1966|Inglaterra|Inglaterra
1970|Brasil|México
1974|Alemanha|Alemanha
1978|Argentina|Argentina
1982|Itália|Espanha
1986|Argentina|México
1990|Alemanha|Itália
1994|Brasil|Estados Unidos
1998|França|França
2002|Brasil|Coreia do Sul e Japão
2006|Itália|Alemanha
2010|Espanha|África do Sul
2014|Alemanha|Brasil
2018|França|Rússia
2022|Argentina|Catar`);
for(const [a,c,s] of COPAS){if(!['2014','2018','2022'].includes(a))add('esportes',a>1990?2:3,`Quem venceu a Copa do Mundo masculina de ${a}?`,[c,...three(c,COPAS.map(x=>x[1]))],'campeao');if(a!=='1930')add('esportes',a>2000?1:a>1980?2:3,`Onde foi disputada a Copa do Mundo masculina de ${a}?`,[s,...three(s,COPAS.map(x=>x[2]))],'sede')}
const EQUIP=rows(`Raquete e peteca|Badminton|2
Taco, bola pequena e buracos no gramado|Golfe|1
Florete, espada e sabre|Esgrima|2
Quimono e tatame|Judô|1
Prancha e ondas|Surfe|1
Luvas e ringue|Boxe|1
Taco e disco no gelo|Hóquei no gelo|1
Arco e flecha|Tiro com arco|1
Taco, luva e bases|Beisebol|1
Argolas, barra fixa e cavalo com alças|Ginástica artística|2
Pedra de granito e vassoura no gelo|Curling|2
Tabuleiro, rei e rainha|Xadrez|1
Touca, óculos e raias|Natação|1
Dupla na areia, rede e bola leve|Vôlei de praia|1
Mesa com caçapas, taco e bolas numeradas|Sinuca|1`);
for(const [e,s,n] of EQUIP)add('esportes',+n,`${e}: que esporte é esse?`,[s,...three(s,EQUIP.map(x=>x[1]))],'equipamento');

// ---------- cinema e música ----------
const PERS=rows(`Ariel|A Pequena Sereia|1
Mufasa|O Rei Leão|1
Dory|Procurando Nemo|1
Buzz Lightyear|Toy Story|1
Olaf|Frozen|1
Mérida|Valente|2
Gru|Meu Malvado Favorito|1
Alex, o leão|Madagascar|1
Scrat, o esquilo da noz|A Era do Gelo|1
Mike Wazowski|Monstros S.A.|1
Soluço e Banguela|Como Treinar o Seu Dragão|1
Po, o panda|Kung Fu Panda|1
Burro|Shrek|1
Lumière e Zip|A Bela e a Fera|2
Gênio e Jafar|Aladdin|1
Senhor Incrível|Os Incríveis|1
Carl Fredricksen|Up: Altas Aventuras|2
Miguel e Hector|Viva: A Vida é uma Festa|2
Maui|Moana|1
Judy Hopps e Nick Wilde|Zootopia|2
Mirabel|Encanto|1
Darth Vader|Star Wars|1
Neo e Trinity|Matrix|2
Frodo e Gollum|O Senhor dos Anéis|2
Jack Sparrow|Piratas do Caribe|1
Marty McFly|De Volta para o Futuro|2
Indiana Jones|Os Caçadores da Arca Perdida|2
Vito Corleone|O Poderoso Chefão|3
Hannibal Lecter|O Silêncio dos Inocentes|3
Capitão Nascimento|Tropa de Elite|2
Zé Pequeno|Cidade de Deus|2
Dora e Josué|Central do Brasil|3
Maximus Decimus Meridius|Gladiador|3
Alegria, Tristeza e Raiva|Divertida Mente|1
Blu, a arara|Rio|1`);
for(const [p,f,n] of PERS)add('cinema',+n,`Em qual filme aparece ${p}?`.replace('aparece Soluço','aparecem Soluço').replace('aparece Lumière','aparecem Lumière').replace(/aparece (Miguel|Judy|Neo|Frodo|Gênio|Dora e|Alegria)/,'aparecem $1'),[f,...three(f,PERS.filter(x=>Math.abs(x[2]-n)<2).map(x=>x[1]))],'personagem');
const BANDA=rows(`Mick Jagger|Rolling Stones|2
Bono|U2|2
Kurt Cobain|Nirvana|2
Axl Rose|Guns N' Roses|2
Jim Morrison|The Doors|3
Chorão|Charlie Brown Jr.|1
Samuel Rosa|Skank|2
Herbert Vianna|Paralamas do Sucesso|2
Dinho Ouro Preto|Capital Inicial|2
Ivete Sangalo (no começo da carreira)|Banda Eva|2
Chris Martin|Coldplay|2
Adam Levine|Maroon 5|2
Dinho (1995)|Mamonas Assassinas|2
Marcelo D2|Planet Hemp|3
Rogério Flausino|Jota Quest|2
Paula Toller|Kid Abelha|3
Tico Santa Cruz|Detonautas|3
Steven Tyler|Aerosmith|3
Jon Bon Jovi|Bon Jovi|1
Humberto Gessinger|Engenheiros do Hawaii|3
Bruce Dickinson|Iron Maiden|3`);
for(const [p,b,n] of BANDA)if(!p.includes('Bon Jovi'))add('cinema',+n,`Qual banda ficou famosa com ${p} nos vocais?`,[b,...three(b,BANDA.map(x=>x[1]))],'banda');

// ---------- livros ----------
const LIVRO=rows(`Gabriela, Cravo e Canela|Jorge Amado|2
O Alienista|Machado de Assis|2
A Moreninha|Joaquim Manuel de Macedo|3
O Guarani (romance)|José de Alencar|2
O Ateneu|Raul Pompeia|3
O Quinze|Rachel de Queiroz|3
Menino de Engenho|José Lins do Rego|3
Macunaíma|Mário de Andrade|2
O Tempo e o Vento|Erico Verissimo|2
Laços de Família|Clarice Lispector|3
Sagarana|Guimarães Rosa|3
Auto da Barca do Inferno|Gil Vicente|3
Ensaio sobre a Cegueira|José Saramago|2
Os Maias|Eça de Queirós|3
Quarto de Despejo|Carolina Maria de Jesus|2
O Navio Negreiro|Castro Alves|2
Canção do Exílio|Gonçalves Dias|2
Reinações de Narizinho|Monteiro Lobato|1
Marcelo, Marmelo, Martelo|Ruth Rocha|1
Os Miseráveis|Victor Hugo|2
Vinte Mil Léguas Submarinas|Júlio Verne|2
O Conde de Monte Cristo|Alexandre Dumas|3
Frankenstein|Mary Shelley|2
Drácula|Bram Stoker|2
Moby Dick|Herman Melville|3
Orgulho e Preconceito|Jane Austen|2
Hamlet|William Shakespeare|2
O Código Da Vinci|Dan Brown|2
O Diário de um Banana|Jeff Kinney|1
Percy Jackson e o Ladrão de Raios|Rick Riordan|1
O Alquimista|Paulo Coelho|1
It: A Coisa|Stephen King|2
As Crônicas de Nárnia|C. S. Lewis|2
Peter Pan|J. M. Barrie|2
O Velho e o Mar|Ernest Hemingway|3`);
for(const [l,a,n] of LIVRO)add('artes',+n,`Quem escreveu "${l.replace(' (romance)','')}"${l.includes('romance')?', o romance':''}?`,[a,...three(a,LIVRO.filter(x=>Math.abs(x[2]-n)<2).map(x=>x[1]))],'autor');

// ---------- português ----------
const ANT=rows(`Alto|Baixo|1
Rápido|Lento|1
Claro|Escuro|1
Corajoso|Medroso|1
Cheio|Vazio|1
Antigo|Moderno|1
Barato|Caro|1
Doce|Amargo|1
Generoso|Avarento|2
Humilde|Arrogante|2
Sucesso|Fracasso|1
Aceitar|Recusar|1
Lembrar|Esquecer|1
Verdadeiro|Falso|1
Escasso|Abundante|2
Culpado|Inocente|1
Permitir|Proibir|1
Efêmero|Duradouro|3
Sagaz|Tolo|3
Prolixo|Conciso|3
Sóbrio|Embriagado|2
Ameno|Rigoroso|3
Benevolente|Malvado|3
Superficial|Profundo|2`);
for(const [a,b,n] of ANT)add('portugues',+n,`Qual é o contrário de "${a.toLowerCase()}"?`,[b,...three(b,ANT.map(x=>x[1]))],'antonimo');
const SIN=rows(`Feliz|Contente|1
Bonito|Belo|1
Triste|Infeliz|1
Começar|Iniciar|1
Longe|Distante|1
Perigoso|Arriscado|1
Calmo|Tranquilo|1
Zangado|Bravo|1
Achar|Encontrar|1
Veloz|Ligeiro|1
Vasto|Amplo|2
Auxiliar|Ajudar|1
Residir|Morar|1
Perecer|Morrer|2
Almejar|Desejar|2
Olvidar|Esquecer|3
Fugaz|Passageiro|3
Exímio|Excelente|3
Ínfimo|Muito pequeno|3
Astuto|Esperto|2
Árduo|Difícil|2
Lúgubre|Sombrio|3
Ósculo|Beijo|3
Loquaz|Falante|3
Cândido|Puro|3`);
for(const [a,b,n] of SIN)add('portugues',+n,`Qual palavra tem o mesmo sentido de "${a.toLowerCase()}"?`,[b,...three(b,SIN.map(x=>x[1]),({Fugaz:['Ligeiro'],Veloz:['Passageiro'],Triste:['Sombrio'],'Lúgubre':['Infeliz']})[a]||[])],'sinonimo');

// ---------- inglês ----------
const EN=rows(`dog|cachorro|1|a
cat|gato|1|a
bird|pássaro|1|a
horse|cavalo|1|a
cow|vaca|1|a
fish|peixe|1|a
butterfly|borboleta|2|a
turtle|tartaruga|2|a
frog|sapo|2|a
sheep|ovelha|2|a
shark|tubarão|2|a
owl|coruja|3|a
bee|abelha|2|a
apple|maçã|1|c
bread|pão|1|c
milk|leite|1|c
water|água|1|c
egg|ovo|1|c
cheese|queijo|1|c
strawberry|morango|2|c
pineapple|abacaxi|2|c
garlic|alho|3|c
onion|cebola|2|c
chicken|frango|1|c
rice|arroz|1|c
beans|feijão|2|c
red|vermelho|1|r
blue|azul|1|r
yellow|amarelo|1|r
green|verde|1|r
black|preto|1|r
white|branco|1|r
purple|roxo|2|r
gray|cinza|2|r
Monday|segunda-feira|1|d
Wednesday|quarta-feira|2|d
Thursday|quinta-feira|2|d
Saturday|sábado|1|d
Sunday|domingo|1|d
Tuesday|terça-feira|2|d
Friday|sexta-feira|1|d
house|casa|1|o
car|carro|1|o
book|livro|1|o
table|mesa|1|o
chair|cadeira|1|o
window|janela|1|o
door|porta|1|o
key|chave|1|o
spoon|colher|2|o
knife|faca|2|o
umbrella|guarda-chuva|2|o
pillow|travesseiro|3|o
scissors|tesoura|3|o
mirror|espelho|2|o
wallet|carteira|3|o
hand|mão|1|p
head|cabeça|1|p
eye|olho|1|p
foot|pé|1|p
mouth|boca|1|p
shoulder|ombro|2|p
knee|joelho|2|p
elbow|cotovelo|3|p
eyebrow|sobrancelha|3|p
chin|queixo|3|p
mother|mãe|1|f
father|pai|1|f
sister|irmã|1|f
brother|irmão|1|f
uncle|tio|2|f
grandmother|avó|1|f
nephew|sobrinho|3|f
daughter|filha|2|f
cousin|primo|2|f
to run|correr|1|v
to eat|comer|1|v
to sleep|dormir|1|v
to write|escrever|1|v
to drive|dirigir|2|v
to buy|comprar|2|v
to sell|vender|2|v
to swim|nadar|2|v
to forget|esquecer|3|v
to teach|ensinar|2|v
to borrow|pegar emprestado|3|v
to achieve|alcançar|3|v
happy|feliz|1|j
sad|triste|1|j
tired|cansado|2|j
hungry|com fome|2|j
beautiful|bonito|1|j
expensive|caro|2|j
cheap|barato|2|j
heavy|pesado|3|j
shy|tímido|3|j
brave|corajoso|3|j`);
for(const [e,p,n,k] of EN){const same=EN.filter(x=>x[3]===k);add('ingles',+n,`O que significa "${e}" em português?`,[p,...three(p,same.map(x=>x[1]))],'en-pt');add('ingles',Math.min(3,+n+(n>1?1:0)),`Como se diz "${p}" em inglês?`,[e,...three(e,same.map(x=>x[0]))],'pt-en')}
for(const l of rows(`2|"Pretend", em inglês, significa…|Fingir|Pretender|Prender|Preferir
2|"Parents", em inglês, significa…|Pais|Parentes|Primos|Parceiros
2|"Push", escrito na porta, significa…|Empurre|Puxe|Pare|Entre
2|"Pull", escrito na porta, significa…|Puxe|Empurre|Pule|Saia
3|"Actually", em inglês, significa…|Na verdade|Atualmente|Antigamente|Ativamente
3|"Library", em inglês, significa…|Biblioteca|Livraria|Liberdade|Papelaria
3|"Lunch", em inglês, significa…|Almoço|Lanche|Jantar|Lancheira
3|"Exquisite", em inglês, significa…|Requintado|Esquisito|Exausto|Exato
3|"Costume", em inglês, significa…|Fantasia|Costume|Custo|Costura
3|"Novel", em inglês, significa…|Romance (livro)|Novela de TV|Novelo|Novidade velha
2|Qual é o passado do verbo "to go"?|went|goed|gone away|goes
2|Qual é o passado do verbo "to see"?|saw|seed|seen it|sees
2|Qual é o passado do verbo "to eat"?|ate|eated|eats|eating
3|Qual é o passado do verbo "to buy"?|bought|buyed|brought|buys
3|Qual é o passado do verbo "to teach"?|taught|teached|thought|teaches
2|Qual é o plural de "child"?|children|childs|childes|childrens
2|Qual é o plural de "mouse" (animal)?|mice|mouses|mices|mouse's
2|Qual é o plural de "foot"?|feet|foots|feets|footes
3|Qual é o plural de "knife"?|knives|knifes|knive|knifies
1|Complete: "I ___ a student."|am|is|are|be
1|Complete: "She ___ my friend."|is|am|are|be
1|Complete: "They ___ happy."|are|is|am|be
2|Complete: "He ___ like coffee."|doesn't|don't|isn't|aren't
1|Como se responde a "Thank you"?|You're welcome|Good night|I'm sorry|See you
1|O que significa "Good morning"?|Bom dia|Boa noite|Boa tarde|Até logo
1|O que significa "See you later"?|Até mais tarde|Bom dia|Obrigado|Com licença
2|O que significa a expressão "piece of cake"?|Muito fácil|Muito doce|Festa surpresa|Muito caro
3|O que significa a expressão "raining cats and dogs"?|Chovendo muito|Briga de animais|Pet shop aberto|Garoa fina
3|O que significa a expressão "break a leg"?|Boa sorte|Cuidado|Vá ao médico|Corra
2|O que significa a sigla "ASAP"?|O mais rápido possível|Sem pressa|Aguarde aqui|Aberto aos sábados`))add('ingles',+l[0],l[1],l.slice(2),'');

// ---------- contas ----------
const near=(v,ds)=>{const s=new Set();for(const d of mix(ds)){if(v+d>0&&d)s.add(v+d);if(s.size===3)break}return [...s].map(String)};
const seen=new Set(),conta=(n,p,v,ds,g)=>{if(seen.has(p))return;seen.add(p);add('matematica',n,p,[String(v),...near(v,ds)],g)};
for(let i=0;i<45;i++){const a=3+rnd(7),b=3+rnd(7);conta(1,`Quanto é ${a} × ${b}?`,a*b,[a,-a,b,-b,1,-1,2,10],'conta')}
for(let i=0;i<30;i++){const a=12+rnd(60),b=11+rnd(38);conta(1,`Quanto é ${a} + ${b}?`,a+b,[10,-10,1,-1,2,-2,11],'conta');const c=a+b;conta(1,`Quanto é ${c} − ${b}?`,a,[10,-10,1,-1,2,-2],'conta')}
for(let i=0;i<30;i++){const a=12+rnd(18),b=3+rnd(9);conta(2,`Quanto é ${a} × ${b}?`,a*b,[a,-a,b,-b,10,-10,2,-2],'conta2')}
for(let i=0;i<20;i++){const b=3+rnd(9),q=8+rnd(18);conta(2,`Quanto é ${b*q} ÷ ${b}?`,q,[1,-1,2,-2,3,-3],'conta2')}
for(const [p,v] of [[10,250],[10,70],[20,150],[20,90],[25,80],[25,200],[50,130],[50,74],[75,40],[5,60],[5,200],[30,90],[15,200],[40,60]])conta(2,`Quanto é ${p}% de ${v}?`,p*v/100,[5,-5,10,-10,2,-2,15,4],'porcento');
for(let i=0;i<24;i++){const a=3+rnd(12),b=2+rnd(8),c=2+rnd(8);conta(i%2?2:3,`Quanto é ${a} + ${b} × ${c}?`,a+b*c,[(a+b)*c-(a+b*c),b,-b,c,-c,10,-3],'ordem')}
for(let i=13;i<=25;i++)conta(3,`Quanto é ${i} ao quadrado?`,i*i,[i,-i,2*i,10,-10,20,-1],'quadrado');
for(let i=0;i<16;i++){const x=3+rnd(15),a=2+rnd(7),b=2+rnd(20);conta(3,`Quanto vale x em ${a}x + ${b} = ${a*x+b}?`,x,[1,-1,2,-2,3,b],'equacao')}
const rom=n=>[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']].reduce((s,[v,r])=>{while(n>=v){s+=r;n-=v}return s},'');
for(const [v,n] of [[4,1],[6,1],[9,1],[11,1],[14,1],[15,1],[19,2],[24,2],[29,2],[40,2],[44,2],[59,2],[90,2],[99,3],[150,2],[400,3],[444,3],[900,3],[1999,3],[2026,3]]){const w=mix([1,-1,2,-2,10,v>50?-10:5]).map(d=>v+d).filter(x=>x>0&&x!==v);add('matematica',n,`Como se escreve ${v} em algarismos romanos?`,[rom(v),...[...new Set(w)].slice(0,3).map(rom)],'romano')}

// ---------- médicos, pratos, deuses ----------
const MED=rows(`crianças|Pediatra|1
idosos|Geriatra|2
ossos e articulações|Ortopedista|1
cérebro e nervos|Neurologista|2
rins|Nefrologista|3
pulmões|Pneumologista|2
ouvido, nariz e garganta|Otorrinolaringologista|2
hormônios|Endocrinologista|2
câncer|Oncologista|2
sangue|Hematologista|3
estômago e intestino|Gastroenterologista|2
animais|Veterinário|1
alergias|Alergologista|2
doenças reumáticas|Reumatologista|3`);
for(const [a,m,n] of MED)add('corpo',+n,`Qual profissional cuida de ${a}?`,[m,...three(m,MED.map(x=>x[1]))],'medico');
const PRATO=rows(`Lasanha|Itália|1
Hambúrguer moderno|Estados Unidos|1
Bacalhau à Brás|Portugal|1
Pastel de Belém|Portugal|1
Fondue|Suíça|2
Moussaka|Grécia|2
Tzatziki|Grécia|3
Goulash|Hungria|3
Curry de garam masala|Índia|2
Pho|Vietnã|3
Pad thai|Tailândia|2
Parrillada com chimichurri|Argentina|1
Strudel de maçã|Áustria|3
Ratatouille|França|2
Gazpacho|Espanha|2
Fish and chips|Inglaterra|2
Enchilada|México|1
Lámen|Japão|1
Chucrute com salsicha|Alemanha|1
Arepa|Venezuela|3
Risoto à milanesa|Itália|1
Crème brûlée|França|2
Falafel e tahine|Líbano|3
Pierogi|Polônia|3
Tempurá|Japão|1`);
for(const [p,c,n] of PRATO)add('comida',+n,`${p}: esse prato lembra a cozinha de qual país?`,[c,...three(c,PRATO.map(x=>x[1]),/Alemanha|Áustria|Hungria|Polônia/.test(c)?['Alemanha','Áustria','Hungria','Polônia','Suíça']:[])],'prato');
const DEUS=rows(`do amor e da beleza|Afrodite|2
do sol e da música|Apolo|2
da sabedoria|Atena|2
do mundo dos mortos|Hades|2
da guerra|Ares|2
do vinho e das festas|Dionísio|3
da caça|Ártemis|3
do fogo e dos ferreiros|Hefesto|3
mensageiro, de sandálias com asas|Hermes|2
da agricultura|Deméter|3`);
for(const [d,g,n] of DEUS)add('curiosidades',+n,`Quem era ${/^(do amor|da sab|da caça|da agri)/.test(d)?'a deusa':'o deus'} ${d} na mitologia grega?`,[g,...three(g,DEUS.map(x=>x[1]),g==='Ares'?['Atena']:[])],'deus');
const CAP=rows(`Cidade Luz|Paris|2
Cidade Eterna|Roma|2
Cidade Maravilhosa|Rio de Janeiro|1
Terra da Garoa|São Paulo|1
Big Apple (Grande Maçã)|Nova York|1
Veneza Brasileira|Recife|2
Cidade das Mangueiras|Belém|3
Ilha da Magia|Florianópolis|2
Terra do Sol e capital do Ceará|Fortaleza|1
Cidade do Sol, no Nordeste|Natal|2`);
for(const [a,c,n] of CAP)add('curiosidades',+n,`Qual cidade tem o apelido de ${a}?`,[c,...three(c,CAP.map(x=>x[1]))],'apelido');

// ---------- modo kids (sempre no fim, para não mudar a ordem das outras) ----------
fs.readFileSync(path.join(dir,'kids.txt'),'utf8').split('\n').forEach((l,i)=>{l=l.trim();if(!l||l[0]==='#')return;const c=l.split('|');if(c.length!==5)throw Error('kids.txt linha '+(i+1)+': '+l);add('kids',1,c[0],c.slice(1),'')});
const BICHO=rows(`🐶|Cachorro|o
🐱|Gato|o
🐮|Vaca|a
🐴|Cavalo|o
🐷|Porco|o
🐔|Galinha|a
🦁|Leão|o
🐘|Elefante|o
🦒|Girafa|a
🐵|Macaco|o
🐸|Sapo|o
🐍|Cobra|a
🐢|Tartaruga|a
🐰|Coelho|o
🐟|Peixe|o
🦈|Tubarão|o
🐙|Polvo|o
🦋|Borboleta|a
🐝|Abelha|a
🐧|Pinguim|o
🦉|Coruja|a
🐊|Jacaré|o
🐜|Formiga|a
🦓|Zebra|a
🐼|Panda|o
🦖|Dinossauro|o`),COISA=rows(`🍎|Maçã|a
🍌|Banana|a
🍇|Uva|a
🍓|Morango|o
🍉|Melancia|a
🍍|Abacaxi|o
🥕|Cenoura|a
🌽|Milho|o
🍕|Pizza|a
🍦|Sorvete|o
🍫|Chocolate|o
🥚|Ovo|o
⚽|Bola|a
🚗|Carro|o
✈️|Avião|o
🚲|Bicicleta|a
🏠|Casa|a
🌳|Árvore|a
🌻|Flor|a
⭐|Estrela|a
🔑|Chave|a
📖|Livro|o
👟|Tênis|o
🎈|Balão|o`);
for(const [e,n,g] of BICHO){add('kids',1,`Que bicho é este? ${e}`,[n,...three(n,BICHO.map(x=>x[1]))],'k-bicho');add('kids',1,`Cadê ${g} ${n.toLowerCase()}?`,[e,...three(e,BICHO.map(x=>x[0]))],'k-cade')}
for(const [e,n,g] of COISA){add('kids',1,`O que é isto? ${e}`,[n,...three(n,COISA.map(x=>x[1]))],'k-coisa');add('kids',1,`Cadê ${g} ${n.toLowerCase()}?`,[e,...three(e,COISA.map(x=>x[0]))],'k-cade')}
const letra=n=>n.normalize('NFD')[0];
for(const [e,n] of [...BICHO,...COISA].filter((_,i)=>i%2===0)){const L=letra(n),o=mix([...BICHO,...COISA].filter(x=>letra(x[1])!==L)).slice(0,3).map(x=>x[0]+' '+x[1]);add('kids',1,`Qual começa com a letra ${L}?`,[e+' '+n,...o],'k-letra')}
for(const [i,e] of ['🍎','⭐','🐥','⚽','🎈','🍓','🚗','🌻','🐟'].entries())for(const k of [2+i%4,6+i%4])add('kids',1,`Quantos têm aqui? ${e.repeat(k)}`,[String(k),...near(k,[1,-1,2,-2])],'k-conta');
for(const [e,n] of [['❤️','Vermelho'],['💙','Azul'],['💚','Verde'],['💛','Amarelo'],['🧡','Laranja'],['💜','Roxo'],['🖤','Preto']])add('kids',1,`Que cor é esta? ${e}`,[n,...three(n,['Vermelho','Azul','Verde','Amarelo','Laranja','Roxo','Preto'])],'k-cor');
for(let i=1;i<=12;i++)add('kids',1,`Que número vem depois do ${i}?`,[String(i+1),...near(i+1,[1,-1,2,3])],'k-num');
for(const [a,b] of [[1,1],[2,1],[2,2],[3,1],[3,2],[4,1],[5,1],[3,3],[4,2],[5,2],[4,4],[5,5],[6,1],[2,5]])add('kids',1,`Quanto é ${a} + ${b}?`,[String(a+b),...near(a+b,[1,-1,2,-2])],'k-soma');

// ---------- conferência ----------
const err=[],perg=new Map(),ids=new Set([...TEMAS.map(t=>t[0]),'kids']);
for(const q of out){const s=`[${q.t}] ${q.p}`;q.a=q.a.map(String);
 if(!ids.has(q.t))err.push('tema '+s);if(q.a.length!==4||q.a.some(x=>!x))err.push('alternativas '+s+' '+q.a);
 if(new Set(q.a.map(x=>x.toLowerCase())).size!==4)err.push('repetida '+s+' '+q.a);
 if(q.p.length>130)err.push('longa '+s);if(q.a.some(x=>x.length>42))err.push('alternativa longa '+s+' '+q.a);if((q.x||'').length>110)err.push('curiosidade longa '+s);
 if([q.p,...q.a,q.x||''].some(x=>/[|\t~]/.test(x)))err.push('caractere '+s);
 if([q.p,...q.a].some(x=>/[\u{1F7E0}-\u{1F7EB}\u{1FA70}-\u{1FAFF}\u{1F90D}\u{1F90E}\u{1F9BE}\u{1F9BF}\u{1FA80}-\u{1FAFF}]/u.test(x)))err.push('figura nova demais para Android antigo '+s);
 const k=q.p+'|'+q.a[0];if(perg.has(k))err.push('duplicada '+s);perg.set(k,1);
 if(q.a[0].length>3&&q.p.toLowerCase().includes(q.a[0].toLowerCase())&&!q.p.includes('é ave, peixe')&&q.t!=='kids')err.push('entrega a resposta '+s+' → '+q.a[0]);}
if(err.length){console.error(err.join('\n'));process.exit(1)}
const linha=q=>[TEMAS.findIndex(t=>t[0]===q.t),q.n,q.g,q.p,...q.a,q.x].join('|');
fs.writeFileSync(path.join(dir,'../src/banco.mjs'),`// Gerado por perguntas/gerar.mjs. Para mudar perguntas, edite os arquivos em perguntas/.
export const TEMAS=${JSON.stringify(TEMAS.map(([id,nome])=>({id,nome})))};
export const BANCO=${JSON.stringify(out.map(linha).join('\n')).replace(/\\n/g,'\\n\\\n')}.split('\\n').map(l=>{const c=l.split('|');return {t:TEMAS[c[0]]?.id||'kids',n:+c[1],g:c[2],p:c[3],a:c.slice(4,8),x:c[8]}});
`);
const tab={};for(const q of out){(tab[q.t]??=[0,0,0])[q.n-1]++}console.table(tab);console.log('Total:',out.length);
