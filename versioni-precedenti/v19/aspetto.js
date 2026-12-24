// Aspetto: mette il gioco dentro un telefono e, quando compri il portatile, dentro lo schermo di un computer.
// Non tocca le regole: legge lo stato e disegna. Il gioco lo chiama con SKIN.draw(...) a ogni aggiornamento.
const SKIN=(()=>{
const N='http://www.w3.org/2000/svg',$=i=>document.getElementById(i),mk=(t,id,h='')=>{const e=document.createElement(t);if(id)e.id=id;e.innerHTML=h;return e};
const ic={work:['#ff6a3d','<path d="M5 10h20v14H5zM11 10V7q0-2 2-2h4q2 0 2 2v3M5 16h20"/>'],room:['#f0b429','<path d="M4 15L15 5l11 10M8 13v12h14V13M13 25v-7h4v7"/>'],skill:['#3b6cf6','<path d="M11 8l-7 7 7 7M19 8l7 7-7 7"/>'],people:['#e8588b','<circle cx="15" cy="11" r="5"/><path d="M5 26q1-9 10-9t10 9"/>'],prod:['#7a5af5','<path d="M15 4l11 5v12l-11 5-11-5V9zM4 9l11 5 11-5M15 14v12"/>'],bills:['#1f9d6b','<path d="M7 4h16v22l-4-3-4 3-4-3-4 3zM11 10h8M11 15h8"/>'],cv:['#5d7078','<path d="M7 4h11l5 5v17H7zM11 14h8M11 19h8"/>'],
  bar:['','<circle cx="15" cy="15" r="10"/><path d="M15 9v6l4 3"/>'],auto:['','<path d="M10 7l12 8-12 8z"/>'],info:['','<circle cx="15" cy="15" r="10"/><path d="M15 14v6M15 9.5v.5"/>']};
const svg=k=>`<svg width="30" height="30" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true" style="background:none">${ic[k][1]}</svg>`;
const star='<svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4l8 17 19 3-14 13 4 19-17-9-17 9 4-19L5 24l19-3z" fill="#ffd84a" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><circle cx="26" cy="30" r="2.6" fill="#14262b"/><circle cx="38" cy="30" r="2.6" fill="#14262b"/><path d="M25 36q7 7 14 0" fill="none" stroke="#14262b" stroke-width="2.6" stroke-linecap="round"/></svg>';
// ---------- montaggio
const ph=mk('div','ph'),st=mk('div','st','<span id="clk"></span><span id="bat"></span>');ph.append(st);for(const i of['top','bar','main','foot'])ph.append($(i));document.body.prepend(ph);
const crk=mk('div','crk','<svg width="170" height="260" viewBox="0 0 170 260" fill="none" stroke="#fff"><path stroke-width="1.6" opacity=".75" d="M170 34L138 52 121 47 96 71 88 112 61 139M138 52L131 90 144 131 133 178M121 47L103 24 98 0M131 90L170 104M96 71L66 60 42 66M144 131L170 146M88 112L104 150 96 196"/><path stroke-width=".8" opacity=".6" d="M138 52L170 70M131 90L108 98 96 71M144 131L120 140 104 150M121 47L146 20 170 12M66 60L58 36"/></svg>');crk.ariaHidden='true';ph.prepend(crk);
const base=mk('div','base',star);base.ariaHidden='true';ph.after(base);
const win=mk('div','win','<div id="wt"><span></span><i></i><i></i></div><div id="ed"></div>');win.ariaHidden='true';win.append($('scene'));
const map=document.createElementNS(N,'svg');map.id='map';const fon=mk('div','fon');fon.ariaHidden='true';fon.append(map);$('top').prepend(win,fon);
const rnd=n=>{const x=Math.sin(n*127.1+31.7)*43758.5;return x-Math.floor(x)},put=(e,h)=>{if(e._h!==h){e.innerHTML=h;e._h=h}};
// ---------- mappa: strade e percorso cambiano a ogni giro, il puntino avanza a ogni tocco
let key='';
function drawMap(o){const s=o.s,seed=s.dlvT+({pizza:0,dog:300,groc:600,furn:900,ride:1200}[o.k]||0),k=o.k+seed;
  if(k!==key){key=k;let h='<rect width="430" height="200" fill="#e4ebdf"/><path d="M-10 150Q90 120 170 160T440 128V210H-10z" fill="#a9d6e5"/><rect x="250" y="16" width="92" height="58" rx="8" fill="#bfe0b0"/><g fill="#d3dccd">';
    for(let i=0;i<36;i++)h+=`<rect x="${(i%9)*50-8+rnd(i)*6}" y="${Math.floor(i/9)*44+5}" width="${32+rnd(i+9)*9}" height="${28+rnd(i+5)*8}" rx="3"/>`;h+='</g><g stroke="#fff" stroke-width="7" fill="none"><path d="M-10 40H440M-10 84H440M-10 128H440M42 0V210M142 0V210M242 0V210M342 0V210"/></g>';
    if(o.k==='furn')h+='<rect width="430" height="200" fill="#f3e3c3"/><g fill="none" stroke="#8a4b2f" stroke-width="5"><path d="M130 26h170v150H130zM130 76h170M130 126h170"/></g>'+Array.from({length:10},(_,i)=>`<circle class="sc" cx="${i%2?288:142}" cy="${38+Math.floor(i/2)*31}" r="7" fill="#fff" stroke="#8a4b2f" stroke-width="2.5"/>`).join('');
    else{const X=[42,142,242,342],Y=[40,84,128],a=Math.floor(rnd(seed)*2),b=Math.floor(rnd(seed+1)*3),c=(b+1+Math.floor(rnd(seed+2)*2))%3,e=3-Math.floor(rnd(seed+3)*1.6),d=(c+1)%3;
      const pt=[[X[a],Y[b]],[X[a+1],Y[b]],[X[a+1],Y[c]],[X[e],Y[c]],[X[e],Y[d]]],P='M'+pt.map(p=>p.join(' ')).join('L'),z=pt[4];
      h+=`<path d="${P}" fill="none" stroke="#0b2e3633" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><path id="rt" d="${P}" fill="none" stroke="#ff6a3d" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" pathLength="100" stroke-dasharray="0 100"/><g transform="translate(${z[0]} ${z[1]})"><path d="M0 0q-13-15-13-23a13 13 0 0126 0Q13-15 0 0z" fill="#0b2e36"/><circle cy="-23" r="5" fill="#fff"/></g><g id="me"><circle r="12" fill="#fff"/><circle r="8" fill="#ff6a3d"/></g>`}
    map.innerHTML=h}
  let v=o.pc?'112 -80 206 360':'0 0 430 200';const rt=$('rt');
  if(rt){const p=Math.max(0,Math.min(1,o.p)),q=rt.getPointAtLength(rt.getTotalLength()*p);rt.setAttribute('stroke-dasharray',p*100+' 100');$('me').setAttribute('transform',`translate(${q.x} ${q.y})`);
    if(o.pc)v=`${Math.max(0,Math.min(335,q.x-47))} 6 95 188`} // sul telefono piccolo la mappa segue il puntino
  map.setAttribute('viewBox',v);map.setAttribute('preserveAspectRatio',o.pc&&!rt?'xMidYMid meet':'xMidYMid slice');fon.style.background=o.k==='furn'?'#f3e3c3':'';
  map.querySelectorAll('.sc').forEach((c,i)=>c.setAttribute('fill',i<o.p*10?'#8a4b2f':'#fff'))}
// ---------- editor: ogni tocco scrive qualche lettera. Nelle prime righe la E non c'è (il tasto manca), poi il personaggio trova come incollarla
const NOE=8;let ld=-1; // s.edp = lettere scritte finora, si salva con la partita
const esc=x=>x.replace(/&/g,'&amp;').replace(/</g,'&lt;'),col=l=>/^\s*\/\//.test(l)?`<span class="c">${esc(l)}</span>`:l.split(/(\/\/.*$|"[^"]*"?|\b(?:function|return|const|let|if|for|of|while|try|catch|throw|new|null)\b)/).map((p,i)=>i%2?`<span class="${p[0]==='"'?'g':p[0]==='/'?'c':'k'}">${esc(p)}</span>`:esc(p)).join('');
function drawEd(o){const s=o.s,L=o.lines;if(!L.length)return put($('ed'),'');if(s.day!==ld){if(ld>=0&&s.f.ai&&s.ai!=='off'&&s.f.code)s.edp=(s.edp||0)+2;ld=s.day}
  const all=L.join('\n').length+1;const pos=s.edp||0;let q=pos%all,n=Math.floor(pos/all)*L.length,out=[];
  if(s.f.code)for(const l of L){if(q<=l.length){out.push(l.slice(0,q));break}out.push(l);q-=l.length+1}else out=[''];
  const h=out.map((l,i)=>`<div><s>${n+i+1}</s>${s.b.keyb||n+i>=NOE?col(l):col(l).replace(/>[^<]*|^[^<]*/g,m=>m.replace(/e/g,'*').replace(/E/g,'*').replace(/&lt;|&amp;/g,x=>x))}${i===out.length-1?'<span class="cu"></span>':''}</div>`).slice(-8);
  $('ed').className=out.length<8?'few':'';put($('ed'),h.join(''))}
// ---------- dal telefono al portatile
let was;function boot(T){const b=mk('div','boot',star+`<b></b><i></i><p></p>`);b.querySelector('b').textContent=T('boot.1');b.querySelector('p').textContent=T('boot.2');b.setAttribute('role','status');document.body.append(b);
  const off=()=>b.remove();b.onclick=e=>{e.stopPropagation();off()};setTimeout(off,matchMedia('(prefers-reduced-motion:reduce)').matches?1200:2500)}
const S={pc:false,get busy(){return!!$('boot')},icon:k=>`<span class="ic">${svg(ic[k]?k:'info')}</span>`,typed(s){s.edp=(s.edp||0)+5+Math.floor(Math.random()*8)},
  // torna in cima, qualunque cosa stia scorrendo
  toTop(){const y=$('top').offsetHeight;if(scrollY>y)scrollTo(0,y);if(ph.scrollTop>y)ph.scrollTop=y;$('view').scrollTop=0},
  draw(o){const{s,G,T,fmt,tab}=o,B=document.body,pc=S.pc=o.pc=!!s.b.lap;
    if(was!==pc){if(was===false&&pc)boot(T);was=pc;B.classList.toggle('pc',pc);B.classList.toggle('phone',!pc);pc?st.append($('opt')):$('hud').append($('opt'))}
    B.dataset.tab=tab;B.classList.toggle('gig',!!o.gigOn);if(o.gigOn)drawMap(o);
    if(pc){drawEd(o);$('wt').firstChild.textContent=T(tab==='room'?'win.cam':s.f.code?'win.ed':'win.new')}
    const m=Math.round(((s.day%1)*24+9)%24*60)%1440,hh=Math.floor(m/60);$('clk').textContent=`${hh%12||12}:${String(m%60).padStart(2,'0')} ${hh<12?'AM':'PM'}`; // l'ora avanza solo con le azioni, come tutto il resto
    
    const e=Math.max(0,Math.min(100,s.slp/G.cap.slp(s)*100)),n=s.f.pat?Math.max(s.pat>0?1:0,Math.ceil(s.pat/G.cap.pat(s)*4)):4,c=e<G.X.tired?'#ff8f7d':'#fff';
    put($('bat'),`<svg width="20" height="14" role="img" aria-label="${T('res.pat')}">${[0,1,2,3].map(i=>`<rect x="${i*5}" y="${10-i*3}" width="3.6" height="${4+i*3}" rx="1" fill="${i<n?'#fff':'#ffffff44'}"/>`).join('')}</svg>${s.f.slp?`<span style="color:${c}">${fmt(e)}%</span>`:''}<svg width="28" height="14" role="img" aria-label="${T('res.slp')}"><rect x="1" y="1" width="23" height="12" rx="3.5" fill="none" stroke="${c}" stroke-width="1.6"/><rect x="25.5" y="4.5" width="2.5" height="5" rx="1" fill="${c}"/><rect x="3" y="3" width="${19*e/100}" height="8" rx="1.8" fill="${c}"/></svg>`);
    for(const q of $('nav').children){const k=q.dataset.a.split('|')[1],l=q.textContent;if(q.querySelector('.ic')||!ic[k])continue;q.innerHTML=`<span class="ic" style="background:${ic[k][0]}">${svg(k)}</span><span>${l}</span>`}}};
return S})();
