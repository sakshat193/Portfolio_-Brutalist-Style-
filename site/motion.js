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

// Run a deterministic flow through two counter-rotating vortices.
// Each trajectory ends inside a sampled letter of WORKFLOW.
let words = [];
function prepareWords() {
  const sample = document.createElement("canvas");
  sample.width = 600;
  sample.height = 130;
  const c = sample.getContext("2d");
  c.font = "120px Anton";
  c.textAlign = "center";
  c.fillText(home ? "DATA" : "WORKFLOW", 300, 120, 575);
  const pixels = c.getImageData(0, 0, 600, 130).data;
  words = [];
  for (let y = 20; y < 120; y += 7) {
    for (let x = 14; x < 590; x += 16) {
      if (pixels[(600 * y + x) * 4 + 3]) words.push([x / 600, y / 130]);
    }
  }
}
const vocabulary = home
  ? ["DATA", "MODELS", "EVIDENCE", "PREDICTION", "SIGNALS", "SYSTEMS", "MUMBAI"]
  : ["ONBOARDING", "NAVIGATION", "WORKFLOW", "EXECUTION", "DEBUGGING", "DOM"];
function curl(p) {
  const t = smooth(p / 0.9);
  const drift = Math.sin(t * Math.PI);
  ctx.textAlign = "center";
  ctx.globalAlpha = smooth(p * 8) * (1 - smooth((p - 0.82) * 6));
  words.forEach(([u, v], i) => {
    const side = u < 0.5 ? -1 : 1;
    const a = (u - 0.5) * 2.5 + v * 3 + side * t * 5 + Math.sin(i * 45) * 0.38;
    const r = 0.12 + (0.26 * (1 + Math.sin(i * 7))) / 2;
    const x =
      (0.5 + side * 0.43) * (1 - t) +
      u * t +
      drift * (Math.cos(a) * r - side * 0.1);
    const y =
      ((i % 41) / 41) * (1 - t) +
      (0.5 + (v - 0.5) * 0.21) * t +
      Math.sin(a) * r * drift;
    ctx.save();
    ctx.translate(w * x, h * y);
    ctx.rotate(Math.cos(a) * drift * 1.4);
    ctx.fillStyle = i % 3 ? "#eeeae0" : "#ff4125";
    ctx.font =
      "bold " +
      Math.max(8, w * (0.009 + 0.004 * Math.sin(i)) * (1 - 0.4 * t)) +
      "px monospace";
    ctx.fillText(vocabulary[i % vocabulary.length], 0, 0);
    ctx.restore();
  });
  ctx.globalAlpha = 1;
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
