// REGOLE DEL GIOCO, senza grafica. Tutto quello che si può ritoccare sta in LIVE, qui in cima: l'Officina lo legge e lo cambia.
// Regole prese dallo studio di Kittens Game, A Dark Room e Universal Paperclips:
// 1) una sezione si apre perché hai COMPRATO o FATTO qualcosa; 2) un oggetto appare al 30% del suo prezzo; 3) ogni risorsa ha un tetto;
// 4) la risorsa nuova si ottiene sacrificando la vecchia; 5) il lavoretto resta sempre; 6) i costi ripetibili salgono a ogni acquisto.
const nuovoG = () => { // si può creare una seconda copia: l'Officina la usa per le partite di prova
const n=(o,k)=>o?.[k]||0;
// ---------- mini interprete per le formule modificabili: + - * / ^ ( ) e le funzioni qui sotto
const FN={min:Math.min,max:Math.max,floor:Math.floor,ceil:Math.ceil,round:Math.round,sqrt:Math.sqrt,log:Math.log};
function compile(src,vars){
  const tk=String(src).match(/\d+\.?\d*|\.\d+|[a-z_]\w*|\S/gi)||[];let i=0;
  const eat=c=>{if(tk[i]!==c)throw Error('missing '+c);i++};
  const atom=()=>{const t=tk[i++];if(t===undefined)throw Error('incomplete formula');if(t==='('){const e=add();eat(')');return e}if(t==='-'){const e=pow();return v=>-e(v)}
    if(/^[\d.]/.test(t)){const x=+t;return()=>x}
    if(tk[i]==='('){const f=Object.hasOwn(FN,t)&&FN[t];if(!f)throw Error('unknown function: '+t);i++;const a=[add()];while(tk[i]===','){i++;a.push(add())}eat(')');return v=>f(...a.map(e=>e(v)))}
    if(!vars.includes(t))throw Error('I don\'t know “'+t+'”');return v=>v[t]};
  const pow=()=>{const a=atom();if(tk[i]==='^'){i++;const b=pow();return v=>Math.pow(a(v),b(v))}return a};
  const mul=()=>{let a=pow();while(tk[i]==='*'||tk[i]==='/'){const o=tk[i++],l=a,r=pow();a=o==='*'?v=>l(v)*r(v):v=>l(v)/r(v)}return a};
  const add=()=>{let a=mul();while(tk[i]==='+'||tk[i]==='-'){const o=tk[i++],l=a,r=mul();a=o==='+'?v=>l(v)+r(v):v=>l(v)-r(v)}return a};
  const e=add();if(i<tk.length)throw Error('I don\'t understand “'+tk[i]+'”');return e}
// ---------- formule: testo, variabili ammesse
const F={
  need:'b + s*g + g^2*s/40', fare:'p * (need/b)^0.5', script:'10 + g + floor(g^2/110)', scriptPay:'7 * (c/10)^0.52',
  cost:'base * r^n', rent:'min(40 + 3.5*m, 66 + 0.9*done + 35*piva)', bluff:'1 - 0.62*0.93^w', buzz:'4 * 1.2^w', study:'0.11 + 0.16*courses + 0.022*books' };
const FV={need:['b','s','g'],fare:['p','need','b','g'],script:['g'],scriptPay:['c','g'],cost:['base','r','n'],rent:['m','done','piva'],bluff:['w','size'],buzz:['w'],study:['courses','books']};
let FC={};const compileAll=()=>{for(const k in F)FC[k]=compile(F[k],FV[k])};
const ev=(k,v)=>{const x=FC[k](v);return Number.isFinite(x)?x:0};
// ---------- numeri sciolti
const X={
  pace:1, // ritmo generale: accelera insieme il calendario e i tocchi, così l'equilibrio resta uguale
  day:4, month:45, // un giorno = 4 secondi di orologio: serve a tutte le voci "al secondo"
  tapDay:.125, codeDay:.125, fixDay:.05, lineDays:2, labelDays:1, readDays:3, lineSan:0, labelSan:2,
  gap:6, hold:12, stale:22, weeks:[1.25,1,1,.6], weekScript:[1.15,1,1,.8],
  sleepUse:.2, sleepTap:.1, sleepBusy:.04,
  denV:8, denPrice:.6, denBed:2, denSan:.35, denCozySan:.12, denBore:.25, denWorst:40, uBore:6, denLong:9, denTick:.32, denShow:2.6, erDays:6, anim:.55, typeMs:30, typeEvery:3, typeVol:1, typeKb:1,  sleepLate:.35, tired:45, wreck:18, tiredX:.85, wreckX:.55,
  insJoin:40, insPay:19, insUp:1.2, insDed:70, erSan:12, erRest:20,
  medBill:80000, low:25,
  // stagioni: modificatori leggeri. ill = probabilità di ammalarsi per ogni giorno passato fuori
  sumSlp:1.25, autPat:1.4, winPay:1.15, winHeat:12, illTired:2, illLow:1.5, illGap:20,
  illSlp:1.35, docPay:25, docHeal:60, erMind:40,
  grassDays:3, grassGain:22, grassLess:.7,
  phone:.4, pages:2.2, vidBad:.45, vidOk:.4, vidXBad:.25, vidXOk:1, vidXTop:3.2, vidDays:3, bookPages:22, coursePages:150,
  queue:.8, label:1.2,
  bluffFirst:.7, bluffSize:1.35, bluffBug:.09, bluffXp:1.8, fixBlind:.45,
  patGet:.012, debtSan:.03, revDo:11, revNo:4, revNoBad:8, revExtra:6,
  jobTime:150, ideaShare:.33, offerMin:14, offerMax:24, clientX:1.65, starMid:3, starX:.15, scrap:.18, scrapRed:.6,
  fee:170, elec:6, net:8, dues:30, missMax:3, late:.1, ai0:.1, aiEff:.6,
  hellVid:20, hellFrom:40, hellTap:2.5, tapXp:.05, // tutorial hell: ogni video riempie la testa, solo scrivere codice la svuota
  food:12, foodUp:1, dogLess:.85,
  uBar:10, uRoom:5, uSlp:9, uStudy:13, uPat:18, uIns:24, uLine:32, uOffers:30, uPap:16, uCv:18, uSrl:45, show:.3 };
// malattie da rider: s da quanto parte, o quanto peggiora ogni giorno fuori, r quanto migliora ogni giorno di riposo, p probabilità % per giorno fuori, da gennaio a dicembre
const ILL={
  cold:{s:30,o:6,r:10,p:[1,1,1,.9,.5,.1,0,0,.4,.8,1,1]},
  flu: {s:50,o:7,r:5, p:[.9,.9,.5,.2,0,0,0,0,0,.2,.5,.8]},
  pneu:{s:60,o:8,r:4, p:[.3,.3,.2,.1,0,0,0,0,0,0,.1,.2]},
  hypo:{s:55,o:12,r:14,p:[.9,.8,.2,0,0,0,0,0,0,0,.2,.6]},
  dehy:{s:45,o:14,r:20,p:[0,0,0,0,.3,1.2,2.2,2.2,.4,0,0,0]} };
const IDEA=[.72,.17,.10,.01]; // esiti nascosti delle idee: niente, spiccioli, qualcosa, un milione
const PIVA={money:1200,pap:10}, SRL={money:35000,rep:90,ppl:3,done:100,pap:16,mod:60}, SLOTS=4;
// ---------- quando compare una cosa: consegne, clienti, revisioni, oggetti (has), competenze (sk tutte, any almeno una), quantità (own), pezzi (pc)
const when=(s,w={})=>!w.off&&s.dlvT>=n(w,'dlv')&&s.day/X.month>=n(w,'mon')&&s.done>=n(w,'done')&&s.revs>=n(w,'revs')&&(!w.piva||!!s.piva)&&(!w.code||!!s.f.code)&&(!w.study||!!s.f.skill)
  &&(w.has||[]).every(k=>s.b[k])&&(w.sk||[]).every(k=>s.s[k])&&(!w.any?.length||w.any.some(k=>s.s[k]))&&Object.keys(w.own||{}).every(k=>n(s.b,k)>=w.own[k])&&Object.keys(w.pc||{}).every(k=>n(s.pc,k)>=w.pc[k]);
// lavoretti: km di partenza, crescita, paga. Il conto riparte ogni mese.
const D={ // b miglia del primo giro, s crescita, p paga, slp quanto stanca ogni tocco, san sanità mentale a ogni giro, foot = si fa a piedi: mezzo e zaino non contano
  pizza:{b:1.2,s:.07,p:6.2,slp:1,san:-.7,w:{}}, dog:{b:.9,s:.16,p:1.6,slp:.7,san:4,foot:1,w:{dlv:19}}, groc:{b:2,s:.12,p:12,slp:1.6,san:-1.4,w:{dlv:48}} };
// oggetti una tantum. fx = effetti: km e tap per tocco; kmCap codeCap xpCap patMax slpMax tetti; dlv queue study debug ai team bluff rev slpRec slpUse boreLess in %; boreFix = punti di riposo massimo ridati quando lo compri; patReg al secondo; slots coda; elec al mese
const FXK=['spd','tap','codeCap','xpCap','dlv','queue','study','debug','ai','team','bluff','rev','patMax','patReg','patLoss','slpMax','slpRec','boreFix','boreLess','slpUse','slots','elec','food','cold','flu','pneu','hypo','dehy'];
const U1={
  chairf:{c:{money:16},w:{},dec:1,fx:{}}, tbl:{c:{money:24},w:{has:['chairf']},dec:1,fx:{}}, lap:{c:{money:72},w:{has:['tbl']},fx:{}},
  // out = roba da portare fuori: abbassa la probabilità di ammalarsi (fx con il nome della malattia, in %)
  vitc:{c:{money:14},w:{mon:6.4},out:1,fx:{cold:20,flu:20}}, jack:{c:{money:46},w:{mon:1.2},out:1,fx:{cold:20,pneu:35}}, therm:{c:{money:34},w:{mon:8.4},out:1,fx:{hypo:35}}, bottle:{c:{money:16},w:{mon:2.3},out:1,fx:{dehy:35}},
  mat:{c:{money:42},w:{dlv:10},dec:1,bed:1,fx:{}}, bag:{c:{money:55},w:{dlv:14},fx:{dlv:20}}, towel:{c:{money:12},w:{dlv:18},dec:1,fx:{patMax:5}}, plant:{c:{money:22},w:{dlv:20},dec:1,fx:{patReg:.004,boreLess:15}},
  alarm:{c:{money:34},w:{study:1},fx:{study:15,slpUse:25}}, curt:{c:{money:36},w:{dlv:26},dec:1,bed:1,fx:{}}, lamp:{c:{money:32},w:{dlv:30},dec:1,fx:{patLoss:8}},
  led:{c:{money:46},w:{has:['lap']},dec:1,fx:{study:10,elec:2,boreLess:10}}, poster:{c:{money:40},w:{code:1},dec:1,fx:{patMax:8}}, rug:{c:{money:70},w:{done:1},dec:1,fx:{patLoss:10}}, cat:{c:{money:110},w:{done:2},dec:1,fx:{patLoss:15,patReg:.008,food:12,boreLess:25}},
  moka:{c:{money:48},w:{code:1},fx:{tap:1}}, hood:{c:{money:75},w:{study:1,dlv:22},fx:{study:15}}, duck:{c:{money:95},w:{done:2},fx:{debug:40}},
  keyb:{c:{money:210},w:{has:['moka']},fx:{tap:1}}, chair:{c:{money:260},w:{done:3},dec:1,fx:{patMax:20}}, head:{c:{money:340},w:{revs:6},fx:{rev:20}}, board:{c:{money:390},w:{done:6},dec:1,fx:{slots:1}},
  router:{c:{money:520},w:{sk:['prompt']},fx:{ai:10}}, mon:{c:{money:640,mod:4},w:{sk:['reuse']},fx:{team:15,elec:4}}, stand:{c:{money:980},w:{has:['chair'],piva:1},dec:1,fx:{patMax:20}}, acc:{c:{money:850},w:{piva:1},fx:{}},
  espr:{c:{money:1500},w:{has:['moka'],piva:1},fx:{tap:2,elec:5}}, neon:{c:{money:1900},w:{sk:['agent']},dec:1,fx:{elec:9}}, couch:{c:{money:2600},w:{has:['stand'],piva:1},dec:1,bed:1,fx:{patMax:30}} };
const B={ // cose di cui ha senso averne tante
  post:{c:{money:20},r:1.42,max:8,w:{code:1}}, book:{c:{money:42},r:1.2,w:{study:1}}, course:{c:{money:300},r:1.24,w:{own:{book:4},has:['lap']}}, desk:{c:{money:650,mod:8},r:1.6,max:5,w:{sk:['del']}} };
// mezzo e computer: v = valore a ogni livello, c = [soldi, moduli]
const PC={
  bike:{v:[1,1.35,1.75,2.3,3.1,4.2],c:[[42],[130],[380],[1100],[3000]],w:{}},
  disk:{v:[0,55,170,520,1700,5000,14000],c:[[240],[650,4],[2100,8],[5500,16],[14000,34],[34000,70]],w:{own:{post:4}}},
  ram:{v:[1,3,6,12,24,48],c:[[420,3],[1400,7],[3600,14],[9000,28],[22000,60]],w:{sk:['reuse'],pc:{disk:1}}},
  cpu:{v:[0,.15,.35,.6,1,1.6],c:[[420,2],[1200,6],[3200,14],[8500,32],[21000,65]],w:{sk:['reuse'],pc:{ram:1}}},
  gpu:{v:[0,.2,.6,1.5,3.8,9],c:[[900,3],[2600,10],[6500,22],[16000,45],[40000,90]],w:{sk:['model']},e:[0,5,12,26,55,110]} };
const P={ auto:{c:{code:220,mod:3},r:1.35,w:{sk:['reuse']}}, plug:{c:{code:260,mod:3},r:1.28,w:{sk:['plug']}}, sheetp:{c:{code:240,mod:3},r:1.35,w:{sk:['sql']}}, oss:{c:{code:420,mod:6},r:1.35,w:{sk:['oss']}},
  agent:{c:{code:320,mod:5},r:1.22,w:{sk:['agent']}}, office:{c:{code:2600,mod:45},r:1.6,w:{sk:['office']}}, saas:{c:{code:3200,mod:55},r:1.5,w:{sk:['saas']}} };
const LIB={ ui:{c:{code:420,mod:8},inc:.05,tags:['site','form','resp'],w:{sk:['resp']}}, auth:{c:{code:800,mod:16},inc:.11,tags:['shop','gest','app'],w:{any:['shop','gest']}}, pays:{c:{code:1000,mod:20},inc:.13,tags:['shop','app'],w:{sk:['shop']}},
  conn:{c:{code:1200,mod:24},inc:.15,tags:['sql','nosql','ds','integ'],w:{sk:['integ']}}, guard:{c:{code:1700,mod:34},inc:.2,tags:['att','sec'],w:{sk:['sec']}} };
const SUB={ music:{f:9,w:{}}, back:{f:16,w:{sk:['reuse']}}, cloud:{f:26,w:{sk:['sql']}}, auth:{f:42,like:'auth',w:{any:['shop','gest']}}, pays:{f:48,like:'pays',w:{sk:['shop']}} };
const PLANS=[{f:0,i:.3,c:80},{f:18,i:.55,c:240},{f:60,i:1.05,c:700},{f:190,i:2.7,c:2200},{f:520,i:6.5,c:6000}]; // piani AI: canone, token/s, tetto
const BR=['web','data','sw','sec','ai','biz'];
const k=(b,xp,q='',x={},piva=0)=>({b,c:{xp,...x},q:q?q.split(' '):[],piva});
const K = {
  hello:k('web',9), site:k('web',16,'hello'), div:k('web',19,'site'), menu:k('web',21,'site'), form:k('web',26,'site'), booking:k('web',46,'form'), resp:k('web',62,'form'), cook:k('web',88,'resp'), dark:k('web',135,'resp'), shop:k('web',235,'resp reuse',{mod:4}), app:k('web',610,'shop',{mod:13}), saas:k('web',1275,'app lic',{mod:32},1),
  sheet:k('data',20,'site'), sql:k('data',150,'sheet reuse'), gest:k('data',325,'sql form',{mod:6}), nosql:k('data',415,'sql',{mod:6}), ds:k('data',625,'sql',{data:40}), vec:k('data',805,'nosql',{data:70}), ml:k('data',1105,'ds',{data:130}),
  script:k('sw',28,'site'), err:k('sw',36,'script'), linux:k('sw',44,'script'), reuse:k('sw',52,'script'), git:k('sw',72,'reuse'), plug:k('sw',98,'reuse',{mod:2}), test:k('sw',160,'git'), regex:k('sw',195,'plug'), oss:k('sw',275,'plug',{mod:5}), lib:k('sw',260,'plug test',{mod:8}), integ:k('sw',390,'plug',{mod:8}), iot:k('sw',935,'integ',{mod:21}),
  hyg:k('sec',95,'reuse'), phish:k('sec',275,'hyg'), sec:k('sec',470,'phish test',{mod:10}), pen:k('sec',935,'sec',{mod:20}),
  nomis:k('ai',12,'hello'), prompt:k('ai',85,'nomis script'), model:k('ai',195,'prompt'), ctx:k('ai',220,'prompt'), agent:k('ai',300,'model ctx',{mod:9}), evals:k('ai',415,'model'), mcp:k('ai',505,'agent integ',{mod:12}), multi:k('ai',415,'agent'), suba:k('ai',520,'multi',{mod:20}), rag:k('ai',935,'vec mcp',{data:90}), office:k('ai',730,'suba',{mod:32}), ceo:k('ai',1170,'office',{mod:52}),
  nod:k('biz',22,'hello'), dep:k('biz',64,'nod'), conf:k('biz',140,'dep'), no:k('biz',34,'site'), kan:k('biz',55,'no'), mute:k('biz',78,'no'), est:k('biz',170,'kan'), mail:k('biz',190,'est',{},1), con:k('biz',245,'est',{},1), del:k('biz',285,'est',{},1), lic:k('biz',375,'lib con',{},1), docs:k('biz',470,'del',{},1), sub:k('biz',700,'del',{},1), agile:k('biz',830,'del',{},1), tm:k('biz',1015,'con',{},1) };
const J = { // lavori: codice, euro per codice, moduli richiesti, dati ottenuti
  site:[55,1], menu:[65,1.1], form:[75,1.1], booking:[105,1.15], sheet:[65,1.1,0,1], script:[85,1.15], resp:[130,1.2], plug:[190,1.3], sql:[260,1.35,0,3], shop:[400,1.35,2], gest:[480,1.4,3,4], integ:[520,1.45,3],
  nosql:[560,1.5,3,6], app:[800,1.5,5], ds:[780,1.5,2,10], sec:[950,1.55,5], iot:[1150,1.6,6], agent:[720,1.55,4], rag:[1400,1.65,7,8], ml:[1600,1.7,7,14] };
const JOBS = 'cousin1site cousin2site barber2site law1site mag1site rest1menu barber1booking gym1form fun2form city1form dent2sheet condo1sheet dent1script rest2script infl1script city2resp infl2resp fun1plug law2sql gym2sql condo2sql mag2shop rest3shop fun3shop gym4gest zoo4gest dent3gest city3integ bank1integ zoo1nosql infl3nosql gym3app zoo2app law3sec bank2sec barber4iot condo4iot zoo3ds bank3ds barber3ml condo3ml law4rag bank4rag city4agent rest4agent'
  .split(' ').map(x=>x.match(/^([a-z]+)(\d)(\w+)$/).slice(1)).map(([c,r,k])=>({c,r:+r,k}));
const C = { // preferenze [bellezza, funzioni, solidità] e probabilità nascosta che non paghino
  cousin:{p:[3,2,0],st:.35}, barber:{p:[5,0,0],st:.08}, rest:{p:[2,3,0],st:.15}, law:{p:[0,1,4],st:.05}, gym:{p:[3,0,2],st:.12}, fun:{p:[2,0,3],st:.03},
  city:{p:[0,0,5],st:.02}, dent:{p:[0,3,2],st:.05}, condo:{p:[0,2,3],st:.3}, mag:{p:[4,1,0],st:.25}, infl:{p:[5,0,0],st:.28}, zoo:{p:[1,4,0],st:.08}, bank:{p:[0,0,5],st:.02} };
// ordine in cui la fila propone oggetti e competenze: chi non è in lista viene dopo
const RI=['chairf','tbl','c:bike','lap','mat','b:book','bag','lamp','b:post','plant','towel'], RK=['hello','site','menu','script','nod','reuse','form','nomis','no','prompt','err','git','booking','linux','plug'];
// ---------- configurazione dall'Officina: {n:{percorso:valore}, add:{D:{},U1:{}}}
const LIVE={X,F,D,U1,B,PC,P,LIB,SUB,PLANS,K,J,C,ILL,IDEA,PIVA,SRL,RI,RK}, BASE=JSON.parse(JSON.stringify(LIVE));
const dig=(o,p)=>p.split('.').reduce((a,k)=>a==null?a:a[k],o);
function apply(cfg){ // riparte sempre dai valori di fabbrica, poi applica le modifiche valide. Restituisce gli errori.
  const err=[],f=JSON.parse(JSON.stringify(BASE)),fill=(o,b)=>{if(Array.isArray(o)){o.length=0;o.push(...b)}else{for(const k in o)delete o[k];Object.assign(o,b)}};
  for(const t of['D','U1'])for(const id in cfg?.add?.[t]||{})if(/^[a-z]\w{0,20}$/i.test(id)&&!Object.hasOwn(f[t],id))f[t][id]=JSON.parse(JSON.stringify(cfg.add[t][id]));
  for(const p in cfg?.n||{}){const q=p.split('.');if(q.some(k=>/^(__proto__|constructor|prototype)$/.test(k)))continue;const l=q.pop(),o=q.length?dig(f,q.join('.')):null;if(o==null||typeof o!=='object'){err.push(p);continue}
    const v=cfg.n[p],was=o[l];if(q[0]==='F'){try{compile(v,FV[l])}catch(e){err.push(p+': '+e.message);continue}}else if(typeof was==='number'&&v!==null&&!Number.isFinite(v)){err.push(p);continue}
    if(v===null)delete o[l];else o[l]=v}
  for(const k in LIVE)fill(LIVE[k],f[k]);compileAll();return err}
compileAll();
const fx=(s,k)=>{let x=0;for(const i in U1)if(s.b[i]&&U1[i].fx)x+=n(U1[i].fx,k);return x}, fxp=(s,k)=>1+fx(s,k)/100;
const WEB=['menu','booking','site','form','resp','shop'];
const TR = [{c:1.35,d:.7},{c:.75,d:1},{c:1.2,d:.8},{c:.7,d:1.8},{c:1,d:1},{c:1.5,d:.5}];
const NAMES = ['Ivo','Marta','Dario','Greta','Nico','Elsa','Bruno','Tea','Rocco','Livia'];
const HR = {fs:'fs',git:'git',team:'team',eng:'eng',car:'car',pas:'pas',ten:'ten',sheet:'sheet'};
const WORDS = ['fe','be','fs','git','db','sheet','team','eng','car','pas','ten','sol'];
const rnd=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.floor(Math.random()*a.length)], sum=a=>a.reduce((x,y)=>x+y,0);

