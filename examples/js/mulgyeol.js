// Ripple Notes landing: the preview types its meeting notes once it scrolls into view.
window.ex.ready((signal) => {
  const el = document.querySelector(".mg-typed");
  if (!el) return;
  const text = el.dataset.type;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = text; return; }
  let i = 0, timer;
  const step = () => {
    i++;
    el.textContent = text.slice(0, i);
    if (i < text.length) timer = setTimeout(step, text[i - 1] === "\n" ? 380 : 34 + Math.random() * 40);
    else timer = setTimeout(() => { i = 0; step(); }, 4200);
  };
  new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); step(); } }).observe(el);
  addEventListener("pagehide", () => clearTimeout(timer), { signal });
  signal.addEventListener("abort", () => clearTimeout(timer));
});
