from layout import folder, load_fixture, sync_playwright, shutil
from pathlib import Path

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"))
    for w,h,lang in [(1440,900,'en'),(689,889,'en'),(390,844,'zh'),(320,658,'en'),(768,1024,'zh')]:
        page=browser.new_page(viewport={'width':w, 'height':h}, has_touch=w<=768,accept_downloads=True,
            reduced_motion='reduce',permissions=['clipboard-write','clipboard-read'])
        page.set_default_timeout(4000)
        errors=[]
        page.on('pageerror',lambda error: errors.append(str(error)))
        load_fixture(page)
        page.evaluate('document.fonts.ready')
        find=page.locator
        def click(selector):
            if w<=768: find(selector).tap()
            else: find(selector).click()
        def snap(name):
            page.screenshot(path=folder/f'{name}-{w}.png')
        if lang=='zh': click('.language')
        assert page.evaluate('document.documentElement.lang').startswith(lang)
        assert not find('#intro').count()
        assert find('.object').count()==7
        for selector in ['.resume-link', '.hero-base .download']:
            with page.expect_download() as saved:
                click(selector)
            pdf = saved.value
            assert pdf.suggested_filename == 'Kingsley_Liu_Resume.pdf'
            assert not pdf.failure(), pdf.failure()
            assert pdf.path().read_bytes() == (Path(__file__).resolve().parents[1]/'assets'/pdf.suggested_filename).read_bytes()
            print('Download verified',selector,w)
        for thing in ['calculator','keys','golf','travel','cycling','photo']:
            page.evaluate("scrollTo(0,0)")
            click('.'+thing+' .front')
            if thing in ('keys','travel','cycling'):
                assert find('#case.viewer').is_visible()
                if thing=='travel':
                    expected='https://kingsley-travels.kingsleyliu518.chatgpt.site/?lang='+lang
                    assert find('iframe').get_attribute('src')==expected
                    assert find('.viewer-action').get_attribute('href')==expected
                    click('#close')
                    find('iframe').wait_for(state='detached')
                    continue
                count=4 if thing=='keys' else 5
                assert find('.photo-strip button').count()==count
                page.wait_for_selector('.photo-mat img')
                page.evaluate("Promise.all(Array.from(document.querySelectorAll('.photo-strip img'),i=>i.decode()))")
                if w<500:
                    assert find('#case').bounding_box()['height']<h*.95
                snap(thing)
                click('.photo-arrow.next')
                assert find('.photo-index').inner_text()==f'02 / 0{count}'
                if w==390:
                    page.wait_for_function("document.querySelector('.photo-mat img').src===document.querySelector('[data-slide=\"1\"] img').src")
                    snap(thing+'-second')
                page.keyboard.press('ArrowLeft')
                assert find('.photo-index').inner_text().startswith('01')
                click('[data-slide="2"]')
                assert find('.photo-index').inner_text().startswith('03')
                click('.viewer-action')
                if thing=='cycling':
                    page.wait_for_url('**/index.html#connect')
                    assert not find('#case').is_visible(), (page.url,find('#case').get_attribute('class'))
                    continue
            else:
                card=find('.flipped .reverse').bounding_box()
                assert 0<card['x']<w-card['width'], (w,thing,card)
                if thing in ('calculator','golf'): snap(thing)
                if thing=='photo':
                    click('.flipped .reverse a')
                    assert page.url.endswith('#experience')
                    continue
                click('.flipped [data-open]')
            if thing in ('keys','calculator','golf'):
                assert find('#case').is_visible()
                if thing=='keys':
                    click('button[data-map="1"]')
                    assert 'bind' in find('#map').get_attribute('src')
                    page.wait_for_function("document.getElementById('map').naturalWidth>0")
                    snap('game')
                if thing=='golf':
                    snap('project')
                    try:
                        page.evaluate("document.querySelector('dialog video').play()")
                        page.wait_for_function("document.querySelector('dialog video').currentTime>0.1")
                        print(w, "video playing")
                    except Exception as err:
                        print("Video issue",str(err)[:350],page.evaluate("document.querySelector('dialog video').error?.message"))
                        errors.append('video')
                page.keyboard.press('Escape')
                assert not find('dialog').is_visible()
                if thing=='keys':
                    assert not find('.flipped').count()
                    continue
                assert find('.flipped').count()==1
                page.keyboard.press('Escape')
                assert find('.flipped').count()==0
        for row in find('summary').all():
            row.click()
            assert row.locator('..').evaluate('d=>d.open')
            row.click()
        click('nav a[href="#work"]')
        for key, total in [('research',2),('product',2),('all',4)]:
            click('[data-filter='+key+']')
            assert find('.project').count()==total
        click('.project.sentiment')
        assert find('dialog svg[role=img]').is_visible()
        click('#close')
        click('nav a[href="#connect"]')
        snap('locked')
        assert find('.card-back').evaluate("el=>el.inert")
        for i in range(4):
            click(f'#conditions input[value="{i}"]')
            assert find('#progress').inner_text()==f'{i+1} / 4'
            assert find('.business-card.revealed').count()==int(i==3)
        assert len(find('.card-back a').all())==4
        for role in ('GitHub','LinkedIn'):
            assert find(f'.card-back [aria-label={role}]').get_attribute('href').startswith('https://')
        assert find('#phone').get_attribute('href')=='tel:'+find('#phone').inner_text().replace(' ','')
        assert find('#email').get_attribute('href')=='mailto:'+find('#email').inner_text()
        snap('connect')
        click('#copy')
        page.wait_for_function("document.querySelector('#copy').innerText.match(/Copied|已复制/)")
        assert page.evaluate('navigator.clipboard.readText()')==find('#email').text_content()
        click('.language')
        assert find('#conditions input:checked').count()==4
        assert find('.business-card.revealed').count()==1
        click('#reset-card')
        assert find('.card-back').evaluate("el=>el.inert")
        click('#reveal')
        assert not find('.card-back').evaluate("el=>el.inert")
        click('#conditions input[value="2"]')
        assert find('.card-back').evaluate("el=>el.inert")
        assert find('#progress').inner_text()=='3 / 4'
        page.reload()
        page.wait_for_selector("body[data-ready]")
        assert page.evaluate('document.documentElement.lang').startswith('zh' if lang=='en' else 'en')
        assert not errors, errors
        print(w,lang,"passed")
        page.close()
    browser.close()
