from playwright.sync_api import sync_playwright
import re,json
# Regressione: partite vere salvate dalla versione col caffè si aprono, si giocano, e ogni risorsa resta al suo posto
BAD=re.search(r"BAD=r'(.*)'",open('test9.py').read())[1];SV=json.load(open('salvataggi_v20.json'))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROME') or None,args=['--no-sandbox']);er=[]
    for w,h in ((390,844),(1280,800)):
        for o in SV:
            o['s']['auto']=0
            c=b.new_context(viewport={'width':w,'height':h});g=c.new_page();g.set_default_timeout(6000);g.route('**/fonts.g*',lambda r:r.abort());g.on('pageerror',lambda e:er.append(f"{o['m']}: {e}"));W=lambda n=250:g.wait_for_timeout(n)
            g.add_init_script("if(!localStorage.getItem('occasionale.save5'))localStorage.setItem('occasionale.save5',%s)"%json.dumps(json.dumps(o['s'])))
            g.goto('file://'+__import__('os').path.abspath('../gioco')+'/index.html');W(700);s=g.evaluate('__g()')
            for k in ('money','dlvT','done','day','xp'): assert abs(s[k]-o['s'][k])<.01,(o['m'],k,s[k],o['s'][k])
            assert not [k for k in ('caf','gas','enT','mb') if k in s]
            if g.evaluate('dlg.open'):
                x=g.inner_text('#dl');assert not re.search(BAD,x),x;assert g.locator('[data-a=erok]').count(),x[:80];g.click('[data-a=erok]');W()
            pos={}
            for q in g.eval_on_selector_all('#nav button','e=>e.map(x=>x.dataset.a)') or ['']:
                if q: g.click(f'[data-a="{q}"]');W(150)
                x=g.inner_text('body');m=re.search(BAD,x);assert not m,(o['m'],q,m and m[0]);m=re.search('caffein|gastri|energy drink|gas station',x,re.I);assert not m,(q,m and m[0])
                for k in ('money','code'):
                    l=g.locator(f'#res .r-{k}')
                    if l.count():
                        r=l.bounding_box();z=round(r['x']);assert pos.setdefault(k,z)==z,(k,'si sposta')
                assert g.evaluate("[...document.querySelectorAll('#res>div')].every(e=>e.querySelector('.ri')&&e.scrollWidth<=e.clientWidth+1&&[...e.querySelectorAll('.num')].every(n=>n.scrollWidth<=n.clientWidth+1))"),(o['m'],w,q,'risorsa tagliata',g.inner_text('#res'))
                assert g.evaluate('document.documentElement.scrollWidth')<=w
            d=g.evaluate('__g().day');g.click('[data-a="tab|work"]') if g.locator('#nav button').count() else 0
            l=g.locator('#prim button:not([disabled])').first;l.click();W(1200);assert g.evaluate('__g().day')>d;
            if w<500 and o['m']>9:
                g.click('[data-a="tab|room"]');W();g.evaluate('scrollTo(0,900)');W();r=g.locator('#res').bounding_box();assert 30<r['y']<60,('le risorse non restano in vista',r)
                assert r['y']+r['height']<844*.36,'troppo spazio per le risorse'
            c.close()
        print('ok',w)
    print('ERR',er);b.close()