const fresh=()=>({v:4,slp:100,slT:0,zz:null,auto:0,tp:{},sy:{},bore:0,ill:0,ilk:'',illT:0,docT:0,ills:0,res:null,nextRev:0,nw:'',rv:{},gl:{},rides:0,ins:0,claims:0,med:null,er:0,warn:0,erT:0,inc:0,gig:'pizza',tr:0,grass:0,extra:0,falls:0,g:{},dlvT:0,buzz:0,pages:0,vid:null,miss:0,dig:3,life:0,live:0,made:{},over:null,day:0,code:0,money:0,xp:0,xm:0,rep:0,bug:0,pat:100,mod:0,tok:50,data:0,pap:0,b:{},p:{},s:{},f:{},lib:{},pc:{bike:0,disk:0,ram:0,cpu:0,gpu:0},sub:{},plan:0,subn:0,know:{},hrk:{},
  you:'pair',ai:'write',burn:0,debt:0,atk:null,ppl:[],offers:[],job:null,queue:[],inv:[],rvs:[],cv:['fe','be','sol'],hr:null,con:null,log:[],gigs:0,done:0,revs:0,
  odd:0,tax:0,nid:1,nextOffer:0,nextHr:0,mo:X.month,piva:0,srl:0,company:''});
// il diario esce una riga alla volta. Le cose di routine si saltano se c'è già altro da leggere, e non si ripetono di fila.
const ROUTINE=/^(log\.(accept|queue|cash|inv|revdo|revno|learn|remind|bill|upkeep|fee|paid|tax|subs|hire|pc|libup))$/, GAP=2.5;
const log=(s,k,v={},c='')=>{const q=s.pend||(s.pend=[]);
  if(ROUTINE.test(k)&&(q.length||s.log.slice(0,3).some(l=>l.k===k)))return;
  q.push({k,v,c,i:s.nid++});if(q.length>4){const i=q.findIndex(e=>!e.c);q.splice(i<0?0:i,1)}
  if(!s.log.length)drip(s,99)};
