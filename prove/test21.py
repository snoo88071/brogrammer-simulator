from playwright.sync_api import sync_playwright
# i pulsanti principali non si spostano mai; il testo non si seleziona; le finestre entrano animate e ignorano chi sta pedalando
JS="(()=>{const s=__g();Object.assign(s.f,%s);%s})()"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROME') or None,args=['--no-sandbox']);er=[]
    for w,h in ((390,844),(360,660),(1280,800),(820,900)):
        g=b.new_context(viewport={'width':w,'height':h},has_touch=w<800).new_page();g.set_default_timeout(6000);g.route('**/fonts.g*',lambda r:r.abort());g.on('pageerror',lambda e:er.append(str(e)));W=lambda n=350:g.wait_for_timeout(n)
        g.goto('file://'+__import__('os').path.abspath('../gioco')+'/index.html')
        try: g.add_style_tag(path='ui/locali.css')
        except Exception: pass
        W();g.click('[data-a=intro]')
        while g.locator('[data-a=go1]').count()==0: g.locator('[data-a=intro]').click();W(60)
        # ultimo testo: il pulsante arriva solo a frase finita
        op=lambda:float(g.evaluate("getComputedStyle(document.querySelector('[data-a=go1]')).opacity"))
        g.evaluate("ty&&0") if False else None
        W(250);assert g.evaluate("document.querySelector('#dl').classList.contains('typing')") and op()<.1,('pulsante troppo presto',op())
        g.wait_for_function("()=>!document.querySelector('#dl').classList.contains('typing')",timeout=30000);W(450);assert op()>.9;g.click('[data-a=go1]');W(500)
        for q in ('#res','#rd','h1,h2,h3','body'): assert g.evaluate("q=>getComputedStyle(document.querySelector(q)).userSelect",q)=='none',q
        y=lambda k='#rd':round(g.locator(k).bounding_box()['y']);y0=y();r=g.locator('#rd').bounding_box();assert r['y']>=0 and r['y']+r['height']<=h,r
        g.evaluate("(()=>{const s=__g();for(const k of ['bar','study','slp','ddog','pat','ins','sea','ill','flu','skill','hell','offers','review','ai','auto','piva'])s.tp[k]=1;s.nextRev=1e9;s.dlvT=9})()")
        P=[('energia','{slp:1,bar:1}',''),('stanza','{room:1}',''),('studio e sanità','{study:1,pat:1}','s.xm=9;s.xp=3'),('tutto il resto','{pages:1,hell:1,bug:1}','s.hell=60;s.bug=0;s.xm=50')]
        for n,f,x in P:
            if 'bug' in f: f=f.replace(',bug:1','')
            g.evaluate(JS%(f,x));W(450);assert abs(y()-y0)<=1,(w,n,'Pedal si è spostato',y0,y())
        if w<900:
            g.evaluate("(document.querySelector('.phone')&&innerWidth>=760?document.getElementById('ph'):window).scrollTo(0,500)");W();assert abs(y()-y0)<=1,'scorrendo si sposta';t=g.locator('#res').bounding_box();assert 25<=t['y']-(0 if w<760 else g.locator('#ph').bounding_box()['y'])<62,('risorse non fisse',t)
        # portatile
        g.evaluate("(()=>{const s=__g();Object.assign(s.b,{chairf:1,tbl:1,lap:1});s.s.hello=1;s.f.code=1})()");W(400)
        if g.locator('#boot').count(): g.click('#boot')
        W();y1=y('#wr');g.evaluate("(()=>{const s=__g();s.f.bug=1;s.bug=5;s.s.prompt=1;s.done=2;s.f.pap=1})()");W(450);assert abs(y('#wr')-y1)<=1,(w,'Write si è spostato')
        assert g.evaluate("[...document.querySelectorAll('#prim button')].every(e=>{const r=e.getBoundingClientRect();return [[.5,.5],[.2,.15],[.8,.85]].every(([a,b])=>e.contains(document.elementFromPoint(r.x+r.width*a,r.y+r.height*b)))})"),(w,'qualcosa copre i pulsanti')
        g.screenshot(path=f'/tmp/p{w}.png')
        # finestra mentre si pedala veloce: niente chiusura, niente frase saltata, niente selezione
        b0=g.locator('#rd').bounding_box();g.evaluate("__g().tp.pat=0")
        for i in range(9): g.mouse.click(b0['x']+b0['width']/2,b0['y']+b0['height']/2);W(110)
        assert g.evaluate("dlg.open&&document.querySelector('#dl').classList.contains('typing')"),(w,'la finestra è stata toccata per sbaglio');assert g.evaluate("getSelection().toString()")==''
        assert g.evaluate("getComputedStyle(dlg).animationName")=='din'
        assert g.evaluate("[...document.querySelectorAll('#prim button,#acts button')].every(e=>e.scrollHeight<=e.clientHeight+1&&e.scrollWidth<=e.clientWidth+1)"),(w,'testo fuori dal pulsante')
        assert g.evaluate('document.documentElement.scrollWidth')<=w;print('ok',w)
    print('ERR',er);b.close()
