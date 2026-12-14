// Shared helpers for the example sites: money format, storage, number steppers, scroll-reveal fallback.
(() => {
  const d = document;
  // site.mount (site.js) restarts a page script after the language changes in place; plain start where it is absent
  const mount = window.site?.mount || ((fn) => fn(new AbortController().signal));
  const won = (n) => "₩" + Math.round(n).toLocaleString("ko-KR");
  const store = {
    get(k, fallback) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; } catch { return fallback; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };
  const t = (ko, en) => (d.documentElement.lang === "en" ? en : ko); // read at use: the language can change in place
  // 을/를: picks the object particle from the last syllable (units like g, kg read with a final consonant)
  const eul = (w) => { const c = w.trim().slice(-1), k = c.charCodeAt(0) - 0xac00; return w + (k >= 0 && k < 11172 ? (k % 28 ? "을" : "를") : /[0-9gmlL]$/.test(c) ? "을" : "를"); };
  const toast = (msg, opts) => window.ds && window.ds.toast(msg, opts);

  // <div class="ex-step" data-min data-max><button data-step="-1"> <input> <button data-step="1"></div>
  const clampStep = (wrap) => {
    const inp = wrap.querySelector("input");
    const min = +wrap.dataset.min || 1, max = +wrap.dataset.max || 99;
    const v = Math.min(max, Math.max(min, Math.round(+inp.value || min)));
    if (+inp.value !== v) inp.value = v;
    wrap.querySelector('[data-step="-1"]').disabled = v <= min;
    wrap.querySelector('[data-step="1"]').disabled = v >= max;
    return v;
  };
  d.addEventListener("click", (e) => {
    const b = e.target.closest(".ex-step [data-step]");
    if (!b) return;
    const wrap = b.closest(".ex-step"), inp = wrap.querySelector("input");
    inp.value = (+inp.value || 0) + +b.dataset.step;
    clampStep(wrap);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
  });
  d.addEventListener("change", (e) => { const w = e.target.closest(".ex-step"); if (w) { clampStep(w); e.target.dispatchEvent(new Event("input", { bubbles: true })); } });
  mount((signal) => {
    d.querySelectorAll(".ex-step").forEach(clampStep);

    // Scroll reveal for browsers without scroll-driven animations. Items already on screen never hide.
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!still && !CSS.supports("animation-timeline: view()") && "IntersectionObserver" in window) {
      const items = [...d.querySelectorAll(".ex-reveal")];
      items.forEach((el) => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add("is-in"); });
      d.documentElement.classList.add("ex-js-reveal");
      const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px" });
      items.forEach((el) => el.classList.contains("is-in") || io.observe(el));
      signal.addEventListener("abort", () => io.disconnect());
    }
  });

  // Pages may be prerendered before the click. Anything that reads saved state (cart, saved stays, notes)
  // starts at activation instead, so it shows what is saved now, not when the prerender began.
  // fn gets an AbortSignal for its document/window listeners and timers (see site.mount).
  const ready = (fn) => mount((signal) => (d.prerendering ? d.addEventListener("prerenderingchange", () => fn(signal), { once: true, signal }) : fn(signal)));

  window.ex = { won, store, t, toast, clampStep, eul, ready };
})();
