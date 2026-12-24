from playwright.sync_api import sync_playwright
import json,re
# riposo: giorni e massimo sul pulsante, giorni che scorrono, alzarsi prima, frase esagerata, barra tratteggiata, affitto in scadenza, spiegazione, oggetti
SV=json.load(open('salvataggi_v20.json'));B=next(o['s'] for o in SV if o['m']==12);B['auto']=0;B['er']=0;B['nw']=''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROME') or None,args=['--no-sandbox']);er=[]
    for w,h in ((390,844),(1280,800)):
        g=b.new_context(viewport={'width':w,'height':h}).new_page();g.set_default_timeout(6000);g.route('**/fonts.g*',lambda r:r.abort());g.on('pageerror',lambda e:er.append(str(e)));W=lambda n=400:g.wait_for_timeout(n)
        g.add_init_script("if(!localStorage.getItem('occasionale.save5'))localStorage.setItem('occasionale.save5',%s)"%json.dumps(json.dumps(B)));g.goto('file://'+__import__('os').path.abspath('../gioco')+'/index.html')
        try: g.add_style_tag(path='ui/locali.css')
        except Exception: pass
        W(700);SET="x=>{const s=__g();for(const k of ['bar','study','slp','ddog','pat','ins','sea','ill','flu','skill','hell','offers','review','ai','auto','piva'])s.tp[k]=1;for(const k in s.b)if(G.U1[k]?.dec&&k!=='tbl'&&k!=='chairf')delete s.b[k];Object.assign(s,{nextRev:1e9,erT:1e9,illT:1e9,zz:null,er:0,offers:[],job:null},x)}"
        g.evaluate(SET,dict(slp=20,bore=0,money=900,pat=70));W();x=g.inner_text('[data-a=den]');n=int(re.search(r'(\d+) days',x)[1]);assert n>=9 and 'energy to 100' in x,x
        d=g.evaluate('__g().day');g.click('[data-a=den]');W(1100);assert re.match(r'Day \d',g.inner_text('#later')),g.inner_text('#later');assert g.locator('[data-a=up]').is_visible();g.screenshot(path=f'/tmp/s{w}a.png')
        g.wait_for_function('()=>!__g().zz');W(350);x=g.inner_text('#later');assert 'later' in x.lower() or 'Meanwhile' in x;assert f'{n} days' in x and not x.startswith(str(n)),x;g.screenshot(path=f'/tmp/s{w}b.png')
        assert abs(g.evaluate('__g().day')-d-n)<.01 and g.evaluate('__g().slp')==100;W(2200);assert 'zz' not in g.get_attribute('#top','class')
        x=g.inner_text('[data-a=den]');k=100-g.evaluate('G.denMax(__g())');assert abs(k-n*.25)<.02,('noia',k,n);assert g.locator('#res .r-slp u').count(),'manca il tratteggio'
        # alzarsi prima
        g.evaluate(SET,dict(slp=20,bore=0));W();d=g.evaluate('__g().day');g.click('[data-a=den]');g.wait_for_function('()=>(__g().zz?.g||0)>=3');g.click('[data-a=up]');W(300);k=g.evaluate('__g().day')-d;assert 3<=round(k,2)<n and abs(k-round(k))<.01,k;assert g.evaluate('__g().slp')<70
        # affitto
        W(1500);g.evaluate(SET+'',dict(slp=10,money=0));g.evaluate("__g().mo=__g().day+3.5");W();assert g.locator('[data-a=den].risk').count() and 'rent due' in g.inner_text('[data-a=den]');g.screenshot(path=f'/tmp/s{w}c.png')
        # spiegazione della noia, una volta sola
        g.evaluate(SET,dict(slp=90,bore=8,money=900));g.evaluate("__g().mo=__g().day+40;__g().f.bore=1;__g().tp.bore=0");W(1700);assert 'ceiling' in g.inner_text('#dl h2');g.click('#dl h2');W(900);g.click('[data-a=tipok]');W(900);assert '92' in g.inner_text('.info .does');g.screenshot(path=f'/tmp/s{w}d.png');g.click('[data-a=tipok]');W()
        g.click('[data-a="tab|room"]');W();x=g.inner_text('#view');assert 'Rests you up to 92' in x and 'max rest +2' in x and 'rest speed' in x,x[:400]
        g.evaluate("window.scrollTo(0,innerWidth<900?420:0)");W();g.screenshot(path=f'/tmp/s{w}e.png')
        g.evaluate("G.act.one(__g(),'towel')");W();assert g.evaluate('G.denMax(__g())')==94
        g.evaluate("Object.assign(__g(),{debt:80,miss:1,money:33})");g.click('[data-a="tab|bills"]');W();x=g.inner_text('.debt');assert 'Pay $33' in x and '10%' in x,x;g.screenshot(path=f'/tmp/s{w}f.png');g.locator('[data-a=debt]').first.click();W();assert g.evaluate('__g().debt')==47
        assert g.evaluate("[...document.querySelectorAll('#prim button,#acts button')].every(e=>e.scrollHeight<=e.clientHeight+1&&e.scrollWidth<=e.clientWidth+1)"),'testo fuori dal pulsante';assert g.evaluate('document.documentElement.scrollWidth')<=w;print('ok',w)
    print('ERR',er);b.close()
