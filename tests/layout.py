"""Regression checks for the GitHub Pages release. No server required."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlsplit
import sys
import shutil

folder = Path(sys.argv[1]) if len(sys.argv)>1 else Path('screenshots')
folder.mkdir(exist_ok=True)
dist = Path(__file__).resolve().parents[1]

def load_fixture(page):
    # No file navigations, publishing, network requests or live preview service.
    def asset(route):
        path = urlsplit(route.request.url)
        file = (dist / path.path.lstrip('/')).resolve()
        if path.hostname == 'portfolio.test' and file.is_relative_to(dist) and file.is_file():
            route.fulfill(path=file)
        else:
            route.abort()
    page.route('**/*', asset)
    page.goto('https://portfolio.test/index.html')
    page.wait_for_selector('body[data-ready]',timeout=4000)
if __name__=='__main__':
    with sync_playwright() as runner:
        browser = runner.chromium.launch(executable_path=shutil.which('chromium'))
        page = browser.new_page(reduced_motion='reduce')
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        load_fixture(page)
        page.evaluate('document.fonts.ready')
        for w,h in ((1440,900),(1164,747),(689,889),(320,640),(390,844),(360,740),(768,1024),(1024,820),(1920,1080)):
            page.set_viewport_size({'width':w,'height':h})
            for lang in ['en','zh']:
                page.evaluate("window.scrollTo(0,0)")
                page.screenshot(path=folder/f'{lang}-{w}.png')
                if w in [1440,390]: page.screenshot(path=folder/f'full-{lang}-{w}.png',full_page=True)
                if page.evaluate('document.body.scrollWidth > innerWidth'): errors.append(f'overflow {w}/{lang}')
                page.locator('.language').click()
        print(errors)
        assert not errors
        browser.close()
