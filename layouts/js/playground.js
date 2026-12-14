// Token playground: sliders write CSS custom properties on :root; output the resulting CSS.
(() => {
  const root = document.documentElement, code = document.getElementById("pg-code");
  const ranges = [...document.querySelectorAll(".pg-range")];
  const motion = [...document.querySelectorAll('input[name="pg-m"]')];
  const DEF = { "--pg-r": "1", "--pg-h": "44", "--pg-f": "16" };
  const val = (v) => root.style.getPropertyValue(v) || DEF[v];
  const render = () => {
    const r = +val("--pg-r"), h = +val("--pg-h"), m = +(motion.find((x) => x.checked)?.value || 1);
    for (const x of ranges) document.getElementById(`${x.id}-out`).textContent = (x.dataset.out === "×" ? (+x.value).toFixed(1) : x.value) + x.dataset.out;
    const px = (n) => `${Math.round(n * r)}px`, ms = (n) => `${Math.round(n / m)}ms`;
    code.textContent = `:root {
  --ds-radius-xs: ${px(6)};
  --ds-radius-sm: ${px(10)};
  --ds-radius-md: ${px(14)};
  --ds-radius-lg: ${px(20)};
  --ds-radius-xl: ${px(28)};
  --ds-control-h: ${h}px;
  font-size: ${val("--pg-f")}px;
  --ds-dur-1: ${ms(120)};
  --ds-dur-2: ${ms(200)};
  --ds-dur-3: ${ms(320)};
  --ds-dur-4: ${ms(440)};
}`;
  };
  for (const x of ranges) x.addEventListener("input", () => { root.style.setProperty(x.dataset.var, x.value); render(); });
  for (const x of motion) x.addEventListener("change", () => { root.style.setProperty("--pg-m", x.value); render(); });
  document.getElementById("pg-reset").addEventListener("click", () => {
    for (const x of ranges) { x.value = DEF[x.dataset.var]; root.style.removeProperty(x.dataset.var); }
    root.style.removeProperty("--pg-m"); motion.forEach((x) => (x.checked = x.value === "1"));
    render();
  });
  document.getElementById("pg-copy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(code.textContent); window.ds?.toast("CSS를 복사했어요", { tone: "success" }); }
    catch { window.ds?.toast("복사하지 못했어요. 직접 선택해 주세요"); }
  });
  // phone: the panel becomes a bottom sheet with a handle
  const panel = document.querySelector(".pg-panel"), handle = document.createElement("button");
  handle.className = "pg-handle"; handle.type = "button"; handle.textContent = "토큰 조절기";
  handle.setAttribute("aria-expanded", "false");
  handle.addEventListener("click", () => handle.setAttribute("aria-expanded", panel.classList.toggle("is-open")));
  panel.prepend(handle);
  render();
})();
