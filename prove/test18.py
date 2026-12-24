from playwright.sync_api import sync_playwright
# telefono all'inizio; con il portatile si passa al computer (accensione una volta sola); fallendo si torna al telefono
def TK(g): # chiude una spiegazione: prima il personaggio, poi (se c'e) la pagina di informazioni
    g.locator('[data-a=tipok]').click();g.wait_for_timeout(850)
    if g.evaluate("document.getElementById('dlg').open&&!!document.querySelector('#dl .info')"): g.locator('[data-a=tipok]').click()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROME') or None,args=['--no-sandbox']);er=[]
    for w,h in ((390,844),(820,900),(1280,800)):
        c=b.new_context(viewport={'width':w,'height':h});g=c.new_page();g.set_default_timeout(6000)
        g.route('**/fonts.g*',lambda r:r.abort());g.on('pageerror',lambda e:er.append(str(e)));W=lambda n=350:g.wait_for_timeout(n);C=lambda k:g.evaluate("k=>document.body.classList.contains(k)",k)
        g.goto('file://'+__import__('os').path.abspath('../gioco')+'/index.html');W();g.click('[data-a=intro]');g.click('[data-a=go]');W()
        assert C('phone') and not C('pc') and not g.locator('#ed').is_visible();g.click('#top');W();assert g.evaluate("__g().day")>0,'la mappa non pedala'
        g.evaluate("(()=>{const s=__g();Object.assign(s.b,{chairf:1,tbl:1,lap:1});Object.assign(s.f,{room:1,slp:1,bar:1,study:1});for(const k of ['bar','study','slp','ddog','pat','coffee','gas','ins','sea','ill','flu','skill','offers','ai','piva'])s.tp[k]=1;s.f.auto=1})()");W(850)
        assert C('pc') and g.locator('#boot').count(),'manca il passaggio';assert not g.evaluate('dlg.open'),'finestra durante l accensione'
        g.click('#boot');W(700);assert g.evaluate('dlg.open') and g.locator('#dl .inf').count(),'auto deve essere solo informazioni';W(850);TK(g);W()
        d=g.evaluate("__g().day");g.click('#fon');W(300);assert g.evaluate("__g().day")>d,'il telefono piccolo non pedala'
        g.evaluate("__g().s.hello=1;__g().f.code=1");W(850);x=g.inner_text('#ed');g.click('#ed');W(300);assert len(g.inner_text('#ed'))>len(x),'l editor non scrive'
        for _ in range(3): g.click('#wr')
        W(300);assert 'e' not in g.inner_text('#ed').lower(),'c e una E';[g.click('#wr') for _ in range(34)];W(400);x=g.inner_text('#ed');assert 'e' in x and '*' not in x,('la E non torna',x);n0=g.evaluate('__g().edp')
        assert g.evaluate("document.documentElement.scrollWidth")<=w,'esce dallo schermo'
        for k in ('#wr','#opt','[data-a="tab|room"]'):
            r=g.locator(k).bounding_box();assert r['x']>=0 and r['x']+r['width']<=w and r['y']+r['height']<=h,(k,r)
        g.click('[data-a="tab|room"]');W();assert g.locator('#scene').is_visible() and not g.locator('#ed').is_visible()
        assert g.evaluate("[...document.querySelectorAll('#view .list')].every(e=>e.scrollHeight<=e.clientHeight+1)"),'lista tagliata'
        g.wait_for_timeout(5200);g.reload();W(700);assert C('pc') and not g.locator('#boot').count(),'si riaccende a ogni apertura';assert g.evaluate('__g().edp')>=n0,'il codice riparte da capo'
        g.evaluate("G.act.again(__g())");W(850);assert C('phone'),'dopo il fallimento si torna al telefono';c.close();print('ok',w)
    g=b.new_context(viewport={'width':390,'height':844}).new_page();g.set_default_timeout(6000);g.route('**/fonts.g*',lambda r:r.abort());g.on('pageerror',lambda e:er.append(str(e)))
    g.goto('file://'+__import__('os').path.abspath('../gioco')+'/index.html');W();g.click('[data-a=intro]');g.click('[data-a=go]');W()
    g.evaluate("(()=>{const s=__g();Object.assign(s,{money:200,dlvT:30,day:20,nextRev:1e9,nw:''});Object.assign(s.b,{chairf:1,tbl:1});Object.assign(s.f,{room:1,slp:1,bar:1,study:1,ulap:1});for(const k of ['bar','study','slp'])s.tp[k]=1})()");W(400)
    g.click('[data-a="tab|room"]');W();d=g.evaluate("__g().day");g.click('[data-a="one|lap"]');W(3100);assert g.evaluate('dlg.open') and 'real computer' in g.inner_text('#dl h2'),'la finestra del portatile non arriva con l acquisto';assert g.evaluate("__g().day")==d;g.screenshot(path='/tmp/lap.png')
    print('ERR',er);b.close()
