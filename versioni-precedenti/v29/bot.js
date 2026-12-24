// Giocatore simulato: guarda lo schermo ogni 2 secondi, gioca con criterio ma non perfettamente. Lo usano le prove e l'Officina.
const pr0=G=>k=>G.K[k].c.xp*(G.K[k].b==='ai'?.65:1);
function simula(G,TAP=2,H=12,idle=false){const pr=pr0(G);
 const s=G.fresh(),m={};let t=0,burns=0,pb=0,last=0,fail=0,lowm=0,gaps=[],dark=0,hits=0,pa=null,tabs={};
 const ev=(k,real=1)=>{if(real){if(t-last>480)gaps.push([Math.round(last/60),Math.round((t-last)/60)]);last=t}if(!(k in m))m[k]=+(t/60).toFixed(1)};
 const vai=fine=>{while(t<fine&&t<H*3600&&!s.srl&&!s.over){
  for(let i=0;i<4;i++)G.step(s,.5);t+=2;
  if(s.zz)continue; // sta dormendo, studiando o in coda: guarda e basta
  if(s.over){break}
  if(s.med){G.act.bust(s);continue}
  for(const k of['room','offers','skill','slp','study','bills','prod','pap','cv','code','pat','ins','ddog','wall','bug'])if(s.f[k])ev('#'+k,0);
  if(s.burn>0&&!pb)burns++;pb=s.burn>0;if(s.debt)dark++;if(s.atk&&!pa)hits++;pa=s.atk;
  if(idle&&t%600>60)continue; // presenza: 1 minuto ogni 10
  if(s.debt&&s.money>G.billSum(s)*(G.week(s)<2?.4:1)+8){const k=G.billSum(s)*(G.week(s)<2?.4:1);s.money-=k;G.act.debt(s);s.money+=k} // paga gli arretrati a rate, tenendo da parte il mese
  if(s.debt&&s.miss>=2&&s.money<s.debt)G.act.mom(s);
  // da rider: pedala finché non programma, o quando le bollette incombono
  if(s.f.auto&&!s.auto)G.act.auto(s);
  if(s.ill&&!s.srl){if(s.ins&&G.act.doc(s))continue;if(s.ill>55&&G.act.den(s))continue} // malato: medico se può, altrimenti a letto quando la febbre fa paura
  if(s.f.slp&&!s.srl&&s.slp<46){const P=G.denPlan(s),sh=s.money<G.billSum(s)+s.debt&&s.mo-s.day<P.d;if(P.ok&&(!sh||s.slp<20)){G.act.den(s);continue}} // dorme quando è stanco, ma non se perde la scadenza dell'affitto
  if(s.f.grass&&s.pat<30&&s.grass<4){G.act.grass(s);continue}
  // studia quando non è pressato dalle bollette e ha ancora spazio in testa
  {const du=G.billSum(s)+s.debt,wantXp=s.xp<G.cap.xp(s)-.5&&(!s.s.reuse||s.done%2===0||s.pages>0);s._t=(s._t||0)+1;
   if(s.f.study&&wantXp&&s.pat>30&&!s.job?.rev&&(s.done<4?(s.b.lap||!s.f.room)&&s.money>=du&&(s.f.code?s._t%4===0:1):s.money>=du*(G.week(s)+1)/4*.9&&s._t%(s.auto?6:4)===0)){if(s.pages>0){G.act.read(s);continue}if((s.hell||0)<60){G.act.study(s);continue}}}
  const due=G.billSum(s)+s.debt,slp=!s.srl&&!!s.zz,ride=!s.f.code||(s.money<due*1.05&&(s.done<4||G.week(s)>=1||s.miss))||(s.done<1&&s.code>=G.cap.code(s));let best=null;
    const gv=k=>G.fare(s,k)/Math.ceil(G.need(s,k)/G.speed(s,k))*(1+.05*Math.min(0,G.gigSan(s,k)))+(s.pat<35?.5*Math.max(0,G.gigSan(s,k)):0);
  for(const k in G.D)if((k==='pizza'||s.f['d'+k])&&(!best||gv(k)>gv(best)*(s.gig===best?1.1:1)))best=k;if(best!==s.gig&&s.tr<G.need(s,s.gig)*.5)G.act.gigsel(s,best);
  if(ride&&!slp)for(let c=0;c<TAP*2;c++)G.act.ride(s)
  if(s.f.bz&&s.buzz<8&&s.xp>G.buzzCost(s).xp*2.2)G.act.buzz(s);
  if(s.atk)G.act.hit(s,s.sub.back?'back':s.money>s.atk.m*4?'pay':'raw');
  const keepc0=s._k;
  if(!ride&&!slp&&s.f.code)for(let c=0;c<TAP*2;c++)if(s.code<G.cap.code(s)||s.hell>20)G.act.tap(s);
  if(G.wall(s)&&s.code>=G.cap.code(s)-1&&s.money<200)G.act.scrap(s);
  if(!keepc0&&s.code>=G.cap.code(s)*.95&&s.code<900)G.act.gig(s);
  if(!s.job&&s.code>=G.gig(s).code&&(s.done<6||s.money<60||!s.offers.some(o=>G.fits(s,o))))G.act.gig(s);
  if(s.job&&s.job.rev)G.answer(s,s.s.con?'extra':s.pat>60?'do':'no');
  const inv=!s.piva||s.done<G.SRL.done-10||s.ppl.length<3?['agent','auto','plug'].find(k=>s.f['p'+k]&&G.n(s.p,k)<({agent:Math.min(12,G.agMax(s)),auto:4,plug:4})[k]):0, ic=inv?G.cost(G.P,s,inv):{mod:0,code:0};
  const keepc=inv&&s.mod>=ic.mod&&s.code<ic.code&&s.money>(s.piva?150:60)&&ic.code<G.cap.code(s)&&s.f.pap;
  s._k=keepc;
  if(s.job&&!!s.job.hold!==!!keepc)G.act.hold(s);
  while(s.s.plug&&s.mod<Math.max(ic.mod,20)&&s.money>1500+s.tax*.32&&s.piva&&G.market(s)<130&&G.act.market(s));
  if(s.offers.length&&s.pat>35&&!keepc){const o=s.offers.filter(o=>G.fits(s,o)&&o.mod<=s.mod-(o.mod?ic.mod:0)&&(o.c!=='idea'||(s.done<6&&!s.job)||Math.random()<.002)&&(!o.k||s.s[o.k]||(s.done<14&&G.bluffP(s,o)>.35)||Math.random()<.01)).sort((a,b)=>b.pay-a.pay)[0];if(o&&(G.busy(s)<G.qmax(s)||o.att))G.start(s,o.id,s.know[o.c]?G.C[o.c].p:[2,2,1])}
  if(s.s.sub&&s.offers.length>1){const o=s.offers.find(o=>o.k&&!o.att);o&&G.subcontract(s,o.id)}
  const fin=s.piva&&s.done>=G.SRL.done-10&&s.ppl.length>=3;
  const av=Object.keys(G.K).filter(k=>G.open(s,k)&&s.f['k'+k]).sort((a,b)=>pr(a)-pr(b))[0];let wm=0;
  if(av){const c=G.K[av].c;wm=fin?0:c.mod||0;if(!(fin&&c.mod)&&G.act.learn(s,av))ev('s.'+av)}
  const nxt=Object.keys(G.K).filter(k=>!s.s[k]&&G.reqOk(s,k)&&(!G.K[k].piva||s.piva)).sort((a,b)=>pr(a)-pr(b))[0];
  const hold=s.piva?s.tax*.32+G.FEE*s.ppl.length*1.2+G.billSum(s):(G.billSum(s)+s.debt)*(s.b.lap||G.week(s)>=2?1:0), sav=(s.f.pap&&!s.piva&&s.money>300)||fin;
  if(!sav&&s.f.skill&&nxt&&s.money-hold>G.cost(G.B,s,s.b.book>=7?'course':'book').money&&G.K[nxt].c.xp>G.cap.xp(s)-3){const k=s.b.book>=7?'course':'book';if(G.act.buy(s,k))ev(k+s.b[k])}
  if(nxt&&G.K[nxt].c.data>G.cap.data(s)&&s.s.sql&&G.act.make(s,'sheetp'))ev('sheetp');
  
  if(s.s.reuse){const need=Math.max(wm,ic.mod,fin?G.SRL.mod:14,s.s.lib?20:0);if(s.mod<need&&s.code>=130&&!keepc)G.act.craft(s,'mod')}
  if(s.f.pap&&!s.piva){if(s.pap<G.PIVA.pap&&s.pat>45)G.act.craft(s,'pap');if(G.act.piva(s))ev('PIVA')}
  else if(s.piva&&s.pap<G.SRL.pap&&s.pat>(fin?50:88))G.act.craft(s,'pap');
  if(s.f.ins&&!s.ins&&!s.srl&&s.b.lap&&s.money-hold*.3>G.X.insJoin+G.insPay(s)&&G.act.insure(s))ev('ins');
  if(!sav&&s.f.room){for(const k in G.U1)if(k!=='alarm'&&!(G.U1[k].out&&!s.b.lap)&&!(k==='cat'&&s.money<300)&&!(!s.b.lap&&s.b.tbl&&k!=='lap')&&!s.b[k]&&!(k==='bag'&&s.done>3)&&G.seen(s,G.U1,k,'u')&&s.money-hold>G.U1[k].c.money&&G.act.one(s,k))ev(k);
    for(const k in G.PC){const c=G.pcCost(s,k);if(k==='bike'&&(s.done>2&&(TAP>1||s.pc.bike>2)||s.b.tbl&&!s.b.lap&&s.pc.bike))continue;if(c&&G.pcSeen(s,k)&&(!c.mod||s.mod>=c.mod)&&s.money-hold>c.money*1.05&&G.act.pc(s,k))ev(k+s.pc[k])}
    for(const k of['post','desk']){if(k==='post'&&(s.b.post>7)||k==='desk'&&s.ppl.length<(s.b.desk||0))continue;const c=G.cost(G.B,s,k);if(G.seen(s,G.B,k,'b')&&s.money-hold>c.money*(k==='post'?1.1:1)&&G.act.buy(s,k))ev(k+s.b[k])}}
  if(s.f.subs){for(const k in G.SUB)if(!s.sub[k]&&s.f['S'+k]&&G.when(s,G.SUB[k].w)&&!s.lib[k]&&s.money-hold>G.SUB[k].f*6)G.act.sub(s,k);for(const k in s.sub)if(s.lib[k])G.act.sub(s,k);
    if(s.s.prompt&&s.plan<4&&s.tok<8&&G.aiCost(s)>G.tokIn(s)&&s.money-hold>G.PLANS[s.plan+1].f*3&&G.act.plan(s,s.plan+1))ev('piano'+s.plan)}
  if(s.s.del&&s.money-hold>G.findCost(s)&&G.act.find(s))ev('ppl'+s.ppl.length);
  if(s.s.lib)for(const k in G.LIB)if(s.f['l'+k]&&(!s.lib[k]||(s.s.lic&&G.libAge(s,k)<.5))&&!fin&&G.act.lib(s,k))ev('lib.'+k);
  s._p=0;if(!fin)for(const k in G.P)if(s.f['p'+k]&&G.n(s.p,k)<({auto:5,plug:10,sheetp:3,oss:6,agent:Math.min(20,G.agMax(s)),office:2,saas:4})[k]){const c=G.cost(G.P,s,k);if(s.code>=c.code&&s.mod>=c.mod+(k===inv?0:wm*.6)&&G.act.make(s,k))ev('p.'+k+s.p[k])}
  s.ppl.forEach((p,i)=>G.act.role(s,p.id,s.bug>25&&i==1?'debug':'write'));
  if(s.pat<35)s._r=1;if(s.pat>72)s._r=0;
  G.act.you(s,s.bug>30&&s.s.err?'debug':'pair');
  if(s.hr&&!s.con&&s.pat>50&&s.money<1500){s.cv=[Math.random()<.6?G.HR[s.hr.k]:'x'];G.act.send(s)}
  if(G.canSrl(s)){G.act.srl(s,'x');ev('SRL')}
 }};
 return{vai,s,m,stato:()=>({t,burns,gaps,hits,dark,s,m})}
}
if(typeof module!=='undefined')module.exports=simula;
