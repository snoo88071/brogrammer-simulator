import re,json,sys,os,shutil
SRC='/home/claude/gioco/'
CFG={"n":{},"add":{"D":{},"U1":{}},"t":json.load(open('intro.json'))}
def fai(nome,tit):
    s=open(SRC+'index.html').read()
    def r(a,b,n=1):
        nonlocal s
        assert a in s,(nome,a[:80]);s=s.replace(a,b,n)
    css=open(f'{nome}.css').read();js=open(f'{nome}.js').read();font=open(f'{nome}.font').read().strip()
    s=re.sub(r'<link rel="stylesheet" href="https://fonts[^>]*>',f'<link rel="stylesheet" href="{font}">',s,1)
    s=re.sub(r'<meta name="claude:search"[^>]*>',f'<meta name="claude:search" content="{tit}: alternative user interface for the satirical incremental game Brogrammer Simulator, playable prototype.">',s,1)
    r('<title>Brogrammer Simulator</title>',f'<title>{tit}</title>')
    r('<div id="main">',f'<style>\n{css}\n</style>\n<div id="main">')
    r('<script src="officina.js"></script>',f'<script src="officina.js"></script>\n<script>\n// ---------- pelle: {tit}\nconst SKIN=(()=>{{{js}}})();\n</script>')
    r("let CFG=OFF.norm(get('occasionale.officina'))","let CFG=OFF.norm("+json.dumps(CFG,ensure_ascii=False)+")")
    r("  $('scene').innerHTML=o}","  $('scene').innerHTML=o;SKIN.scene?.($('scene'))}")
    r("  morph($('diary'),diary());","  document.body.dataset.tab=U.tab;document.body.dataset.gig=gigOn?k:'';SKIN.draw?.({s,G,$,T,t,fmt,mon,tabs,dot,rs,U,k,p:Math.min(1,s.tr/tn),gigOn,z,due});\n  morph($('diary'),diary());")
    r("${btn('office',t('ui.office'))}${btn('bug',t('ui.bug'),{c:'q'})}","<div><p>Jump to a later moment (this prototype only)</p><div class=\"row\">${[['8','First weeks'],['35','First clients'],['110','AI and code'],['240','Your own team']].map(([m,l])=>btn('jump|'+m,l,{c:'chip'})).join('')}</div></div>")
    r("const A={\n","const A={\n  jump(m){let b;for(let q=0;q<12;q++){b=simula(G,2,12);b.vai(m*60);if(!b.s.over&&!b.s.med&&!b.s.debt&&!b.s.srl)break}const x=b.s;x.zz=null;x.auto=0;x.nw='';for(const k of TIPS)x.tp[k]=1;x.f.intro=1;S=x;U.tab='work';U.rs=undefined;save();$('dlg').close()},\n")
    for m in re.findall(r"let S=G.fresh",s)[:1]: pass
    d=f'out/{nome}';shutil.rmtree(d,ignore_errors=True);os.makedirs(d);open(d+'/index.html','w').write(s)
    for f in ['testi.js','motore.js','suoni.js','bot.js','prove.js','officina.js','segnala.js']: shutil.copy(SRC+f,d)
T={'telefono':'Brogrammer Simulator, cracked phone','blocco':'Brogrammer Simulator, legal pad','turbo':'Brogrammer Simulator, turbo'}
for k in (sys.argv[1:] or T): fai(k,T[k]);print('ok',k)
