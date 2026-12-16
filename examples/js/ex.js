// Shared helpers for the example sites: money format, storage, number steppers, scroll-reveal fallback.
(() => {
  const d = document;
  // site.mount (site.js) restarts a page script after the language changes in place; plain start where it is absent
  const mount = window.site?.mount || ((fn) => fn(new AbortController().signal));
  // Both locales show whole won with comma groups. Avoid initializing Intl on the first price.
  const won = (n) => "₩" + String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ",");
  const store = {
    // a value of the wrong shape (another version, a hand edit) reads as the fallback rather than breaking the page
    get(k, fallback) { try { const v = localStorage.getItem(k), x = v ? JSON.parse(v) : fallback; return Array.isArray(fallback) && !Array.isArray(x) ? fallback : x ?? fallback; } catch { return fallback; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }, // false: storage full or blocked
  };
  const t = (ko, en) => (d.documentElement.lang === "en" ? en : ko); // read at use: the language can change in place
  // 을/를: picks the object particle from the last syllable (units like g, kg read with a final consonant)
  const eul = (w) => { const c = w.trim().slice(-1), k = c.charCodeAt(0) - 0xac00; return w + (k >= 0 && k < 11172 ? (k % 28 ? "을" : "를") : /[0-9gmlL]$/.test(c) ? "을" : "를"); };
  const toast = (msg, opts) => window.ds && window.ds.toast(msg, opts);
  // Dates: local calendar days only (no time zones in the demo data).
  const DAY = "일월화수목금토", DAY_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const MON_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const iso = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
  const parse = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  const addDays = (dt, n) => { const x = new Date(dt); x.setDate(x.getDate() + n); return x; };
  const today = () => { const x = new Date(); x.setHours(0, 0, 0, 0); return x; };
  const day = (dt) => t(`${dt.getMonth() + 1}월 ${dt.getDate()}일 (${DAY[dt.getDay()]})`, `${DAY_EN[dt.getDay()]}, ${MON_EN[dt.getMonth()]} ${dt.getDate()}`);
  const short = (dt) => t(`${dt.getMonth() + 1}.${dt.getDate()}(${DAY[dt.getDay()]})`, `${MON_EN[dt.getMonth()]} ${dt.getDate()}`);
  // #a=1&b=2 → {a: "1", b: "2"}: pages that take parameters read them from the hash, which survives the in-place language switch
  const params = () => Object.fromEntries(new URLSearchParams(location.hash.slice(1)));
  // The button shows the core spinner (aria-busy) for ms, standing in for a network round trip in this static demo
  const busy = (btn, ms = 800) => new Promise((res) => {
    btn.setAttribute("aria-busy", "true"); btn.disabled = true;
    setTimeout(() => { btn.removeAttribute("aria-busy"); btn.disabled = false; res(); }, ms);
  });
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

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

  // Only an explicit action from the home demo has a matching tab-local token.
  const takeDemo = (action) => {
    const token = params().demo;
    if (!token) return;
    history.replaceState(history.state, "", location.pathname + location.search);
    try {
      const pending = JSON.parse(sessionStorage.getItem("ikki-demo"));
      if (pending?.token !== token || pending.action !== action) return;
      sessionStorage.removeItem("ikki-demo");
      return pending.payload;
    } catch {}
  };

  window.ex = { takeDemo, won, store, t, toast, clampStep, eul, ready, iso, parse, addDays, today, day, short, params, busy, esc };
})();
