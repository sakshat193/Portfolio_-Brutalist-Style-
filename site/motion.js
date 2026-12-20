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
let opening;
function closeIndex() {
  if (!menu.open) return;
  if (!opening || reduced.matches || !opening.time()) menu.open = false;
  else opening.timeScale(1.8).reverse();
}
menu.querySelector("summary").addEventListener("click", (event) => {
  if (!menu.open) return;
  event.preventDefault();
  if (opening?.reversed()) opening.timeScale(1).play();
  else closeIndex();
});
menu.addEventListener("toggle", () => {
  contents.forEach((el) => (el.inert = menu.open));
  opening?.revert();
  opening = null;
  if (menu.open) {
    index.scrollTop = 0;
    selectPlate(index.querySelector("[aria-current]"));
  }
  if (!menu.open || reduced.matches || !window.gsap) return;
  opening = gsap
    .timeline({ onReverseComplete: () => { menu.open = false; }, defaults: { ease: "power3.out" } })
    .fromTo(
      index,
      { clipPath: "polygon(0 0,0 0,0 100%,0 100%)" },
      {
        clipPath: "polygon(0 0,135% 0,100% 100%,0 100%)",
        duration: 0.56,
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
      },
      0.1,
    );
});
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
addEventListener("pagehide", () => {
  menu.open = false;
  contents.forEach((el) => (el.inert = false));
});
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
  const pixels = c.getImageData(0, 0, w, h).data;
  // Limit tiny source copies on phones, keeping the full-resolution ink masks.
  const size = Math.max(3, Math.ceil(Math.sqrt((w * h) / (touchWords ? 13000 : 22000))));
  const cols = Math.ceil(w / size) + 2;
  const rows = Math.ceil(h / size) + 2;
  const depth = new Uint16Array(cols * rows);
  const tiles = [];
  // Distance from bare paper gives the erosion order, including the counters.
  for (let j = 1; j < rows - 1; j++) {
    for (let i = 1; i < cols - 1; i++) {
      const left = (i - 1) * size,
        top = (j - 1) * size,
        k = j * cols + i;
      let opaque = 0,
        ink = 0,
        sx = 0,
        sy = 0;
      for (let y = top; y < Math.min(top + size, h); y++) {
        for (let x = left; x < Math.min(left + size, w); x++) {
          const alpha = pixels[(y * w + x) * 4 + 3];
          if (alpha === 255) opaque++;
          if (alpha) {
            ink++;
            sx += x;
            sy += y;
          }
        }
      }
      if (!ink) continue;
      depth[k] = 1 + Math.min(depth[k - 1], depth[k - cols]);
      tiles.push({ k, left, top, x: sx / ink, y: sy / ink, solid: opaque === size * size });
    }
  }
  let max = 1;
  for (let i = tiles.length - 1; i >= 0; i--) {
    const { k } = tiles[i];
    depth[k] = Math.min(depth[k], 1 + depth[k + 1], 1 + depth[k + cols]);
    max = Math.max(max, depth[k]);
  }
  for (const tile of tiles) {
    const { k, x, y } = tile;
    const grain =
      Math.sin(k * 13.47) * 0.07 + Math.sin(x * 0.08 + y * 0.051) * 0.065;
    tile.release = 0.39 * clamp(0.13 + (0.78 * (depth[k] - 1)) / max + grain);
    tile.angle = Math.atan2(
      depth[k - cols] - depth[k + cols],
      depth[k - 1] - depth[k + 1],
    );
  }
  tiles.sort((a, b) => a.left - b.left || a.top - b.top);
  return { image: c.canvas, tiles, size, color: c.fillStyle };
}
const vocabulary = home
  ? ["DATA", "SCIENCE", "MODELS", "EVIDENCE", "SIGNALS", "SYSTEMS", "DECISIONS"]
  : ["INTERNSHIPS", "APOLLO", "SOFITRA", "EXPERIENCE", "SYSTEMS", "ANALYTICS"];

