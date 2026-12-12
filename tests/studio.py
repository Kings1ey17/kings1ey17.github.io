"""Exercise the published Pages CMS schema, local editor and publishing payload offline."""
import json,zipfile
from playwright.sync_api import expect
from layout import folder,load_fixture,sync_playwright,shutil,dist

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    page=browser.new_page(viewport={'width':1440,'height':940},accept_downloads=True)
    page.set_default_timeout(6000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda msg:print(msg.text[:250]) if msg.type=='error' else None)
    load_fixture(page)
    page.goto('https://portfolio.test/admin/index.html')
    find=page.locator
    def click(sel):
        find(sel).first.click()
    def op(name):
        click('button[data-do="'+name+'"]:visible')
    def snap(name):
        page.evaluate('document.fonts.ready')
        page.wait_for_timeout(450)
        page.screenshot(path=folder/('admin-'+name+'.png'))
    def ready():
        page.wait_for_selector('body[data-ready]')
        assert not errors,errors
    def frame(scope):
        frame=page.frame_locator(scope+' iframe')
        frame.locator('body[data-ready]').wait_for()
        return frame
    ready()
    frame('#dashboard-screen')
    snap('desktop')
    page.set_viewport_size({'width':390,'height':844})
    snap('mobile')
    assert find('nav [href="#work"]').bounding_box()['x']<270
    click('nav [href="#objects"]')
    snap('objects-mobile')
    click('[data-slot="travel"]')
    snap('object-form')
    click('#editor [data-do=quit]')
    page.set_viewport_size({'width':1360,'height':900})
    click('nav [href="#work"]')
    snap('work')
    click('[data-slot="0"][data-do="edit"]')
    snap('work-form')
    find('[data-path="title.en"]').fill('Fairway Club III')
    op('edit-preview')
    preview=frame('#full-screen')
    assert preview.locator('dialog[open] h2').inner_text()=='Fairway Club III'
    click('#preview [data-do="device"][data-key="phone"]')
    snap('phone-preview')
    click('#preview [data-do="close"]')
    op('keep')
    expect(find('#main')).to_contain_text('Fairway Club III')
    click('nav [href="#experience"]')
    click('[data-slot="new"]')
    op('keep')
    assert find('#editor').is_visible()
    for key in ['title','role','detail','place','date']:
        for lang in ['en','zh']:
            find('[data-path="'+key+'.'+lang+'"]').fill('Test '+key)
    op('keep')
    expect(find('.lineitem')).to_have_count(5)
    click('[data-do="up"][data-slot="4"]')
    expect(find('.lineitem').nth(3)).to_contain_text('Test title')
    click('nav [href="#resume"]')
    snap('resume')
    click('[data-key="resume"][data-do="edit"]')
    find('input[type="file"]').set_input_files(dist/'assets/Kingsley_Liu_Resume.pdf')
    expect(find('.upload span')).to_contain_text('Resume-')
    op('keep')
    expect(find('#main')).to_contain_text('Resume-')
    page.reload()
    ready()
    assert 'Resume-' in find('#main').inner_text()
    click('nav [href="#profile"]')
    click('[data-do=edit][data-key=profile]')
    find('[data-path="first"]').fill('Demo')
    op('keep')
    click('header [data-do=preview]')
    assert frame('#full-screen').locator('h1').inner_text()=='Demo Liu'
    click('#preview [data-do=close]')
    op('publish')
    find('#info [data-do=backup]').wait_for()
    snap('publish')
    with page.expect_download() as dl:op('backup')
    with zipfile.ZipFile(dl.value.path()) as z:
        assert len(z.namelist())==5,z.namelist()
        assert json.loads(z.read('work.json'))['items'][0]['title']['en']=='Fairway Club III'
        assert json.loads(z.read('experience.json'))['items'][3]['role']['zh']=='Test role'
        assert z.read(json.loads(z.read('resume.json'))['file'].split('/')[-1])==(dist/'assets/Kingsley_Liu_Resume.pdf').read_bytes()
    op('discard')
    op('confirm')
    expect(find('#save')).to_contain_text('一致')
    click('nav [href="#contact"]')
    click('[data-do=edit][data-key=contact]')
    click('[data-do="add-row"]')
    assert find('.subitem').count()==5
    click('[data-do="row-remove"][data-i="4"]')
    assert find('.subitem').count()==4
    op('keep')
    click('nav [href="#work"]')
    click('[data-slot="new"]')
    for key in ['title','subtitle','question','copy.0']:
        find('[data-path="'+key+'.en"]').fill('Example '+key)
        find('[data-path="'+key+'.zh"]').fill('作品 '+key)
    find('input[data-path="id"]').fill('fairway')
    op('keep')
    expect(find('#toast')).to_contain_text('已经存在')
    find('input[data-path="id"]').fill('example')
    find('input[data-path="media"]').set_input_files(dist/'assets/fairway-poster.webp')
    expect(find('#editor .upload span').first).to_contain_text('fairway-poster-')
    op('edit-preview')
    click('#preview [data-do="lang"][data-key="zh"]')
    new=frame('#full-screen')
    expect(new.locator('dialog[open] h2')).to_have_text('作品 title')
    expect(new.locator('dialog figure img')).to_be_visible()
    click('#preview [data-do="close"]')
    op('keep')
    expect(find('#main .tile')).to_have_count(5)
    click('[data-do="visibility"][data-slot="4"]')
    expect(find('.tile.off')).to_have_count(1)
    click('[data-do="delete"][data-slot="4"]')
    op('confirm')
    expect(find('#main .tile')).to_have_count(4)
    expect(find('#save')).to_contain_text('一致')
    click('[data-do="visibility"][data-slot="1"]')
    expect(find('#save')).to_contain_text('1 项草稿')
    online=json.loads((dist/'data/work.json').read_text())
    online['items'][0]['title']['en']='Updated online'
    page.route('**/data/work.json',lambda route:route.fulfill(json=online))
    op('publish')
    expect(find('#info-title')).to_have_text('线上已有更新')
    assert not find('#info a[href*="/upload/"]').count()
    assert not errors,errors
    print('Studio editing, persistence, preview, ordering, ZIP, PDF, discard passed.')
    browser.close()
