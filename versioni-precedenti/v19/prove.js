// PROVE AUTOMATICHE del gioco. Girano nell'Officina (scheda Prove) e prima di ogni aggiornamento.
// Quando si corregge un bug si aggiunge qui una prova nel gruppo "Regressioni", con la data: così non torna.
const PROVE=(()=>{
const ok=(c,m)=>{if(!c)throw Error(m||'condizione falsa')}, eq=(a,b,m)=>ok(a===b,`${m||'valore'}: atteso ${JSON.stringify(b)}, trovato ${JSON.stringify(a)}`), near=(a,b,t,m)=>ok(Math.abs(a-b)<=t,`${m||'valore'}: atteso circa ${b}, trovato ${a}`);
const lancia=(f,m)=>{let e=0;try{f()}catch{e=1}ok(e,m)};
// caso ripetibile: stesso seme, stessa partita
const seme=(n,f)=>{const r=Math.random;let a=n*7919+1;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};try{return f()}finally{Math.random=r}};
const ordina=l=>{const k=x=>{const m=x.slice(x.lastIndexOf('.')+1).match(/^(\d*)(.*)$/);return[m[1]?+m[1]:Infinity,m[2]]};return[...l].sort((a,b)=>{const x=k(a),y=k(b);return x[0]!==y[0]?x[0]-y[0]:x[1]<y[1]?-1:x[1]>y[1]?1:0})}; // 2 prima di 10; le righe aggiunte in ordine di arrivo
const ROTTO=/undefined|NaN|\[object|\{\w+\}|\b(?:ui|log|hr|work|room|bill|goal|role|you|act|stay|tip|trip|later|say|gig|ins|er|plan|sub|vid|over|intro|mom|res|tab|need)\.[a-z]\w*(?:\.\w+)?\b/;
const finisci=(g,s,max=400)=>{for(let i=0;i<max&&s.zz;i++)g.step(s,.05);ok(!s.zz,'l\'attività non finisce mai')};
const pronto=(g,x={})=>{const s=g.fresh();for(const k of['bar','room','slp','study','pat','ddog','dgroc','line','ins','grass'])s.f[k]=1;s.nextRev=1e9;s.erT=1e9;return Object.assign(s,{slp:80,pat:80,money:200,dlvT:40},x)};
const sano=(g,s,q)=>{for(const k of['day','money','slp','pat','xp','code','bug','rep','gas','caf','tok','data','mod','pages','tax'])ok(Number.isFinite(s[k]),`${q}: ${k} non è un numero`);ok(s.slp>=0&&s.slp<=g.cap.slp(s)+1,`${q}: sonno fuori scala (${s.slp})`);ok(s.pat<=g.cap.pat(s)+1,`${q}: sanità oltre il massimo`);ok(s.code>=-.01&&s.bug>=0&&s.gas>=0&&s.caf>=0,`${q}: valore sotto zero`)};
// env: {nuovoG, simula, TESTI, cfg, render, src}
function lista(E){const L=[];let gr='';const G0=()=>E.nuovoG(),T=E.TESTI,P=(n,f)=>L.push({g:gr,n,f});
 const GU=()=>{const g=G0();g.apply(JSON.parse(JSON.stringify(E.cfg||{})));return g};
 gr='Formule';
 P('Precedenze, potenze e parentesi',()=>{const g=G0(),c=(x,v={})=>g.compile(x,Object.keys(v))(v);eq(c('2+3*4^2'),50);eq(c('(1+2)*3'),9);eq(c('2^3^2'),512);eq(c('10-3-2'),5);eq(c('min(4,max(1,2))'),2);eq(c('a*-2',{a:3}),-6)});
 P('Una formula sbagliata viene rifiutata',()=>{const g=G0();for(const x of['b +','foo(1)','b * * 2','pippo','(b','constructor(1)','b b',''])lancia(()=>g.compile(x,['b']),`accettata: "${x}"`)});
 P('Divisione per zero: il gioco non si rompe',()=>{const g=G0();eq(g.apply({n:{'F.fare':'p/0'}}).length,0);eq(g.fare(pronto(g),'pizza'),0)});
 P('Ogni giro è più lungo e meglio pagato del precedente',()=>{const g=G0(),s=pronto(g);for(const k in g.D){let a=0,b=0;for(let i=0;i<60;i++){s.g[k]=i;const n=g.need(s,k),f=g.fare(s,k);ok(n>=a&&f>=b-1e-9,`${k}, giro ${i}`);a=n;b=f}}});
 P('Ogni acquisto ripetuto costa più del precedente',()=>{const g=G0(),s=pronto(g);for(const[t,o,q]of[[g.B,'b','oggetti'],[g.P,'p','prodotti']])for(const k in t){let old=null;for(let i=0;i<12;i++){s[o][k]=i;s.mb[k]=i;const c=g.cost(t,s,k);if(old)for(const r in c)ok(c[r]>old[r],`${q}, ${k}: la copia ${i+1} costa ${c[r]}, la precedente ${old[r]}`);old=c}}});
 gr='Tempo';
 P('Se non tocchi niente, il calendario è fermo',()=>{const g=G0(),s=pronto(g,{day:10});for(let i=0;i<600;i++)g.step(s,.1);eq(s.day,10,'giorno')});
 P('Un tocco costa i giorni previsti',()=>{const g=G0(),s=pronto(g);g.act.ride(s);near(s.day,g.X.tapDay,1e-6)});
 P('Il ritmo ×2 raddoppia strada e tempo insieme',()=>{const a=G0(),b=G0();b.apply({n:{'X.pace':2}});const x=pronto(a),y=pronto(b);near(b.speed(y),2*a.speed(x),1e-9);a.act.ride(x);b.act.ride(y);near(y.day,2*x.day,1e-6)});
 P('Durante un\'attività non se ne può avviare un\'altra',()=>{const g=G0(),s=pronto(g);g.act.den(s);eq(g.act.study(s),undefined);const d=s.day;g.act.ride(s);eq(s.day,d);finisci(g,s)});
 gr='Numeri mostrati';
 P('Sonno scritto sul pulsante = sonno tolto',()=>{const g=G0();for(const k of['pizza','dog','groc'])for(const caf of[0,40]){const s=pronto(g,{caf,gig:k,dlvT:100}),a=s.slp,v=g.tapSlp(s,g.D[k].slp);g.act.ride(s);near(a-s.slp,v,.02,k)}});
 P('Tutorial e coda: sonno e soldi come annunciati',()=>{const g=G0();let s=pronto(g,{day:1}),a=s.slp;const v=g.daySlp(s,g.X.lineDays),m=g.linePay(s,'line'),m0=s.money;s.b.chairf=1;g.act.line(s);finisci(g,s);near(a-s.slp,v,.2,'sonno');near(s.money-m0,m,.2,'soldi');s=pronto(g);a=s.slp;g.act.study(s);const w=g.daySlp(s,s.zz.d);finisci(g,s);near(a-s.slp,w,.2,'sonno del tutorial')});
 P('La tana restituisce quello che promette, e di fila rende meno',()=>{const g=G0(),s=pronto(g,{slp:20,pat:20}),d=g.denGain(s);g.act.den(s);finisci(g,s);near(s.slp-20,d.slp,.6,'sonno');ok(s.pat-20>=d.pat-.5,'sanità');ok(g.denGain(s).slp<d.slp,'il secondo riposo non rende meno');s.day+=g.X.denFresh+1;eq(g.denGain(s).slp,d.slp,'dopo qualche giorno fuori')});
 P('Una stanza più comoda migliora il riposo',()=>{const g=G0(),s=pronto(g),a=g.denGain(s);for(const k in g.U1)if(g.U1[k].dec)s.b[k]=1;const b=g.denGain(s);ok(b.slp>a.slp&&b.pat>a.pat)});
 P('Un giro paga quanto scritto',()=>{const g=G0(),s=pronto(g,{day:1}),f=g.fare(s,'pizza'),m=s.money;for(let i=0;i<200&&s.money===m;i++)g.act.ride(s);near(s.money-m,f,.3)});
 gr='Bollette e ospedale';
 const mese=(g,s)=>{s.day=s.mo-.01;s.live=1;g.flow(s,.05)};
 P('A fine mese si paga esattamente quanto era scritto',()=>{const g=G0(),s=pronto(g,{money:500}),b=g.billSum(s);mese(g,s);near(s.money,500-b,.5);eq(s.miss,0)});
 P('Tre mesi senza pagare: bancarotta, non prima',()=>{const g=G0(),s=pronto(g,{money:0});for(let i=1;i<=3;i++){ok(!s.over,'troppo presto');s.money=0;mese(g,s);if(i<3)eq(s.miss,i)}ok(s.over)});
 P('Primo malore: solo un avviso. Secondo: il conto',()=>{const g=G0(),s=pronto(g,{slp:.01});g.act.ride(s);ok(s.warn&&!s.med,'avviso');finisci(g,s);s.slp=.01;g.act.ride(s);ok(s.med&&s.er>1e5,'conto');ok(!g.act.mom(s),'la madre non può pagare l\'ospedale')});
 P('Con l\'assicurazione si paga solo la franchigia',()=>{const g=G0(),s=pronto(g,{money:300});g.act.insure(s);ok(s.ins);const p=g.insPay(s);s.slp=.01;g.act.ride(s);ok(!s.med);eq(s.extra,g.X.insDed);ok(g.insPay(s)>=p,'il prezzo non sale')});
 P('Se salti un mese perdi l\'assicurazione',()=>{const g=G0(),s=pronto(g,{money:300});g.act.insure(s);s.money=0;mese(g,s);ok(!s.ins)});
 gr='Lavori';
 P('Un lavoro accettato si finisce e viene pagato',()=>seme(3,()=>{const g=G0(),s=pronto(g,{money:0,slp:100});Object.assign(s.b,{lap:1,tbl:1,chairf:1});s.s.hello=s.s.site=s.f.code=1;s.offers=[{id:1,c:'gym',r:1,k:'site',size:40,pay:50,mod:0,data:0,exp:1e9}];ok(g.start(s,1,[2,2,1]));for(let i=0;i<1500&&s.job;i++){s.slp=80;if(s.job.rev)g.answer(s,'do');g.act.tap(s)}ok(!s.job,'il lavoro non finisce');eq(s.done,1)}));
 P('Dire sì a una modifica toglie sanità',()=>{const g=G0(),s=pronto(g);s.job={c:'gym',r:1,k:'site',size:40,base:40,got:10,sat:0,at:[],rev:1,pay:50,alloc:[2,2,1]};const p=s.pat;g.answer(s,'do');ok(s.pat<p)});
 gr='Sblocchi';
 P('Chi comincia vede un solo lavoretto e nient\'altro',()=>{const g=G0(),s=g.fresh();eq(g.queue(s).filter(x=>x[1]).length,0);eq(Object.keys(s.f).length,0)});
 P('Mai due novità insieme in una partita vera',()=>seme(5,()=>{const g=G0(),b=E.simula(g,2,2);b.vai(5400);const v=Object.entries(b.s.rv).filter(([k])=>k!=='khello').sort((x,y)=>x[1]-y[1]);ok(v.length>12,'troppo poche novità');for(let i=1;i<v.length;i++)ok(v[i][1]-v[i-1][1]>=g.X.gap-.01,`${v[i-1][0]} e ${v[i][0]} a ${(v[i][1]-v[i-1][1]).toFixed(1)} giorni`)}));
 P('Condizioni e competenze esistono e non girano in tondo',()=>{const g=GU(),w=[g.D,g.U1,g.B,g.PC,g.P,g.LIB,g.SUB];for(const t of w)for(const k in t){const c=t[k].w||{};for(const x of c.has||[])ok(g.U1[x],`${k} chiede l'oggetto ${x}, che non esiste`);for(const x of[...(c.sk||[]),...(c.any||[])])ok(g.K[x],`${k} chiede la competenza ${x}, che non esiste`);for(const x in c.own||{})ok(g.B[x],`${k} chiede ${x}, che non esiste`);for(const x in c.pc||{})ok(g.PC[x],`${k} chiede ${x}`)}
  const vis=(k,st)=>{ok(!st.includes(k),'giro senza uscita: '+[...st,k].join(' → '));for(const q of g.K[k].q){ok(g.K[q],`${k} chiede ${q}, che non esiste`);vis(q,[...st,k])}};for(const k in g.K)vis(k,[])});
 gr='Testi';
 P('Ogni cosa ha nome e descrizione',()=>{const g=GU(),t=k=>(E.cfg?.t?.[k]??T[k]);const m=[];const q=(p,o,x)=>{for(const k in o)for(const y of x)if(!t(`${p}.${k}.${y}`))m.push(`${p}.${k}.${y}`)};q('d',g.D,['n','d']);q('b',g.U1,['n','d']);q('b',g.B,['n','d']);q('s',g.K,['n','d']);q('p',g.P,['n','d']);q('l',g.LIB,['n','d']);q('u',g.SUB,['n','d']);q('c',g.C,['n']);ok(!m.length,'mancano: '+m.join(', '))});
 P('Ogni testo usato dal codice esiste',()=>{const src=E.nuovoG.toString()+(E.src||''),m=new Set();for(const x of src.matchAll(/(?:\bT|\bt)\('([a-z]+\.[\w.]+)'[,)]|(?:log|note)\(s,'([\w.]+)'(?=[,)])/g)){const k=x[1]||x[2];if(T[k]===undefined)m.add(k)}ok(!m.size,'mancano: '+[...m].join(', '))});
 P('Niente testi vuoti o con virgolette rotte',()=>{for(const k in T){ok(T[k].trim()||/^tip\.\w+\.t$/.test(k),k+' è vuoto');ok((T[k].match(/“/g)||[]).length===(T[k].match(/”/g)||[]).length,k+': virgolette spaiate')}});
 gr='Partite intere';
 for(const n of[1,2])P(`Partita ${n}: dall'inizio alla SRL senza valori assurdi`,()=>seme(n+10,()=>{const g=G0(),b=E.simula(g,2,12);for(let t=300;t<=43200&&!b.s.srl&&!b.s.over;t+=300){b.vai(t);sano(g,b.s,`minuto ${t/60}`)}ok(b.s.srl||b.s.over,'dopo 12 ore non è finita')}));
 P('I tempi delle tappe restano quelli voluti',()=>{const lim={lap:[4,30],'s.hello':[5,35],'s.site':[7,50],PIVA:[30,180],SRL:[150,720]},R=[1,2,3].map(n=>seme(n+20,()=>{const b=E.simula(G0(),2,12);b.vai(1e9);return b.m}));for(const k in lim){const v=R.map(m=>m[k]??1e4).sort((a,b)=>a-b)[1];ok(v>=lim[k][0]&&v<=lim[k][1],`${k} a ${v} minuti, dovrebbe stare fra ${lim[k].join(' e ')}`)}});
 P('Una partita salvata e ricaricata continua uguale',()=>{const g=G0(),b=seme(7,()=>{const b=E.simula(g,2,1);b.vai(1500);return b});const a=JSON.parse(JSON.stringify(b.s)),c=JSON.parse(JSON.stringify(b.s));a.zz=c.zz=null;const go=s=>seme(8,()=>{for(let i=0;i<80;i++)g.act.ride(s);return JSON.stringify([s.day,s.money,s.slp])});eq(go(c),go(a))});
 if(E.render)P('Tutte le schede si disegnano, in ogni fase',()=>{for(const m of[1,4,12,30,70,150,260])seme(m,()=>{const g=E.G,b=E.simula(g,2,12);b.vai(m*60);b.s.zz=null;for(const[k,h]of E.render(b.s)){const x=h.replace(/<[^>]*>/g,' '),e=x.match(ROTTO);ok(!e,`minuto ${m}, ${k}: "${x.slice(Math.max(0,(e?.index||0)-30),(e?.index||0)+40).trim()}"`)}})});
 gr='Regressioni';
 P('23 dic: le righe di un elenco stanno nello stesso ordine in Officina e nel gioco (2 prima di 10)',()=>eq(ordina(['dlv.10','dlv.2','dlv.zb','dlv.1','dlv.za']).join(),'dlv.1,dlv.2,dlv.10,dlv.za,dlv.zb'));
 P('23 dic: il primo affitto non aumenta di nascosto nell\'istante in cui scade',()=>{const g=G0(),s=pronto(g,{money:500,day:0});const b=g.billSum(s);mese(g,s);near(500-s.money,b,.5)});
 P('23 dic: saldando un arretrato il diario dice quanto',()=>{const g=G0(),s=pronto(g,{debt:50,miss:1,money:90});g.act.debt(s);const l=[...s.log,...(s.pend||[])].find(x=>x.k==='log.debtok');eq(l?.v?.m,'$50')});
 P('23 dic: una formula rotta non blocca il gioco',()=>{const g=G0(),e=g.apply({n:{'F.need':'b * *','X.day':5}});eq(e.length,1);eq(g.X.day,5);ok(g.need(pronto(g),'pizza')>0);g.apply({});eq(g.X.day,g.BASE.X.day)});
 P('23 dic: comprare il portatile apre subito le competenze, senza fila',()=>{const g=G0(),s=pronto(g,{money:500,xm:0,nextRev:1e9});s.b.chairf=s.b.tbl=1;delete s.b.lap;s.f.skill=0;ok(g.act.one(s,'lap'),'non si compra');ok(s.f.skill&&s.f.khello&&s.nw==='skill','la spiegazione resta in fila')});
 P('23 dic: a fine partita il diario non torna a parlare del primo lavoretto',()=>{const g=G0(),s=pronto(g,{done:40,gigs:0,xm:500});s.f.skill=s.f.code=1;ok(g.goal(s)!=='gig')});
 if(E.sposta)P('23 dic: spostare due volte la stessa riga la porta avanti di due posti',()=>{let l=['a','b','c','d'],i=3;for(let q=0;q<2;q++)[l,i]=E.sposta(l,i,-1);eq(l.join(''),'adbc');eq(i,1)});
 const c=E.cfg,mod=c&&(Object.keys(c.n||{}).length+Object.keys(c.t||{}).length+Object.keys(c.add?.D||{}).length+Object.keys(c.add?.U1||{}).length);
 if(mod){gr='Le tue modifiche';
 P('Il gioco le capisce tutte',()=>{const e=G0().apply(JSON.parse(JSON.stringify(c)));ok(!e.length,e.join('; '))});
 P('Nessun testo ha perso una parola fra graffe',()=>{const m=[];for(const k in c.t)if(c.t[k]&&T[k]){const a=(T[k].match(/\{\w+\}/g)||[]),b=c.t[k].match(/\{\w+\}/g)||[];for(const x of a)if(!b.includes(x))m.push(`${k} non ha più ${x}`);for(const x of b)if(!a.includes(x))m.push(`${k}: ${x} non viene riempito`)}ok(!m.length,m.join('; '))});
 P('Con i tuoi valori si arriva almeno al primo cliente',()=>{let k=0;for(const n of[1,2,3])seme(n,()=>{const b=E.simula(GU(),2,3);b.vai(10800);sano(b.G||GU(),b.s,'partita '+n);if(b.s.done>=1)k++});ok(k>=2,`solo ${k} partite su 3 arrivano al primo cliente in 3 ore`)})}
 return L}
async function esegui(E,vedi){const L=lista(E),R=[];for(const t of L){const a=Date.now();let e='';try{t.f()}catch(x){e=x.message||String(x)}R.push({g:t.g,n:t.n,ok:!e,e,ms:Date.now()-a});vedi?.(R,L.length);await new Promise(r=>setTimeout(r))}return R}
return{esegui,lista,ordina,seme}})();
if(typeof module!=='undefined')module.exports=PROVE;
