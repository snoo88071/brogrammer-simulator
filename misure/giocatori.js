// giocatore bravo: mette da parte l'affitto, poi compra il portatile e studia tutto il tempo che resta
const path=require('path');const d=path.resolve(process.argv[2]),fs=require('fs');const {nuovoG}=new Function(fs.readFileSync(d+'/motore.js','utf8')+';return{nuovoG}')();
function gioca(cfg,h=0,ins=1,th=30){let ills=0,how='';const g=nuovoG();if(cfg)cfg(g);const s=g.fresh(),T={};let mo=s.mo,row=[],miss=0,L=null;
 const due=()=>g.billSum(s)+s.debt;
 for(let i=0;i<9e5&&s.day<45*30&&!s.over&&!s.s.site;i++){
  for(const k of['lap'])if(s.b[k]&&!T[k])T[k]=s.day;if(s.s.hello&&!T.hello)T.hello=s.day;
  if(s.mo!==mo){row.push(`m${row.length+1} conto ${L} tasca ${s.money|0} deb ${s.debt|0} san ${s.pat|0} en ${s.slp|0} xp ${s.xp.toFixed(1)}`);if(s.debt)miss++;mo=s.mo}L=due()|0;
  if(s.zz||s.med){g.step(s,.1);if(s.med){how=s.med.k;break}continue}
  if(ins&&s.f.ins&&!s.ins&&s.b.lap&&s.money>=g.billSum(s)+s.debt+60)g.act.insure(s);if(s.ill>=th){if(s.ins&&g.act.doc(s))continue;if(g.act.den(s))continue}
  if(s.debt&&s.money>g.billSum(s)*(s.mo-s.day<25?1:.3)+5){const k=g.billSum(s)*(s.mo-s.day<25?1:.3);s.money-=k;g.act.debt(s);s.money+=k}
  const left=s.mo-s.day,D=due(),ok=s.money>=D;
  for(const k of['hello','nomis','site'])if(s.f['k'+k]||g.reqOk(s,k))g.act.learn(s,k);
  if(h&&Math.random()<h*(.006)){const r=Math.random();if(r<.4&&s.f.study){g.act.study(s);continue}if(r<.6&&s.f.slp&&g.denPlan(s).ok){g.act.den(s);continue}if(r<.9){const k=Object.keys(g.U1).find(k=>!s.b[k]&&s.money>=g.U1[k].c.money&&g.seen(s,g.U1,k,'u')&&k!=='lap');if(k)g.act.one(s,k)}}
  if(s.f.slp&&s.slp<46&&g.denPlan(s).ok&&(ok||left>g.denPlan(s).d+2||s.slp<12)){g.act.den(s);continue}
  const spare=s.money-(left<26||s.money>D+30?D:0),want=['chairf','tbl','lap'].find(k=>!s.b[k]);
  if(want&&s.f.room!==0&&spare>=g.U1[want].c.money){if(g.act.one(s,want))continue}
  if(!want&&!s.b.mat&&spare>=42&&g.act.one(s,'mat'))continue;
  if(s.xp>=g.cap.xp(s)-.5&&spare>=g.cost(g.B,s,'book').money)g.act.buy(s,'book');
  if(ok&&s.f.study&&s.xp<g.cap.xp(s)-.2&&(s.b.lap||!want||s.money<D+g.U1[want].c.money*.3&&0||s.b.lap)&&s.pat>28){
   if(s.pages>0){g.act.read(s);continue}if((s.hell||0)<=40){g.act.study(s);continue}for(let q=0;q<4;q++)g.act.tap(s);continue}
  let b='pizza';if(s.pat<30&&s.dlvT>=19)b='dog';else if(s.dlvT>=48&&g.fare(s,'groc')/g.need(s,'groc')/1.25>g.fare(s,'pizza')/g.need(s,'pizza'))b='groc';
  if(s.gig!==b&&s.tr<g.need(s,s.gig)*.4)g.act.gigsel(s,b);g.act.ride(s);g.step(s,.05)}
 return{site:s.s.site?s.day/45:null,ills:s.ills||0,how,over:!!s.over,med:!!s.med,miss,lap:T.lap/45,hello:T.hello/45,mom:3-s.dig,row,money:s.money,due:due()}}
module.exports=gioca;
for(const[n,h,i,t]of[['bravo assicurato',0,1,30],['bravo senza polizza, riposa subito',0,0,30],['riposa tardi (80)',0,0,80],['distratto, riposa tardi',1,0,80],['ignora la febbre',0,0,999],['ignora ma assicurato',.5,1,999]]){const N=40,R=[];for(let q=0;q<N;q++)R.push(gioca(null,h,i,t));const ok=R.filter(r=>r.site),md=a=>a.sort((x,y)=>x-y)[a.length>>1],c={};R.forEach(r=>{if(r.how)c[r.how]=(c[r.how]||0)+1});console.log(n.padEnd(38),'sito',ok.length+'/'+N,'mese',ok.length?md(ok.map(r=>r.site)).toFixed(1):'-','sfrattati',R.filter(r=>r.over).length,'ospedale',JSON.stringify(c),'malattie',(R.reduce((a,r)=>a+r.ills,0)/N).toFixed(1))}