// Cursor light: write the pointer position into each tile's --mx/--my (used only by a transform).
(() => {
  if (!matchMedia("(hover: hover)").matches) return;
  let raf = 0, ev;
  document.querySelector("[data-spot]")?.addEventListener("pointermove", (e) => {
    ev = e;
    raf ||= requestAnimationFrame(() => {
      raf = 0;
      const t = ev.target.closest(".bt");
      if (!t) return;
      const r = t.getBoundingClientRect();
      t.style.setProperty("--mx", `${ev.clientX - r.left}px`);
      t.style.setProperty("--my", `${ev.clientY - r.top}px`);
    });
  });
})();
