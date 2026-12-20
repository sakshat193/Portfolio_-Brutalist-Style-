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

def wait_for_print():
    # Wait through reveal and the named poster animation, including history restores.
    page.evaluate("""async () => {
        await document.fonts.ready
        await new Promise(requestAnimationFrame)
        await window.printReady
    }""")

def shot(name):
    page.screenshot(path=out/f"{width}-{name}.jpg")

def scroll(position):
    page.evaluate("""p=>{
        const el=document.querySelector('.track')
        scrollTo(0,scrollY+el.getBoundingClientRect().top-document.querySelector('header').offsetHeight+
            (el.offsetHeight-el.firstElementChild.offsetHeight)*p)
    }""", position)
    page.evaluate("()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))")

def check_cover():
    assert page.locator(".name h1 svg").evaluate("""el=>el.getAnimations().some(a=>
        a.animationName==="star-turn" && a.effect.getTiming().iterations===Infinity)""")
    assert page.locator(".front nav small").all_text_contents()==["01","02","03"]
    assert page.locator(".front nav a").evaluate_all("els=>els.map(a=>a.pathname)")==[nav[3],nav[4],nav[1]]
    frames=page.locator(".front .print").evaluate("""async art=>{
        const b=art.getBoundingClientRect(), links=document.querySelector('.front nav').getBoundingClientRect()
        if(matchMedia('(max-width:760px), (max-aspect-ratio:4/5)').matches &&
           (Math.abs(links.top-b.bottom)>1 || links.left!==0 || links.right<innerWidth-1))
            throw Error('Uneven building-to-index edge')
        const start=Math.max(0,b.top-innerHeight*.45), frames=[]
        for(const y of [start,start+b.height*.55,start,0]){
            scrollTo(0,y)
            await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(done))))
            frames.push(['::before','::after'].map(layer=>parseFloat(getComputedStyle(art,layer).translate.split(' ')[1])))
        }
        return frames
    }""")
    assert frames[0]==frames[2] and frames[0][0]<frames[1][0] and frames[0][1]>frames[1][1], frames

def check_stream_seam(selector, before, after):
    page.locator(selector).first.evaluate("el=>scrollBy(0,el.getBoundingClientRect().top-innerHeight*.4)")
    page.wait_for_function("""([a,b])=>{
        const feeds=[a,b].map(s=>document.querySelector(s+' > .stream-window > .telemetry'))
        return feeds.every(f=>f?.firstElementChild?.style.transform)
    }""",arg=[before,after],timeout=3000)
    assert page.evaluate("""([a,b])=>{
        const [left,right]=[a,b].map(s=>document.querySelector(s+' > .stream-window > .telemetry'))
        const previous=left.parentElement.getBoundingClientRect()
        const next=right.parentElement.getBoundingClientRect()
        const overlap=previous.bottom-next.top
        return overlap>=19 && getComputedStyle(left).color!==getComputedStyle(right).color &&
          [...left.children].every((lane,i)=>{
            const other=right.children[i], r=lane.getBoundingClientRect(), q=other.getBoundingClientRect()
            return lane.textContent===other.textContent && lane.style.opacity===other.style.opacity &&
              Math.abs(r.x-q.x)<1 && Math.abs(r.y-q.y)<1
          })
    }""",[before,after]),(page.url,before,after)
    page.evaluate("scrollTo(0,0)")

def check_figures():
    assert page.locator("figure").evaluate_all("""figures=>figures.every(fig=>{
        const panel=fig.getBoundingClientRect()
        return [...fig.querySelectorAll('figcaption, .metrics > span, small, .review, .diagram')].every(el=>{
            const range=document.createRange()
            range.selectNodeContents(el)
            return [el.getBoundingClientRect(), ...range.getClientRects()].every(r=>
                r.left>=panel.left && r.right<=panel.right && r.top>=panel.top && r.bottom<=panel.bottom)
        })
    })"""), page.url

