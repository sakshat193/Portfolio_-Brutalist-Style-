"""Run against the local dist preview on port 4173."""
from pathlib import Path
from playwright.sync_api import sync_playwright

base = "http://127.0.0.1:4173"
out = Path("preview")
out.mkdir(exist_ok=True)
nav = ["/", "/about/", "/experience/", "/projects/", "/research/hunger-detection/",
       "/recognition/", "/contact/"]
cases = ["/work/cryptix/", "/work/devhacks/"]
paths = nav + cases
assert {p.parent.as_posix().removeprefix("dist") + "/" for p in Path("dist").rglob("index.html")} == set(paths)

def shot(name):
    page.screenshot(path=out/f"{width}-{name}.jpg")

def scroll(position):
    page.evaluate("""p=>{
        const el=document.querySelector('.track')
        scrollTo(0,scrollY+el.getBoundingClientRect().top-document.querySelector('header').offsetHeight+
            (el.offsetHeight-el.firstElementChild.offsetHeight)*p)
    }""", position)
    page.evaluate("()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))")

with sync_playwright() as p:
    browser = p.chromium.launch(channel="chromium", headless=True)
    for width,height in [(1440,900),(390,844),(1024,768)]:
        page = browser.new_page(viewport=dict(width=width,height=height),device_scale_factor=.65)
        errors = []
        page.on("pageerror",lambda err: errors.append(str(err)))
        page.on("response",lambda res: errors.append(res.url) if res.status >=400 else None)
        for i,path in enumerate(paths):
            page.goto(base+path)
            page.evaluate("document.fonts.ready")
            page.wait_for_timeout(100)
            assert page.locator("h1").count()==1
            for selector in ("details nav a","footer nav a"):
                assert page.locator(selector).evaluate_all("els=>els.map(a=>a.pathname)")==nav
            if page.evaluate("document.documentElement.scrollWidth>innerWidth"):
                errors.append("Overflow "+path)
            shot(i)
            if path=="/about/":
                assert page.locator("h1").inner_text().upper().split()==["ABOUT","AKSHAT","SINGH"]
                assert "9.35" in page.locator(".education").inner_text()
                page.locator(".education").scroll_into_view_if_needed()
                shot("education")
            if path=="/projects/":
                assert page.locator(".other a").count()==4
                assert page.locator(".posters a").evaluate_all("els=>els.map(a=>a.pathname)")==cases
                page.locator(".posters").scroll_into_view_if_needed()
                shot("gallery")
            if path=="/experience/":
                assert page.locator("article").count()==2
            if path=="/recognition/":
                assert page.locator(".wall li").count()==4
            if page.locator(".track").count():
                frame=None
                for pos in [.5,1,.5,0]:
                    scroll(pos)
                    if pos: shot(f"{i}-{pos}")
                    if pos==.5 and page.locator("canvas").count():
                        pixels=page.locator("canvas").evaluate("el=>el.toDataURL()")
                        assert len(pixels)>10000
                        if frame: assert pixels==frame, "Reverse scroll mismatch"
                        frame=pixels
                    if path in ["/about/",cases[0]]:
                        assert abs(page.locator(".scene .photo").bounding_box()["y"]-page.locator("header").bounding_box()["height"])<2
        page.goto(base)
        page.locator(".feature").evaluate("el=>scrollTo(0,el.offsetTop-90)")
        page.wait_for_timeout(200)
        shot("feature")
        page.evaluate("scrollTo(0,document.body.scrollHeight)")
        shot("footer")
        page.locator("summary").click()
        page.wait_for_timeout(950)
        shot("index")
        page.keyboard.press("Escape")
        assert not page.locator("details nav").is_visible()
        page.locator("summary").click()
        page.locator("details a").nth(3).click()
        page.wait_for_url(base+nav[3])
        page.wait_for_timeout(850)
        for j,url in enumerate(cases):
            link=page.locator(".posters a").nth(j)
            link.evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
            before=page.evaluate("scrollY")
            link.click()
            page.wait_for_url(base+url)
            page.wait_for_timeout(850)
            page.go_back()
            page.wait_for_url(base+nav[3])
            page.wait_for_timeout(850)
            assert abs(page.evaluate("scrollY")-before)<3, (width,j,before,page.evaluate("scrollY"))
        page.emulate_media(reduced_motion="reduce")
        page.goto(base+nav[4])
        assert page.locator(".question").evaluate("el=>getComputedStyle(el).opacity")=="1"
        print(width,errors,flush=True)
        assert not errors
        page.close()
    page=browser.new_page(java_script_enabled=False,viewport=dict(width=360,height=740))
    for path in paths:
        page.goto(base+path)
        assert page.locator("h1").is_visible()
        page.locator("summary").click()
        assert page.locator("details a:visible").count()==7
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),path
    print("Static navigation passed")
    browser.close()