// note(s,k,v): voce del diario per una cosa appena fatta. Se la riga sopra è dello stesso tipo, si aggiorna invece di ripetersi.
const note=(s,k,id,v,m)=>{const l=s.pend?.length?s.pend[s.pend.length-1]:s.log[0];if(l&&l.k===k&&l.id===id){l.v.n++;l.v.x=' ×'+l.v.n;l.v.m='$'+Math.round(10*(+String(l.v.m).slice(1)+(m||0)))/10;return}log(s,k,{n:1,x:'',m:'$'+(m||0),...v});const q=s.pend;(q.length?q[q.length-1]:s.log[0]).id=id};
const drip=(s,dt)=>{s.wait=(s.wait||0)-dt;if(s.pend?.length&&s.wait<=0){s.log.unshift({...s.pend.shift(),d:Math.floor(s.day)});s.log.length>25&&(s.log.length=25);s.wait=/^er\./.test(s.log[0].k)?11:GAP}};
const mIdx=s=>Math.floor(s.day/X.month), week=s=>Math.min(3,Math.floor((s.day%X.month)/(X.month/4)));
const month=s=>(2+mIdx(s))%12; // si comincia a marzo
const cap={
  code:s=>Math.round((30+fx(s,'codeCap')+12*n(s.b,'post')+PC.disk.v[s.pc.disk])*(s.s.git?1.25:1)*(s.sub.cloud?1.4:1)), xp:s=>30+fx(s,'xpCap')+12*n(s.b,'book')+85*n(s.b,'course'),
  money:s=>s.piva?Infinity:1500, pat:s=>100+fx(s,'patMax'), slp:s=>100+fx(s,'slpMax'), tok:s=>PLANS[s.plan].c+120*s.pc.gpu**2, data:s=>25+25*n(s.p,'sheetp'),
  mod:s=>Infinity, pap:s=>Infinity };
const T1=t=>t===B?'b':'p';
const cost=(t,s,k)=>{if(t===U1)return U1[k].c;if(t===LIB){const v=s.lib[k]?.v||0;return{code:Math.round(LIB[k].c.code*1.7**v),mod:Math.round(LIB[k].c.mod*1.35**v)}}
  const N=n(s[T1(t)],k),o={};for(const r in t[k].c){const b0=t[k].c[r],x=ev('cost',{base:b0,r:r==='mod'?t[k].r**.6:t[k].r,n:N});
    o[r]=b0<10&&r==='money'?Math.round(Math.max(x,b0+N*.5)*2)/2:Math.max(Math.ceil(x),b0+N)}return o};
const can=(s,c)=>Object.keys(c).every(r=>s[r]>=c[r]);
const pay=(s,c)=>{for(const r in c)s[r]-=c[r]};
// un oggetto appare quando hai il 30% di quello che costa, e poi resta visibile
// rich = ha abbastanza soldi per farlo comparire; seen = la fila l'ha già mostrato
const rich=(s,c)=>Object.keys(c).every(r=>s[r]>=X.show*c[r]);
const seen=(s,t,k,tag)=>!!s.f[tag+k];
// automazioni e librerie rendono più economico fare moduli
const pcCost=(s,k)=>{const c=PC[k].c[s.pc[k]];return c?(c[1]?{money:c[0],mod:c[1]}:{money:c[0]}):null};
const pcSeen=(s,k)=>!!(s.pc[k]||s.f['c'+k]);
const agMax=s=>PC.ram.v[s.pc.ram];
const craft={mod:s=>({code:Math.ceil((100+n(s.made,'mod'))/(1+.08*n(s.p,'auto')+.12*Object.keys(s.lib).length))}),pap:s=>({pat:s.b.acc?8:12,money:20+3*n(s.made,'pap')})};
const market=s=>Math.round(45*1.09**(s.mk||0));
const reqOk=(s,k)=>K[k].q.every(q=>s.s[q]);
const open=(s,k)=>!s.s[k]&&reqOk(s,k)&&(!K[k].piva||s.piva)&&s.xm>=.35*K[k].c.xp;
const awake=s=>s.srl||s.slp>=X.tired?1:s.slp>=X.wreck?X.tiredX:X.wreckX;
const pace=()=>Math.max(.1,Math.min(10,X.pace||1));
const tap=s=>Math.max(1,1+fx(s,'tap'))*pace();
// miglia del prossimo giro: sempre di più a ogni consegna, si azzera a inizio mese
const need=(s,k)=>{const g=n(s.g,k);return Math.max(.1,Math.round(10*ev('need',{b:D[k].b,s:D[k].s,g}))/10)};
const fare=(s,k)=>ev('fare',{p:D[k].p,b:D[k].b,need:need(s,k),g:n(s.g,k)})*X.weeks[week(s)]*(D[k].foot?1:fxp(s,'dlv')*(sea(s)==='win'?X.winPay:1))*awake(s);
// sanità di un giro: se la toglie, sempre uguale; se la dà, ogni giro del mese ne dà un po' meno
const gigSan=(s,k)=>{const x=n(D[k],'san');return x>0?Math.round(10*x*X.dogLess**n(s.g,k))/10:Math.round(10*x*(sea(s)==='aut'?X.autPat:1))/10};
// quanto resta di quello che studi: con troppi video e niente pratica si arriva a zero
const hellX=s=>Math.max(0,Math.min(1,1-(n(s,'hell')-X.hellFrom)/(100-X.hellFrom)));
const calm=(s,x)=>{if(s.hell)s.hell=Math.max(0,s.hell-x);if(!s.hell)s.inHell=0};
// esperienza media di un tutorial guardato adesso
const vidXp=s=>Math.min(Math.max(0,cap.xp(s)-s.xp),X.vidDays*X.day*study(s)*(X.vidBad*X.vidXBad+X.vidOk*X.vidXOk+(1-X.vidBad-X.vidOk)*X.vidXTop)*hellX(s));
const readXp=s=>Math.min(Math.max(0,cap.xp(s)-s.xp),s.pages,X.readDays*X.day*study(s)*X.pages);
// strada fatta con un tocco. Non si accumula: serve solo a finire il giro in corso
const speed=(s,k=s.gig)=>.1*(D[k]?.foot?1:PC.bike.v[s.pc.bike])*fxp(s,'spd')*pace();
// perdite di sanità: stanza e gatto le riducono
// ---------- STAGIONI E MALATTIA. Si comincia in primavera. Ogni stagione cambia una cosa sola del lavoro fuori, più quanto è facile ammalarsi.
const SEA=['win','win','spr','spr','spr','sum','sum','sum','aut','aut','aut','win'],sea=s=>SEA[month(s)];
// Probabilità di ogni malattia per un giorno passato fuori (0-1): il mese, meno quello che indossi, più quanto sei stanco o giù.
const illOf=(s,k)=>s.srl?0:ILL[k].p[month(s)]/100*Math.max(0,1-fx(s,k)/100)*(s.f.slp&&s.slp<X.tired?X.illTired:1)*(s.f.pat&&s.pat<X.low?X.illLow:1),illP=s=>sum(Object.keys(ILL).map(k=>illOf(s,k)));
const illRest=s=>ILL[s.ilk]?.r||10,illOut=s=>ILL[s.ilk]?.o||0;
const sick=(s,k)=>{s.ilk=k;s.ill=ILL[k].s;s.ills=n(s,'ills')+1;s.f.ill=1;log(s,'log.ill.'+k,{},'bad')},heal=s=>{s.ill=0;s.illT=s.day+X.illGap;log(s,'log.healed',{},'good')};
// si tira a ogni tocco di pedale o di guinzaglio, mai in casa. Chi è già malato, fuori peggiora
const outside=(s,d)=>{if(s.srl||s.zz||s.over)return;
  if(s.ill){s.ill+=illOut(s)*d;if(s.ill>=100)er(s,s.ilk);return}
  if(!s.f.ins||!s.f.slp||s.day<=s.illT)return;
  for(const k in ILL)if(Math.random()<illOf(s,k)*d)return sick(s,k)};
const hurt=(s,x)=>{s.pat-=x*Math.max(.3,1-fx(s,'patLoss')/100)};
const drainX=s=>fxp(s,'slpUse')*(s.ill?X.illSlp:1)*(s.out&&sea(s)==='sum'?X.sumSlp:1)*(s.piva?X.sleepLate:1);
// script al volo: +1 (e poi di più) a ogni consegna. Quando supera lo spazio che hai, sei al muro. A fine mese il mercato si calma un po'.
const gigCode=s=>Math.max(1,Math.round(ev('script',{g:s.gigs})));
const gig=s=>{const c=gigCode(s);return{code:c,pay:Math.round(10*ev('scriptPay',{c,g:s.gigs})*X.weekScript[week(s)])/10}};
const wall=s=>gigCode(s)>cap.code(s);
const scrap=s=>Math.floor(s.code*(s.debt||s.money<0?X.scrapRed:X.scrap)); // in rosso si svende meglio: nessuno resta bloccato
const findCost=s=>220+160*s.ppl.length;
const qmax=s=>2+fx(s,'slots')+(s.s.kan?1:0)+(s.pc.ram>=2?1:0)+(s.pc.ram>=4?1:0);
const earn=(s,m)=>{s.inc+=m;s.money=Math.min(Math.max(cap.money(s),s.money),s.money+m);if(s.piva)s.tax+=m};
// quanto accorciano i lavori le tue librerie o i servizi in abbonamento (non si sommano se fanno la stessa cosa)
const cut=(s,k)=>{let m=1;for(const l in LIB)if(LIB[l].tags.includes(k)&&(s.lib[l]||s.sub[l]))m*=.75;if(s.s.dark&&WEB.includes(k))m*=.92;return m};
const libAge=(s,l)=>Math.max(.3,1-(s.day-s.lib[l].born)/630);
const libInc=(s,l)=>LIB[l].inc*s.lib[l].v**.9*(1+s.rep/150)*libAge(s,l);
// AI
const aiEff=s=>X.aiEff*(s.s.nomis?1.2:1)*(s.s.prompt?1.4:1)*(s.s.model?1.35:1)*(s.s.mcp?1.35:1)*(s.s.rag?1.4:1)*fxp(s,'ai');
const subCap=s=>s.s.suba?n(s.p,'agent')*2+n(s.p,'office')*10:0;
const aiUse=s=>!s.s.prompt||s.ai==='off'?0:(.55+.32*n(s.p,'agent')*(s.s.multi?1.25:1)+.14*s.subn)*(s.s.ceo?1.3:1);
const aiCost=s=>aiUse(s)*(s.s.ctx?.75:1)*(1+.06*n(s.p,'office'));
const tokIn=s=>s.s.prompt?PLANS[s.plan].i+PC.gpu.v[s.pc.gpu]:0;
const aiLvl=s=>{const a=n(s.p,'agent');return s.s.ceo?9:n(s.p,'office')?8:s.subn>=4?7:a>=10?6:a>=5?5:a?4:s.s.model?3:s.s.prompt?2:s.s.nomis?1:0};

