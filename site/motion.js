const menu = document.querySelector("details");
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) closeIndex();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.open) {
    closeIndex();
    menu.querySelector("summary").focus({ preventScroll: true });
  }
});
const clock = document.querySelector(".location time");
const india = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
});
function tick() {
  clock.textContent = india.format(new Date()) + " IST";
}
tick();
setInterval(tick, 15000);

const track = document.querySelector(".track");
const canvas = document.querySelector("canvas");
const ctx = canvas?.getContext("2d");
const fallbackRail = CSS.supports("animation-timeline: view()")
  ? null
  : document.querySelector(".procession");
const home = document.body.classList.contains("cover");
const words = home || document.body.classList.contains("apollo");
const touchWords = words && matchMedia("(pointer: coarse)").matches;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const index = menu.querySelector("nav");
const art = index.querySelector(".index-art");
const contents = document.querySelectorAll("main,footer");
// Start on the summary click, before the browser can paint an unmasked nav.
const summary=menu.querySelector("summary");
let reveal=[];
function finishIndex(){
  menu.open=false;
  for(const effect of reveal)effect.cancel();
  reveal=[];
  contents.forEach(el=>el.inert=false);
}
function closeIndex(){
  if(!menu.open)return;
  if(reduced.matches || !reveal[0]?.currentTime)return finishIndex();
  for(const effect of reveal)effect.updatePlaybackRate(-1.45);
  for(const effect of reveal)if(effect.playState==="finished")effect.play();
}
summary.addEventListener("click", event=>{
  event.preventDefault();
  if(menu.open){
    if(reveal[0]?.playbackRate<0){
      for(const effect of reveal){effect.updatePlaybackRate(1);effect.play()}
    }else closeIndex();
    return;
  }
  selectPlate(index.querySelector("[aria-current]"));
  menu.open=true;
  contents.forEach(el=>el.inert=true);
  index.scrollTop=0;
  if(reduced.matches)return;
  const easing="cubic-bezier(.52,0,.22,1)";
  const wipe=index.animate([
    {clipPath:"polygon(0 0,0 0,0 100%,0 100%)"},
    {clipPath:"polygon(0 0,135% 0,100% 100%,0 100%)"}
  ],{duration:1040,easing,fill:"both"});
  reveal=[wipe,...links.map((link,i)=>link.animate([
    {transform:"translateX(-6%)",opacity:0},
    {transform:"translateX(0)",opacity:1}
  ],{duration:640,delay:80+i*50,easing,fill:"both"}))];
  wipe.onfinish=()=>{
    if(wipe.playbackRate<0 && reveal[0]===wipe)finishIndex();
  };
});
reduced.addEventListener("change",finishIndex);
const links = [...index.querySelectorAll("a")];
function selectPlate(link) {
  const plates = [...art.children];
  const selected = links.indexOf(link) % plates.length;
  plates.forEach((plate, i) => plate.classList.toggle("selected", i === selected));
}
links.forEach((link) => {
  const show = () => selectPlate(link);
  link.addEventListener("pointerenter", show);
  link.addEventListener("focus", show);
});
document.addEventListener("click", event => {
  const link = event.target.closest("a[href]");
  if (!link || event.defaultPrevented || event.button || event.altKey || event.metaKey ||
      event.ctrlKey || event.shiftKey || link.target || link.hasAttribute("download") ||
      link.origin !== location.origin || link.pathname !== location.pathname ||
      link.hash || link.search !== location.search) return;
  event.preventDefault();
  window.replayPage(() => {
    finishIndex();
    if (scroller) scroller.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo({ top: 0, behavior: "instant" });
    (index.contains(link) ? summary : document.querySelector(".brand")).focus({preventScroll:true});
  });
});

