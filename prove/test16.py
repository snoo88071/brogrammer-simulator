from playwright.sync_api import sync_playwright
from PIL import Image
# schede Room e You alleggerite, corsivo nei testi digitati
def TK(g): # chiude una spiegazione: prima il personaggio, poi (se c'e) la pagina di informazioni
    g.locator('[data-a=tipok]').click();g.wait_for_timeout(850)
    if g.evaluate("document.getElementById('dlg').open&&!!document.querySelector('#dl .info')"): g.locator('[data-a=tipok]').click()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROME') or None,args=['--no-sandbox']);g=b.new_context(viewport={'width':390,'height':844}).new_page();g.set_default_timeout(5000);er=[]
    g.route('**/fonts.g*',lambda r:r.abort());g.on('pageerror',lambda e:er.append(str(e)));W=lambda n=350:g.wait_for_timeout(n)
    g.goto('file://'+__import__('os').path.abspath('../gioco')+'/index.html');W();g.click('[data-a=intro]');g.click('[data-a=go]');W()
    g.evaluate("()=>{const s=__g();Object.assign(s,{dlvT:60,slp:60,pat:55,money:140,day:12,nw:'uplant',nextRev:1e9});for(const k of ['bar','room','slp','study','ddog','dgroc','pat','line','bcoffee','grass','ins','uchairf','utbl','ulap','umat','uplant','utowel','cbike'])s.f[k]=1;s.rv.uplant=10;for(const k of ['bar','study','slp','ddog','pat','ins','sea','ill','flu','skill'])s.tp[k]=1;for(const k of ['chairf','tbl','mat'])s.b[k]=1}");W(850)
    g.click('[data-a="tab|room"]');W();g.evaluate("scrollTo(0,250)");W();g.screenshot(path='/tmp/j1.png');n=g.locator('#view p').count();print('paragrafi in Room:',n);assert n<=9
    g.click('[data-a^="tog|got"]');W();assert g.locator('.own').count()==3;g.click('[data-a^="tog|got"]');W();assert g.locator('.own').count()==0
    g.click('[data-a="tab|people"]');W();print('sezioni:',g.eval_on_selector_all('.subs button','e=>e.map(x=>x.textContent)'));g.screenshot(path='/tmp/j2.png')
    g.click('[data-a="sec|health"]');W();g.screenshot(path='/tmp/j3.png');W()
    assert not g.locator('[data-a="sec|energy"],[data-a^="buy|coffee"],[data-a^="buy|energy"]').count(),'il caffè è ancora in vendita'
    g.evaluate("__g().f.hell=1");W(1600);assert g.evaluate("dlg.open"),'manca la finestra del tutorial hell';g.click('#dl h2');W(850);assert g.locator('#ty em').inner_text()=='It looked at me.' and '*' not in g.inner_text('#ty');g.screenshot(path='/tmp/j4.png');TK(g);W()
    g.click('[data-a="tab|work"]');W();g.evaluate("scrollTo(0,200)");W();g.screenshot(path='/tmp/j5.png');print('ERR',er);b.close()
w=Image.new('RGB',(1990,844),'white')
for i in range(5): w.paste(Image.open(f'/tmp/j{i+1}.png'),(i*400,0))
w.save('/tmp/mA.png')
