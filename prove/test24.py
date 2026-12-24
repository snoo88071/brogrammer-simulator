from playwright.sync_api import sync_playwright
import json,re
# stagioni, febbre, medico, conto dell'ospedale, bancarotta e ripartenza
SV=json.load(open('salvataggi_v20.json'));B=next(o['s'] for o in SV if o['m']==12);B['auto']=0;B['er']=0;B['nw']='';B['med']=None
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROME') or None,args=['--no-sandbox']);er=[]
    for w,h in ((390,844),(1280,800)):
        g=b.new_context(viewport={'width':w,'height':h}).new_page();g.set_default_timeout(6000);g.route('**/fonts.g*',lambda r:r.abort());g.on('pageerror',lambda e:er.append(str(e)));W=lambda n=450:g.wait_for_timeout(n)
        g.add_init_script("if(!localStorage.getItem('occasionale.save5'))localStorage.setItem('occasionale.save5',%s)"%json.dumps(json.dumps(B)));g.goto('file://'+__import__('os').path.abspath('../gioco')+'/index.html')
        try: g.add_style_tag(path='ui/locali.css')
        except Exception: pass
        W(700);S=lambda **x:g.evaluate("x=>{const s=__g();for(const k of ['bar','study','slp','bore','ddog','pat','ins','sea','ill','flu','skill','hell','offers','review','ai','auto','piva'])if(!(k in (x.tp||{})))s.tp[k]=1;const t=x.tp;delete x.tp;Object.assign(s,{nextRev:1e9,erT:1e9,illT:1e9,zz:null,er:0,offers:[],job:null},x);if(t)for(const k in t){s.tp[k]=0;s.f[k]=1}s.f.ins=1;s.mo=(Math.floor(s.day/45)+1)*45}",x)
        BAD=r'undefined|NaN|\{\w\}|\b(?:er|ins|sea|tip|ui|res|out|ilk|sean)\.\w'
        # quattro stagioni: colore del tempo e riga nella scheda Lavoro
        for m,k in ((6,'aut'),(9,'win'),(0,'spr'),(3,'sum')):
            S(day=m*45+5,slp=80,pat=70,money=300,ill=0,illT=0,ins=0);g.evaluate("{const f=__g().f;f.sea=f.uvitc=f.ujack=f.utherm=f.ubottle=1}");g.click('[data-a="tab|work"]');W();assert g.get_attribute('#top','data-sea')==k;x=g.inner_text('#view');assert not re.search(BAD,x),x;assert 'What it' in x and {'aut':'Cold','win':'Hypothermia','spr':'Pneumonia','sum':'Dehydration'}[k] in x,x;assert {'aut':'Fall','win':'Winter','spr':'Spring','sum':'Summer'}[k] in x,x[:300];g.evaluate("[...document.querySelectorAll('#view h2')].find(e=>/outside/.test(e.textContent)).scrollIntoView()");W(200);g.screenshot(path=f'/tmp/q{w}{k}.png')
        S(day=410,tp={'sea':1});W(1300);x=g.inner_text('#dl');assert 'The seasons' in x and 'heating' in x,x;g.screenshot(path=f'/tmp/q{w}m1.png');W(900);g.click('[data-a=tipok]');W()
        g.click('[data-a="tab|bills"]') if g.locator('[data-a="tab|bills"]').count() else None;W();assert 'Heating' in g.inner_text('#view')
        # febbre: finestra, barra, numeri sui pulsanti, letto fino a guarire
        S(day=410,ilk='cold',ill=30,slp=99,tp={'ill':1});W(1300);assert 'fine' in g.inner_text('#dl h2').lower();g.click('#dl h2');W(900);g.click('[data-a=tipok]');W(950);x=g.inner_text('.info');assert 'no insurance' in x and not re.search(BAD,x),x;g.screenshot(path=f'/tmp/q{w}m2.png');g.click('[data-a=tipok]');W()
        assert g.locator('#res .r-ill').count() and 'illness' in g.inner_text('#rd').lower();assert '3 days' in g.inner_text('[data-a=den]') and 'healthy again' in g.inner_text('[data-a=den]');assert not g.locator('[data-a=doc]').count();g.screenshot(path=f'/tmp/q{w}f.png')
        assert g.evaluate("[...document.querySelectorAll('#prim button,#acts button')].every(e=>e.scrollHeight<=e.clientHeight+1&&e.scrollWidth<=e.clientWidth+1)"),'testo fuori dal pulsante'
        g.click('[data-a=den]');g.wait_for_function('()=>!__g().zz');assert g.evaluate('__g().ill')==0
        W(2500);S(day=410,ilk='hypo',ill=90,ins=1,money=300,docT=0);W();assert 'See a doctor' in g.inner_text('#acts');g.screenshot(path=f'/tmp/q{w}g.png');g.click('[data-a=doc]');W();assert g.evaluate('[__g().ill,__g().money]')==[30,275] and g.locator('[data-a=doc][disabled]').count()
        g.click('[data-a="tab|people"]');W();g.get_by_text('Health',exact=True).first.click();W();x=g.inner_text('#view');assert 'Hypothermia 30/100' in x and not re.search(BAD,x),x[:500]
        # non assicurato, febbre a cento: conto, bancarotta, si ricomincia
        S(day=420,ilk='pneu',ill=99.9,ins=0,money=212,slp=70,piva=0);W();g.click('#rd');W(1500);x=g.inner_text('#dl');assert 'Warmth' in x and 'You owe' in x and '$212' in x and not re.search(BAD,x),x
        n=[int(v.replace(',','')) for v in re.findall(r'\$([\d,]+)',x)];i=max(range(len(n)),key=lambda i:n[i]);assert sum(n[:i])==n[i] and 75000<n[i]<87000,n;g.screenshot(path=f'/tmp/q{w}h.png')
        assert g.evaluate("(()=>{const d=document.getElementById('dlg');return d.scrollWidth<=d.clientWidth+1})()")
        g.locator('[data-a=bust]').scroll_into_view_if_needed();g.screenshot(path=f'/tmp/q{w}h2.png');g.click('[data-a=bust]');W(1500);x=g.inner_text('#dl');assert 'insurance' in x and not re.search(BAD,x),x;g.screenshot(path=f'/tmp/q{w}i.png');g.locator('[data-a=again]').click();W(900)
        assert g.evaluate('[__g().life,__g().med,__g().er,__g().ill]')==[g.evaluate('__g().life'),None,0,0] and g.evaluate('__g().life')>=1;print('ok',w)
    print('ERR',er);b.close()
