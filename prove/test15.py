from playwright.sync_api import sync_playwright
# Regressione 23 dic: la spiegazione si digita anche se il giocatore stava toccando in fretta, e suona anche senza aver visto la intro
def TK(g): # chiude una spiegazione: prima il personaggio, poi (se c'e) la pagina di informazioni
    g.locator('[data-a=tipok]').click();g.wait_for_timeout(850)
    if g.evaluate("document.getElementById('dlg').open&&!!document.querySelector('#dl .info')"): g.locator('[data-a=tipok]').click()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROME') or None,args=['--no-sandbox','--autoplay-policy=user-gesture-required'])
    g=b.new_context(viewport={'width':1000,'height':800}).new_page();g.set_default_timeout(5000);er=[]
    g.route('**/fonts.g*',lambda r:r.abort());g.on('pageerror',lambda e:er.append(str(e)));W=lambda n=300:g.wait_for_timeout(n)
    g.add_init_script("window.__n=0;const o=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){__n++;return o.apply(this,a)}")
    g.goto('file://'+__import__('os').path.abspath('../gioco')+'/index.html');W();g.click('[data-a=intro]');g.click('[data-a=go]');W();g.reload();W(850)
    assert g.evaluate("__n")==0
    bb=g.locator('#rd').bounding_box();x,y=bb['x']+bb['width']/2,bb['y']+20;g.mouse.click(x,y)
    g.evaluate("()=>{const s=__g();s.dlvT=20;s.nextRev=1e9;for(const k of ['bar','room','slp','study','ddog'])s.f[k]=1;s.tp.bar=s.tp.slp=s.tp.study=1}")
    seen=[]
    for i in range(14): g.mouse.click(x,y);W(110);seen.append(g.evaluate("[dlg.open,document.querySelector('#ty span')?.textContent.length||0,document.querySelector('.late')?getComputedStyle(document.querySelector('.late')).opacity:'']"))
    print(seen[-1]);full=len(g.get_attribute('#ty','aria-label'));assert seen[-1][0] and 0<seen[-1][1]<full,'testo completato dai tocchi veloci';assert seen[-1][2]=='0'
    g.screenshot(path='/tmp/w1.png');g.wait_for_function("()=>!dlg.querySelector('.typing')",timeout=9000);W(400);print('suoni',g.evaluate("__n"),'lettere',full);assert g.evaluate("__n")>15
    assert g.evaluate("getComputedStyle(document.querySelector('.late')).opacity")=='1' and not g.locator('.does').count(),'le informazioni devono arrivare dopo, al posto del messaggio';g.screenshot(path='/tmp/w2.png');g.click('[data-a=tipok]');W(850);assert g.locator('.info .does').count() and not g.locator('#ty').count(),'il messaggio deve andarsene';g.click('[data-a=tipok]');W();assert not g.evaluate("dlg.open")
    # un tocco voluto completa il testo
    g.evaluate("()=>{__g().f.pat=1}");W(1300);g.click('#dl h2');W(50);assert not g.evaluate("!!dlg.querySelector('.typing')");W(850);TK(g);W();assert not g.evaluate("dlg.open")
    print('ERR',er);b.close()
