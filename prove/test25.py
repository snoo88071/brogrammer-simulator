from playwright.sync_api import sync_playwright
import re
# Officina in inglese: nessuna parola italiana in nessuna scheda, numeri col punto, migliaia con la virgola; si comincia a marzo
IT=re.compile(r"\b(il|lo|gli|della?|dei|delle|che|per ogni|ogni|più|sono|con|una|di|al giorno|giorni|quando|modifica|riga|soldi|energia|sanità|lavori|consegne|Annulla|Togli|vuoto|adesso|fabbrica|scheda|Salvate|Gennaio|Marzo)\b|[àèìòù]")
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROME') or None,args=['--no-sandbox']);er=[]
    for w,h in ((390,844),(1280,800)):
        g=b.new_context(viewport={'width':w,'height':h}).new_page();g.set_default_timeout(8000);g.route('**/fonts.g*',lambda r:r.abort());g.on('pageerror',lambda e:er.append(str(e)));W=lambda n=250:g.wait_for_timeout(n)
        g.goto('file://'+__import__('os').path.abspath('../gioco')+'/index.html');W(600);assert g.evaluate("G.month(G.fresh())===2&&G.sea(G.fresh())==='spr'")
        g.goto('file://'+__import__('os').path.abspath('../gioco')+'/index.html#officina');g.reload();W(700)
        try: g.add_style_tag(path='ui/locali.css')
        except Exception: pass
        bad=[]
        for k in g.eval_on_selector_all('[data-o^="sec|"]','e=>e.map(x=>x.dataset.o)'):
            g.click(f'[data-o="{k}"]');W();ids=g.eval_on_selector_all('[data-d]','e=>e.map(x=>x.dataset.d)')
            for i in ids: g.evaluate("i=>{const d=document.querySelector(`[data-d=\"${i}\"]`);if(d)d.open=true}",i)
            W(300);x=g.evaluate("()=>{const o=document.getElementById('off');return [o.innerText,...[...o.querySelectorAll('[placeholder],[aria-label]')].map(e=>(e.placeholder||'')+' '+(e.getAttribute('aria-label')||'')),...[...o.querySelectorAll('option')].map(e=>e.textContent)].join('\\n')}")
            for l in x.split('\n'):
                if IT.search(l): bad.append((k,l[:110]))
            assert not re.search(r'undefined|NaN|\[object',x),k
            assert g.evaluate("()=>{const m=document.getElementById('of-m');return m.scrollWidth<=m.clientWidth+1}"),k
            if k in('sec|life','sec|gig','sec|txt','sec|prova'): g.evaluate("document.getElementById('of-m').scrollTop=0");g.screenshot(path=f'/tmp/w{w}{k[4:]}.png')
            for i in ids: g.evaluate("i=>{const d=document.querySelector(`[data-d=\"${i}\"]`);if(d)d.open=false}",i)
        assert not bad,bad[:40]
        g.click('[data-o="sec|life"]');W();g.click('[data-d="X.Hospital and insurance"]>summary');W();f=g.locator('[data-n="X.medBill"]')
        for t,v in (('90,000',90000),('75000.5',75000.5),('1,5',1.5),('$1,200',1200)):
            f.fill(t);W(60);assert g.evaluate('G.X.medBill')==v,(t,g.evaluate('G.X.medBill'))
        f.press('Tab');W();assert '80,000' in g.inner_text('[data-w="X.medBill"]'),g.inner_text('[data-w="X.medBill"]')
        g.click('[data-o=un]');print('ok',w)
    print('ERR',er);b.close()
