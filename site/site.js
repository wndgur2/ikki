// Runs in <head>: honour a language the visitor picked before, wire theme radios and language links,
// make page changes instant and animate them.
(() => {
  const KEY = "ds-lang", d = document, root = d.documentElement, alt = window.__lang || {};
  try {
    const th = localStorage.getItem("ds-theme"); // set before first paint so a saved dark theme never flashes light
    if (th === "light" || th === "dark") root.dataset.theme = th;
    const want = localStorage.getItem(KEY);
    if (want && want !== root.lang && alt[want]) location.replace(alt[want] + location.hash);
  } catch {}
  // Cheap first frame (see .st-cv in site.css); full layout once the page is idle.
  root.classList.add("st-cv");
  addEventListener("load", () => {
    const done = () => root.classList.remove("st-cv");
    window.requestIdleCallback ? requestIdleCallback(done, { timeout: 1500 }) : setTimeout(done, 300);
  }, { once: true });
  d.addEventListener("click", (e) => {
    const a = e.target.closest("[data-lang]");
    if (a) try { localStorage.setItem(KEY, a.dataset.lang); } catch {}
  });
  d.addEventListener("DOMContentLoaded", () => {
    const cur = root.dataset.theme || "system";
    for (const r of d.querySelectorAll('input[name="theme"]')) {
      r.checked = r.value === cur;
      r.addEventListener("change", () => r.checked && window.ds?.setTheme(r.value === "system" ? null : r.value));
    }
  });

  // Prefetch for browsers without speculation rules (Safari, Firefox): fetch a page's HTML when the pointer
  // or a finger lands on its link. Pages are cacheable for 60s and their CSS/JS forever, so the click is a cache hit.
  if (!HTMLScriptElement.supports?.("speculationrules")) {
    const done = new Set();
    const warm = (e) => {
      const a = e.target.closest?.("a[href]");
      if (!a || a.origin !== location.origin || a.hash && a.pathname === location.pathname) return;
      if (done.has(a.pathname)) return;
      done.add(a.pathname);
      fetch(a.pathname, { credentials: "same-origin", priority: "high" }).catch(() => done.delete(a.pathname));
    };
    for (const t of ["pointerover", "touchstart", "focusin"]) d.addEventListener(t, warm, { passive: true, capture: true });
  }

  // Page transitions (cross-document view transitions; CSS opts in). Going back plays the slide in reverse.
  // An element marked data-vt="<page path>" stands for that page: a product card's photo carries its product
  // page's path, and the product page's photo carries its own. The one shared by both pages morphs across.
  const named = [];
  const name = (el) => { if (el) { el.style.viewTransitionName = "ex-hero"; named.push(el); } };
  const clear = () => { while (named.length) named.pop().style.viewTransitionName = ""; };
  const onScreen = (el) => { const r = el.getBoundingClientRect(); return r.height > 0 && r.bottom > 0 && r.top < innerHeight; };
  const find = (path) => [...d.querySelectorAll("[data-vt]")].find((el) => el.dataset.vt === path && onScreen(el));
  const pathOf = (url) => { try { return new URL(url).pathname; } catch { return ""; } };
  const isBack = (from, to) => from != null && to != null && to < from;

  addEventListener("pageswap", (e) => {
    if (!e.viewTransition || !e.activation) return;
    const to = pathOf(e.activation.entry.url);
    const back = e.activation.navigationType === "traverse" && isBack(window.navigation?.currentEntry?.index, e.activation.entry.index);
    if (back) e.viewTransition.types.add("back");
    clear();
    // forward: the card that links to the next page; back: this page's own photo, to land on its card
    name(find(to) || (e.activation.navigationType === "traverse" ? find(location.pathname) : null));
  });
  addEventListener("pagereveal", (e) => {
    clear();
    if (!e.viewTransition) return;
    const act = window.navigation?.activation;
    const from = act?.from;
    if (act?.navigationType === "traverse" && isBack(from?.index, act.entry?.index)) e.viewTransition.types.add("back");
    if (from) name(find(location.pathname) || (act.navigationType === "traverse" ? find(pathOf(from.url)) : null));
    e.viewTransition.finished.then(clear, clear); // aborted transitions reject: still clear, never throw
  });
})();