const study=s=>ev('study',{courses:n(s.b,'course'),books:n(s.b,'book')})*(s.b.lap?1:X.phone)*fxp(s,'study')*awake(s)*(1+.12*Math.min(5,s.life));
function rates(s){
  const you=s.zz?s.zz.k:s.you;
  const slow=s.pat<20?.5:1,mon=fxp(s,'team'),cpu=1+PC.cpu.v[s.pc.cpu], y=s.burn>0?0:s.con?.3:1, dk=fxp(s,'debug')*(s.s.err?1.5:1), dark=s.miss>=2;
  const r={code:0,money:0,xp:0,rep:0,bug:0,pat:(X.patGet+fx(s,'patReg')+(s.s.mute?.005:0))*(s.sub.music?1.2:1),tok:0,data:0};
  let ai=0,d=0;
  if(s.atk||!s.f.ai)ai=0;
  else if(!s.s.prompt)ai=s.ai==='off'?0:X.ai0*(s.s.nomis?1.25:1);
  else{const want=aiCost(s),got=s.tok>1?want:Math.min(want,tokIn(s));r.tok=tokIn(s)-got;ai=want?aiUse(s)*got/want*aiEff(s):0}
  ai*=mon*cpu*(you==='pair'?1+.4*y:1)*(dark?.5:1); // al buio si va a batteria, ma non ci si ferma mai
  let aw=0;if(s.ai==='debug')d+=ai*(s.s.evals?.5:.2);else aw=ai;
  if(you==='debug')d+=.35*dk*y;
  if(you==='read')r.xp+=study(s)*X.pages*y*slow;
  if(you==='line')r.cash=X.queue*X.weeks[week(s)]*fxp(s,'queue')*y;if(you==='label')r.cash=X.label*y;
  if(s.debt)r.pat-=X.debtSan;
  r.slp=['den','grass','er'].includes(you)?0:-(X.sleepUse+(['study','read','line','label'].includes(you)?X.sleepBusy:0))*drainX(s);
  let w=0;for(const p of s.ppl){const t=TR[p.t];if(p.role==='write')w+=.9*t.c*mon*slow*(s.s.docs?1.2:1);if(p.role==='debug')d+=.35*t.d*dk}
  if(!dark)w+=.1*n(s.p,'auto')*(s.s.regex?1.5:1)*cpu;
  r.code=aw+w;r.aw=aw;r.xp+=r.code*.008+d*.03;
  const ab=s.s.evals?.03:s.s.model?.08:s.s.prompt?.12:.2;
  r.bug=(aw*ab+w*.04+.003*n(s.p,'plug'))*(s.s.test?.7:1)*(s.s.pen?.7:1)-(s.bug>0?d:0);
  let lic=.035*n(s.p,'plug')*(1+s.rep/150)+.8*n(s.p,'saas');
  if(s.s.lic)for(const l in s.lib)lic+=libInc(s,l);
  r.lic=lic/(1+s.bug/60);r.money=r.lic+(r.cash||0);
  r.pat-=.008*n(s.p,'saas');r.rep=.0008*n(s.p,'oss');r.data=.006*n(s.p,'sheetp');
  if(s.con){r.money+=s.con.pay;r.pat-=.08}
  return r;
}
const add=(s,k,x)=>{s[k]=Math.min(Math.max(cap[k](s),s[k]),s[k]+x);if(k==='xp')s.xm=Math.max(s.xm,s.xp)};
const topJob=s=>Math.max(55,...Object.keys(J).filter(k=>s.s[k]).map(k=>J[k][0]));

function offer(s,force){
  const dec=month(s)===11?1.3:1, can1=k=>s.s[k]||(reqOk(s,k)&&s.xm>=.35*K[k].c.xp), top=topJob(s);
  if(!force&&s.piva&&s.done>16&&!s.offers.some(o=>o.c==='under')&&Math.random()<.08){
    if(!s.f.under){s.f.under=1;log(s,'log.under',{},'odd')}
    return s.offers.push({id:s.nid++,c:'under',r:1+Math.floor(rnd(0,4)),k:null,size:Math.round(top*rnd(.8,1.1)),pay:Math.round(top*3.2),mod:0,data:0,exp:s.day+60})}
  if(!force&&s.s.sec&&!s.offers.some(o=>o.att)&&Math.random()<.2){ // un cliente è sotto attacco: paga bene, ma ha fretta
    const z=Math.round(top*rnd(.5,.75)),c=pick(Object.keys(C));
    return s.offers.push({id:s.nid++,c,att:1,i:Math.floor(rnd(0,9999)),k:'sec',size:z,pay:Math.round(z*2.5),mod:0,data:0,exp:s.day+20})}
  if(!force&&s.done>0&&Math.random()<X.ideaShare&&s.offers.filter(o=>o.c==='idea').length<2)
    return s.offers.push({id:s.nid++,c:'idea',i:Math.floor(rnd(0,9999)),f:Math.floor(rnd(0,9999)),size:Math.round(rnd(.35,.8)*Math.min(top,400)),pay:0,mod:0,data:0,exp:s.day+rnd(30,50)});
  const pool=JOBS.filter(j=>can1(j.k)&&J[j.k][0]>=top*.2&&!s.offers.some(o=>o.c===j.c)&&s.last!==j.c);
  // mai una bacheca piena di lavori che non ti stanno nel computer: al massimo uno, per farti venire voglia di spazio
  const small=s.offers.some(o=>!fits(s,o))?pool.filter(j=>J[j.k][0]*.85<=cap.code(s)):pool;
  const j=force||pick(small.flatMap(j=>s.s[j.k]?[j,j,j]:[j]));if(!j)return;
  const [z,e,m=0,d=0]=J[j.k], size=Math.round(z*rnd(.8,1.3)*(1+Math.min(s.done,80)*.004));
  s.offers.push({id:s.nid++,c:j.c,r:j.r,k:j.k,size,pay:Math.round(size*e*X.clientX*(J[j.k][0]<300?1.12:1)*(s.s.est?1.2:1)*(s.s.cook&&WEB.includes(j.k)?1.1:1)*dec*rnd(.88,1.15)),mod:m,data:d,exp:s.day+rnd(40,70)});
}
// ---------- RECENSIONI: da mezza stella a cinque, una per ogni lavoro consegnato (mai per lo script al volo). Restano per sempre, anche dopo una bancarotta.
// La media moltiplica quello che pagano i clienti: starMid stelle = prezzo normale, ogni stella in più o in meno vale starX
const stars=s=>s.rvs?.length?sum(s.rvs.map(r=>r.r))/s.rvs.length:0;
const starMul=s=>s.rvs?.length?Math.max(.1,1+(stars(s)-X.starMid)*X.starX):1;
const payOf=(s,o)=>o.c==='under'?o.pay:Math.round(o.pay*starMul(s)); // i Sottoscritti non leggono le recensioni
const rate=(s,o,score,x)=>{const r={r:Math.max(.5,Math.min(5,Math.round(score)/2)),c:o.c,f:o.f,x,i:Math.floor(rnd(0,9999)),d:Math.floor(s.day)};(s.rvs||(s.rvs=[])).push(r);s.f.review=1;return r};
const busy=s=>(s.job?1:0)+s.queue.length;
const realSize=(s,o)=>Math.round(o.size*(o.k&&!s.s[o.k]?X.bluffSize:1)*(o.k?cut(s,o.att?'att':o.k):1));
// anche i lavori devono starci: serve spazio per il 60% del progetto
const room=(s,o)=>Math.round(o.size*.6), fits=(s,o)=>cap.code(s)>=room(s,o);
function start(s,id,alloc){
  const i=s.offers.findIndex(o=>o.id===id);if(i<0||(busy(s)>=qmax(s)&&!s.offers[i].att))return;
  const o=s.offers[i],quick=o.c==='idea'||o.att;if(!quick&&(!alloc||sum(alloc)!==5)||s.mod<o.mod||!fits(s,o)||(o.att&&s.job?.att))return;
  const bluff=!!(o.k&&!s.s[o.k]);
  if(bluff&&Math.random()>bluffP(s,o)){s.offers.splice(i,1);s.pat-=3;s.rep=Math.max(0,s.rep-.4);log(s,'@@nobluff',{},'bad');return}
  s.offers.splice(i,1);s.mod-=o.mod;s.f.code=1;
  const size=realSize(s,o);
  let nr=o.c==='under'||o.att?0:o.c==='idea'?1:1+(size>180?1:0)+(size>700?1:0)+(s.s.agile?1:0);
  const j={...o,pay:payOf(s,o),size,base:size,alloc,bluff,got:0,sat:bluff?-1:0,at:Array.from({length:nr},(_,i)=>(i+rnd(.3,.75))/nr),rev:null};if(o.att)j.end=s.day+45;
  if(o.att&&s.job){s.queue.unshift(s.job);s.job=j}else if(s.job)s.queue.push(j);else s.job=j;
  const c=o.c==='idea'?'@@fr|'+o.f:'@c.'+o.c+'.n';
  if(bluff){if(s.s.conf)j.pay=Math.round(j.pay*1.2);s.pat-=4;log(s,'log.bluff')}else log(s,o.att?'log.att':s.job===j?'log.accept':'log.queue',{c});
  return 1;
}
function answer(s,a){
  const j=s.job;if(!j||!j.rev)return;const q=(month(s)===11?1.5:1)*Math.max(.1,1-fx(s,'rev')/100);
  if(a==='do'){j.size+=Math.round(j.base*.18);hurt(s,X.revDo*q);j.sat+=.6;if(s.s.tm)j.pay+=Math.round(j.pay*.15);log(s,'log.revdo')}
  if(a==='no'){if(Math.random()<(s.s.no?.85:.45)){hurt(s,X.revNo*q);log(s,'log.revno')}else{hurt(s,X.revNoBad*q);j.sat-=1.8;log(s,'log.revbad')}}
  if(a==='extra'&&s.s.con){j.size+=Math.round(j.base*.18);j.pay=Math.round(j.pay*1.2);hurt(s,X.revExtra*q);if(Math.random()<.3)j.sat-=1;log(s,'log.extra')}
  s.revs++;j.rev=null;
}
function invoice(s,c,m,f,rv){if(s.piva){const d=pick([30,45,60]);s.inv.push({id:s.nid++,c,f,amt:m,due:s.day+d});rv?log(s,'rv.inv',{...rv[0],m:'$'+m,d},rv[1]):log(s,'log.inv',{m:'$'+m,d})}else{earn(s,m);rv?log(s,'rv.cash',{...rv[0],m:'$'+m},rv[1]):log(s,'log.cash',{m:'$'+m})}}
function review(s,o,score){
  const under=o.c==='under';score=under?10:Math.max(1,Math.min(10,Math.round(score)));
  const band=under?'under':score>=8?'hi':score>=5?'mid':'low',c='@c.'+o.c+'.n';
  const w=rate(s,o,score,band),rv=[{s:w.r,c,t:`@@rv.${band}|${w.i}`},score>=8?'good':score<5?'bad':''];
  s.rep=Math.max(0,s.rep+(score-4.5)*.42*(1+o.size/900)/(1+s.rep/70));
  if(!under)s.pat=Math.min(cap.pat(s),s.pat+(score>=8?4:score<5?-6:0));
  s.done++;s.last=o.c;if(s.done%3===0)log(s,'@@amb|'+(s.done/3-1),{},'amb');if(o.data)add(s,'data',o.data);
  if(!under&&Math.random()<C[o.c].st*(s.s.con?.35:1)&&s.done>1){log(s,'@@stiff',{c},'bad');return}
  invoice(s,o.c,Math.round(o.pay*(score<4?.5:score>=9?1.1:1)),0,rv);
}
function finish(s){
  const j=s.job;s.job=s.queue.shift()||null;
  add(s,'xp',(j.base*.09+4)*(j.bluff?X.bluffXp:1));
  if(j.bluff)s.bug+=3+j.base*X.bluffBug*(s.s.dep?.6:1); // chi bluffa consegna, ma la fattura arriva in bug
  if(j.c==='idea'){
    let x=Math.random(),e=0;while(e<3&&(x-=IDEA[e])>=0)e++;
    const m=[0,Math.round(rnd(12,40)),Math.round(j.base*rnd(1.2,3)),1e6][e],hold=e===3&&!s.piva;
    log(s,'ideaui.done',{f:'@@fr|'+j.f,t:'@@iout.'+['no','small','ok','jack'][e],m:'$'+m},e>1?'good':'');s.done++;s.rep+=e*.4;
    if(hold){s.inv.push({id:s.nid++,c:'idea',f:j.f,amt:m,due:1e9,hold:1});log(s,'log.jackhold',{},'good')}else if(m)earn(s,m);
    rate(s,j,e>1?10:Math.max(1,8-s.bug/22+rnd(-3,1.5)),'fr');return}
  if(j.att){rate(s,j,8+2*Math.max(0,j.end-s.day)/45,'att');s.done++;s.rep+=2.5/(1+s.rep/120);log(s,'log.attok',{c:'@c.'+j.c+'.n'},'good');return invoice(s,j.c,j.pay)}
  let sc=9.4+j.sat+rnd(-.5,.5)+(s.s.div&&WEB.includes(j.k)?.5:0)+(s.s.test?.4:0);
  if(j.c!=='under'){const pr=C[j.c].p;sc-=sum(pr.map((x,i)=>Math.abs(x-j.alloc[i])))/2*1.6+Math.min(4,s.bug/22)}
  review(s,j,sc);
  if(j.c!=='under'&&!s.know[j.c]){s.know[j.c]=1;const p=C[j.c].p;log(s,'log.know',{c:'@c.'+j.c+'.n',a:'@area.'+p.indexOf(Math.max(...p))})}
}
// probabilità che ti credano: sale con le parole che non capisci
const bluffP=(s,o)=>o.c==='cousin'?.95:Math.min(.97,Math.max(s.done?0:X.bluffFirst,1-(1-ev('bluff',{w:s.buzz,size:o.size}))*(s.s.nod?.75:1)*(o.size>300?1.12:1)+fx(s,'bluff')/100));
const buzzCost=s=>({xp:Math.max(1,Math.ceil(ev('buzz',{w:s.buzz})))});let BUZZ=24;
const keep=(s,o)=>Math.round(payOf(s,o)*.4); // la tua parte se lo fa un collaboratore
function subcontract(s,id){
  const p=s.ppl.find(p=>p.role!=='sub'),i=s.offers.findIndex(o=>o.id===id);if(!p||i<0||!s.s.sub||!s.offers[i].k||s.offers[i].att||!fits(s,s.offers[i])||s.mod<s.offers[i].mod)return;
  const o=s.offers.splice(i,1)[0];s.mod-=o.mod;p.back=p.role;p.role='sub';p.job={...o,pay:keep(s,o)};p.end=s.day+Math.max(35,o.size/9);log(s,'log.subs',{n:p.n});
}
// spese fisse del mese
const bills=s=>[['rent',Math.max(0,Math.floor(ev('rent',{m:mIdx(s),done:s.done,piva:s.piva?1:0})))]].concat(mIdx(s)>0||s.f.code?[['elec',X.elec+fx(s,'elec')+PC.gpu.e[s.pc.gpu]+Math.round(1.2*n(s.p,'agent')+.3*s.subn)]]:[],s.b.lap?[['net',X.net]]:[],s.piva?[['inps',X.dues]]:[],s.extra?[['hosp',s.extra]]:[],s.ins?[['ins',insPay(s)]]:[],sea(s)==='win'?[['heat',X.winHeat]]:[],[['food',Math.round(X.food+X.foodUp*Math.min(10,mIdx(s)))]],fx(s,'food')?[['cat',fx(s,'food')]]:[]);
const billSum=s=>sum(bills(s).map(b=>b[1]));

