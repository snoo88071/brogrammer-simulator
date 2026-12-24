from playwright.sync_api import sync_playwright
import re
from PIL import Image
BAD=re.search(r"BAD=r'(.*)'",open('test9.py').read())[1]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROME') or None,args=['--no-sandbox'])
    g=b.new_context(viewport={'width':390,'height':844}).new_page();g.set_default_timeout(5000);er=[]
    g.route('**/fonts.g*',lambda r:r.abort());g.on('pageerror',lambda e:er.append(str(e)));W=lambda n=400:g.wait_for_timeout(n)
    g.goto('file://'+__import__('os').path.abspath('../gioco')+'/index.html');W();g.click('[data-a=intro]');g.click('[data-a=go]');W()
    i=0;rosa=[]
    for mins in (6,18,30,60,110,240,330):
        ok=g.evaluate("""m=>{for(let q=0;q<9;q++){const b=simula(G,2,12);b.vai(m*60);if(!b.s.over&&!b.s.med){const s=__g();for(const k in s)delete s[k];Object.assign(s,b.s,{zz:null,auto:0});for(const k of ['bar','study','slp','ddog','pat','gas','ins','sea','ill','flu','skill','offers','ai','auto','piva'])s.tp[k]=1;return Object.keys(s.f).length}}}""",mins);W(850)
        tabs=g.eval_on_selector_all('#nav button','e=>e.map(x=>x.dataset.a.split("|")[1])');bad=set();cnt={}
        for t in tabs:
            g.click(f'[data-a="tab|{t}"]');W(350);bad|=set(re.findall(BAD,g.inner_text('body')));cnt[t]=g.locator('#view button').count()
            assert g.evaluate('document.documentElement.scrollWidth')<=390
            # regola 23 dic: sul fondo rosa solo titoli. Apro anche tutte le fisarmoniche
            for aperte in (0,1):
                if aperte:
                    for _ in range(40):
                        l=g.locator('#view .rh[aria-expanded=false]')
                        if not l.count(): break
                        l.first.evaluate('e=>e.click()');W(15)
                    W(300)
                pk=g.evaluate('''()=>{const R=[],w=document.createTreeWalker(document.querySelector('#view'),4);for(let n;n=w.nextNode();){if(!n.data.trim())continue;let e=n.parentElement;if(e.closest('h1,h2'))continue;while(e&&getComputedStyle(e).backgroundColor==='rgba(0, 0, 0, 0)')e=e.parentElement;if(!e||e===document.body)R.push(n.data.trim().slice(0,60))}return R}''')
                if pk: print('  SUL ROSA',t,pk[:4]);rosa+=pk
                bad|=set(re.findall(BAD,g.inner_text('body')))
        d=g.evaluate("__g().day");W(700);still=g.evaluate("__g().day")==d
        g.click('[data-a="tab|work"]');W();g.evaluate("scrollTo(0,0)");W();i+=1;g.screenshot(path=f'/tmp/q{i}.png')
        print(mins,'min',cnt,'fermo' if still else 'SI MUOVE',bad)
    if g.locator('#auto').count(): d=g.evaluate("__g().day");g.click('#auto');W(2000);print('auto: giorni in 2s',g.evaluate("__g().day")-d,g.inner_text('#auto'));g.click('#auto')
    # ospedale da partita nuova
    g.evaluate("()=>{const s=__g(),f=G.fresh();for(const k in s)delete s[k];Object.assign(s,f,{warn:1,dlvT:20,slp:.02,money:30});Object.assign(s.f,{bar:1,room:1,slp:1,study:1,ins:1,intro:1});s.tp={bar:1,study:1,slp:1,ins:1,gas:1,pat:1}}");W();g.click('#rd');W(700);print('conto:',g.evaluate("__g().er"),g.locator('#dl [data-a=bust]').count())
    assert not rosa,'testi sul fondo rosa'
    print('ERR',er);b.close()
w=Image.new('RGB',(1990,844),'white')
for k,i in enumerate((1,2,3,5,7)): w.paste(Image.open(f'/tmp/q{i}.png'),(k*400,0))
w.save('/tmp/mA.png')
