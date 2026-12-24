from playwright.sync_api import sync_playwright
from PIL import Image
import json
cfg=json.dumps({"n":{},"t":{"intro.2":"My girlfriend dumped me. By text. She went with the guy she told me not to worry about.","intro.9a":"Good thing is I had enough savings."},"add":{},"ts":5})
def TK(g): # chiude una spiegazione: prima il personaggio, poi (se c'e) la pagina di informazioni
    g.locator('[data-a=tipok]').click();g.wait_for_timeout(850)
    if g.evaluate("document.getElementById('dlg').open&&!!document.querySelector('#dl .info')"): g.locator('[data-a=tipok]').click()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROME') or None,args=['--no-sandbox','--autoplay-policy=user-gesture-required'])
    g=b.new_context(viewport={'width':390,'height':844}).new_page();g.set_default_timeout(5000);er=[]
    g.route('**/fonts.g*',lambda r:r.abort());g.on('pageerror',lambda e:er.append(str(e)));W=lambda n=400:g.wait_for_timeout(n)
    g.add_init_script("window.__n=0;const o=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){__n++;(window.__b??=new Set()).add(this.buffer);return o.apply(this,a)};if(!localStorage.getItem('occasionale.officina'))localStorage.setItem('occasionale.officina',%s)"%json.dumps(cfg))
    g.goto('file://'+__import__('os').path.abspath('../gioco')+'/index.html');W();g.screenshot(path='/tmp/y0.png')
    g.click('[data-a=intro]');W(700);v=g.inner_text('#ty span:first-child');g.screenshot(path='/tmp/y1.png');print('a metà:',repr(v),'suoni',g.evaluate("[__n,__b?.size]"))
    g.click('[data-a=intro]');W(50);print('completata:',g.inner_text('#ty span:first-child'));g.click('[data-a=intro]');W(5500);print('riga 2 intera:',g.inner_text('#ty'),'righe',g.locator('.intro p').count(),'suoni',g.evaluate("[__n,__b.size]"));g.screenshot(path='/tmp/y2.png')
    for i in range(20):
        if g.locator('[data-a=go1]').count(): break
        g.click('[data-a=intro]');W(60)
    print('ultima:',g.get_attribute('#ty','aria-label'));g.click('#ty');W(400);print('ancora aperta dopo 1 tocco:',g.evaluate("dlg.open"));g.click('[data-a=go1]');W();print('chiusa:',not g.evaluate("dlg.open"))
    g.evaluate("()=>{const s=__g();Object.assign(s,{dlvT:14,slp:70});for(const k of ['bar','room','slp','study'])s.f[k]=1;s.tp.slp=s.tp.bar=1}");W(1400);g.screenshot(path='/tmp/y3.png');g.click('#dl h2');W(850);g.screenshot(path='/tmp/y4.png');TK(g);W();print('spiegazione chiusa',not g.evaluate("dlg.open"))
    g.click('#opt');W();g.click('[data-a=snd]');W();print(g.inner_text('[data-a=snd]'));g.click('[data-a=office]');W();g.click('[data-o="sec|txt"]');W();g.click('[data-d="pool.intro"]>summary');W();l=g.locator('[data-d="pool.intro"] textarea').count();g.click(f'[data-o="ps|intro|{l-1}|-1"]');W();print('riordino:',g.eval_on_selector_all('[data-d="pool.intro"] textarea','e=>e.slice(-2).map(x=>x.value)'))
    g.click('[data-o=pi]');W(850);print('anteprima',g.evaluate("dlg.open"));print('ERR',er);b.close()
w=Image.new('RGB',(1990,844),'white')
for i in range(5): w.paste(Image.open(f'/tmp/y{i}.png'),(i*400,0))
w.save('/tmp/mA.png')
