// Runs in <head>: honour a language the visitor picked before, wire theme radios and language links,
// make page changes instant and animate them.
(() => {
  const KEY = "ds-lang", d = document, root = d.documentElement;
  let alt = window.__lang || {};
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

  // Page scripts start through site.mount(fn). fn gets an AbortSignal: listeners on document or window and timers
  // hang off it, so the script can start again on the same document after the language changes in place.
  const mounts = [];
  let life = new AbortController();
  const start = (fn) => { try { fn(life.signal); } catch (err) { console.error(err); } };
  const mount = (fn) => { mounts.push(fn); d.readyState === "loading" ? d.addEventListener("DOMContentLoaded", () => start(fn), { once: true }) : start(fn); };
  window.site = { mount };

  mount((signal) => {
    const cur = root.dataset.theme || "system";
    for (const r of d.querySelectorAll('input[name="theme"]')) {
      r.checked = r.value === cur;
      r.addEventListener("change", () => r.checked && window.ds?.setTheme(r.value === "system" ? null : r.value), { signal });
    }
  });

  // Language switch without a page load. Both languages of a page share one template, so the other language's HTML
  // replaces <body> as is; scroll position, form values and the page's state carry over, and the pill slides across.
  const pages = new Map();
  const load = (url) => {
    if (!pages.has(url)) pages.set(url, fetch(url, { credentials: "same-origin" }).then((r) => (r.ok ? r.text() : Promise.reject(r.status))).catch((err) => { pages.delete(url); throw err; }));
    return pages.get(url);
  };
  const other = () => Object.keys(alt).find((l) => l !== root.lang);
  const warmOther = () => { const l = other(); if (l) load(alt[l]).catch(() => {}); };
  addEventListener("load", () => (window.requestIdleCallback ? requestIdleCallback(warmOther, { timeout: 2000 }) : setTimeout(warmOther, 500)), { once: true });
  d.addEventListener("pointerover", (e) => e.target.closest?.("[data-lang]") && warmOther(), { passive: true });

  const fields = (b) => b.querySelectorAll("input, select, textarea, details");
  const pathTo = (el) => { const p = []; for (; el && el !== d.body; el = el.parentElement) p.unshift([...el.parentElement.children].indexOf(el)); return el ? p : null; };
  const at = (body, p) => p.reduce((el, i) => el?.children[i], body);
  const langOf = (path) => Object.keys(alt).find((l) => alt[l] === path);

  const switchTo = async (lang, push) => {
    const url = alt[lang];
    let doc;
    try { doc = new DOMParser().parseFromString(await load(url), "text/html"); } catch { location.assign(url + location.hash); return; }
    const scripts = (x) => [...x.querySelectorAll("script[src]")].map((s) => s.getAttribute("src")).join();
    if (scripts(doc) !== scripts(d)) { location.assign(url + location.hash); return; }
    // what is under the reading line now, so the same element stays there after the text changes
    // (read before the view transition starts: hit testing finds nothing while it captures)
    const y = Math.min(innerHeight * .3, 240), hit = scrollY > 0 && d.elementFromPoint(innerWidth / 2, y);
    const spot = hit && pathTo(hit), top = spot && hit.getBoundingClientRect().top, y0 = scrollY;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const from = d.querySelector(".st-lang-pill")?.getBoundingClientRect();
    const update = () => {
      const was = [...fields(d.body)], toasts = d.querySelector(".ds-toasts");
      life.abort(); life = new AbortController();
      const body = d.adoptNode(doc.body);
      // Restoring a reading position requires actual heights above it, even offscreen.
      if (spot) body.classList.add("st-restore");
      // pair fields in order; ones that scripts added (cart rows, chat messages) have no partner and are skipped
      let k = 0;
      const same = (o, el) => o.tagName === el.tagName && o.type === el.type && o.name === el.name && o.id === el.id;
      for (const el of fields(body)) {
        let j = k;
        while (j < was.length && !same(was[j], el)) j++;
        if (j === was.length) continue;
        const o = was[j]; k = j + 1;
        if (el.tagName === "DETAILS") el.open = o.open;
        else if (o.type === "checkbox" || o.type === "radio") el.checked = o.checked;
        else if (o.type !== "file") el.value = o.value;
      }
      if (toasts) body.append(toasts);
      d.body.replaceWith(body);
      root.lang = doc.documentElement.lang;
      d.title = doc.title;
      const desc = doc.querySelector('meta[name="description"]');
      d.querySelector('meta[name="description"]')?.setAttribute("content", desc?.content || "");
      alt = Object.fromEntries([...doc.querySelectorAll('link[rel="alternate"][hreflang]')].map((l) => [l.hreflang, l.getAttribute("href")]));
      if (push) history.pushState(null, "", url + location.hash);
      // the old body left for a moment and the scroll position fell to 0: put it back, then line the element up
      if (spot) {
        scrollTo({ top: y0, behavior: "instant" });
        const el = at(body, spot);
        if (el) scrollBy({ top: el.getBoundingClientRect().top - top, behavior: "instant" });
      }
      mounts.forEach(start);
      // slide the pill from the old language to the new one (transform only; the header stays live during the swap)
      const pill = d.querySelector(".st-lang-pill"), to = pill?.getBoundingClientRect();
      if (from && to?.width && !still) pill.animate(
        [{ transform: `translateX(${from.left - to.left}px) scaleX(${from.width / to.width})` }, { transform: "none" }],
        { duration: 340, easing: getComputedStyle(root).getPropertyValue("--ds-ease-glide") || "ease-out" });
    };
    if (!d.startViewTransition || still) return update();
    root.classList.add("st-lang-vt");
    const vt = d.startViewTransition(update);
    vt.ready.catch(() => {}); // skipped (a page-change transition is still running): update() runs anyway
    vt.finished.finally(() => root.classList.remove("st-lang-vt"));
  };
  d.addEventListener("click", (e) => {
    const a = e.target.closest("[data-lang]");
    if (!a) return;
    try { localStorage.setItem(KEY, a.dataset.lang); } catch {}
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.dataset.lang === root.lang || !alt[a.dataset.lang]) return;
    e.preventDefault();
    switchTo(a.dataset.lang, true);
  });
  // Back and forward between the two languages of a page stay in this document too.
  addEventListener("popstate", () => {
    const lang = langOf(location.pathname);
    if (lang && lang !== root.lang) switchTo(lang, false);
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
  const name = (el, id = "ex-hero") => { if (el) { el.style.viewTransitionName = id; named.push(el); } };
  const clear = () => {
    while (named.length) named.pop().style.viewTransitionName = "";
    root.classList.remove("st-site-vt");
  };
  const onScreen = (el) => { const r = el.getBoundingClientRect(); return r.height > 0 && r.bottom > 0 && r.top < innerHeight; };
  const find = (path) => [...d.querySelectorAll("[data-vt]")].find((el) => el.dataset.vt === path && onScreen(el));
  const pathOf = (url) => { try { return new URL(url).pathname; } catch { return ""; } };
  const isBack = (from, to) => from != null && to != null && to < from;

  // Save just the card bounds in this history entry. Capturing the whole home
  // page would hold up the first frame of each example.
  const siteCard = (path) => [...d.querySelectorAll("[data-site]")].find(el => path.startsWith(el.dataset.site));
  const rememberCard = (card, path) => {
    const entry = window.navigation?.currentEntry;
    if (!entry) return;
    const { left, top, width, height } = card.getBoundingClientRect();
    const preview = { path, left, top, width, height, scrollY };
    navigation.updateCurrentEntry({ state: { ...entry.getState(), preview } });
  };
  const expand = (card) => {
    // Reveal more of the page as it grows instead of stretching text to fit a tall card.
    const scale = Math.max(card.width / innerWidth, card.height / innerHeight);
    const transform = `translate(${card.left}px, ${card.top}px) scale(${scale})`;
    const clip = (w, h, radius) => `inset(0 ${Math.max(0, innerWidth - w)}px calc(100% - ${h}px) 0 round ${radius}px)`;
    root.classList.add("st-expand");
    const motion = d.body.animate([
      { transform, clipPath: clip(card.width / scale, card.height / scale, 22 / scale) },
      { transform: "none", clipPath: clip(innerWidth, innerHeight, 0) },
    ], {
      duration: 320, easing: "cubic-bezier(.16, 1, .3, 1)", id: "site-expand",
    });
    const finish = () => motion.finish();
    addEventListener("scroll", finish, { once: true });
    const done = () => {
      removeEventListener("scroll", finish);
      root.classList.remove("st-expand");
    };
    motion.finished.then(done, done);
  };

  addEventListener("pageswap", (e) => {
    if (!e.viewTransition || !e.activation) return;
    const to = pathOf(e.activation.entry.url);
    const back = e.activation.navigationType === "traverse" && isBack(window.navigation?.currentEntry?.index, e.activation.entry.index);
    clear();
    const card = siteCard(to);
    if (card && onScreen(card)) rememberCard(card, to);
    // On return, collapse the example into the original card over the live home page.
    if (back && d.body?.classList.contains("ex") && e.activation.entry.getState()?.preview?.path === location.pathname) {
      root.classList.add("st-site-vt");
      name(root, "site-card");
      return;
    }
    // forward: the card that links to the next page; back: this page's own photo, to land on its card
    const hero = find(to) || (e.activation.navigationType === "traverse" && find(location.pathname));
    // Avoid waiting for a viewport snapshot unless a visible photo crosses pages.
    if (!hero) {
      e.viewTransition.ready.catch(() => {});
      e.viewTransition.skipTransition();
      return;
    }
    if (back) e.viewTransition.types.add("back");
    name(hero);
  });
  addEventListener("pagereveal", (e) => {
    clear();
    const act = window.navigation?.activation;
    const from = act?.from;
    const back = act?.navigationType === "traverse" && isBack(from?.index, act.entry?.index);
    if (!e.viewTransition) {
      // Animate the live page without delaying navigation for a snapshot.
      if (from?.url && act.navigationType !== "reload" && !d.body?.classList.contains("lx-bento")
          && matchMedia("(prefers-reduced-motion: no-preference)").matches) {
        const preview = from.getState()?.preview;
        if (preview?.path === location.pathname && d.body?.classList.contains("ex")) return expand(preview);
        d.querySelector("main")?.animate(
          [{ translate: back ? "-12px" : "12px", opacity: .9 }, { translate: "0", opacity: 1 }],
          { duration: 200, easing: "cubic-bezier(.16, 1, .3, 1)" });
      }
      return;
    }
    const card = back && siteCard(pathOf(from.url));
    if (card) {
      root.classList.add("st-site-vt");
      const state = act.entry.getState();
      if (state?.preview) scrollTo({ top: state.preview.scrollY, behavior: "instant" });
      name(card, "site-card");
    } else if (from) {
      if (back) e.viewTransition.types.add("back");
      name(find(location.pathname) || (act.navigationType === "traverse" ? find(pathOf(from.url)) : null));
    }
    e.viewTransition.finished.then(clear, clear); // aborted transitions reject: still clear, never throw
  });
})();