with sync_playwright() as p:
    browser = p.chromium.launch(channel="chromium", headless=True)
    for width,height in [(1440,900),(390,844),(1024,768)]:
        page = browser.new_page(viewport=dict(width=width,height=height),device_scale_factor=.65)
        page.add_init_script("""addEventListener('pagereveal',e=>{
            window.printReady=e.viewTransition?.finished
            e.viewTransition?.ready.then(()=>{
                window.turn=document.documentElement.dataset.turn
                window.mask=getComputedStyle(document.documentElement,"::view-transition-new(root)").animationName
            },err=>window.turn=err.message)
        })""")
        errors = []
        page.on("pageerror",lambda err: errors.append(f"{page.url} {err}"))
        page.on("response",lambda res: errors.append(res.url) if res.status >=400 else None)
        for i,path in enumerate(paths):
            page.goto(base+path)
            wait_for_print()
            assert page.locator("h1").count()==1
            for selector in ("details nav a","footer nav a"):
                assert page.locator(selector).evaluate_all("els=>els.map(a=>a.pathname)")==nav
            if page.evaluate("document.documentElement.scrollWidth>innerWidth"):
                errors.append("Overflow "+path)
            assert page.locator(".ghost-type b,.overprint b").first.is_visible(), path
            shot(i)
            assert page.locator("main>section:not(.track),.scene,main>article,.wall li").evaluate_all(
                "els=>els.every(el=>el.querySelectorAll(':scope > .stream-window').length===1)")
            if path=="/":
                check_stream_seam(".track",".front",".scene")
                check_stream_seam(".feature",".scene",".feature")
            if path==nav[5]:
                check_stream_seam(".wall li:first-child",".wall",".wall li:first-child")
            assert page.locator("footer .stream-window, footer .telemetry").count()==0, path
            if path==nav[6]:
                assert page.locator(".end .print").evaluate("el=>getComputedStyle(el,'::before').clipPath==='none'")
                for fraction in (.8,.45,.25,.8):
                    gap=page.locator(".end").evaluate("""async (el,f)=>{
                        scrollTo(0,scrollY+el.getBoundingClientRect().bottom-innerHeight*f)
                        await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
                        return el.getBoundingClientRect().bottom-el.querySelector(".print").getBoundingClientRect().bottom
                    }""",fraction)
                    assert abs(gap)<1, (width,gap)
            if path in (nav[1],nav[4]):
                counters=page.locator(".counter")
                # No final-value flash, even if the first scroll reveals just a sliver.
                assert counters.first.evaluate("""el=>getComputedStyle(el.querySelector(".value")).opacity==="0"
                    && !el.querySelector("canvas")""")
                counters.first.evaluate("el=>scrollBy(0,el.getBoundingClientRect().top-innerHeight+8)")
                page.wait_for_selector(".counter.rolling",state="attached",timeout=2000)
                page.evaluate("scrollTo(0,0)")
                page.wait_for_selector(".counter.rolling",state="detached",timeout=2000)
                counters.first.evaluate("el=>el.scrollIntoView({block:'center'})")
                # Observe actual painted changes. A fixed timeout can expire
                # before the second animation frame on a contended runner.
                page.wait_for_function("""()=>{
                    const el=document.querySelector(".counter")
                    const canvas=el.querySelector("canvas[aria-hidden=true]")
                    if (!canvas) return false
                    const pixels=canvas.toDataURL()
                    window.initialRoll ??= pixels
                    return pixels!==window.initialRoll
                }""",timeout=4000)
                page.wait_for_selector(".counter:not(.settled)",state="detached",timeout=4000)
                assert not page.locator(".counter canvas").count()
                assert counters.all_text_contents()==(["9.35","CGPA"] if i==1 else ["62.4%","41.2%","Coverage"])
                page.evaluate("scrollTo(0,0)")
            if path=="/":
                check_cover()
                page.evaluate("scrollTo(0,0)")
                feed=page.locator(".front .telemetry")
                feed.wait_for(state="visible")
                assert feed.evaluate("""(feed,count)=>{
                    const lanes=[...feed.children]
                    const art=document.querySelector('.front .print')
                    return lanes.length===count && lanes.every(l=>l.textContent && l.style.transform) &&
                        getComputedStyle(feed).position==='fixed' &&
                        +getComputedStyle(feed.parentElement).zIndex < +getComputedStyle(art).zIndex &&
                        [...feed.children].every(e=>getComputedStyle(e).maskImage==='none')
                }""",8 if width<=760 else 15)
                # Steady-state motion moves lanes without replacing their text nodes.
                assert feed.evaluate("""async el=>{
                    const before=[...el.children].map(lane=>[lane.firstChild,lane.style.transform])
                    await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
                    return [...el.children].filter((lane,i)=>lane.firstChild===before[i][0] &&
                        lane.style.transform!==before[i][1]).length>=before.length/2
                }"""), "Marquee rebuilt stationary lane text during animation"
            if path==nav[1] and width<=760:
                assert page.locator("article:last-child").evaluate("""el=>
                    el.querySelector(".records").getBoundingClientRect().top -
                    el.querySelector("h2").getBoundingClientRect().bottom < innerWidth*.1""")
            if path in [nav[4],*cases]: check_figures()
            if path=="/about/":
                assert page.locator("h1").inner_text().upper().split()==["ABOUT","AKSHAT","SINGH"]
                assert "9.35" in page.locator(".education").text_content()
                page.wait_for_function("""()=>getComputedStyle(document.querySelector('.bio-art')).maskImage!=='none'""")
                assert page.locator(".bio h2 span").evaluate("e=>getComputedStyle(e).mixBlendMode==='multiply'")
                assert page.locator(".bio h2").evaluate("""el=>{
                    const [prediction,action]=[...el.children].map(line=>line.getBoundingClientRect())
                    return getComputedStyle(el.children[0]).display==="block" &&
                        prediction.top>=el.getBoundingClientRect().top+parseFloat(getComputedStyle(el).fontSize) &&
                        action.top>=prediction.bottom-1
                }"""), "Overlapping headline strips"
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
                assert page.locator(".wall h1").text_content()=="Recognition"
                for title in page.locator(".wall h1,.wall strong,.wall h2").all():
                    title.evaluate("el=>el.scrollIntoView({block:'center'})")
                    title.locator(".counter:not(.rolling)").first.wait_for(state="detached",timeout=3000)
                    assert title.evaluate("""el=>[...el.querySelectorAll('.counter')].every(word=>{
                        const r=word.getBoundingClientRect()
                        return r.left>=0 && r.right<=innerWidth &&
                          (word.classList.contains('settled') ||
                            word.querySelectorAll('canvas[aria-hidden=true]').length===1)
                    })"""), (width,title.text_content(),title.evaluate("el=>[...el.querySelectorAll('.counter')].map(c=>[c.className,c.getBoundingClientRect().right])"))
                assert page.locator('.wall a[href^="mailto:"]').count()==1
                for event,code in [("IndiaNext","dYxXpEXb"),("DevHacks","dtMkhWdR"),("IIT (BHU)","dNB4sRME")]:
                    proof=page.locator(".wall li").filter(has_text=event).get_by_role("link",name="View LinkedIn post")
                    assert proof.get_attribute("href")=="https://lnkd.in/p/"+code
            if path==cases[0]:
                assert page.locator(".sheet").evaluate("""el=>{
                    const scene=el.parentElement.getBoundingClientRect()
                    return [...el.children].every(line=>{
                        const r=line.getBoundingClientRect()
                        return r.top>=scene.top && r.bottom<=scene.bottom && r.left>=0 && r.right<=innerWidth
                    })
                }"""), "Clipped stencil"
            if path in ("/","/experience/"):
                assert page.locator(".track.weather").count()==1
                source, target = ((".origin span", ".intro h2") if i==0 else (".scene h1", ".assembly"))
                assert " ".join(page.locator(source).all_text_contents()).upper()==("DATA SCIENCE" if i==0 else "EXPERIENCE")
                assert page.locator(target).text_content().upper()==("DECISIONS" if i==0 else "INTERNSHIPS")
                for selector in (source,target):
                    assert page.locator(selector).evaluate_all("""lines=>lines.every(line=>{
                        const range=document.createRange()
                        range.selectNodeContents(line)
                        const b=range.getBoundingClientRect(),scene=line.closest(".scene").getBoundingClientRect()
                        return b.width>0 && b.left>=scene.left && b.right<=scene.right
                    })"""), (width,path,selector)
                frames={}
                for pos in [0,.12,.42,.7,.95,1,.95,.7,.42,.12,0]:
                    scroll(pos)
                    pixels=page.locator(".scene canvas").evaluate("el=>el.toDataURL()")
                    if pos==.12:
                        assert page.evaluate("""async url=>{
                            // Read the frame copy so Chromium keeps the live canvas GPU-backed.
                            const image=new Image()
                            image.src=url
                            await image.decode()
                            const c=new OffscreenCanvas(image.width,1).getContext("2d")
                            c.drawImage(image,0,1-image.height)
                            const row=c.getImageData(0,0,image.width,1)
                            return !row.data.some((v,i)=>i%4===3 && v>0)
                        }""",pixels), "Ink clipped against bottom edge"
                    if pos in frames:
                        assert frames[pos]==pixels, (path,pos,"Reverse scroll mismatch")
                    frames[pos]=pixels
                    if i==2:
                        note=page.locator(".assembly-note")
                        opacity=float(note.evaluate("el=>getComputedStyle(el).opacity"))
                        if pos<=.7: assert opacity==0
                        if pos==.95: assert 0<opacity<1
                        if pos==1: assert opacity>.99
                assert len(set(frames.values()))==5
                assert frames[.95]==frames[1], "Destination should hold during the caption reveal"
            if page.locator(".track").count():
                frame=None
                for pos in [.5,1,.5,0]:
                    scroll(pos)
                    if pos: shot(f"{i}-{pos}")
                    if pos==.5 and page.locator(".scene canvas").count():
                        pixels=page.locator(".scene canvas").evaluate("el=>el.toDataURL()")
                        assert len(pixels)>10000
                        assert pixels==page.locator(".scene canvas").evaluate("el=>{dispatchEvent(new Event('resize'));return el.toDataURL()}")
                        if frame: assert pixels==frame, "Reverse scroll mismatch"
                        frame=pixels
                    if path in ["/about/",cases[0]]:
                        assert abs(page.locator(".scene .photo").bounding_box()["y"]-page.locator("header").bounding_box()["height"])<2
        page.goto(base)
        wait_for_print()
        page.locator(".feature").evaluate("el=>scrollTo(0,el.offsetTop-90)")
        page.wait_for_timeout(200)
        shot("feature")
        if width>760:
            frames=page.evaluate("""async () => {
                const section=document.querySelector('.feature')
                const rail=section.querySelector('.procession')
                const stage=rail.parentElement
                const top=section.offsetTop-document.querySelector('header').offsetHeight
                const frames=[]
                for (const fraction of [0,.5,1,.5,0]) {
                    scrollTo(0,top+fraction*(section.offsetHeight-stage.offsetHeight))
                    await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
                    const {x,y}=rail.getBoundingClientRect()
                    frames.push([x,y])
                }
                return frames
            }""")
            x,y=zip(*frames)
            assert max(y)-min(y)<2 and x[0]>x[1]>x[2], frames
            assert abs(x[0]-x[4])<2 and abs(x[1]-x[3])<2, frames
        page.evaluate("scrollTo(0,document.body.scrollHeight)")
        shot("footer")
        assert page.evaluate("""()=>{
            document.querySelector("summary").click()
            const nav=document.querySelector("details nav")
            return getComputedStyle(nav).clipPath.startsWith("polygon") &&
                getComputedStyle(nav.querySelector("a")).opacity==="0"
        }"""), "Index was visible before the opening frame"
        page.wait_for_timeout(1200)
        shot("index")
        for link in page.locator("details nav a").all():
            link.hover()
            assert page.locator("details nav").evaluate("el=>el.scrollWidth<=el.clientWidth && el.scrollHeight<=el.clientHeight")
        page.locator("details a").first.click()
        page.locator("details nav").wait_for(state="hidden")
        page.wait_for_selector('html[data-turn="replay"]',state="attached")
        page.wait_for_selector('html[data-turn]',state="detached")
        assert page.evaluate("scrollY")==0
        for dest,mask in [(1,"turn"),(2,"shutter")]:
            page.locator(f'main a[href="{nav[dest]}"]').first.click()
            page.wait_for_url(base+nav[dest])
            wait_for_print()
            assert page.evaluate("[window.turn,window.mask]")==["forward",mask], (width,dest,page.evaluate("[window.turn,window.mask]"))
            page.locator(".brand").click()
            page.wait_for_url(base+"/")
            wait_for_print()
            assert page.evaluate("window.turn")=="back"
        page.locator("summary").click()
        page.wait_for_timeout(300)
        page.keyboard.press("Escape")
        page.locator("details nav").wait_for(state="hidden")
        page.locator("summary").click()
        page.locator("details a").nth(3).click()
        page.wait_for_url(base+nav[3])
        wait_for_print()
        for j,url in enumerate(cases):
            link=page.locator(".posters a").nth(j)
            link.evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
            before=page.evaluate("scrollY")
            link.click()
            page.wait_for_url(base+url)
            wait_for_print()
            assert page.evaluate("window.turn")=="forward", (width,url,page.evaluate("window.turn"),errors)
            page.go_back()
            page.wait_for_url(base+nav[3])
            wait_for_print()
            assert page.evaluate("window.turn")=="back"
            assert abs(page.evaluate("scrollY")-before)<3, (width,j,before,page.evaluate("scrollY"))
        page.emulate_media(reduced_motion="reduce")
        for path in (nav[0],nav[2]):
            page.goto(base+path)
            wait_for_print()
            assert not page.locator(".track.weather, body.active").count()
            selectors = ".origin, .intro h2" if path=="/" else ".scene h1, .assembly, .assembly-note"
            for direction in (0, 1, 0):
                page.locator(".track").evaluate("""(el,down)=>{
                    scrollTo(0,scrollY+el.getBoundingClientRect().top+down*innerHeight*.35)
                }""",direction)
                assert page.locator(selectors).evaluate_all("""els=>els.every(el=>{
                    const style=getComputedStyle(el), r=el.getBoundingClientRect()
                    return style.opacity==="1" && style.visibility==="visible" &&
                        r.width>0 && r.left>=0 && r.right<=innerWidth
                })"""), (path,width,"Reduced-motion text hidden or clipped")
            assert page.locator(".scene canvas").evaluate("el=>getComputedStyle(el).display==='none'")
            if path==nav[0]:
                assert page.locator(".name h1 svg").evaluate("el=>!el.getAnimations().length")
                assert page.locator(".origin").evaluate("el=>getComputedStyle(el).display!=='none'")
                assert page.locator(".intro h2").is_visible()
            else:
                assert page.locator(".scene h1").is_visible()
                assert page.locator(".assembly").is_visible()
                assert page.locator(".assembly").inner_text().strip()=="INTERNSHIPS"
                assert page.locator(".assembly-note").inner_text().strip()=="APOLLO GLOBAL MANAGEMENT · SOFITRA ANALYTICS"
        page.goto(base+nav[4])
        page.locator(".metrics").scroll_into_view_if_needed()
        assert not page.locator(".counter canvas, .counter .value").count()
        assert page.locator(".question").evaluate("el=>getComputedStyle(el).opacity")=="1"
        page.goto(base+nav[5])
        wait_for_print()
        assert not page.locator(".wall canvas, .wall .value").count()
        assert page.locator(".wall h1").inner_text()=="RECOGNITION"
        print(width,errors,flush=True)
        assert not errors
        page.close()
    for width,height in [(320,568),(640,610),(761,640),(820,1180),(880,842)]:
        page=browser.new_page(viewport=dict(width=width,height=height))
        page.goto(base)
        wait_for_print()
        check_cover()
        page.emulate_media(reduced_motion="reduce")
        assert page.locator(".front .print").evaluate("el=>!el.getAnimations({subtree:true}).length")
        page.goto(base+nav[4])
        wait_for_print()
        check_figures()
        page.close()
    page=browser.new_page(viewport=dict(width=390,height=844),is_mobile=True,
                          has_touch=True,device_scale_factor=3)
    for path in (nav[0],nav[2]):
        page.goto(base+path)
        wait_for_print()
        page.wait_for_selector(".weather canvas")
        touch_frame=None
        for pos in (.35,.51,.35,.9,0):
            scroll(pos)
            page.wait_for_function("""() => {
                const t=document.querySelector('.track')
                const target=(document.querySelector('header').offsetHeight-t.getBoundingClientRect().top)/
                    (t.offsetHeight-t.firstElementChild.offsetHeight)
                return Math.abs(Number(t.style.getPropertyValue('--p'))-target)<.001
            }""",timeout=3000)
            if pos==.35:
                page.wait_for_timeout(160)
                pixels=page.locator(".scene canvas").evaluate("el=>el.toDataURL()")
                if touch_frame: assert touch_frame==pixels
                touch_frame=pixels
    page.close()
    # The navigation opt-in must be parsed before external CSS arrives.
    for path in paths:
        html=Path("dist"+path+"index.html").read_text(encoding="utf-8")
        assert html.index("@view-transition") < html.index('rel="stylesheet"')
    page=browser.new_page(viewport=dict(width=390,height=844))
    errors=[]
    page.on("pageerror",lambda err: errors.append(str(err)))
    page.goto(base+nav[1])
    page.evaluate("""() => {
        document.startViewTransition=update=>{
            update()
            return {ready:Promise.reject(new DOMException("Opt-in disabled","InvalidStateError")),
                    finished:Promise.resolve()}
        }
        document.querySelector('footer [aria-current]').click()
    }""")
    page.wait_for_selector("html[data-curtain]",state="attached",timeout=2000)
    page.wait_for_selector("html[data-curtain],html[data-turn]",state="detached",timeout=2000)
    assert not errors,errors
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
