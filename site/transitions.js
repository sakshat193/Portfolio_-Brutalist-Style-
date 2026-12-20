// Register before the first render so both snapshots agree on the route pair.
(() => {
  const routes = JSON.parse(document.currentScript.dataset.routes);
  function rank(entry) {
    if (!entry?.url) return -1;
    const url = new URL(entry.url);
    if (url.origin !== location.origin) return -1;
    return routes.findIndex(([path]) => path === url.pathname);
  }
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function curtain() {
    if (!reduced.matches && !document.hidden) root.dataset.curtain = "";
  }
  function clearCurtain() {
    delete root.dataset.curtain;
  }
  root.addEventListener("animationend", e => {
    if (e.target === root && e.pseudoElement === "::after") clearCurtain();
  });
  reduced.addEventListener("change", clearCurtain);
  function transition(event, activation) {
    const vt = event.viewTransition;
    const arriving = event.type === "pagereveal";
    clearCurtain();
    // A skipped snapshot rejects ready even when navigation itself succeeds.
    if (vt) vt.ready.catch(error => {
      if (arriving && error.name === "InvalidStateError") curtain();
    });
    if (reduced.matches) return vt?.skipTransition();
    if (!activation) return;
    const from = rank(activation.from);
    const to = rank(activation.entry);
    if (from < 0 || to < 0 || from === to) return vt?.skipTransition();
    if (!vt) {
      if (arriving) curtain();
      return;
    }

    const earlier = routes[Math.min(from, to)][1];
    const later = routes[Math.max(from, to)][1];
    applyMask(vt, earlier, later, from < to ? "forward" : "back");
  }

  let current;
  function applyMask(vt, earlier, later, direction) {
    current = vt;
    const masks = {
      apollo: "shutter", cryptix: "shutter", towers: "split",
      contact: "split", signal: "swell",
    };
    root.dataset.turn = direction;
    root.style.setProperty("--mask", masks[later] || "turn");
    if (["cover", "projects"].includes(earlier) && ["cryptix", "towers"].includes(later)) {
      const poster = document.querySelector("." + later + "-print");
      const box = poster?.getBoundingClientRect();
      if (!poster || (!document.querySelector("details[open]") &&
          box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < innerWidth))
        root.dataset.print = later;
    }
    function clearMask() {
      if (current !== vt) return;
      current = null;
      delete root.dataset.turn;
      delete root.dataset.print;
      root.style.removeProperty("--mask");
    }
    vt.finished.then(clearMask, clearMask);
  }
  window.replayPage = update => {
    if (reduced.matches) return update();
    if (!document.startViewTransition) {
      update();
      return curtain();
    }
    const vt = document.startViewTransition(update);
    vt.ready.catch(error => {
      if (error.name === "InvalidStateError") curtain();
    });
    applyMask(vt, null, document.body.classList[0], "replay");
  };
  addEventListener("pageswap", e => transition(e, e.activation));
  addEventListener("pagereveal", e => transition(e, window.navigation?.activation));
  // Let the browser warm only internal HTML on hover or touch intent.
  if (HTMLScriptElement.supports?.("speculationrules") && !navigator.connection?.saveData) {
    const rules = document.createElement("script");
    rules.type = "speculationrules";
    const destinations = routes.map(([path]) => path).filter(path => path !== location.pathname);
    rules.textContent = JSON.stringify({
      prefetch: [{where: {href_matches: destinations}, eagerness: "moderate"}],
    });
    document.head.append(rules);
  }
})();