addEventListener("pagehide",finishIndex);
// Keep the photograph outside the two title strips. The paper and
// moving ink beneath remain continuous through the reverse type.
const building=document.querySelector(".bio-art");
if(building){
  const strips=[...document.querySelectorAll(".bio-title small,.bio h2 b,.bio h2 span")];
  const cutPaper=()=>{
    const w=building.offsetWidth, h=building.offsetHeight;
    const shapes=strips.map(el=>{
      const x=el.offsetLeft-building.offsetLeft, y=el.offsetTop-building.offsetTop;
      const width=el.offsetWidth, height=el.offsetHeight;
      const rotation=getComputedStyle(el).transform;
      const matrix=new DOMMatrix(rotation==="none"?undefined:rotation);
      const angle=Math.atan2(matrix.b,matrix.a)*180/Math.PI;
      return `<rect x="${x}" y="${y}" width="${width}" height="${height}" transform="rotate(${angle} ${x+width/2} ${y+height/2})"/>`;
    }).join("");
    const mask=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><mask id="m"><rect width="100%" height="100%" fill="white"/>${shapes}</mask><rect width="100%" height="100%" mask="url(#m)"/></svg>`;
    building.style.maskImage='url("data:image/svg+xml,'+encodeURIComponent(mask)+'")';
    building.style.maskSize="100% 100%";
  };
  const observer=new ResizeObserver(cutPaper);
  for(const el of [building,...strips])observer.observe(el);
  document.fonts.ready.then(cutPaper);
}
const clamp = (x) => Math.min(1, Math.max(0, x));
const smooth = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));
let w, h;

// Tile the actual glyph ink once at layout time. A tile is either on the
// page or in flight. Scroll position alone determines its state in both directions.
let flow;
function inkLayer() {
  const layer = document.createElement("canvas");
  layer.width = w;
  layer.height = h;
  return layer.getContext("2d", { willReadFrequently: true });
}

function sampleText(selector) {
  const bounds = canvas.getBoundingClientRect();
  const c = inkLayer();
  // A zero-height inline block sits exactly on its line's alphabetic baseline.
  const marker = document.createElement("i");
  marker.style.display = "inline-block";
  for (const line of document.querySelectorAll(selector)) {
    const style = getComputedStyle(line);
    const range = document.createRange();
    range.selectNodeContents(line);
    const x = range.getBoundingClientRect().left - bounds.left;
    line.append(marker);
    const baseline = marker.getBoundingClientRect().top - bounds.top;
    marker.remove();
    c.font = style.fontWeight + " " + style.fontSize + " " + style.fontFamily;
    c.letterSpacing = style.letterSpacing;
    c.fillStyle = style.color;
    c.fillText(line.textContent.toUpperCase(), x, baseline);
  }
  return {image:c.canvas, runs:runs(c.canvas)};
}
const vocabulary = home
  ? ["DATA", "SCIENCE", "MODELS", "EVIDENCE", "SIGNALS", "SYSTEMS", "DECISIONS"]
  : ["INTERNSHIPS", "APOLLO", "SOFITRA", "EXPERIENCE", "SYSTEMS", "ANALYTICS"];

function prepareWords() {
  const start=sampleText(home ? ".origin span" : ".scene h1");
  const end=sampleText(home ? ".intro h2" : ".assembly");
  end.columns=inkColumns(end.image);
  flow=start.runs.length && end.runs.length ? {start,end} : null;
  track.classList.toggle("weather",!!flow);
}
const inks = ["#eae5d9", "#ffce99", "#ff9d57", "#ff7139", "#ff4829", "#fc3924"];
// Sample the lower silhouette of SIGNAL. Only uninterrupted runs of ink
// can support a neck, so no drop can hang from a counter or letter gap.
let signal;
function prepareSignal() {
  const c = inkLayer();
  const size = Math.min(w * 0.32, h * 0.4);
  c.font = size + "px Anton";
  c.textAlign = "center";
  c.fillStyle = "#d82211";
  c.fillText("SIGNAL", w / 2, h * 0.06 + size * 0.86);
  const { data } = c.getImageData(0, 0, w, h);
  const bottoms = new Int32Array(w);
  const spans = [];
  let start = 0;
  for (let x = 0; x < w; x++) {
    for (let y = Math.floor(h * 0.49); y > 0; y--) {
      if (data[4 * (y * w + x) + 3] > 190) {
        bottoms[x] = y;
        break;
      }
    }
    if (!bottoms[x] || Math.abs(bottoms[x] - bottoms[x - 1]) > size * 0.065) {
      if (x - start > size * 0.055) spans.push([start, x]);
      start = bottoms[x] ? x : x + 1;
    }
  }
  const drops = [];
  for (const [left, right] of spans) {
    const n = Math.ceil((right - left) / (size * 0.26));
    for (let j = 0; j < n; j++) {
      const i = drops.length;
      const x = Math.floor(left + ((j + 0.5) * (right - left)) / n);
      const r = Math.min(
        ((right - left) / n) * 0.21,
        size * (0.023 + 0.009 * Math.cos(i * 5)),
      );
      const delay = 0.035 + 0.22 * (0.5 + 0.5 * Math.sin(i * 17));
      drops.push({
        x,
        y: bottoms[x] - r * 0.75,
        r,
        delay,
        hit: delay + 0.32 + 0.05 * Math.sin(i * 4),
      });
    }
  }
  signal = { image: c.canvas, drops };
}

function bleed(p) {
  if (!signal) return;
  const sink = h * 0.38 * smooth((p - 0.62) / 0.31);
  ctx.drawImage(signal.image, 0, sink);
  ctx.fillStyle = "#d82211";
  const pool = new Path2D();
  const rise = smooth((p - 0.45) / 0.54);
  const floor = h * 0.96;
  for (const { x, y, r, delay, hit } of signal.drops) {
    if (p <= delay) continue;
    const t = clamp((p - delay) / (hit - delay));
    const top = y + sink;
    const radius = r * smooth(t * 5);
    // Surface tension holds a short tail on the letter. The lower bulb
    // pinches free and accelerates into its own part of the pool.
    const pinch = smooth((t - 0.36) / 0.21);
    const stretch = Math.min(h * 0.14, r * 9);
    const tip = top + stretch * t + (floor - top - stretch) * t * t * t;
    const tail = tip - (tip - top) * pinch;
    const bulb = radius * (1 - 0.68 * pinch);
    const neck = radius * (0.66 - 0.5 * t);
    const draw = new Path2D();
    draw.moveTo(x - 1.7 * radius, top);
    draw.bezierCurveTo(
      x - neck,
      top + radius,
      x - neck,
      tail - bulb,
      x - bulb,
      tail,
    );
    draw.arc(x, tail, bulb, Math.PI, 0, true);
    draw.bezierCurveTo(
      x + neck,
      tail - bulb,
      x + neck,
      top + radius,
      x + 1.7 * radius,
      top,
    );
    ctx.fill(draw);
    if (pinch > 0 && t < 1) {
      ctx.beginPath();
      ctx.ellipse(
        x,
        tip,
        radius * (1 - 0.22 * pinch),
        radius * (1 + 0.65 * pinch),
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    if (p < hit) continue;
    const spread = smooth((p - hit) / 0.34);
    const width = radius + spread * (w * 0.21 + rise * w * 0.58);
    const height =
      radius + spread * (Math.min(h * 0.13, w * 0.08) + rise * h * 1.08);
    pool.moveTo(x + width, floor);
    pool.ellipse(x, floor, width, height, 0, 0, 2 * Math.PI);
  }
  ctx.fill(pool);
  ctx.save();
  ctx.clip(pool);
  ctx.fillStyle = "#eeeae0";
  ctx.textAlign = "center";
  const size = Math.min(w * 0.153, h * 0.167);
  ctx.font = size + "px Anton";
  ["WHEN SHOULD", "A MODEL STAY", "SILENT?"].forEach((line, i) => {
    ctx.fillText(line, w * 0.5, h * 0.61 + (i - 0.55) * size, w * 0.93);
  });
  ctx.restore();
}

let targetProgress, changedAt, lastFrame;
function draw(now = performance.now()) {
  queued = false;
  if (reduced.matches) return;
  const bounds = track.getBoundingClientRect();
  const header = document.querySelector("header").offsetHeight;
  const travelHeight = Math.max(1, bounds.height - track.firstElementChild.offsetHeight);
  let p = clamp((header - bounds.top) / travelHeight);
  if (touchWords) {
    // Fractional sticky bounds can leave a resting scroll one pixel short.
    if (p * travelHeight < 1) p = 0;
    else if ((1 - p) * travelHeight < 1) p = 1;
  }
  // Native touch scrolling can deliver unevenly spaced position updates.
  // Fill the gaps without intercepting gestures or easing history jumps.
  if (touchWords && flow && lastProgress !== undefined && p > 0 && p < 1) {
    if (targetProgress !== p) {
      targetProgress = p;
      changedAt = now;
    }
    const delta = p - lastProgress;
    if (Math.abs(delta) < .32 && Math.abs(delta) > .0005 && now - changedAt < 120) {
      const dt = Math.min(32, Math.max(1, now - lastFrame));
      p -= delta * Math.exp(-dt / 32);
      requestDraw();
    }
  }
  lastFrame = now;
  if (fallbackRail && (p === 1 || lastProgress === 1 || lastProgress === undefined)) {
    const stage = fallbackRail.parentElement;
    if (getComputedStyle(stage).position === "sticky") {
      const region = stage.parentElement.getBoundingClientRect();
      const progress = clamp((header - region.top) / Math.max(1, region.height - stage.offsetHeight));
      const edge = parseFloat(getComputedStyle(stage.firstElementChild).paddingLeft);
      const travel = fallbackRail.offsetWidth - stage.clientWidth + edge * 2;
      fallbackRail.style.transform = "translate3d(" + (edge - travel * progress) + "px,0,0)";
    } else fallbackRail.style.removeProperty("transform");
  }

  if (p === lastProgress) return;
  lastProgress = p;
  track.style.setProperty("--p", p);
  if (home) canvas.toggleAttribute("data-settled", p >= 0.7375);
  if (ctx && w && h) {
    ctx.clearRect(0, 0, w, h);
    if (document.body.classList.contains("signal")) bleed(p);
    else if (home) linePrint(clamp(p * 1.32));
    else {
      // Reserve the final part of the same scroll track for the byline.
      const settled = 0.94;
      linePrint(clamp(p / settled));
      track.style.setProperty("--byline", smooth((p - settled) / (1 - settled)));
    }
  }
}
let lastProgress;
let queued = false;
function requestDraw() {
  if (!queued) {
    queued = true;
    requestAnimationFrame(draw);
  }
}
let ready = false;
let pixelRatio;
function setup() {
  document.body.classList.toggle("active", !reduced.matches);
  fallbackRail?.style.removeProperty("transform");
  lastProgress = undefined;
  if (ctx && ready && !reduced.matches) {
    const ratio = Math.min(devicePixelRatio, 2);
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return;
    // Mobile browser chrome can resize the viewport without resizing the
    // sticky scene. Assigning either canvas dimension erases the current frame.
    if (width !== w || height !== h || ratio !== pixelRatio) {
      w = width;
      h = height;
      pixelRatio = ratio;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.imageSmoothingEnabled = false;
      if (words) prepareWords();
      else prepareSignal();
      // Repopulate the backing store before the browser can present it.
      draw();
      return;
    }
  } else if (words) {
    track.classList.remove("weather");
    flow = null;
    w = h = 0;
  }
  requestDraw();
}
if (track) {
  // Reserve the full scroll distance even during a cold font download.
  setup();
  document.fonts.ready.then(() => {
    ready = true;
    setup();
  });
  addEventListener("scroll", requestDraw, { passive: true });
  addEventListener("resize", requestDraw);
  addEventListener("pageshow", setup);
  const layout = new ResizeObserver(setup);
  layout.observe(track);
  if (canvas) {
    layout.observe(canvas);
    canvas.addEventListener("contextrestored", () => {
      pixelRatio = undefined;
      setup();
    });
  }
  reduced.addEventListener("change", setup);
}

let scroller;
if (window.Lenis) {
  function configureScroll() {
    scroller?.destroy();
    scroller = reduced.matches
      ? null
      : new Lenis({
          autoRaf: true,
          lerp: 0.15,
          prevent: (el) => menu.contains(el),
        });
  }
  configureScroll();
  reduced.addEventListener("change", configureScroll);
  menu.addEventListener("toggle", () =>
    menu.open ? scroller?.stop() : scroller?.start(),
  );
}

// Local print study
function runs(image) {
  const pixels=image.getContext('2d').getImageData(0,0,w,h).data;
  const strips=[];
  for(let x=0;x<w;x+=Math.max(3,Math.round(w/144))){
    let top=-1;
    for(let y=0;y<=h;y++){
      if(y<h && pixels[4*(y*w+x)+3]>128){
        if(top<0) top=y;
      } else if(top>=0){
        strips.push({x,top,bottom:y});
        top=-1;
      }
    }
  }
  return strips;
}
function randomInk(i) {
  const n=Math.sin(i*127.1+311.7)*43758.5453;
  return n-Math.floor(n);
}
// Include every pixel in a slice, even where a curve misses its left edge.
function inkColumns(image){
  const data=image.getContext("2d").getImageData(0,0,w,h).data;
  const step=Math.max(3,Math.round(w/144)), columns=[];
  for(let x=0;x<w;x+=step){
    const width=Math.min(step,w-x);
    let top=h,bottom=0,anchor=x;
    for(let y=0;y<h;y++){
      for(let u=x;u<x+width;u++){
        if(data[(y*w+u)*4+3]===0)continue;
        if(y<top){top=y;anchor=u;}
        bottom=y+1;
        break;
      }
    }
    if(bottom)columns.push({x,width,top,bottom,anchor});
  }
  return columns;
}
function linePrint(p) {
  if(!flow)return;
  if(p===0||p>=.985) return ctx.drawImage(p===0?flow.start.image:flow.end.image,0,0);
  const {start,end}=flow;
  const step=Math.max(3,Math.round(w/144));
  const a=start.runs;

  ctx.save();
  ctx.font="bold 11px monospace";
  // The outgoing ink keeps moving below the sheet. Nothing turns upward.
  for(let i=0;i<a.length;i++){
    const s=a[i], r=randomInk(s.x), q=randomInk(i+700);
    const t=clamp((p-r*.17)/.41);
    if(!t || t===1)continue;
    const fall=h-s.top+h*.65;
    const x=s.x+(.5-q)*w*(home?.24:.14);
    const y=s.bottom+.1*h*q;
    const bend=Math.abs(x-s.x);
    const k=Math.sin(t*7+q*16)*.029*w;
    ctx.beginPath();
    ctx.moveTo(s.x,s.top);
    ctx.lineTo(s.x,y);
    ctx.lineTo(x,y+bend);
    ctx.lineTo(x,y+bend+.12*h);
    ctx.lineTo(x+k,y+bend+.12*h+Math.abs(k));
    ctx.lineTo(x+k,h*2);
    const head=fall*smooth(t*1.55), tail=fall*smooth((t-.26)/.74);
    ctx.setLineDash([Math.max(.1,head-tail),h*4]);
    ctx.lineDashOffset=-tail;
    ctx.strokeStyle=inks[Math.round(t*4)];
    ctx.lineWidth=Math.max(2.2,step*(.53+.93*q));
    ctx.globalAlpha=(.4+q*.55)*Math.min(1,t*8,(1-t)*6);
    ctx.stroke();
    if(i%10===0 && i<10*vocabulary.length && t>.16 && t<.75){
      ctx.save();
      ctx.fillStyle=ctx.strokeStyle;
      ctx.translate(s.x+3,s.top+head);
      ctx.rotate(-Math.PI/2);
      ctx.fillText(vocabulary[Math.floor(i/10)%vocabulary.length],0,8);
      ctx.restore();
    }
  }
  ctx.setLineDash([]);
  ctx.globalAlpha=1;
  // Release each source slice downwards, preserving counters and edges.
  for(let x=0;x<w;x+=step){
    const t=smooth((p-.17*randomInk(x))/.31);
    if(t<1)ctx.drawImage(start.image,x,0,step,h,x,t*h,step,h);
  }
  // A single front drives the falling tail and the ink it leaves behind.
  for(let i=0;i<end.columns.length;i++){
    const {x,width,top,bottom,anchor}=end.columns[i];
    const r=randomInk(x), q=randomInk(i+700);
    // Drop the complete ink slice. Its baseline decelerates into the
    // original glyph position while its narrow wake contracts into it.
    const delay=.33+.13*r;
    const landing=.80+.18*q;
    const t=clamp((p-delay)/(landing-delay));
    if(!t)continue;
    const travel=smooth(t);
    const shift=(1-travel)*(bottom+step);
    const height=bottom-top;
    const tip=top-shift;
    const tail=1-smooth((t-.54)/.42);
    const weight=Math.min(width,step*(.48+.42*r));
    const center=anchor+.5;
    ctx.globalAlpha=1;
    ctx.drawImage(end.image,x,top,width,height,x,tip,width,height);
    if(tail>0){
      const length=h*(.1+.27*q)*tail;
      ctx.globalAlpha=(.42+.5*q)*tail;
      ctx.fillStyle=inks[4];
      ctx.fillRect(center-weight/2,tip-length,weight,length);
      if(i%9===0 && i<9*vocabulary.length){
        ctx.save();
        ctx.translate(center,tip-4);
        ctx.rotate(-Math.PI/2);
        ctx.fillText(vocabulary[i/9],0,-3);
        ctx.restore();
      }
    }
  }
  ctx.restore();
}
{
  // One edition per route. Each phrase is assigned once, never cycled.
  const editions={
    cover:["01 / PORTFOLIO","INPUT","MODEL","OUTPUT","CONTEXT"],
    about:["02 / PROFILE","CAMPUS","COURSEWORK","SOCIETIES","PRACTICE"],
    apollo:["03 / INDUSTRY","WORKFLOWS","AUTOMATION","ANALYSIS"],
    projects:["04 / SELECTED","PROTOTYPES","ARCHIVE"],
    awards:["06 / HONOURS","HACKATHON","FINALISTS","BUILD","TEAMWORK"],
    signal:["05 / RESEARCH","ABSTENTION","COVERAGE"],
    cryptix:["04.1 / INDIA NEXT","DETECTION","REVIEW"],
    towers:["04.2 / DEVHACKS","AGGREGATION","CLIENTS"],
    contact:["07 / CONTACT","CORRESPONDENCE"]
  };
  const terms=editions[document.body.classList[0]];
  const hero=document.querySelector(".front,.scene,.gallery,.end,.wall");
  const rail=document.createElement("div");
  rail.className="folio-strip";
  rail.setAttribute("aria-hidden","true");
  rail.textContent=terms[0];
  hero.prepend(rail);
  const labels=terms.slice(1);
  const prints=[
    [".front","MUMBAI"],[".highlights","IN BRIEF"],[".bio","BACKGROUND"],
    [".cover .scene","EVIDENCE"],[".gallery","ARCHIVE"],[".other","MORE"],
    [".end","CONTACT"],[".signal .scene","STUDY"],[".wall li:first-child","BUILD"],
    [".wall li:nth-child(3)","LEARNING"],[".wall li:nth-child(2)","IMPACT"],
    [".wall li:last-child","CODE"],[".education","DJSCE"]
  ];
  for(const [selector,word] of prints){
    const section=document.querySelector(selector);
    if(!section)continue;
    const box=document.createElement("div");
    box.className="ghost-type";
    box.setAttribute("aria-hidden","true");
    const ink=document.createElement("b");
    ink.textContent=word;
    box.append(ink);
    section.prepend(box);
  }
  for(const article of document.querySelectorAll("main>article")){
    const layer=document.createElement("div");
    layer.className="ink-window";
    layer.setAttribute("aria-hidden","true");
    const type=document.createElement("div");
    type.className="overprint";
    const tag=document.createElement("b");
    tag.textContent=labels.pop();
    type.append(tag);
    layer.append(type);
    article.append(layer);
  }
  // Compute each trail in document space, then project it into the visible
  // backgrounds. Reversing scroll never reverses the clock.
  const phrases = [
    ...labels, "TRACE","INPUT","SAMPLE","ANOMALY","SIGNAL","FEATURE","EVENT",
    "PATTERN","PREDICTION","SOURCE","RECORD","QUERY","OUTPUT","CHANNEL",
    "MODEL","FEEDBACK","CONTEXT","TOKEN","SYSTEM","EVIDENCE","DATASET",
    "DOCUMENT","SENSOR","OBSERVATION","THRESHOLD","REQUEST","RESULT",
    "SEQUENCE","NETWORK","METRIC","SERIES","RESPONSE","TEST","INDEX"
  ];
  const nouns = [...new Set(phrases)];
  const suffix = ["MAP","LOG","FLOW","WINDOW","STREAM","CHECK","HISTORY",
    "PROFILE","BATCH","SHIFT","QUEUE","REPORT","RANGE","PATH","STATUS",
    "SNAPSHOT","RATE","COUNT","UPDATE","VALUE","LAYER","MATRIX","BUFFER"];
  const combinations = nouns.length*suffix.length;
  const seed = Math.floor(Math.random()*10000);
  const frames = new Map();
  const compact = matchMedia("(max-width:760px)");
  let raf, viewport, pitch;
  function resizeField(){
    viewport=document.documentElement.clientHeight;
    pitch=viewport+Math.max(340,viewport*.55);
  }
  resizeField();
  addEventListener("resize",resizeField);
  function paintStreams(now){
    raf=0;
    if(!frames.size || reduced.matches || menu.open)return;
    const offset=scrollY;
    const count=compact.matches?8:15;
    for(let i=0;i<count;i++){
      const speed=.052+.098*randomInk(seed+i);
      const phase=now*speed+((i*.618+randomInk(seed))%1)*pitch-offset;
      const cycle=Math.floor(phase/pitch);
      const progress=phase/pitch-cycle;
      const id=cycle*count+i;
      const variant=randomInk(seed+id*7);
      const y=(progress+.075*Math.sin(progress*2*Math.PI)*variant)*pitch-viewport*.04;
      for(const lanes of frames.values()){
        const lane=lanes[i];
        if(!lane)continue;
        if(lane.id!==id){
          lane.id=id;
          const n=((seed+id*137)%combinations+combinations)%combinations;
          lane.textContent=nouns[n%nouns.length]+" / "+suffix[Math.floor(n/nouns.length)];
          lane.style.left=((i+.18+.64*variant)*100/count)+"%";
          lane.style.opacity=.065+.12*randomInk(id+71);
          lane.style.fontSize=(10+Math.floor(9*randomInk(seed+id+41)))+"px";
          lane.style.height=Math.min(pitch-viewport-viewport*.04,viewport*(.23+.26*randomInk(seed+id*5)))+"px";
          lane.style.borderWidth=(1+Math.floor(3*randomInk(seed+id+11)))+"px";
        }
        lane.style.transform="translate3d(0,"+y.toFixed(2)+"px,0)";
      }
    }
    raf=requestAnimationFrame(paintStreams);
  }
  function wake(){
    if(!raf)raf=requestAnimationFrame(paintStreams);
  }
  const visible=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting || reduced.matches){
        frames.delete(target);
        target.replaceChildren();
        continue;
      }
      const feed=document.createElement("div");
      feed.className="telemetry";
      const lanes=Array.from({length:compact.matches?8:15},()=>{
        const lane=document.createElement("span");
        feed.append(lane);
        return lane;
      });
      target.replaceChildren(feed);
      frames.set(target,lanes);
    }
    wake();
  },{rootMargin:"80px 0px"});
  const sheets=document.querySelectorAll("main>section:not(.track,.wall),.scene,main>article,.wall li");
  const windows=[...sheets].map(sheet=>{
    const frame=document.createElement("div");
    frame.className="stream-window";
    frame.setAttribute("aria-hidden","true");
    sheet.prepend(frame);
    return frame;
  });
  function syncStreams(){
    visible.disconnect();
    frames.clear();
    for(const frame of windows){
      frame.replaceChildren();
      if(!reduced.matches)visible.observe(frame);
    }
  }
  menu.addEventListener("toggle",wake);
  compact.addEventListener("change",syncStreams);
  reduced.addEventListener("change",syncStreams);
  syncStreams();
}

// Keep the final text in the document. Only the extra reel faces are decorative.
const counters = document.querySelectorAll(".counter");
if (counters.length && "IntersectionObserver" in window) {
  const rolls = new IntersectionObserver(entries => {
    for (const {target, intersectionRatio} of entries) {
      if (intersectionRatio < .55) continue;
      rolls.unobserve(target);
      if (reduced.matches) continue;
      const value = target.textContent;
      const faces = [...value].map((char, i) => {
        if (!/[a-z0-9]/i.test(char)) return char;
        const alphabet = /\d/.test(char) ? "0123456789" : "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        const end = alphabet.indexOf(char.toUpperCase()) + alphabet.length;
        const reel = document.createElement("span");
        reel.className = "drum";
        reel.style.setProperty("--lag", i * 55 + "ms");
        if (target.closest(".wall")) {
          const scale = /i/i.test(char) ? .32 : /[jflt]/i.test(char) ? .55 : .76;
          reel.style.setProperty("--face-width", scale);
        }
        const final = document.createElement("i");
        final.textContent = char;
        reel.append(final);
        // Quarter turns. Adjacent faces share the instant they pass edge-on.
        for (let step = 0; step < 4; step++) {
          const face = document.createElement("b");
          face.setAttribute("aria-hidden", "true");
          face.dataset.glyph = alphabet[(end - 4 + step) % alphabet.length];
          face.style.setProperty("--step", step);
          reel.append(face);
        }
        final.addEventListener("animationend", () => {
          reel.querySelectorAll("b").forEach(face => face.remove());
        }, {once:true});
        return reel;
      });
      target.replaceChildren(...faces);
    }
  }, {threshold: .55});
  counters.forEach(el => rolls.observe(el));
}
