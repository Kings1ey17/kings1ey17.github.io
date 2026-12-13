"""Album deep links, touch swipes, and lazy loading with an offline atlas stub."""
from layout import load_fixture, sync_playwright, shutil, folder
from playwright.sync_api import expect

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    page.set_default_timeout(5000)
    requests=[]
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('request',lambda r:requests.append(r.url))
    load_fixture(page)
    atlas='https://kingsley-travels.kingsleyliu518.chatgpt.site/?lang=en'
    assert not any('/albums/' in url or url.startswith(atlas) for url in requests)
    page.route(atlas,lambda r:r.fulfill(content_type='text/html',body="""<h1>Travel home</h1>
      <script>parent.postMessage('kingsley-atlas:ready','*')</script>"""))
    base='https://portfolio.test/index.html'
    find=page.locator
    touch=page.context.new_cdp_session(page)
    def swipe(x1,x2):
        for event,x in [('touchStart',x1),('touchMove',x2),('touchEnd',None)]:
            touch.send('Input.dispatchTouchEvent',{'type':event,'touchPoints':[{'x':x,'y':378}] if x else []})
    for slug,number in [('keys',4),('cycling',5)]:
        page.goto(base+'#'+slug)
        expect(find('.photo-strip button')).to_have_count(number)
        page.evaluate("Promise.all(document.querySelector('#case').getAnimations().map(a=>a.finished))")
        swipe(300,84)
        expect(find('.photo-index')).to_contain_text('02 /')
        swipe(84,302)
        expect(find('.photo-index')).to_contain_text('01 /')
        find('.photo-arrow.prev').tap()
        expect(find('.photo-index')).to_have_text(f'0{number} / 0{number}')
        find('#close').tap()
        expect(page).to_have_url(base)
    page.goto(base+'#travel')
    expect(page.frame_locator('#case iframe').locator('h1')).to_have_text('Travel home')
    expect(find('#case iframe.loaded')).to_be_visible()
    assert find('#case iframe').get_attribute('sandbox')=='allow-scripts allow-same-origin allow-downloads allow-popups'
    assert find('#case .viewer-action').get_attribute('href')==atlas
    page.keyboard.press('Escape')
    expect(page).to_have_url(base)
    # A failed load must not leave an empty iframe covering the retry button.
    page.route(atlas,lambda r:r.fulfill(content_type='text/html',body='<p>Offline</p>'),times=1)
    page.clock.install()
    find('.travel .front').click()
    expect(page.frame_locator('#case iframe').locator('p')).to_have_text('Offline')
    page.evaluate("window.postMessage('kingsley-atlas:ready','*')")
    page.clock.fast_forward(10500)
    expect(find('.atlas-status button')).to_be_visible()
    find('.atlas-status button').click()
    expect(find('#case iframe.loaded')).to_be_visible()
    expect(find('.atlas-status')).to_be_hidden()
    find('#close').click()
    expect(find('#case iframe')).to_have_count(0)
    assert not errors,errors
    print('Passed lazy loading, gallery deep links, touch swipes, navigation and atlas fallback.')
    browser.close()
