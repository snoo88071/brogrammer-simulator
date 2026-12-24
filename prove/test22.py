# le schede rispondono sempre al primo tocco, anche tenendo premuto un quarto di secondo
from playwright.sync_api import sync_playwright
import sys,json
SV=json.load(open('salvataggi_v20.json'))
er=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROME') or None,args=['--no-sandbox'])
    for w,h in ((390,844),(1280,800)):
      for auto in (0,1):
        g=b.new_context(viewport={'width':w,'height':h}).new_page();g.on('pageerror',lambda e:er.append(str(e)));g.route('**/fonts.g*',lambda r:r.abort());s=SV[4]['s'];s['auto']=auto;s['er']=0
        for k in ('review','hell'): s['tp'][k]=1
        g.add_init_script("localStorage.setItem('occasionale.save5',%s)"%json.dumps(json.dumps(s)));g.goto('file://'+__import__('os').path.abspath('../gioco')+'/index.html');g.wait_for_timeout(900)
        def giro(sel,val):
            ko=0;L=g.eval_on_selector_all(sel,'e=>e.map(x=>x.dataset.a)')
            for i in range(40):
                a=L[i%len(L)];r=g.locator(f'[data-a="{a}"]').first.bounding_box();g.mouse.move(r['x']+r['width']/2,r['y']+18);g.mouse.down();g.wait_for_timeout(60+i%5*45);g.mouse.up();g.wait_for_timeout(30)
                ko+=g.evaluate('document.body.dataset.tab')!=a.split('|')[1]
                g.wait_for_timeout(130)
            return ko
        n=g.evaluate("new Promise(r=>{let n=0;const o=new MutationObserver(m=>n+=m.length);o.observe(document.getElementById('nav'),{childList:true,subtree:true});setTimeout(()=>r(n),2000)})")
        assert n==0,('la barra si ricostruisce',n);ko=giro('#nav button',0);assert ko==0,('tocchi persi',ko);print('ok',w,'auto',auto,)
    print('ERR',er);b.close()
