from playwright.sync_api import sync_playwright
import json
# recensioni: avviso sulla scena, finestra alla prima, riquadro con media ed elenco, prezzi sulla bacheca; i libri non curano il tutorial hell
SV=json.load(open('salvataggi_v20.json'));B=next(o['s'] for o in SV if o['m']==70);B['auto']=0;B['tp'].update(review=0)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROME') or None,args=['--no-sandbox']);er=[]
    for w,h in ((390,844),(1280,800)):
        g=b.new_context(viewport={'width':w,'height':h}).new_page();g.set_default_timeout(6000);g.route('**/fonts.g*',lambda r:r.abort());g.on('pageerror',lambda e:er.append(str(e)));W=lambda n=400:g.wait_for_timeout(n)
        g.add_init_script("if(!localStorage.getItem('occasionale.save5'))localStorage.setItem('occasionale.save5',%s)"%json.dumps(json.dumps(B)))
        g.goto('file://'+__import__('os').path.abspath('../gioco')+'/index.html')
        try: g.add_style_tag(path='ui/locali.css')
        except Exception: pass
        W(800);assert not g.locator('.rvb').count(),'recensioni prima del primo lavoro'
        g.evaluate("(()=>{const s=__g();s.queue=[];s.pat=90;s.slp=90;s.code=20;s.offers=[{id:9001,c:'gym',r:1,k:'site',size:40,pay:200,mod:0,data:0,exp:1e9}];s.job={c:'barber',r:1,k:'site',size:10,base:10,got:10,sat:-2,at:[],rev:null,pay:50,alloc:[5,0,0]}})()")
        W();
        if not g.evaluate('__g().rvs.length'): g.click('#wr')
        W(700);assert g.evaluate('__g().rvs.length')==1;assert g.locator('#say .stars').count(),'nessun avviso'
        frase=g.evaluate("document.querySelector('#say').lastChild.textContent");
        assert g.evaluate('dlg.open') and 'review' in g.inner_text('#dl h2');g.screenshot(path=f'/tmp/r{w}a.png');g.click('#dl h2');W(850);g.click('[data-a=tipok]');W(850);assert g.locator('.info .does').count();g.screenshot(path=f'/tmp/r{w}b.png');g.click('[data-a=tipok]');W()
        for r in (.5,5):
            g.evaluate("r=>{__g().rvs=[4.5,3,r,r,r].map((q,i)=>({r:q,c:['zoo','gym','bank','fun','idea'][i],f:2,x:i===4?'fr':q>3.5?'hi':q>2?'mid':'low',i,d:9}))}",r);W(850)
            x=g.inner_text('#view');q=200*(1+((7.5+3*r)/5-3)*.15);assert '$%d'%round(q) in x,('prezzo',q)
        g.wait_for_timeout(200);d=g.evaluate("document.getElementById('diary').textContent+document.getElementById('tick').textContent");print('diario ok' if frase in d else ('non paga o in coda' if '★ from Barber' not in d else ('DIVERSO',frase,d)));assert frase in d or '★ from Barber' not in d;assert '9★' not in d and '10★' not in d and '8★' not in d
        g.locator('[data-a="tog|rvall"], [data-a*="rvall"]').first.click();W();assert g.locator('.rvl .stars').count()==5
        assert g.evaluate('document.documentElement.scrollWidth')<=w
        g.locator('.rvb').scroll_into_view_if_needed();g.evaluate("window.scrollBy(0,innerWidth<900?-0:0)");W();g.screenshot(path=f'/tmp/r{w}c.png');print('ok',w)
    print('ERR',er);b.close()