// ---------- salute: rischio al giorno, sempre visibile. Il primo malore è un avviso; dal secondo, senza assicurazione, arriva il conto.
const insPay=s=>Math.round(X.insPay*X.insUp**s.claims);
// In ospedale si finisce in tre modi, tutti visibili prima: energia a zero, sanità a zero, febbre a cento.
const er=(s,k)=>{er1(s,k);const q=s.pend;if(q?.length>1)q.unshift(q.pop());s.wait=0}; // la notizia passa davanti alle altre
const er1=(s,k)=>{s.erT=s.day+X.erRest;s.slp=Math.max(s.slp,5);s.zz={k:'er',st:s.day,end:s.day+X.erDays,d:X.erDays,b:snap(s)};s.ill=0;s.illT=s.day+X.illGap;if(k==='mind')s.pat=X.erMind;else{hurt(s,X.erSan);s.pat=Math.max(5,s.pat)}
  if(s.ins){s.extra+=X.insDed;s.claims++;return log(s,'er.ins',{m:'$'+X.insDed},'bad')}
  if(!s.f.ins){s.warn=1;s.f.ins=1;return log(s,'er.warn.'+k,{},'bad')}
  const t=Math.round(X.medBill*rnd(.96,1.07));s.med={t,k};s.er=t;log(s,'er.bill',{m:'$'+t},'bad')};
const touch=(s,x=1)=>{s.live=1;s.slT=s.day;if(!s.srl)s.slp=Math.max(0,s.slp-X.sleepTap*x*pace()*drainX(s))};
// fa passare dei giorni. Con il tempo automatico acceso ci pensa già l'orologio.
const pass=(s,d)=>{if(!s.auto)flow(s,d*pace())};
const deliver=(s,k)=>{const m=Math.round(fare(s,k)*10)/10,h=gigSan(s,k);{const rest=s.tr-need(s,k);s.g[k]=n(s.g,k)+1;s.tr=Math.max(0,Math.min(rest,need(s,k)*.8))} // la strada in più vale per il giro dopo
  s.dlvT++;
  if(!s.srl&&s.slp<X.wreck&&Math.random()<.2){hurt(s,1);log(s,'@@sleepy',{},'bad');return 0}
  earn(s,m);h<0?hurt(s,-h):s.pat=Math.min(cap.pat(s),s.pat+h);note(s,'log.trip',k,{g:'@d.'+k+'.v'},m);const c=s.gl[k]=n(s.gl,k)+1; // la prima consegna e poi una ogni dodici raccontano com'è andata, in ordine e senza ripetersi
  if(s.dlvT===1)log(s,'log.dlv1');else if(c%12===0)log(s,`@@${k==='pizza'||k==='groc'?'dlv':'g'+k}|${k==='groc'?c/12+6:c/12-1}`,{},'amb');return m};
// ---------- RIPOSO IN TANA. Non ha una durata fissa: si dorme finché l'energia non arriva al massimo raggiungibile, o finché non ti alzi.
// massimo raggiungibile = energia piena − noia. Ogni giorno di riposo aggiunge noia (boreStep), quindi alzarsi prima ne costa meno; alcuni oggetti la tolgono (boreFix) o la rallentano (boreLess %).
// Ogni arredo vale in base a quanto è costato: denPts = denPrice × √prezzo. Ridà quei punti di massimo quando lo compri e aggiunge altrettanti % di velocità.
// Quelli fatti per dormire (bed) valgono denBed volte in velocità. La noia non supera mai denWorst.
// velocità = denV × (1 + somma dei % ) di energia al giorno. Giorni = differenza ÷ velocità, per eccesso: sempre interi.
const denPts=k=>U1[k].dec?Math.max(1,Math.round(X.denPrice*Math.sqrt(U1[k].c.money||0))):0,denSpd=k=>denPts(k)*(U1[k].bed?X.denBed:1);
const boreMax=()=>X.denWorst,boreStep=s=>Math.round(X.denBore*Math.max(.1,1-fx(s,'boreLess')/100)*1000)/1000,bored=(s,x)=>{s.bore=Math.round(Math.max(0,Math.min(boreMax(s),n(s,'bore')+x))*100)/100;if(s.bore>=X.uBore)s.f.bore=1};
const denMax=s=>cap.slp(s)-Math.min(n(s,'bore'),boreMax(s)),denV=s=>Math.round(X.denV*(1+sum(Object.keys(U1).filter(k=>s.b[k]).map(denSpd))/100+fx(s,'slpRec')/100)*10)/10,denPat=s=>X.denSan*(1+X.denCozySan*deco(s));
const denPlan=s=>{const max=denMax(s),v=denV(s),d=Math.max(0,Math.ceil((max-s.slp)/v-1e-6),Math.ceil(n(s,'ill')/illRest(s)-1e-6)); // con la febbre si resta a letto finché non passa
  return{max,v,d,pat:denPat(s)*d,step:boreStep(s)*d,ok:max-s.slp>=1||s.ill>0}};
