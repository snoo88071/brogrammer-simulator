// SEGNALAZIONI: scegli il punto toccandolo, il resto (partita, ultime azioni, errori, modifiche) si allega da solo.
// Ogni segnalazione è un documento bugs/<id> nel database dell'artifact: Claude le legge da lì e scrive stato e risposta.
const SEG=(()=>{
const KEY='occasionale.bug',DK='occasionale.bozza',get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),$=i=>document.getElementById(i);
let H=null,db=null,st='wait',L=get(KEY)||[],draft=get(DK)||{},onup=()=>{},bar=null,mode='';
const crumbs=[],errs=[];
const crumb=a=>{crumbs.push(a);if(crumbs.length>30)crumbs.shift()};
const err=m=>{m=String(m).slice(0,400);if(errs.some(e=>e.m===m))return;errs.push({m,t:Date.now(),c:crumbs.slice(-6)});if(errs.length>10)errs.shift();onup()};
addEventListener('error',e=>e.message&&err(e.message+(e.filename?` (${e.filename.split('/').pop()}:${e.lineno})`:'')));addEventListener('unhandledrejection',e=>err('Promise: '+(e.reason?.message||e.reason)));
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-a],[data-o]');if(b&&!mode)crumb((b.dataset.a?'gioco ':'officina ')+(b.dataset.a||b.dataset.o))},true);
// ---------- database
async function connect(){try{db=await window.claude?.use?.('db')}catch{db=null}if(!db){st='local';return onup()}
  try{db.collection('bugs').onSnapshot(s=>{st='ok';const R=s.docs.map(d=>({...d.data(),id:d.id})),ids=new Set(R.map(r=>r.id));const mine=L.filter(l=>l.wait&&!ids.has(l.id));L=[...mine,...R];put(KEY,L.slice(0,40));mine.forEach(send);onup()},()=>{st='local';onup()})}catch{st='local';onup()}}
async function send(b){const{wait,id,...d}=b;try{await db.collection('bugs').doc(id).set(d);b.wait=0}catch{b.wait=1;st='local'}put(KEY,L);onup()}
const upd=async(id,f)=>{const b=L.find(x=>x.id===id);if(!b)return;Object.assign(b,f);put(KEY,L);onup();if(db&&st==='ok')try{await db.collection('bugs').doc(id).update(f)}catch{st='local';onup()}};
const del=async id=>{L=L.filter(x=>x.id!==id);put(KEY,L);onup();if(db&&st==='ok')try{await db.collection('bugs').doc(id).delete()}catch{}};
// ---------- che cosa hai toccato
const AREE=[['#fon','Mappa'],['#ed','Editor'],['#st','Barra di stato'],['#top','Scena'],['#mon','Calendario e affitto'],['#res','Barre delle risorse'],['#mini','Barre delle risorse'],['#trip','Giro in corso'],['#prim','Pulsanti principali'],['#acts','Pulsanti delle azioni'],['#nav','Schede in basso'],['#tk','Diario'],['#diary','Diario'],['#goal','Pensiero del momento'],['#dlg','Finestra'],['#of-h','Officina, intestazione'],['#of-n','Officina, sezioni']];
const BOX='button,.item,.card,.own,.of-d,.of-f,.of-t,.of-c,.of-ch,.of-card,.logl,#res>div,#mon,#trip,#mini span,#goal,#tick,h2,p,input,textarea,select';
function target(el){const x=el.closest?.(BOX)||el;return x.matches?.('#off,#main,#view,body,html,#of-m,.of-in')?el:x}
function describe(el){const off=el.closest('#off'),area=(AREE.find(([q])=>el.closest(q))||[])[1]||(off?'Officina':'Gioco'),card=el.closest('.item,.card,.of-d,.of-card'),tit=card?.querySelector('h3,h2,summary b')?.textContent.trim(),txt=(el.value||el.getAttribute('aria-label')||el.innerText||el.textContent||'').replace(/\s+/g,' ').trim().slice(0,90);
  const tab=off?document.querySelector('#of-n [aria-current=true]')?.textContent:document.querySelector('#nav [aria-current=true]')?.textContent, w=el.closest('[data-w]')?.dataset.w,a=el.closest('[data-a]')?.dataset.a||el.closest('[data-o]')?.dataset.o||card?.querySelector('[data-a]')?.dataset.a;
  const where=[area==='Gioco'||area==='Officina'?(off?'Officina':'Gioco')+(tab?', scheda '+tab:''):area,tit&&tit!==txt?tit:''].filter(Boolean).join(', ');
  const path=[];for(let n=el;n&&n!==document.body&&path.length<6;n=n.parentElement)path.unshift(n.id?'#'+n.id:n.tagName.toLowerCase()+(n.className&&typeof n.className==='string'?'.'+n.className.trim().split(/\s+/)[0]:''));
  return{where,txt,key:w||'',act:a||'',path:path.join(' > ')}}
