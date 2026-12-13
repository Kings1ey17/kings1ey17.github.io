"""Interruption, keyboard support and contact layout with animations enabled."""
from layout import folder, load_fixture, sync_playwright, shutil

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    page = browser.new_page(viewport={"width":1280, "height":800})
    page.set_default_timeout(3000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    load_fixture(page)
    page.evaluate('document.fonts.ready')
    for size in [(1280,800),(390,844),(320,640),(1440,900)]:
        width,height = size
        page.set_viewport_size(dict(width=width,height=height))
        page.evaluate("scrollTo({top:0,behavior:'instant'})")
        for item in ('golf','keys','calculator','photo','travel','cycling'):
            obj=page.locator('.object.'+item)
            obj.locator('.front').focus()
            page.keyboard.press('Enter')
            page.keyboard.press('Escape')
            page.keyboard.press('Space')
            if item in ('travel','keys','cycling'):
                page.wait_for_selector('dialog.viewer[open]')
                assert page.locator('#close').evaluate("el=>document.activeElement===el")
                page.keyboard.press('Escape')
                assert obj.locator('.front').evaluate("el=>el===document.activeElement")
                continue
            page.wait_for_function("""() => document.querySelector('.flipped .reverse')
             && !document.querySelector('.flipped .reverse').getAnimations().length""")
            assert obj.locator('.unflip').evaluate("e=>e===document.activeElement")
            page.keyboard.press('Escape')
            assert obj.locator('.front').evaluate("e=>e===document.activeElement")
        page.locator('.actions a').first.click()
        page.wait_for_function("() => document.getElementById('work').getBoundingClientRect().top<=110")
        page.locator('.project.fairway').click()
        page.wait_for_selector('dialog[open]')
        page.keyboard.press('Escape')
        assert page.locator('.project.fairway').evaluate("e=>document.activeElement===e")
        page.locator('nav a').last.click()
        page.wait_for_function("() => document.getElementById('connect').getBoundingClientRect().top<innerHeight*0.35")
        for c in page.locator('#conditions input').all():
            c.focus()
            page.keyboard.press('Space')
        page.wait_for_function("() => document.querySelector('.business-card.revealed') && !document.querySelector('.business-card').getAnimations().length")
        assert page.locator('.card-front').evaluate('el=>el.inert')
        page.keyboard.press('Tab')
        assert page.locator('#reset-card').evaluate("e=>e===document.activeElement")
        page.keyboard.press('Enter')
        page.keyboard.press('Enter')
        assert page.locator('.business-card.revealed').count()==1
        for c in page.locator('#conditions input').all():
            c.uncheck()
        print('Passed motion, focus and contact card',size)

    page.set_viewport_size({'width':1440,'height':900})
    page.locator('nav a[href="#work"]').click()
    page.wait_for_function("() => Math.abs(document.getElementById('work').getBoundingClientRect().top-90)<=2")
    for cls, motion in [('fairway','.screen'), ('comms','.pin-target'), ('bonds','.paths path'), ('sentiment','.data-bar')]:
        project = page.locator('.project.'+cls)
        project.hover()
        page.wait_for_selector('.'+cls+'.previewing')
        if cls=='fairway':
            page.wait_for_function("""()=>{const v = document.querySelector('.fairway video')
                return v.muted && v.currentTime>0.5 && !v.paused}""")
        elif cls=='comms':
            page.wait_for_function("()=>getComputedStyle(document.querySelector('.pin-target')).opacity==='1'")
        else:
            assert project.locator(motion).first.evaluate("el=>el.getAnimations().length>0")
        project.screenshot(path=folder/f'{cls}-preview.png', animations='allow')
        page.mouse.move(10,10)
        assert not page.locator('.previewing').count()
        assert page.locator('.fairway video').evaluate('v=>v.paused')
        print("Verified",cls)
    page.emulate_media(reduced_motion='reduce')
    page.locator('.project.fairway').hover()
    assert not page.locator('.previewing').count()
    browser.close()
    assert not errors,errors
