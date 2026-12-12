"""Check local SSL-free loopback publishing with a fake GitHub response. Never writes to GitHub."""
import io
import json
import sys
import threading
import zipfile
from unittest.mock import patch
from playwright.sync_api import expect
from layout import dist, folder, shutil, sync_playwright

sys.path.insert(0, str(dist))
import kl_studio as studio

entries = ['index.html', 'content.js', 'figures.js', 'halftone.js', 'style.css', 'app.js', '.pages.yml']
files = {key: (dist/key).read_bytes() for key in entries}
for directory in ['assets','fonts','data','admin']:
    for path in (dist/directory).rglob('*'):
        if path.is_file():
            files[str(path.relative_to(dist))]=path.read_bytes()
before = 'a' * 40
after = 'b' * 40
response = json.dumps({'data':{'createCommitOnBranch':{'commit':{'oid':after}}}}).encode()
with studio.Studio(before,files,port=0) as server, patch.object(studio,'github',return_value=response) as mock:
    thread=threading.Thread(target=server.serve_forever,daemon=True)
    thread.start()
    origin='http://'+server.host
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        page=browser.new_page(viewport={'width':1400,'height':900})
        page.set_default_timeout(6000)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin+'/') else route.abort())
        page.goto(origin+'/admin/#session='+server.ticket)
        page.wait_for_selector('body[data-ready]')
        assert server.ticket not in page.url
        find=page.locator
        find('nav [href="#profile"]').click()
        find('[data-do=edit][data-key=profile]').first.click()
        find('[data-path="first"]').fill('Sample')
        find('[data-do=keep]').click()
        expect(find('#save')).to_contain_text('1 项草稿')
        find('header [data-do=publish]').click()
        expect(find('#info [data-do=commit]')).to_be_visible()
        page.wait_for_timeout(300)
        page.screenshot(path=folder/'admin-local.png')
        find('#info [data-do=commit]').click()
        expect(find('#info-title')).to_have_text('已提交到 GitHub')
        assert mock.call_count==1
        args=mock.call_args.args[1]['variables']['input']
        assert args['branch']=={'repositoryNameWithOwner':studio.REPO,'branchName':'main'}
        assert args['expectedHeadOid']==before
        assert [x['path'] for x in args['fileChanges']['additions']]==['data/profile.json']
        assert json.loads(files['data/profile.json'])['first']=='Sample'
        page.reload()
        page.wait_for_selector('body[data-ready]')
        expect(find('#main')).to_contain_text('Sample Liu')
        expect(find('#save')).to_contain_text('一致')
        def post(**overrides):
            headers={'Origin':origin,'If-Match':after,'X-Studio-Key':server.ticket,**overrides}
            return page.request.post(origin+'/publish',headers=headers,data=b'not a package').status
        assert post(Origin='https://portfolio.test')==403
        assert post(**{'X-Studio-Key':'wrong'})==403
        assert post(**{'If-Match':before})==409
        assert post()==400
        assert mock.call_count==1
        assert not errors,errors
        browser.close()
    server.shutdown()
    thread.join()
for name in ['../admin/studio.js','data/other.json','image.png','index.html','not-allowed.json']:
    buf=io.BytesIO()
    with zipfile.ZipFile(buf,'w') as archive:
        archive.writestr('contact.json',b'{}')
        archive.writestr(name,b'{}')
    try:
        studio.updates(buf.getvalue(),files)
    except ValueError:
        continue
    raise AssertionError(name)
print('Local publishing, branch protection against stale edits, session checks and upload validation passed.')
