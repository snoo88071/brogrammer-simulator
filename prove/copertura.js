// Quanto del motore viene davvero eseguito dalle prove. Uso: node copertura.js [cartella] [soloMirate]
const fs=require('fs'),path=require('path'),vm=require('vm'),ins=require('inspector');const D=path.resolve(process.argv[2]||__dirname+'/../gioco')+'/',mir=process.argv[3];
const src=fs.readFileSync(D+'motore.js','utf8');const S=new ins.Session();S.connect();const post=(m,p)=>new Promise((r,j)=>S.post(m,p,(e,x)=>e?j(e):r(x)));
(async()=>{await post('Profiler.enable');await post('Profiler.startPreciseCoverage',{callCount:true,detailed:true});
const nuovoG=vm.runInThisContext('(()=>{'+src+'\nreturn nuovoG})()',{filename:'file:///MOTORE.js'});const P=require(D+'prove.js');
const E={nuovoG,simula:require(D+'bot.js'),TESTI:require(D+'testi.js'),cfg:{},src:fs.readFileSync(D+'index.html','utf8')};
const seen=new Set();const L=P.lista(E).filter(t=>!mir||!/intere|Mai due/.test(t.g+t.n));let ko=0;for(const t of L){try{t.f()}catch(e){ko++;console.log('NO',t.n,e.message)}}
const r=(await post('Profiler.takePreciseCoverage')).result.find(x=>x.url==='file:///MOTORE.js');const c=new Uint8Array(src.length+60).fill(1);
const R=r.functions.flatMap(f=>f.ranges.map(q=>q)).sort((a,b)=>(b.endOffset-b.startOffset)-(a.endOffset-a.startOffset));for(const q of R)c.fill(q.count?1:0,q.startOffset,q.endOffset);
let tot=0,ok=0;for(let i=7;i<src.length;i++)if(/\S/.test(src[i-7])){tot++;ok+=c[i]}
const act=/\n  (\w+)\(s/g,fn=r.functions.filter(f=>f.functionName&&!f.ranges[0].count).map(f=>f.functionName);
console.log(L.length+' prove, '+ko+' fallite. Codice del motore eseguito: '+(100*ok/tot).toFixed(1)+'%');console.log('Funzioni mai eseguite:',[...new Set(fn)].join(', ')||'nessuna');process.exit()})();