function prepareWords() {
  flow = null;
  if (!reduced.matches && w && h) {
    const start = sampleText(home ? ".origin span" : ".scene h1");
    const end = sampleText(home ? ".intro h2" : ".assembly");
    const count = Math.max(start.tiles.length, end.tiles.length);
    if (start.tiles.length && end.tiles.length) {
      const particles = Array.from({ length: count }, (_, i) => {
        const a = start.tiles[Math.floor((i * start.tiles.length) / count)];
        const b = end.tiles[Math.floor((i * end.tiles.length) / count)];
        return {
          a,
          b,
          spin: Math.sin(i * 47) * 1.8,
          reach: 0.09 + 0.16 * (1 + Math.cos(i * 5)) * 0.5,
        };
      });
      // Rasterize each colour once, keeping text layout out of the scroll loop.
      const fontSize = Math.max(11, Math.round(w * 0.008));
      const labels = document.createElement("canvas");
      const row = fontSize + 4;
      const widths = vocabulary.map(word => Math.ceil(fontSize * 0.62 * word.length));
      labels.width = Math.max(...widths);
      labels.height = row * vocabulary.length * inks.length;
      const c = labels.getContext("2d");
      c.font = "bold " + fontSize + "px monospace";
      inks.forEach((color, shade) => {
        c.fillStyle = color;
        vocabulary.forEach((word, j) =>
          c.fillText(word, 0, (shade * vocabulary.length + j) * row + fontSize),
        );
      });
      flow = { start, end, particles, labels, widths, row };
    }
  }
  track.classList.toggle("weather", !!flow);
}

const inks = ["#eae5d9", "#ffce99", "#ff9d57", "#ff7139", "#ff4829", "#fc3924"];
function curl(p) {
  if (!flow) return;
  const { start, end, particles } = flow;
  const { size } = start;
  if (p === 0 || p === 1) {
    ctx.drawImage(p === 0 ? start.image : end.image, 0, 0);
    return;
  }
  // Paint only unreleased or settled pieces. Each tile is printed exactly
  // once, even where several strands converge on a smaller destination.
  const plate = p < 0.5 ? start : end;
  const time = p < 0.5 ? p : 1 - p;
  ctx.fillStyle = plate.color;
  for (const tile of plate.tiles) {
    if (tile.release < time) continue;
    const { left, top } = tile;
    if (tile.solid) ctx.fillRect(left, top, size, size);
    else ctx.drawImage(plate.image, left, top, size, size, left, top, size, size);
  }

  for (let i = 0; i < particles.length; i++) {
    const { a, b, spin, reach } = particles[i];
    const t = (p - a.release) / (1 - b.release - a.release);
    if (t <= 0 || t >= 1) continue;
    const mix = smooth(t);
    const swell = Math.sin(Math.PI * t);
    const radius = swell * reach * Math.min(w, h);
    const angle =
      (1 - mix) * a.angle + mix * b.angle + spin * swell + Math.sin(t * 6.28);
    const x = a.x + (b.x - a.x) * mix + Math.cos(angle) * radius;
    const y = a.y + (b.y - a.y) * mix + Math.sin(angle) * radius;
    const shade = Math.round(
      (inks.length - 1) * clamp(t + 0.12 * spin * swell),
    );
    if (i % 13 === 0 && swell > 0.48) {
      const j = i % vocabulary.length;
      const width = Math.ceil(flow.widths[j] * smooth((swell - 0.48) * 2));
      ctx.drawImage(
        flow.labels, 0, (shade * vocabulary.length + j) * flow.row, flow.widths[j], flow.row,
        x - width / 2,
        y - flow.row / 2,
        width,
        flow.row,
      );
    } else {
      ctx.fillStyle = inks[shade];
      const chip = size * (1 - 0.77 * swell);
      ctx.fillRect(
        x - chip * 0.5,
        y - chip * 0.5,
        chip,
        chip,
      );
    }
  }
}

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
    else if (home) curl(clamp(p * 1.32));
    else {
      // Reserve the final part of the same scroll track for the byline.
      const settled = 0.94;
      curl(clamp(p / settled));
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

if (window.Lenis) {
  let scroll;
  function configureScroll() {
    scroll?.destroy();
    scroll = reduced.matches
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
    menu.open ? scroll?.stop() : scroll?.start(),
  );
}