// un giorno di riposo: prima il recupero, poi il calendario
const denDay=s=>{const z=s.zz;z.g=n(z,'g')+1;s.slp=Math.min(Math.max(s.slp,denMax(s)),s.slp+denV(s));s.pat=Math.min(cap.pat(s),s.pat+denPat(s));flow(s,z.st+z.g-s.day+(z.g>=z.d?1e-6:0),1)};
// quanto sonno costa un tocco (x = fatica del lavoretto) e quanto ne costano d giorni di attività
const tapSlp=(s,x=1,d=X.tapDay)=>(X.sleepTap*x+X.sleepUse*d*X.day)*drainX(s)*pace(), daySlp=(s,d)=>(X.sleepUse+X.sleepBusy)*X.day*d*drainX(s);
const linePay=(s,k)=>(k==='line'?X.queue*X.weeks[week(s)]*fxp(s,'queue')*X.lineDays:X.label*X.labelDays)*X.day;
const snap=s=>({slp:s.slp,pat:s.pat,money:s.money,xp:s.xp});
const go=(s,k,d)=>{if(s.zz||s.over)return;s.live=1;s.slT=s.day;s.zz={k,st:s.day,end:s.day+d,d,m0:s.money,b:snap(s)};return 1};
const c0=k=>U1[k].fx;
// i creditori si portano via il contorno, ma con la partita IVA non perdi ore di gioco
const broke=s=>{s.debt=0;s.miss=0;s.money=Math.max(0,s.money);s.ppl=[];s.sub={};s.plan=0;s.med=null;s.er=0;s.ins=0;s.rep*=.7;s.tax=0;log(s,'log.broke',{},'bad')};
const rideSlp=(s,k)=>tapSlp(s,n(D[k],'slp'))*(sea(s)==='sum'?X.sumSlp:1); // d'estate pedalare stanca di più
const act={
  // il conto dell'ospedale senza assicurazione non si può pagare: bancarotta
  bust(s){if(!s.med)return;const t=s.med.t;if(s.piva||s.srl){s.money=0;broke(s)}else{s.er=0;s.over={med:t,d:s.day,done:s.done,dlv:s.dlvT,debt:s.debt,had:Math.floor(s.money)}}return 1},
  // il medico costa poco, se sei assicurato. Una visita ogni tre giorni
  doc(s){if(!s.ill||!s.ins||s.zz||s.money<X.docPay||s.day<n(s,'docT'))return;s.live=1;s.money-=X.docPay;s.docT=s.day+3;s.ill-=X.docHeal;log(s,'log.doc',{m:'$'+X.docPay});if(s.ill<=0)heal(s);return 1},
  // un tocco = un pezzo di strada del giro in corso. Quando arrivi ti pagano e parte il giro dopo.
  ride(s){if(s.zz)return{};if(!D[s.gig]||!when(s,D[s.gig].w)){s.gig='pizza';s.tr=0}s.out=1;touch(s,n(D[s.gig],'slp'));s.rides=n(s,'rides')+1;s.tr+=speed(s);const o=s.tr>=need(s,s.gig)-.001?{m:deliver(s,s.gig)}:{x:speed(s)};pass(s,X.tapDay);s.out=0;outside(s,X.tapDay*pace());return o},
  gigsel(s,k){if(D[k]&&when(s,D[k].w)&&s.gig!==k){s.gig=k;s.tr=0}return 1},
  insure(s){const c=X.insJoin+insPay(s);if(s.ins||s.money<c)return;s.money-=c;s.ins=1;log(s,'log.insured',{},'good');return 1}, // iscrizione più primo mese
  uninsure(s){s.ins=0;return 1},
  // attività che occupano dei giorni: scorrono da sole fino alla fine, poi il tempo si ferma di nuovo
  den(s){const p=denPlan(s);return !s.srl&&p.ok&&go(s,'den',p.d)},
  // alzarsi prima: vale quello che hai già dormito. Prima del primo giorno non è successo niente
  up(s){const z=s.zz;if(z?.k!=='den'||n(z,'t')<X.anim)return;if(!z.g){s.zz=null;return 1}z.end=s.day;z.d=z.g;flow(s,1e-6,1);return 1},
  grass(s){return go(s,'grass',X.grassDays)},
  line(s){return s.b.chairf&&go(s,'line',X.lineDays)},
  label(s){return s.b.lap&&go(s,'label',X.labelDays)},
  read(s){if(s.zz||s.burn>0||!(s.pages>0))return;return go(s,'read',X.readDays)},
  study(s){if(s.zz||s.burn>0)return;
    const x=Math.random(),q=x<X.vidBad?0:x<X.vidBad+X.vidOk?1:2,d=X.vidDays; // quanto impari dipende dal video, quanto dura no: il pulsante lo promette
    s.vid={i:Math.floor(rnd(0,9999)),q,d};return go(s,'study',d)},
  auto(s){s.auto=s.auto?0:1;return 1},
  buzz(s){const c=buzzCost(s);if(s.buzz>=BUZZ||!can(s,c))return;pay(s,c);s.buzz++;return 1},
  mom(s){if(!s.dig||s.med||(!s.debt&&week(s)<3))return;s.dig--;if(s.debt){s.debt=0;s.miss=0}else s.money=Math.max(s.money,billSum(s));log(s,'mom.'+(3-s.dig));return 1}, // via d'uscita: costa dignità, e non ricresce
  again(s){const f=fresh();f.life=s.life+1;f.know=s.know;f.hrk=s.hrk;f.rvs=s.rvs||[];if(f.rvs.length)f.f.review=1;for(const k in s)delete s[k];Object.assign(s,f);log(s,'log.again');return 1}, // fallire insegna: studi più in fretta e ricordi i clienti
  tap(s){if(s.burn>0||!s.f.code||s.zz)return 0;touch(s,.7);const x=tap(s);add(s,'code',x);add(s,'xp',X.tapXp*pace());calm(s,X.hellTap*pace());if(s.f.bug)s.bug+=.02*pace();pass(s,X.codeDay);return x},
  fix(s){if(s.bug>=1&&s.burn<=0&&!s.zz){s.live=1;pass(s,X.fixDay);if(!s.s.err&&Math.random()>X.fixBlind){if(Math.random()<.35){s.bug+=1;return -1}return 0}s.bug=Math.max(0,s.bug-pace());add(s,'xp',.03*pace());return 1}},
  gig(s){const g=gig(s);if(s.code<g.code)return;s.code-=g.code;earn(s,g.pay);add(s,'xp',.12);if(!s.gigs++)log(s,'log.gig1');return 1},
  one(s,k){const c=U1[k].c;if(s.b[k]||!can(s,c))return;pay(s,c);s.b[k]=1;s.live=1;bored(s,-denPts(k)-n(c0(k),'boreFix'));log(s,'log.buy',{i:'@b.'+k+'.n',m:'$'+c.money});if(k==='lap')appear(s,'skill');return 1},
  scrap(s){const m=scrap(s);if(!wall(s)||m<1)return;s.code=0;earn(s,m);if(!s.f.scrap){s.f.scrap=1;log(s,'log.scrap')}return m},
  pc(s,k){const c=pcCost(s,k);if(!c||!can(s,c)||(k==='gpu'&&s.pc.ram<=s.pc.gpu))return;pay(s,c);s.pc[k]++;log(s,'log.pc',{p:'@pc.'+k+'.'+s.pc[k]+'.n'},'good');return 1},
  buy(s,k){const c=cost(B,s,k);if(!can(s,c)||(B[k].max&&n(s.b,k)>=B[k].max))return;pay(s,c);s.live=1;if(k==='book'||k==='course')s.f.pages=1;if(k==='book')s.pages+=X.bookPages+3*n(s.b,k);if(k==='course')s.pages+=X.coursePages*1.12**n(s.b,k);
    note(s,'log.buyn',k,{i:'@b.'+k+'.n'},c.money);s.b[k]=n(s.b,k)+1;return 1},
  make(s,k){const c=cost(P,s,k);if(!can(s,c)||(k==='agent'&&n(s.p,k)>=agMax(s)))return;pay(s,c);s.p[k]=n(s.p,k)+1;add(s,'xp',3);
    if(k==='auto'&&s.odd<6)log(s,'odd.'+(++s.odd),{},'odd');if(k==='agent'&&[1,5,10].includes(s.p.agent))log(s,'log.ag'+s.p.agent);if(k==='office')log(s,'log.office');return 1},
  lib(s,k){const c=cost(LIB,s,k);if(!s.s.lib||!can(s,c))return;pay(s,c);s.lib[k]={v:(s.lib[k]?.v||0)+1,born:s.day};add(s,'xp',6);log(s,s.lib[k].v>1?'log.libup':'log.libnew',{l:'@l.'+k+'.n',v:s.lib[k].v},'good');return 1},
  sub(s,k){if(s.sub[k])delete s.sub[k];else{const f=SUB[k].f;if(s.money<f)return;s.money-=f;s.sub[k]=1}return 1},
  plan(s,i){i=+i;const p=PLANS[i];if(!p||i===s.plan)return;if(i>s.plan){if(s.money<p.f)return;s.money-=p.f}s.plan=i;s.tok=Math.min(s.tok,p.c);log(s,'log.plan',{p:'@plan.'+i+'.n'});return 1},
  debt(s){const m=Math.min(s.debt,Math.floor(s.money));if(!(s.debt&&m>=1))return;s.money-=m;s.debt-=m;if(s.debt<1){s.debt=0;s.miss=0;log(s,'log.debtok',{m:'$'+m},'good')}else log(s,'log.debtpart',{m:'$'+m,d:'$'+s.debt});return 1}, // anche a rate: l'arretrato intero in una volta sola era una trappola
  market(s){const c=market(s);if(!s.s.plug||s.money<c)return;s.money-=c;s.mod++;s.bug+=1.5;s.mk=(s.mk||0)+1;return 1}, // modulo già pronto: valvola di sfogo soldi > moduli
  craft(s,k,q=1){const c=craft[k](s);let i=0;while(i<+q&&can(s,c)&&(k!=='pap'||s.pat-c.pat>=1)){pay(s,c);s[k]++;s.made[k]=n(s.made,k)+1;i++}return i},
  learn(s,k){const q=K[k];if(!open(s,k)||!s.f['k'+k]||!can(s,q.c)||(k==='hello'&&!s.b.lap))return;pay(s,q.c);s.s[k]=1;log(s,k==='hello'?'log.code':'log.learn',{s:'@s.'+k+'.n'});if(k==='hello')s.f.code=1;
    if(k==='reuse')log(s,'log.mod',{},'good');if(k==='prompt')log(s,'log.tok',{},'good');if(k==='sql')log(s,'log.data',{},'good');return 1},
  hit(s,a){const k=s.atk;if(!k)return; // risposta a un attacco informatico contro di te
    if(a==='pay'){if(s.money<k.m)return;s.money-=k.m;log(s,'log.hitpay',{m:'$'+k.m})}
    else if(a==='back'){if(!s.sub.back)return;s.code*=.85;log(s,'log.hitback',{},'good')}
    else{s.code*=.4;s.data*=.7;s.bug+=25;s.pat=Math.max(5,s.pat-10);log(s,'log.hitraw',{},'bad')}
    s.atk=null;return 1},
  you(s,r){s.you=r}, ai(s,r){s.ai=r}, role(s,id,r){const p=s.ppl.find(p=>p.id==id);if(p&&p.role!=='sub')p.role=r},
  find(s){const c=findCost(s);if(s.money<c||s.ppl.length>=n(s.b,'desk'))return;s.money-=c;
    const nm=pick(NAMES.filter(x=>!s.ppl.some(p=>p.n===x)));s.ppl.push({id:s.nid++,n:nm,t:Math.floor(rnd(0,6)),role:'write'});log(s,'log.hire',{n:nm});return 1},
  fire(s,id){const i=s.ppl.findIndex(p=>p.id==id);if(i<0||s.ppl[i].role==='sub')return;log(s,'log.fire',{n:s.ppl[i].n});s.ppl.splice(i,1)},
  hold(s){if(s.job&&!s.job.att)s.job.hold=!s.job.hold},
  decline(s,id){s.offers=s.offers.filter(o=>o.id!=id)},
  remind(s,id){const v=s.inv.find(v=>v.id==id),p=s.s.mail?2:5;if(!v||v.hold||s.pat<p+1||month(s)===7)return;s.pat-=p;v.due=s.day+(v.due-s.day)/2;log(s,'log.remind')},
  piva(s){if(s.piva||!can(s,PIVA))return;pay(s,PIVA);s.piva=s.day||1;s.nextHr=s.day+30;s.nextHit=s.day+rnd(90,140);s.qt=s.day+3*X.month;for(const v of s.inv)if(v.hold){v.hold=0;v.due=s.day+20}log(s,'piva.log',{},'good');return 1},
  word(s,w){const i=s.cv.indexOf(w);if(i>=0)s.cv.splice(i,1);else if(s.cv.length<SLOTS)s.cv.push(w)},
  send(s){const h=s.hr;if(!h||s.con)return;const c='@hr.'+h.k+'.c',w=HR[h.k];s.hr=null;s.nextHr=s.day+rnd(40,70);s.hrk[h.k]=1;
    if(s.cv.includes(w)){s.con={k:h.k,pay:h.pay,end:s.day+h.d};log(s,'cv.yes',{c,w:'@w.'+w},'good')}else{s.pat-=5;log(s,'log.hrno',{c,x:'@hr.'+h.k+'.x'},'bad')}},
  skip(s){s.hr=null;s.nextHr=s.day+rnd(30,50)},
  quit(s){if(s.con)log(s,'log.quit',{c:'@hr.'+s.con.k+'.c'});s.con=null;s.nextHr=s.day+50},
  srl(s,name){if(!canSrl(s)||s.srl)return;s.money-=SRL.money;s.pap-=SRL.pap;s.mod-=SRL.mod;s.srl=Math.floor(s.day);s.company=name;return 1},
};
const srlNow=s=>[Math.max(0,s.money)/SRL.money,s.rep/SRL.rep,s.ppl.length/SRL.ppl,s.done/SRL.done,s.pap/SRL.pap,s.mod/SRL.mod].map(x=>Math.min(1,x));
const canSrl=s=>s.piva&&srlNow(s).every(x=>x>=1);

