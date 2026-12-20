// Register before the first render so both snapshots agree on the route pair.
(() => {
  const routes = JSON.parse(document.currentScript.dataset.routes);
  function rank(entry) {
    if (!entry?.url) return -1;
    const url = new URL(entry.url);
    if (url.origin !== location.origin) return -1;
    return routes.findIndex(([path]) => path === url.pathname);
  }
  function transition(event, activation) {
    const vt = event.viewTransition;
    if (!vt) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches)
      return vt.skipTransition();
    if (!activation) return;
    const from = rank(activation.from);
    const to = rank(activation.entry);
    if (from < 0 || to < 0 || from === to) return vt.skipTransition();

    const root = document.documentElement;
    const earlier = routes[Math.min(from, to)][1];
    const later = routes[Math.max(from, to)][1];
    const masks = {
      apollo: "shutter", cryptix: "shutter", towers: "split",
      contact: "split", signal: "swell",
    };
    root.dataset.turn = from < to ? "forward" : "back";
    root.style.setProperty("--mask", masks[later] || "turn");
    if (["cover", "projects"].includes(earlier) && ["cryptix", "towers"].includes(later)) {
      const poster = document.querySelector("." + later + "-print");
      const box = poster?.getBoundingClientRect();
      if (!poster || (!document.querySelector("details[open]") &&
          box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < innerWidth))
        root.dataset.print = later;
    }
    vt.finished.finally(() => {
      delete root.dataset.turn;
      delete root.dataset.print;
      root.style.removeProperty("--mask");
    });
  }
  addEventListener("pageswap", e => transition(e, e.activation));
  addEventListener("pagereveal", e => transition(e, window.navigation?.activation));
})();
