const menu = document.querySelector("details");
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) menu.open = false;
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.open) {
    menu.open = false;
    menu.querySelector("summary").focus();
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
const feature = document.querySelector(".feature");
const home = document.body.classList.contains("cover");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const index = menu.querySelector("nav");
const art = index.querySelector(".index-art");
const contents = document.querySelectorAll("main,footer");
let opening;
menu.addEventListener("toggle", () => {
  contents.forEach((el) => (el.inert = menu.open));
  opening?.kill();
  if (!menu.open || reduced.matches || !window.gsap) return;
  opening = gsap
    .timeline({ defaults: { ease: "power3.out" } })
    .fromTo(
      index,
      { clipPath: "polygon(0 0,0 0,0 100%,0 100%)" },
      {
        clipPath: "polygon(0 0,135% 0,100% 100%,0 100%)",
        duration: 0.56,
        clearProps: "clipPath",
      },
    )
    .fromTo(
      index.querySelectorAll("a"),
      { xPercent: -15, opacity: 0 },
      {
        xPercent: 0,
        opacity: 1,
        duration: 0.46,
        stagger: 0.045,
        clearProps: "transform,opacity",
      },
      0.1,
    );
});
index.querySelectorAll("a").forEach((link, i) => {
  const show = () => {
    const positions = [
      "100% 100%",
      "0 100%",
      "100% 0",
      "0 0",
      "100% 100%",
      "0 100%",
      "100% 0",
    ];
    art.style.backgroundPosition = positions[i];
    if (!reduced.matches && window.gsap)
      gsap.fromTo(
        art,
        { scale: 1.14, rotation: -3 },
        { scale: 1, rotation: 0, duration: 0.55, overwrite: true },
      );
  };
  link.addEventListener("pointerenter", show);
  link.addEventListener("focus", show);
});
addEventListener("pagehide", () => {
  menu.open = false;
  contents.forEach((el) => (el.inert = false));
});
const clamp = (x) => Math.min(1, Math.max(0, x));
const smooth = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));
let w, h;

// Measure the browser's baseline and rasterize each line in scene coordinates.
let words = [], sprites = [];
function sampleLine(selector) {
  const el = document.querySelector(selector);
  const style = getComputedStyle(el);
  const marker = document.createElement("span");
  marker.style.display = "inline-block";
  el.append(marker);
  const base = marker.getBoundingClientRect().top - canvas.getBoundingClientRect().top;
  marker.remove();
  const range = document.createRange();
  range.selectNodeContents(el);
  const left = range.getBoundingClientRect().left - canvas.getBoundingClientRect().left;
  const mask = document.createElement("canvas");
  mask.width = w;
  mask.height = h;
  const c = mask.getContext("2d");
  c.font = style.fontSize + " Anton";
  c.letterSpacing = style.letterSpacing;
  c.fillText(el.textContent.toUpperCase(), left, base);
  const pixels = c.getImageData(0,0,w,h).data;
  const points = [];
  const step = Math.max(2, Math.floor(w/360));
  for(let x=0;x<w;x+=step)
    for(let y=0;y<h;y+=step)
      if(pixels[(y*w+x)*4+3]>180) points.push([x,y]);
  return points;
}
function prepareWords() {
  words = [];
  if(reduced.matches || !w || !h) return;
  const start = sampleLine(home ? ".origin" : ".scene h1");
  const end = sampleLine(home ? ".intro h2" : ".assembly");
  if(!start.length || !end.length) return;
  sprites = vocabulary.map((word,i)=>{
    const sprite = document.createElement("canvas");
    const size = Math.max(10,w*.008);
    sprite.height = Math.ceil(size*1.4);
    sprite.width = Math.ceil(size*.63*word.length);
    const ink = sprite.getContext("2d");
    ink.font = "bold "+size+"px monospace";
    ink.fillStyle = i%3 ? "#eeeae0" : "#ff4125";
    ink.fillText(word,0,size);
    return sprite;
  });
  const count = Math.min(700,Math.round(w*.45));
  for(let i=0;i<count;i++){
    const u=(i+.5)/count;
    words.push([...start[Math.floor(u*start.length)],...end[Math.floor(u*end.length)]]);
  }
}
const vocabulary = home
  ? ["DATA", "MODELS", "EVIDENCE", "PREDICTION", "SIGNALS", "SYSTEMS", "MUMBAI"]
  : ["ONBOARDING", "NAVIGATION", "WORKFLOW", "EXECUTION", "DEBUGGING", "DOM"];
function curl(p) {
  if(p<=0 || p>=1) return;
  ctx.globalAlpha=smooth(p*6)*smooth((1-p)*6);
  words.forEach(([x,y,X,Y],i)=>{
    const t=smooth((p-.12*x/w)/.88);
    const swell=Math.sin(Math.PI*t);
    const angle=5*x/w+7*y/h+5*t+Math.sin(i*13)*.36;
    const radius=swell*Math.min(w,h)*(.18+.12*Math.cos(i*7));
    const px=x+(X-x)*t+radius*Math.cos(angle);
    const py=y+(Y-y)*t+radius*Math.sin(angle);
    const sprite = sprites[i%sprites.length];
    const scale = .08+swell*(i%4 ? .34 : .96);
    const width = sprite.width*scale, height = sprite.height*scale;
    ctx.drawImage(sprite,px-width/2,py-height/2,width,height);
  });
  ctx.globalAlpha=1;
}