// a gioco chiuso: recuperi pazienza; AI e licenze vanno avanti a metà, fino a 8 ore e senza superare i tetti
function away(s,sec){
  sec=Math.min(sec,8*3600)*pace();if(!s.auto)return{p:0,c:0,m:0};const p0=s.pat,c0=s.code,m0=s.money;s.pat=Math.min(cap.pat(s),Math.max(s.pat,s.pat+sec*.035));s.slp=Math.min(cap.slp(s),s.slp+sec*.2);s.zz=null;
  const t=s.tok;s.tok=0;const r=rates(s);s.tok=t;add(s,'code',r.code*sec*.5);earn(s,r.lic*sec*.5);
  if(s.ai==='off'||!s.s.prompt)add(s,'tok',tokIn(s)*sec);
  return{p:Math.round(s.pat-p0),c:Math.round(s.code-c0),m:Math.round(s.money-m0)}}

function endMonth(s){
  const now=s.day;s.day=s.mo-X.month-.001;const due=billSum(s),b=due+s.debt;s.day=now; // il conto è quello del mese appena finito, lo stesso scritto in alto
  if(s.money>=b){s.money-=b;log(s,s.debt?'log.debtok':'log.bill',{m:'$'+b});s.debt=0;s.miss=0}
  else if(!s.live)log(s,'log.absent'); // se non hai toccato niente per un mese, il padrone di casa non ti trova
  else if(s.debt&&s.money>=due){s.money-=due;s.debt=Math.round(s.debt*(1+X.late));log(s,'log.part',{m:'$'+due,d:'$'+s.debt},'bad')} // paghi il mese ma non l'arretrato: non è un altro mese saltato, però la mora cresce
  else{s.debt+=due;s.debt=Math.round(s.debt*(1+X.late));s.miss++;if(s.miss>=X.missMax&&s.piva)broke(s)
  else if(s.miss>=X.missMax){s.over={med:s.med?.t||0,d:s.day,done:s.done,dlv:s.dlvT,debt:s.debt};return}else log(s,'log.miss'+Math.min(2,s.miss),{},'bad');if(s.ins){s.ins=0;log(s,'log.inslost',{},'bad')}}
  s.live=0;s.g={};s.grass=0;s.extra=0;s.gigs=Math.floor(s.gigs*.8);
  let u=0;for(const k in s.sub)if(s.money>=SUB[k].f){s.money-=SUB[k].f;u+=SUB[k].f}else{delete s.sub[k];log(s,'log.upbad',{a:'@u.'+k+'.n'},'bad')}
  if(s.plan){const f=PLANS[s.plan].f;if(s.money>=f){s.money-=f;u+=f}else{s.plan=0;s.tok=Math.min(s.tok,PLANS[0].c);log(s,'log.upbad',{a:'@ai.n'},'bad')}}
  if(u)log(s,'log.upkeep',{m:'$'+u});
  if(s.ppl.length){const f=X.fee*s.ppl.length;s.money=Math.max(Math.min(s.money,-300),s.money-f);log(s,'log.fee',{m:'$'+f});
    if(s.money<0){const p=s.ppl.find(p=>p.role!=='sub');if(p){s.ppl.splice(s.ppl.indexOf(p),1);log(s,'log.leave',{n:p.n},'bad')}}}
}
// step = orologio vero, chiamato di continuo. Il calendario va avanti solo durante un'attività o con il tempo automatico acceso.
function step(s,dt){if(s.over)return;drip(s,dt);
  if(s.zz){s.zz.t=n(s.zz,'t')+dt;if(s.zz.k==='den'){const z=s.zz,T=Math.min(X.denTick,X.denShow/z.d);while(s.zz===z&&z.t>=X.anim+T*n(z,'g'))denDay(s)}
    else if(s.zz.t>=X.anim)flow(s,Math.max(0,s.zz.end-s.day)+.001,1)} // un attimo di animazione, poi i giorni passano tutti insieme
  else if(s.auto)flow(s,dt/X.day*pace());if(!s.zz)reveal(s)}
function flow(s,days,inZ){let t=days*X.day;while(t>1e-9&&!s.over&&!(inZ&&!s.zz)){const d=Math.min(.5,t);t-=d;step1(s,d)}}
function step1(s,dt){
  if(s.over)return;const m0=month(s);s.day+=dt/X.day;const mm=month(s),aug=mm===7;if(SEA[mm]!==SEA[m0]&&!s.srl){s.f.sea=1;log(s,'log.sea.'+SEA[mm],{},'amb')}
  
  const r=rates(s);
  for(const k of['code','xp','data'])add(s,k,r[k]*dt);
  s.rep+=r.rep*dt;s.bug=Math.max(0,s.bug+r.bug*dt);s.tok=Math.max(0,Math.min(Math.max(s.tok,cap.tok(s)),s.tok+r.tok*dt));
  const sc=subCap(s);s.subn=sc>s.subn?Math.min(sc,s.subn+(.01+.002*n(s.p,'agent'))*dt):sc;
  if(r.money)earn(s,r.money*dt);
  s.pat=Math.min(cap.pat(s),s.pat+r.pat*dt);
  if(!s.srl){ // energia e ospedale esistono solo finché non sei un'azienda
    s.slp=Math.max(0,Math.min(cap.slp(s),s.slp+r.slp*dt));
    if(s.slp<=0&&!s.zz){if(s.day-s.slT>15)s.slp=50; // se non stai toccando niente, si addormenta da solo
      else{s.falls++;er(s,'fall')}} // crolli: il conto, e i giorni persi
    if(s.ill&&s.zz?.k==='den'){s.ill-=illRest(s)*dt/X.day;if(s.ill<=1e-6)heal(s)} // si guarisce solo riposando, o dal medico
  }else s.zz=null;
  if(s.zz&&s.day>=s.zz.end){const z=s.zz,k=z.k;s.zz=null; // fine attività: il risultato va nel diario
    if(k==='study'){const v=s.vid,x=z.d*X.day*study(s)*[X.vidXBad,X.vidXOk,X.vidXTop][v.q]*(s.con?.3:1)*hellX(s);add(s,'xp',x);if(s.f.code){s.hell=Math.min(100,n(s,'hell')+X.hellVid);if(s.hell>X.hellFrom)s.f.hell=1}s.vl={i:v.i,q:v.q,x};if(s.hell>=100&&!s.inHell){s.inHell=1;log(s,'log.hell',{},'bad')}else log(s,'log.vid',{v:'@@vid.'+['b','o','g'][v.q]+'|'+v.i,x:x.toFixed(1)},['','','good'][v.q]);s.vid=null}
    else if(k==='den'){bored(s,boreStep(s)*z.d);s.f.slept=1;if(z.d>=X.denLong)s.sy.eon=n(s.sy,'eon')+1;note(s,'log.den','den',{})}
    else if(k==='er')s.slp=Math.max(s.slp,55);
    else if(k==='grass'){s.pat=Math.min(cap.pat(s),s.pat+X.grassGain*X.grassLess**s.grass);s.grass=n(s,'grass')+1;log(s,'@@grass',{},'amb')}
    else if(k==='read')note(s,'log.readp','read',{})
    else if(k==='line'||k==='label'){const m=Math.round((s.money-z.m0)*10)/10;note(s,'log.'+k,k,{},Math.max(0,m));if(k==='line')s.f.lined=1;if(k==='label')hurt(s,X.labelSan)}
    const a=snap(s),o={};for(const q in a)o[q]=Math.round((a[q]-z.b[q])*10)/10;s.sy[k]=n(s.sy,k)+1;s.res={k,o,i:s.sy[k]-1,id:s.nid++,d:z.d}} // res: cosa mostrare sulla scena

  if(s.burn>0){s.burn-=dt/X.day;s.pat=Math.max(s.pat,1);if(s.burn<=0){s.burn=0;s.pat=Math.max(s.pat,35);log(s,'log.burnend')}}
  else if(s.pat<=0&&!s.srl){if(s.zz?.k==='er')s.pat=1;else er(s,'mind')} // a zero qualcuno chiama l'ambulanza
  else if(s.pat<=0){s.pat=1;s.burn=25;log(s,'log.burn',{},'bad')}
  const j=s.job;
  if(j&&j.att&&s.day>j.end){s.job=s.queue.shift()||null;s.rep=Math.max(0,s.rep-3);rate(s,j,1,'late');log(s,'log.attbad',{c:'@c.'+j.c+'.n'},'bad')}
  else if(j&&!j.rev&&!j.hold&&!(s.burn>0)){
    const v=Math.min(s.code,j.size-j.got,Math.max(.6,j.size/(j.att?70:X.jobTime))*(s.s.agile?1.4:1)*(s.s.linux?1.15:1)*(1+.12*s.pc.ram)*dt);
    s.code-=v;j.got+=v;j.dry=v<=.001&&j.got<j.size;
    if(j.at.length&&j.got/j.size>=j.at[0]){j.at.shift();j.rev=1+Math.floor(Math.random()*999)}
    else if(j.got>=j.size-.01)finish(s);
  }
  for(const p of s.ppl)if(p.role==='sub'&&s.day>=p.end){const o=p.job;p.role=p.back;delete p.job;log(s,'log.subdone',{n:p.n});review(s,o,rnd(4,9.4))}
  if(aug)for(const v of s.inv)v.due+=dt/X.day;
  for(const v of s.inv.filter(v=>s.day>=v.due)){earn(s,v.amt);log(s,'log.paid',{c:v.c==='idea'?'@@fr|'+v.f:'@c.'+v.c+'.n',m:'$'+v.amt},'good')}
  s.inv=s.inv.filter(v=>s.day<v.due);
  s.offers=s.offers.filter(o=>s.day<o.exp||!s.done);
  if(s.f.offers&&!aug&&s.day>=s.nextOffer){if(!s.done){if(!s.offers.length&&!s.job){const j=pick(JOBS.filter(j=>j.k==='site'&&j.c!=='cousin'));offer(s,j)}}else if(s.offers.length<4)offer(s);s.nextOffer=s.day+rnd(X.offerMin,X.offerMax)*(mm===8?.6:1)}
  if(s.mk>0)s.mk=Math.max(0,s.mk-dt/X.day/4);
  if(s.day>=s.mo){s.mo+=X.month;endMonth(s)}
  if(s.piva&&s.day>=s.qt){s.qt+=3*X.month;const t=Math.round(s.tax*(s.b.acc?.2:.32));s.tax=0;if(t>0){s.money=Math.max(Math.min(s.money,-300),s.money-t);log(s,s.money<0?'log.taxbad':'log.tax',{m:'$'+t},'bad');if(s.money<0)s.pat-=12}}
  if(s.con&&s.day>=s.con.end){log(s,'log.conend',{c:'@hr.'+s.con.k+'.c'});s.con=null;s.nextHr=s.day+rnd(40,70)}
  if(s.f.cv&&!s.hr&&!s.con&&!aug&&s.day>=s.nextHr){s.lastHr=pick(Object.keys(HR).filter(k=>k!==s.lastHr));s.hr={k:s.lastHr,pay:+(rnd(.8,1.3)*(1+s.rep/120)).toFixed(1),d:Math.round(rnd(45,70)),exp:s.day+60}}
  if(s.hr&&s.day>s.hr.exp)act.skip(s);
  if(s.piva&&!s.atk&&s.day>=s.nextHit){s.nextHit=s.day+rnd(130,220);if(Math.random()<.8*(s.s.hyg?.65:1)*(s.s.phish?.6:1)*(s.lib.guard?.5:1)*(s.s.pen?.5:1)){s.atk={i:Math.floor(rnd(0,9999)),m:Math.round(120+s.money*.12)};log(s,'log.hit',{},'bad')}}
  // studio
  if(s.zz?.k==='read'){s.pages=Math.max(0,s.pages-r.xp*dt);if(!s.pages){s.zz=null;log(s,'log.read')}}
  if(!s.obs)s.obs=s.day+rnd(5,8)*X.month;if(s.day>=s.obs){s.obs=0;if(s.pages>12){s.pages*=.6;log(s,'log.obs',{},'bad')}} // invecchiano solo le pagine non lette, mai quello che sai
  const f=s.f;if(s.bug>2)f.bug=1; // conseguenza diretta, non novità
  if(s.done===1&&!f.cous){f.cous=1;log(s,'log.cousin');offer(s,{c:'cousin',r:1,k:'site'})}
  if(s.srl)s.auto=1;
}
// partite salvate con versioni precedenti: toglie quello che non esiste più, senza toccare il resto
const VIA={s:['caf','gas','enT','mb','km'],b:['coffee','energy','oat','antacid'],f:['gas','bcoffee','benergy','uoat','dfurn','dride'],tp:['coffee','gas']};
function migra(s){for(const k of VIA.s)delete s[k];for(const o of['b','f','tp'])for(const k of VIA[o])if(s[o])delete s[o][k];for(const k of VIA.f)if(s.rv)delete s.rv[k];if(VIA.f.includes(s.nw))s.nw='';
  for(const l of[...(s.log||[]),...(s.pend||[])])if(/^rv\./.test(l.k)&&l.v?.t&&!String(l.v.t).includes('|')){l.v.s=Math.max(.5,Math.round(l.v.s)/2);l.v.t+='|'+(l.i||0)} // i vecchi voti in decimi diventano stelle
  if(s.med)s.med=null,s.er=0;s.zz=null;if(!D[s.gig]){s.gig='pizza';s.tr=0}if(s.b.book||s.b.course)s.f.pages=1;return s}