// ---------- modalità "tocca il punto": prima giri liberamente, poi indichi
function pick(dove){mode='vai';if(dove==='gioco')H.hide();
  bar=document.createElement('div');bar.id='seg';bar.innerHTML='<p id="seg-t"></p><div><button type="button" id="seg-go">Indica</button><button type="button" id="seg-no" class="q">Annulla</button></div>';document.body.append(bar);if(bar.showPopover){bar.popover='manual';bar.showPopover()} // sopra anche alle finestre del gioco
  const hl=document.createElement('div');hl.id='seg-h';hl.hidden=true;document.body.append(hl);if(hl.showPopover){hl.popover='manual'}
  const say=()=>{$('seg-t').textContent=mode==='vai'?'Vai dove c\'è il problema, poi tocca «Indica».':'Ora tocca la cosa che non va.';$('seg-go').hidden=mode!=='vai';bar.className=mode};say();
  const box=el=>{const r=el.getBoundingClientRect();hl.hidden=false;if(hl.showPopover&&!hl.matches(':popover-open'))hl.showPopover();hl.style.cssText=`left:${r.left-3}px;top:${r.top-3}px;width:${r.width+6}px;height:${r.height+6}px`};
  const under=e=>document.elementsFromPoint(e.clientX,e.clientY).find(x=>!x.closest('#seg,#seg-h'));
  const move=e=>{if(mode==='indica'){const el=under(e);if(el)box(target(el))}};
  const stop=e=>{if(e.target.closest?.('#seg'))return;if(mode==='indica'){e.preventDefault();e.stopImmediatePropagation()}};
  const tap=e=>{if(e.target.closest?.('#seg-no'))return fin();if(e.target.closest?.('#seg-go')){mode='indica';return say()}if(e.target.closest?.('#seg')||mode!=='indica')return;e.preventDefault();e.stopImmediatePropagation();const el=under(e);if(!el)return;const t=target(el);box(t);draft={...draft,...describe(t),dove};draft.scheda=(document.querySelector(dove==='gioco'?'#view':'#of-m')?.innerText||'').slice(0,1500);snap();put(DK,draft);setTimeout(fin,350)};
  const ev=[['pointermove',move],['pointerdown',stop],['pointerup',stop],['click',tap]];ev.forEach(([k,f])=>addEventListener(k,f,true));
  function fin(){ev.forEach(([k,f])=>removeEventListener(k,f,true));bar.remove();hl.remove();setTimeout(()=>mode='');H.show('bug')}}
const snap=()=>{draft.stato=JSON.stringify(H.state());draft.azioni=crumbs.slice(-20)};
function submit(txt){if(!txt.trim()&&!draft.where)return'Scrivi che cosa succede, o indica il punto.';if(!draft.stato)snap();const id='b'+Date.now().toString(36),{testo,...d}=draft;
  const b={...d,id,txt2:txt.trim(),tipo:draft.tipo||'bug',stato2:'aperto',ts:Date.now(),ver:H.ver,modifiche:JSON.stringify(H.cfg()),errori:errs.map(e=>e.m),schermo:`${innerWidth}×${innerHeight}`,ua:navigator.userAgent.slice(0,160),wait:1};
  L.unshift(b);put(KEY,L);draft={};put(DK,draft);if(db&&st==='ok')send(b);onup();return''}