// The wet front is a sum of narrow drops. It clips the new lettering
// at the same coordinates as the ink, even when scrolling backwards.
function bleed(p) {
  const red = "#d82211";
  const size = Math.min(w * 0.32, h * 0.4);
  ctx.textAlign = "center";
  ctx.font = size + "px Anton";
  const width = ctx.measureText("SIGNAL").width;
  const baseline =
    h * 0.06 + size * 0.86 - smooth((p - 0.65) * 3) * (size + h * 0.07);
  ctx.fillStyle = red;
  ctx.fillText("SIGNAL", w / 2, baseline);
  const drops = [
    0.065, 0.165, 0.235, 0.32, 0.39, 0.46, 0.56, 0.69, 0.79, 0.86, 0.95,
  ];
  drops.forEach((offset, i) => {
    const x = (w - width) / 2 + offset * width;
    const r = size * (0.012 + 0.012 * (1 + Math.cos(i * 5)));
    const t = smooth((p - 0.07 * (i % 5)) * (1.5 + 0.58 * Math.cos(i * 3)));
    const end = baseline + (h * (0.55 + 0.09 * Math.cos(i * 4)) - baseline) * t;
    if (!t) return;
    ctx.beginPath();
    ctx.moveTo(x - r * 1.9, baseline - size * 0.035);
    ctx.bezierCurveTo(x, baseline, x - r * 0.38, end - r * 3, x - r, end);
    ctx.arc(x, end, r, Math.PI, 0, true);
    ctx.bezierCurveTo(
      x + r * 0.38,
      end - r * 3,
      x,
      baseline,
      x + r * 1.9,
      baseline - size * 0.035,
    );
    ctx.fill();
  });
  if (p < 0.46) return;
  const spread = smooth((p - 0.46) / 0.5);
  const ink = new Path2D();
  drops.forEach((offset, i) => {
    const x = (w - width) / 2 + offset * width;
    const y = h * (0.55 + 0.09 * Math.cos(i * 4));
    const grow = smooth(
      (spread - 0.08 * (i % 5) - 0.13 * (1 - Math.cos(i * 3))) * 1.8,
    );
    if (!grow) return;
    const radius = grow * (0.5 + 0.26 * Math.sin(i * 5 + 1));
    ink.moveTo(x + w * radius, y);
    ink.ellipse(x, y, w * radius, h * radius, 0, 0, Math.PI * 2);
  });
  ctx.fill(ink);
  ctx.save();
  ctx.clip(ink);
  ctx.fillStyle = "#eeeae0";
  const textSize = Math.min(w * 0.153, h * 0.167);
  ctx.font = textSize + "px Anton";
  ["WHEN SHOULD", "A MODEL STAY", "SILENT?"].forEach((line, i) => {
    ctx.fillText(line, w * 0.5, h * 0.61 + (i - 0.55) * textSize, w * 0.93);
  });
  ctx.restore();
}

function draw() {
  queued = false;
  if (reduced.matches) return;
  const bounds = track.getBoundingClientRect();
  const header = document.querySelector("header").offsetHeight;
  const p = clamp(
    (header - bounds.top) /
      Math.max(1, bounds.height - track.firstElementChild.offsetHeight),
  );
  if (feature) {
    const box = feature.getBoundingClientRect();
    feature.style.setProperty(
      "--slide",
      clamp(
        (header - box.top) / Math.max(1, box.height - innerHeight + header),
      ),
    );
  }
  if (p === lastProgress) return;
  lastProgress = p;
  track.style.setProperty("--p", p);
  if (ctx) {
    ctx.clearRect(0, 0, w, h);
    if (document.body.classList.contains("signal")) bleed(p);
    else curl(home ? clamp(p * 1.32) : p);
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
function setup() {
  document.body.classList.toggle("active", !reduced.matches);
  lastProgress = undefined;
  if (ctx) {
    const ratio = Math.min(devicePixelRatio, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * ratio;
    canvas.height = h * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (home || document.body.classList.contains("apollo")) prepareWords();
  }
  requestDraw();
}
if (track) {
  document.fonts.ready.then(setup);
  addEventListener("scroll", requestDraw, { passive: true });
  addEventListener("resize", setup);
  addEventListener("pageshow", requestDraw);
  new ResizeObserver(requestDraw).observe(track);
  reduced.addEventListener("change", setup);
}

if (window.Lenis) {
  let scroll;
  function configureScroll() {
    scroll?.destroy();
    scroll = reduced.matches ? null : new Lenis({
      autoRaf:true, lerp:.15, prevent: el => menu.contains(el)
    });
  }
  configureScroll();
  reduced.addEventListener("change", configureScroll);
  menu.addEventListener("toggle", () => menu.open ? scroll?.stop() : scroll?.start());
}
