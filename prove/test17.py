from playwright.sync_api import sync_playwright
# alla decima pedalata, non prima, una finestra di sole informazioni spiega il tempo; una volta sola
def TK(g): # chiude una spiegazione: prima il personaggio, poi (se c'e) la pagina di informazioni
    g.locator('[data-a=tipok]').click();g.wait_for_timeout(850)
    if g.evaluate("document.getElementById('dlg').open&&!!document.querySelector('#dl .info')"): g.locator('[data-a=tipok]').click()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROME') or None,args=['--no-sandbox']);g=b.new_context(viewport={'width':390,'height':844}).new_page();g.set_default_timeout(5000);er=[]
    g.route('**/fonts.g*',lambda r:r.abort());g.on('pageerror',lambda e:er.append(str(e)));W=lambda n=350:g.wait_for_timeout(n)
    g.goto('file://'+__import__('os').path.abspath('../gioco')+'/index.html');W();g.screenshot(path='/tmp/q0.png');g.click('[data-a=intro]');g.click('[data-a=go]');W()
    for i in range(9): g.click('#rd');W(60)
    W(700);assert not g.evaluate("dlg.open"),'troppo presto';g.click('#rd');W(700);assert g.evaluate("dlg.open"),'non compare alla decima';assert g.locator('.mw').count(),'manca il calendario'
    g.click('#dl h2');W(850);g.screenshot(path='/tmp/q1.png');assert g.locator('#dl .inf').count() and not g.locator('#ty').count(),'qui il personaggio non deve parlare';print(g.inner_text('#dl'));TK(g);W();d=g.evaluate("__g().day");W(1500);assert g.evaluate("__g().day")==d
    for i in range(12): g.click('#rd');W(60)
    W(700);assert not g.evaluate("dlg.open");print('ERR',er);b.close()