const TIPI={bug:'Non funziona',numero:'Numero sbagliato',testo:'Testo sbagliato',grafica:'Si vede male',idea:'Un\'idea'},ST={aperto:'Da guardare',risolto:'Corretto: controlla',chiuso:'Chiuso',riaperto:'C\'è ancora'};
function html(){const d=draft;return `<h2>Segnala un bug</h2><p>Indica il punto toccandolo e scrivi due parole. La partita, le ultime azioni, gli errori e le tue modifiche si allegano da soli, così posso rifare la stessa situazione.</p>
  <div class="of-card"><h3>1. Dove</h3>${d.where?`<p><b>${esc(d.where)}</b>${d.txt?`<br>«${esc(d.txt)}»`:''}</p>`:'<p class="of-n">Non hai ancora indicato niente.</p>'}<div class="of-row"><button type="button" data-o="seg|gioco">${d.where?'Indica di nuovo nel gioco':'Indica nel gioco'}</button><button type="button" class="q" data-o="seg|officina">Indica nell'Officina</button></div>
  <h3>2. Che tipo</h3><div class="of-row">${Object.entries(TIPI).map(([k,l])=>`<button type="button" class="chip" data-o="segt|${k}" aria-pressed="${(d.tipo||'bug')===k}">${l}</button>`).join('')}</div>
  <h3>3. Che cosa succede</h3><textarea id="seg-x" rows="4" placeholder="Che cosa hai visto e che cosa ti aspettavi" aria-label="Che cosa succede">${esc(d.testo||'')}</textarea><button type="button" data-o="segs">Invia la segnalazione</button><p id="seg-m" class="bad" role="status"></p></div>
  ${errs.length?`<h2>Errori visti da soli</h2><p>Il gioco se n'è accorto in questa sessione. Verranno allegati alla prossima segnalazione.</p><ul class="of-ul">${errs.map(e=>`<li><code>${esc(e.m)}</code></li>`).join('')}</ul>`:''}
  <h2>Le tue segnalazioni</h2><p class="of-n">${st==='ok'?'Salvate: dimmi «guarda i bug» e le leggo.':st==='wait'?'Mi collego al salvataggio.':'Per ora stanno solo su questo dispositivo.'}</p>${L.length?[...L].sort((a,b)=>(a.stato2==='chiuso')-(b.stato2==='chiuso')||b.ts-a.ts).map(b=>`<div class="of-card"><div class="of-l"><b>${esc(b.txt2||b.where)}</b><span class="nw">${ST[b.stato2]||esc(b.stato2)}</span></div><p class="of-n">${esc([TIPI[b.tipo],b.where,b.txt?'«'+b.txt.slice(0,50)+'»':''].filter(Boolean).join(', '))}</p>${b.risposta?`<p><b>Claude:</b> ${esc(b.risposta)}</p>`:''}<div class="of-row">${b.stato2==='risolto'?`<button type="button" data-o="segu|${esc(b.id)}|chiuso">Confermo, è a posto</button><button type="button" class="q" data-o="segu|${esc(b.id)}|riaperto">C'è ancora</button>`:''}<button type="button" class="of-x" data-o="segd|${esc(b.id)}">Elimina</button></div></div>`).join(''):'<p class="of-n">Nessuna, per ora.</p>'}`}
const css=document.createElement('style');css.textContent=`#seg{position:fixed;inset:calc(6px + env(safe-area-inset-top,0px)) 8px auto;margin:0 auto;width:auto;max-width:520px;height:auto;z-index:99;background:#0b2e36;color:#fff;border:3px solid #ff6a3d;border-radius:12px;padding:6px 8px 6px 12px;gap:8px;align-items:center;display:flex}#seg p{font-size:14px;line-height:1.2;flex:1}#seg div{display:flex;gap:6px}#seg button{padding:8px 10px;font-size:15px}#seg .q{color:#fff}#seg-h{position:fixed;margin:0;padding:0;background:#ff6a3d44;border:3px solid #e3173e;border-radius:8px;pointer-events:none;z-index:98;inset:auto}`;document.head.append(css);
return{html,pick,submit,crumb,err,init(h){H=h;connect()},onup:f=>onup=f,tipo:k=>{draft.tipo=k;put(DK,draft)},testo:v=>{draft.testo=v;put(DK,draft)},upd,del,get errs(){return errs},get open(){return L.filter(b=>b.stato2==='risolto').length},get picking(){return mode}}})();