// ---------- LA FILA DEGLI SBLOCCHI: tutto ciò che è nuovo passa da qui, una cosa sola per volta.
// Si passa alla successiva dopo X.gap giorni di gioco, e solo se non ci sono già troppe cose da comprare o imparare in vista.
const ord=(L,all)=>[...L.filter(k=>all.includes(k)),...all.filter(k=>!L.includes(k))];
const allI=()=>ord(RI,[...Object.keys(U1),...Object.keys(B).map(k=>'b:'+k),...Object.keys(PC).map(k=>'c:'+k)]), allK=()=>ord(RK,Object.keys(K).sort((a,b)=>K[a].c.xp-K[b].c.xp));
function queue(s){const f=s.f,q=[],c=(id,ok)=>{if(!f[id])q.push([id,ok])},w=k=>when(s,k);
  const old=id=>s.day-n(s.rv,id)>X.stale, itemsMax=!s.b.lap?1:s.done<3?2:!s.piva?3:5, skMax=!s.s.site?1:!s.s.reuse?2:!s.piva?3:5;
  c('bar',n(s,'rides')>=X.uBar);c('room',s.dlvT>=X.uRoom&&f.bar);c('slp',s.dlvT>=X.uSlp&&f.room);c('study',s.dlvT>=X.uStudy&&f.slp);
  c('pat',s.dlvT>=X.uPat&&f.study);c('grass',f.pat&&s.pat<65);c('ins',s.warn||s.ill||s.dlvT>=X.uIns&&f.study||s.life>0&&f.room);
  c('skill',s.b.lap);c('gig',f.code&&s.code>=8);c('offers',s.b.lap&&s.s.hello&&f.gig&&s.gigs>=1&&s.dlvT>=X.uOffers);c('bz',s.done>=1);c('ai',s.s.site&&s.done>=1);
  c('bills',mIdx(s)>=1&&s.b.lap);c('prod',s.s.reuse);c('auto',s.s.reuse&&(n(s.p,'auto')||s.s.prompt));c('line',s.b.chairf&&s.dlvT>=X.uLine);c('label',f.ai&&s.done>=2);
  c('subs',s.done>=4&&f.bills);c('pap',s.done>=X.uPap&&f.bills);c('piva',f.pap);c('cv',s.piva&&s.done>=X.uCv);c('srl',s.piva&&s.ppl.length>=2&&s.done>=X.uSrl);
  for(const k in D)if(k!=='pizza')c('d'+k,w(D[k].w));
  if(f.room){const tag=k=>k[1]===':'?k.replace(':',''):'u'+k,own=id=>id[0]==='u'?s.b[id.slice(1)]:id[0]==='b'?n(s.b,id.slice(1)):s.pc[id.slice(1)];
    const all=allI();
    if(all.filter(k=>!U1[k]?.out&&f[tag(k)]&&!own(tag(k))&&!old(tag(k))).length<itemsMax)for(const k of all){if(U1[k]?.out)continue;const t=tag(k),K0=k.slice(k[1]===':'?2:0),T=t[0]==='u'?U1:t[0]==='b'?B:PC;if(k==='lap'&&!f.study)continue;c(t,w(T[K0].w)&&rich(s,T===PC?pcCost(s,K0)||{x:1}:cost(T,s,K0)))}}
  if(f.skill){const all=allK();if(all.filter(k=>f['k'+k]&&!s.s[k]&&!old('k'+k)).length<skMax)for(const k of all)c('k'+k,open(s,k))}
  if(f.prod)for(const k in P)c('p'+k,w(P[k].w));if(s.s.lib)for(const k in LIB)c('l'+k,w(LIB[k].w));if(f.subs)for(const k in SUB)c('S'+k,w(SUB[k].w));
  return q}
// l'ultima novità è già stata usata almeno una volta?
const used=(s,id)=>{if(!id||s.s.reuse)return true;const k=id.slice(1),P=id[0];if(P==='u'&&U1[k]?.out)return true;return id==='slp'?!!s.f.slept:id==='study'?s.xm>0:id==='grass'?s.grass>0:id==='line'?!!s.f.lined:id==='ins'?!!s.ins:id==='gig'?s.gigs>0:id==='offers'?s.done>0||!!s.job:
  /^(bar|room|pat|skill|bz|ai|bills|prod|auto|label|subs|pap|piva|cv|srl|srl)$/.test(id)?true:P==='u'?!!s.b[k]:P==='b'?n(s.b,k)>0:P==='c'?s.pc[k]>0:P==='k'?!!s.s[k]:P==='d'?n(s.gl,k)>0:true};
// mostra subito una novità. Passa di qui anche ciò che nasce da un acquisto: il portatile apre le competenze nell'istante in cui lo compri, senza fila
function appear(s,id){if(s.f[id])return;if(id==='skill'){s.f.khello=1;s.rv.khello=s.day}s.f[id]=1;s.rv[id]=s.day;s.nw=id;s.nextRev=s.day+X.gap;return id}
function reveal(s){
  // la roba da portare fuori segue il calendario, non la fila: arriva poco prima della stagione in cui serve, e non fa aspettare il resto
  if(s.f.ins&&!s.srl&&!s.over){const k=Object.keys(U1).find(k=>U1[k].out&&!s.f['u'+k]&&when(s,U1[k].w));if(k&&s.day-n(s.rv,s.nw)>=X.gap){return appear(s,'u'+k)}}
  if(s.day<s.nextRev||s.srl||s.over||!used(s,s.nw)&&s.day<n(s.rv,s.nw)+X.hold)return;const L=queue(s).filter(q=>q[1]),obj=q=>/^[ubc]/.test(q[0])&&where(q[0])==='room';let h=L[0];if(!h)return;if(obj(h)&&s.f.last==='o')h=L.find(q=>!obj(q))||h; // oggetti e competenze si alternano
  s.f.last=obj(h)?'o':'k';const id=appear(s,h[0]);
  if(id==='offers'){log(s,'log.offers');offer(s,{c:'barber',r:2,k:'site'});s.nextOffer=s.day+16}if(id==='cv')log(s,'log.cv');return id}
// in quale scheda si trova la novità
const where=id=>/^(cbike|ubag|uvitc|ujack|utherm|ubottle)$/.test(id)?'work':/^(grass|ins|line|label|ai|pat|slp|study)$/.test(id)?'people':/^(d|gig$|offers$|srl$|piva$)/.test(id)?'work':/^(u|b|c)/.test(id)&&!/^(bar|bz|bills|cv)$/.test(id)?'room':/^(k|bz$|skill$)/.test(id)?'skill':/^(p|l)/.test(id)?'prod':/^(S|bills$|pap$|subs$)/.test(id)?'bills':'';
const goal=s=>s.srl?'end':s.med?'med':s.miss?'debt':s.f.pat&&s.pat<25?'sane':!s.dlvT?'eat':!s.f.room?'gig2':!s.f.skill?(s.slp<X.tired&&s.f.slp?'sleepy':s.f.ins&&!s.ins?'insure':s.f.study?'rent':'gig2'):!s.f.code?(s.f.ins&&!s.ins?'insure':'dream'):wall(s)&&s.done<8?(n(s.b,'post')>=8||s.pc.disk?'disk':'post'):!s.gigs&&!s.done?'gig':!s.done?'client':!s.s.reuse?(s.xp>=cap.xp(s)-1?'full':'reuse'):!s.mod&&!n(s.p,'auto')&&!s.s.plug?'mod':!s.s.prompt?'prompt':!s.piva?(s.f.pap?'piva':'jobs'):!s.ppl.length?'people':s.f.srl?'srl':'srl0';
const deco=s=>Object.keys(U1).filter(k=>U1[k].dec&&s.b[k]).length;
return {denPts,denSpd,denPat,migra,stars,starMul,payOf,gigSan,hellX,vidXp,readXp,appear,allI,allK,deco,pace,reveal,queue,where,flow,denPlan,denMax,denV,boreStep,boreMax,tapSlp,rideSlp,sea,ILL,illOf,illP,illRest,illOut,daySlp,linePay,insPay,speed,hurt,drainX,get DAY(){return X.day},get ML(){return X.month},get FEE(){return X.fee},get BUZZ(){return BUZZ},set BUZZ(x){BUZZ=x},X,F,FV,FXK,LIVE,BASE,compile,ev,dig,apply,when,fx,awake,D,mIdx,week,need,fare,bluffP,buzzCost,study,U1,B,P,PC,pcCost,pcSeen,agMax,wall,scrap,LIB,SUB,PLANS,K,J,BR,C,TR,WORDS,HR,PIVA,SLOTS,SRL,fresh,log,month,cap,cost,can,seen,craft,market,reqOk,open,tap,gig,findCost,qmax,busy,realSize,cut,libAge,libInc,aiEff,aiUse,aiCost,tokIn,aiLvl,subCap,rates,room,fits,start,answer,subcontract,keep,bills,billSum,act,srlNow,canSrl,away,step,goal,n};
};
const G = nuovoG();
if (typeof module !== 'undefined') module.exports = G;
