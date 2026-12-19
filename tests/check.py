"""Run after node build.mjs and serving dist on port 4173."""
from pathlib import Path
from playwright.sync_api import sync_playwright

base = 'http://127.0.0.1:4173'
out = Path('preview')
out.mkdir(exist_ok=True)
with sync_playwright() as p:
    browser = p.chromium.launch(channel='chromium',headless=True)
    for width,height in [(1440,900),(390,844),(1024,768)]:
        page = browser.new_page(viewport=dict(width=width,height=height),device_scale_factor=.75)
        errors = []
        page.on('pageerror',lambda err: errors.append(str(err)))
        page.on('response',lambda res: errors.append(res.url) if res.status >=400 else None)
        page.goto(base)
        urls=page.locator('details a').evaluate_all('(els)=>els.map(a=>a.href)')
        assert len(set(urls))==8
        for index,url in enumerate(urls):
            page.goto(url)
            page.evaluate('document.fonts.ready')
            page.wait_for_timeout(100)
            assert page.locator('h1').count()==1
            assert page.locator('footer a').last.get_attribute('href')==urls[(index+1)%8].replace(base,'')
            if page.evaluate('document.documentElement.scrollWidth>innerWidth'):
                errors.append('Overflow '+url)
            page.screenshot(path=out/f'{width}-{index}.jpg')
            if page.locator('.track').count():
                frame = None
                for pos in [.5,1,.5,0]:
                    page.evaluate('(p)=>scrollTo(0,document.querySelector("header").offsetHeight+innerHeight*1.6*p)',pos)
                    page.wait_for_timeout(80)
                    if pos:
                        page.screenshot(path=out/f'{width}-{index}-{pos}.jpg')
                    if index==1:
                        assert page.locator('li:visible time').inner_text()=={0:'09:00',.5:'09:04',1:'09:07'}[pos]
                    if pos==.5 and index in (2,5):
                        pixels=page.locator('canvas').evaluate('el=>el.toDataURL()')
                        assert len(pixels)>10000
                        if frame:
                            assert pixels==frame, 'Reversing scroll changed the artwork'
                        frame=pixels
                    if index==4:
                        assert abs(page.locator('.city').bounding_box()['y'])<2
        page.goto(base)
        page.locator('summary').click()
        page.keyboard.press('Escape')
        assert not page.locator('details nav').is_visible()
        page.locator('summary').click()
        page.locator('details a').nth(6).click()
        page.wait_for_url(urls[6])
        assert page.locator('.wall li').count()==4
        page.go_back()
        page.wait_for_url(urls[0])
        page.locator('.front nav a').nth(1).click()
        page.wait_for_url(urls[5])
        page.emulate_media(reduced_motion='reduce')
        page.wait_for_function("!document.body.classList.contains('active')")
        assert page.locator('.question').evaluate("el=>getComputedStyle(el).opacity")=='1'
        print(width,errors,flush=True)
        assert not errors
        page.close()
    page = browser.new_page(java_script_enabled=False, viewport=dict(width=360,height=740))
    for url in urls:
        page.goto(url)
        assert page.locator('h1').is_visible()
        page.locator('summary').click()
        assert page.locator('details a:visible').count()==8
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), url
    print('Static navigation passed')
    browser.close()
