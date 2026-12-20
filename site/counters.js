// Run as soon as the chapter is parsed, independent of deferred scroll scripts.
(() => {
  if (!("IntersectionObserver" in window)) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const counters = document.querySelectorAll(".counter");
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      target.classList.toggle("rolling", isIntersecting);
      if (!isIntersecting) target.classList.remove("settled");
    }
  });

  function prepare(target) {
    const title = target.closest(".wall");
    const faces = [...target.textContent].map((char, i) => {
      if (!/[a-z0-9]/i.test(char)) return char;
      const alphabet = /\d/.test(char) ? "0123456789" : "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
      const end = alphabet.indexOf(char.toUpperCase()) + alphabet.length;
      const reel = document.createElement("span");
      reel.className = "drum";
      reel.style.setProperty("--lag", i * 55 + "ms");
      if (title) {
        const scale = /i/i.test(char) ? .32 : /[jflt]/i.test(char) ? .55 : .76;
        reel.style.setProperty("--face-width", scale);
      }
      const final = document.createElement("i");
      final.textContent = char;
      reel.append(final);
      for (let step = 0; step < 4; step++) {
        const face = document.createElement("b");
        face.setAttribute("aria-hidden", "true");
        face.dataset.glyph = alphabet[(end - 4 + step) % alphabet.length];
        face.style.setProperty("--step", step);
        reel.append(face);
      }
      return reel;
    });
    target.replaceChildren(...faces);
    observer.observe(target);
  }
  // Retire all temporary faces together after the last reel lands.
  for (const counter of counters) {
    counter.addEventListener("animationend", event => {
      if (event.animationName === "roll-in" && event.target.parentElement === counter.lastElementChild)
        counter.classList.add("settled");
    });
  }
  function configure() {
    observer.disconnect();
    for (const target of counters) {
      target.classList.remove("rolling", "settled");
      if (reduced.matches) target.textContent = target.textContent;
      else prepare(target);
    }
  }
  reduced.addEventListener("change", configure);
  configure();
})();
