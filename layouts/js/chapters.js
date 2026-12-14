// Chapter dots: jump to a chapter, mark the current one. Fallback rail motion when
// the browser has no scroll-driven animations (Safari < 26, Firefox).
(() => {
  const root = document.documentElement, main = document.querySelector(".ch-scroll");
  const rail = document.querySelector(".ch-rail"), bar = document.querySelector(".ch-bar i");
  const dots = [...document.querySelectorAll(".ch-dots button")], n = dots.length;
  const native = CSS.supports("animation-timeline: scroll()");
  const flat = () => matchMedia("(max-width: 759px), (prefers-reduced-motion: reduce)").matches;
  const progress = () => {
    const max = main.offsetHeight - innerHeight;
    return max > 0 ? Math.min(1, Math.max(0, (scrollY - main.offsetTop) / max)) : 0;
  };
  let raf = 0;
  const update = () => {
    raf = 0;
    const p = progress(), cur = Math.round(p * (n - 1));
    dots.forEach((d, i) => d.setAttribute("aria-current", i === cur));
    if (!native && !flat()) {
      rail.style.transform = `translateX(${-p * (n - 1) * 100}vw)`;
      bar.style.transform = `scaleX(${p})`;
    }
  };
  addEventListener("scroll", () => (raf ||= requestAnimationFrame(update)), { passive: true });
  addEventListener("resize", update);
  dots.forEach((d, i) => d.addEventListener("click", () => {
    const max = main.offsetHeight - innerHeight;
    scrollTo({ top: main.offsetTop + (max * i) / (n - 1), behavior: "smooth" });
  }));
  addEventListener("keydown", (e) => {
    if (flat() || e.target.closest("input, textarea, select")) return;
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    const cur = Math.round(progress() * (n - 1));
    dots[Math.min(n - 1, Math.max(0, cur + step))]?.click();
  });
  update();
})();
