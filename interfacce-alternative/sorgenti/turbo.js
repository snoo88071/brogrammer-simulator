// la stanza passa da un filtro: 16 colori EGA e pixel grossi. E i tasti funzione funzionano davvero.
const w=document.createElement('div');w.id='win';for(const i of['top','bar','main'])w.append(document.getElementById(i));document.body.prepend(w);
const cv=document.createElement('canvas');cv.id='ega';cv.ariaHidden='true';document.getElementById('top').prepend(cv);
const EGA=[0x000000,0x0000aa,0x00aa00,0x00aaaa,0xaa0000,0xaa00aa,0xaa5500,0xaaaaaa,0x555555,0x5555ff,0x55ff55,0x55ffff,0xff5555,0xff55ff,0xffff55,0xffffff].map(c=>[c>>16,c>>8&255,c&255]),B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const VAR={'--wall':'#aa00aa','--wall2':'#8a008a','--desk':'#aa5500'};let last='',busy=0,again=0;
function ega(){const sc=document.getElementById('scene'),vb=sc.getAttribute('viewBox'),sig=vb+sc._n;if(sig===last)return;if(busy){again=1;return}last=sig;busy=1;
  const[x,y,W,H]=vb.split(' ').map(Number),h=100,wd=Math.max(60,Math.round(W/H*h)),src=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${wd}" height="${h}">${sc.innerHTML.replace(/#f7c6a8/g,'#ff9c6b').replace(/#5a2140/g,'#7a3500').replace(/var\((--\w+)\)/g,(m,k)=>VAR[k]||'#aa00aa')}</svg>`,im=new Image();
  im.onload=()=>{cv.width=wd;cv.height=h;const c=cv.getContext('2d',{willReadFrequently:true});c.fillStyle='#a0a';c.fillRect(0,0,wd,h);c.drawImage(im,0,0,wd,h);const D=c.getImageData(0,0,wd,h),d=D.data;
    for(let i=0,p=0;i<d.length;i+=4,p++){const o=(B[(p%wd)%4+(Math.floor(p/wd)%4)*4]/16-.47)*46;let b=0,m=1e9;for(let k=0;k<16;k++){const e=EGA[k],r=d[i]+o-e[0],g=d[i+1]+o-e[1],l=d[i+2]+o-e[2],q=r*r*.9+g*g*1.6+l*l*.7;if(q<m){m=q;b=k}}d[i]=EGA[b][0];d[i+1]=EGA[b][1];d[i+2]=EGA[b][2]}
    c.putImageData(D,0,0);busy=0;if(again){again=0;ega()}};im.onerror=()=>{busy=0};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(src)}
let nn=0;const keys={};
addEventListener('keydown',e=>{if(document.getElementById('dlg').open||/^(INPUT|TEXTAREA)$/.test(e.target.tagName)||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const m=e.key.match(/^(?:F)?([1-6])$/);if(!m)return;const b=document.getElementById('acts').children[m[1]-1];if(b&&!b.disabled){e.preventDefault();b.click()}});
return{scene(sc){sc._n=++nn;ega()},draw(o){ega();[...o.$('acts').children].forEach((b,i)=>{if(!b.querySelector('kbd')){const k=document.createElement('kbd');k.textContent='F'+(i+1);b.prepend(k)}});const op=o.$('opt');if(!op.textContent.endsWith(']'))op.textContent+=']'}}
