from playwright.sync_api import sync_playwright
import re
from PIL import Image
BAD=r'\{\w+\}|undefined|NaN|\b(?:ui|log|hr|c|s|b|p|w|tr|ai|k|m|br|l|u|bill|sub|plan|act|zz|work|prod|room|d|wk|bar|you|vid|bz|over|intro|mom|goal|role|pc|ins|er|trip|stay|gig)\.[a-z]\w*(?:\.\w+)?'
def TK(g): # chiude una spiegazione: prima il personaggio, poi (se c'e) la pagina di informazioni
    g.locator('[data-a=tipok]').click();g.wait_for_timeout(850)
    if g.evaluate("document.getElementById('dlg').open&&!!document.querySelector('#dl .info')"): g.locator('[data-a=tipok]').click()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROME') or None,args=['--no-sandbox'])
    g=b.new_context(viewport={'width':390,'height':844}).new_page();g.set_default_timeout(5000);er=[]
    g.route('**/fonts.g*',lambda r:r.abort());g.on('pageerror',lambda e:er.append(str(e)));W=lambda n=400:g.wait_for_timeout(n)
    g.goto('file://'+__import__('os').path.abspath('../gioco')+'/index.html');W();g.click('[data-a=intro]');g.click('[data-a=go]');W()
    g.screenshot(path='/tmp/n1.png');d=g.evaluate("__g().day");W(3000);print('fermo 3 s, giorni passati:',g.evaluate("__g().day")-d)
    _c=g.click
    def clk(sel,**k):
        for _ in range(4):
            if 'tipok' not in sel and '#dl' not in sel and 'data-a=go' not in sel:
                while g.evaluate("document.getElementById('dlg').open"): _c('#dl h2') if g.locator('#dl h2').count() else 0;W(850);_c('[data-a=tipok]',timeout=9000);W(60)
            try: return _c(sel,timeout=1500,**k)
            except Exception as e: last=e
        raise last
    g.click=clk
    seen=[];bad=set();n=0
    def look():
        global n
        f=g.evaluate("Object.entries(__g().rv).map(x=>x[0])")
        for k in f:
            if k not in seen: seen.append(k);print(f"  tocchi {n:4d}  giorno {g.evaluate('__g().day'):.0f}  {k:10s} schede {g.inner_text('#nav').split() if g.locator('#nav button').count() else []}")
    tips=[]
    for r in range(620):
        if g.evaluate("document.getElementById('dlg').open"):
            tips.append(g.inner_text('#dl h2'));bad|=set(re.findall(BAD,g.inner_text('#dl')));g.screenshot(path=f'/tmp/t{len(tips)}.png');(W(850),g.click('#dl h2'),W(850),TK(g));W(150)
        if g.evaluate('!!__g().zz'): W(700);continue
        g.click('#rd',force=True);n+=1
        if r%8==0:
            look();bad|=set(re.findall(BAD,g.inner_text('body')))
            s=g.evaluate("(()=>{const s=__g();return {m:s.money,slp:s.slp,zz:!!s.zz,st:!!s.f.study,wk:G.week(s),nw:s.nw,due:G.billSum(s),xp:s.xp}})()")
            if s['zz']: W(300);continue
            if s['slp']<35 and g.locator('#acts [data-a=den]').count(): g.click('#acts [data-a=den]');W(330);g.screenshot(path='/tmp/n3.png');W(900);g.screenshot(path='/tmp/n6.png')
            elif s['st'] and s['wk']<3 and r%24==0: g.click('[data-a=study]');W(1100);g.screenshot(path='/tmp/n2.png')
            if g.evaluate("document.getElementById('dlg').open"): continue
            if s['m']>(s['due'] if s['wk']>1 else 0)+5:
              for t in ['room','people','work']:
                W(260)
                if g.evaluate("document.getElementById('dlg').open"): break
                if g.locator(f'[data-a="tab|{t}"]:visible').count():
                    g.click(f'[data-a="tab|{t}"]');W(60)
                    for q in ['[data-a^="one|"]','[data-a^="pc|"]','[data-a^="gigsel|"]' if n%200<8 else 'x-y','[data-a="insure"]']:
                        l=g.locator('#view '+q+':not([disabled])')
                        if l.count() and not g.evaluate("document.getElementById('dlg').open"): l.first.evaluate('e=>e.click()');W(60)
    print('spiegazioni',tips)
    if g.evaluate("document.getElementById('dlg').open"): (W(850),g.click('#dl h2'),W(850),TK(g));W()
    look();W(850);g.click('[data-a="tab|room"]');W();g.evaluate("scrollTo(0,0)");W();g.screenshot(path='/tmp/n4.png')
    g.click('#dia');W();print('DIARIO\n'+g.inner_text('#view'));g.click('[data-a=older]') if g.locator('[data-a=older]').count() else 0;W();print(g.inner_text('#view'))
    if g.locator('[data-a="tab|people"]').count(): g.click('[data-a="tab|people"]');W();g.evaluate("scrollTo(0,250)");W();g.screenshot(path='/tmp/n5.png')
    print('testi rotti',bad,'ERR',er);b.close()
w=Image.new('RGB',(2390,844),'white')
for i in range(6):
    try:w.paste(Image.open(f'/tmp/n{i+1}.png'),(i*400,0))
    except Exception as e: print(e)
w.save('/tmp/mA.png')
