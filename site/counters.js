// One drawing surface per visible word. Keep the real text for layout,
// accessibility and the settled frame. No per-letter layers or layout on ticks.
(() => {
  if (!("IntersectionObserver" in window)) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const root = document.documentElement;
  const counters = document.querySelectorAll(".counter");
  const active = new Map();
  let frame = 0;

  function prepare(el) {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    canvas.setAttribute("aria-hidden", "true");
    const css = getComputedStyle(el);
    const w = el.offsetWidth, h = el.offsetHeight;
    const dpr = Math.min(devicePixelRatio, 1.5);
    canvas.width = Math.ceil(w * dpr);
    canvas.height = Math.ceil(h * dpr);
    ctx.scale(dpr, dpr);
    ctx.font = css.fontWeight + " " + css.fontSize + " " + css.fontFamily;
    ctx.fillStyle = css.color;
    ctx.textAlign = "center";
    const baseline = el.querySelector(".baseline").offsetTop;
    const text = el.textContent.toUpperCase();
    const tracking = parseFloat(css.letterSpacing) || 0;
    let x = parseFloat(css.paddingLeft);
    const glyphs = [...text].map((char, i) => {
      const width = ctx.measureText(char).width;
      const alphabet = /\d/.test(char) ? "0123456789" : "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
      const end = alphabet.indexOf(char) + alphabet.length;
      const faces = /[A-Z0-9]/.test(char) ? alphabet.repeat(2).slice(end - 4, end + 1) : "";
      const glyph = {char, faces, x:x + width / 2, width, delay:i * 55};
      x += width + tracking;
      return glyph;
    });
    return {canvas, ctx, glyphs, w, h, baseline, start:null, offset:el.closest("h2") ? 45 : 0};
  }

  // Orthographic projection of the two faces straddling the front of a drum.
  function paint(word, elapsed) {
    const {ctx, glyphs, w, h, baseline} = word;
    ctx.clearRect(0, 0, w, h);
    for (const {x, width, char, faces, delay} of glyphs) {
      const t = Math.max(0, (elapsed - delay) / 180);
      if (!faces || t >= 4) {
        ctx.fillText(char, x, baseline);
        continue;
      }
      const step = Math.floor(t);
      for (let i = step; i <= step + 1; i++) {
        const p = t - i;
        if (Math.abs(p) >= 1) continue;
        const scale = Math.cos(Math.abs(p) * Math.PI / 2) ** 2;
        ctx.save();
        ctx.translate(x, h * (.5 + Math.sign(p) * (1 - scale) * .5));
        ctx.scale(1, scale);
        ctx.fillText(faces[i], 0, baseline - h / 2, width);
        ctx.restore();
      }
    }
  }

  function tick(now) {
    frame = 0;
    const paused = root.hasAttribute("data-turn") || root.hasAttribute("data-curtain");
    for (const [el, word] of active) {
      if (paused) {
        word.start = null;
        continue;
      }
      word.start ??= now;
      const elapsed = now - word.start - word.offset;
      if (elapsed >= 720 + word.glyphs.at(-1).delay) {
        el.classList.add("settled");
        word.canvas.remove();
        active.delete(el);
      } else paint(word, elapsed);
    }
    if (active.size && !paused) frame = requestAnimationFrame(tick);
  }
  function wake() {
    if (active.size && !frame) frame = requestAnimationFrame(tick);
  }
  new MutationObserver(wake).observe(root, {attributes:true, attributeFilter:["data-turn","data-curtain"]});

  const observer = new IntersectionObserver(entries => {
    const incoming = [];
    for (const {target, isIntersecting} of entries) {
      if (isIntersecting && !reduced.matches) incoming.push([target, prepare(target)]);
      else {
        active.get(target)?.canvas.remove();
        active.delete(target);
        target.classList.remove("rolling","settled");
      }
    }
    for (const [el, word] of incoming) {
      if (!word) {
        el.classList.add("settled");
        continue;
      }
      paint(word, 0);
      el.append(word.canvas);
      el.classList.add("rolling");
      active.set(el, word);
    }
    wake();
  });
  function configure() {
    observer.disconnect();
    active.clear();
    for (const el of counters) {
      el.classList.remove("rolling","settled");
      el.textContent = el.textContent;
      if (reduced.matches) continue;
      const value = document.createElement("span");
      value.className = "value";
      value.textContent = el.textContent;
      const baseline = document.createElement("span");
      baseline.className = "baseline";
      el.replaceChildren(value, baseline);
      observer.observe(el);
    }
  }
  reduced.addEventListener("change", configure);
  configure();
})();
