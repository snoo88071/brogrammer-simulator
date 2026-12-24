from playwright.sync_api import sync_playwright
from PIL import Image
import json
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROME') or None,args=['--no-sandbox'])
    g=b.new_context(viewport={'width':390,'height':844},has_touch=True).new_page();g.set_default_timeout(5000);er=[]
    g.route('**/fonts.g*',lambda r:r.abort());g.on('pageerror',lambda e:er.append(str(e)));W=lambda n=300:g.wait_for_timeout(n)
    g.add_init_script("""window.__db={};const sn=()=>({docs:Object.keys(__db).map(id=>({id,data:()=>__db[id]}))});let cb=()=>{};window.claude={use:async()=>({collection:()=>({onSnapshot(f){cb=f;setTimeout(()=>f(sn()),100)},doc:id=>({async set(v){__db[id]=v;cb(sn())},async update(v){Object.assign(__db[id],v);cb(sn())},async delete(){delete __db[id];cb(sn())}})}),doc:()=>({onSnapshot(f){setTimeout(()=>f({exists:false,metadata:{}}),100)},async set(){}})})};window.__poke=(id,v)=>{__db[id]={...__db[id],...v};cb(sn())}""")
    g.goto('file://'+__import__('os').path.abspath('../gioco')+'/index.html');W();g.click('[data-a=intro]');g.click('[data-a=go]');W()
    g.evaluate("()=>{const s=__g();Object.assign(s,{dlvT:20,money:90});for(const k of ['bar','room','slp','study','uchairf','utbl'])s.f[k]=1;for(const k of ['bar','study','slp','ddog','pat','gas','ins','sea','ill','flu','skill','offers'])s.tp[k]=1;s.b.chairf=1}");W(850)
    g.click('#opt');W();g.click('[data-a=bug]');W();g.click('[data-a="tab|room"]');W();g.click('#seg-go');W();m0=g.evaluate("__g().money");g.click('[data-a="one|tbl"]');W(120);g.screenshot(path='/tmp/k1.png');W(700);print('non comprato:',g.evaluate("__g().money")==m0)
    g.fill('#seg-x','Il tavolo costa troppo');g.click('[data-o="segt|numero"]');W();g.screenshot(path='/tmp/k2.png');g.click('[data-o=segs]');W(400)
    r=g.evaluate("Object.values(__db)[0]");print({k:(v if len(str(v))<120 else f'({len(str(v))} caratteri)') for k,v in r.items()});i=g.evaluate("Object.keys(__db)[0]")
    g.evaluate("i=>__poke(i,{stato2:'risolto',risposta:'Ora costa 18 dollari.'})",i);W();g.evaluate("document.getElementById('of-m').scrollTop=600");W();g.screenshot(path='/tmp/k3.png');g.click(f'[data-o="segu|{i}|chiuso"]');W();print('stato:',g.evaluate("Object.values(__db)[0].stato2"))
    # indica dentro l'officina
    g.click('[data-o="seg|officina"]');W();g.click('[data-o="sec|gig"]');W();g.click('#seg-go');g.click('[data-d="D.pizza"]>summary');W(850);print('officina:',g.inner_text('.of-card p')[:120])
    # riordino con due tocchi nello stesso punto
    g.click('[data-o="sec|txt"]');W();g.click('[data-d="pool.dlv"]>summary');W();q=g.locator('[data-o="ps|dlv|5|-1"]');q.scroll_into_view_if_needed();t=g.eval_on_selector_all('[data-d="pool.dlv"] textarea','e=>e.map(x=>x.value)');bb=q.bounding_box()
    for _ in range(3): g.mouse.click(bb['x']+20,bb['y']+10);W(250)
    n=g.eval_on_selector_all('[data-d="pool.dlv"] textarea','e=>e.map(x=>x.value)');print('riga 6 ora è la',n.index(t[5])+1,'ordine del resto intatto:',[x for x in n if x!=t[5]]==[x for x in t if x!=t[5]])
    g.click('[data-o="sec|test"]');W();g.click('[data-o=test]');g.wait_for_function("()=>/out of/.test(document.querySelector('#of-m').innerText)&&!document.querySelector('.of-pb')&&document.querySelectorAll('.of-c').length>30",timeout=300000);W();print('PROVE:',g.inner_text('#of-m p b'));print([x for x in g.eval_on_selector_all('.of-c span','e=>e.map(x=>x.innerText)') if x[0]!='✓']);g.screenshot(path='/tmp/k4.png');print('ERR',er);b.close()
w=Image.new('RGB',(1590,844),'white')
for i in range(4): w.paste(Image.open(f'/tmp/k{i+1}.png'),(i*400,0))
w.save('/tmp/mA.png')
