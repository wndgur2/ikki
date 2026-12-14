// Infinite canvas: drag to pan, ctrl/⌘+wheel or pinch to zoom, wheel to pan. Only the world's transform changes.
(() => {
  const view = document.getElementById("cv-view"), world = document.getElementById("cv-world");
  const zoomOut = document.getElementById("cv-zoom"), mini = document.getElementById("cv-mini");
  const frames = [...world.querySelectorAll(".cv-frame")];
  let x = 0, y = 0, z = 1, raf = 0;
  const clampZ = (v) => Math.min(2, Math.max(0.2, v));
  const bounds = () => {
    let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
    for (const f of frames) { l = Math.min(l, f.offsetLeft); t = Math.min(t, f.offsetTop - 40); r = Math.max(r, f.offsetLeft + f.offsetWidth); b = Math.max(b, f.offsetTop + f.offsetHeight); }
    return { l, t, w: r - l, h: b - t };
  };
  const B = bounds();
  // minimap
  const ms = Math.min(mini.clientWidth / B.w, mini.clientHeight / B.h) * 0.9;
  const mox = (mini.clientWidth - B.w * ms) / 2, moy = (mini.clientHeight - B.h * ms) / 2;
  for (const f of frames) {
    const i = document.createElement("i");
    Object.assign(i.style, { left: `${mox + (f.offsetLeft - B.l) * ms}px`, top: `${moy + (f.offsetTop - B.t) * ms}px`, width: `${f.offsetWidth * ms}px`, height: `${f.offsetHeight * ms}px` });
    mini.append(i);
  }
  const vp = document.createElement("b"); vp.className = "cv-mini-vp"; mini.append(vp);
  const paint = () => {
    raf = 0;
    world.style.transform = `translate(${x}px, ${y}px) scale(${z})`;
    zoomOut.textContent = `${Math.round(z * 100)}%`;
    vp.style.width = `${(innerWidth / z) * ms}px`; vp.style.height = `${(innerHeight / z) * ms}px`;
    vp.style.transform = `translate(${mox + (-x / z - B.l) * ms}px, ${moy + (-y / z - B.t) * ms}px)`;
  };
  const set = (nx, ny, nz, anim) => {
    world.classList.toggle("is-anim", !!anim);
    x = nx; y = ny; z = nz;
    raf ||= requestAnimationFrame(paint);
  };
  const zoomAt = (cx, cy, nz, anim) => { nz = clampZ(nz); set(cx - ((cx - x) / z) * nz, cy - ((cy - y) / z) * nz, nz, anim); };
  const fit = (r = B, anim = true) => {
    const pad = 96, nz = clampZ(Math.min((innerWidth - pad * 2) / r.w, (innerHeight - pad * 2 - 40) / r.h, 1));
    set((innerWidth - r.w * nz) / 2 - r.l * nz, (innerHeight - r.h * nz) / 2 - r.t * nz + 20, nz, anim);
  };
  // pan with pointer (one finger / mouse), pinch with two fingers
  const pts = new Map(); let last = null, pinch = null;
  view.addEventListener("pointerdown", (e) => {
    if (e.target.closest("input, button, a, label, select, textarea, summary, .ds-seg, .ds-panels")) return;
    view.setPointerCapture(e.pointerId); pts.set(e.pointerId, e);
    if (pts.size === 1) { last = e; view.classList.add("is-drag"); }
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), z }; }
  });
  view.addEventListener("pointermove", (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, e);
    if (pts.size === 2 && pinch) {
      const [a, b] = [...pts.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      zoomAt((a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2, pinch.z * (d / pinch.d));
    } else if (last) {
      set(x + e.clientX - last.clientX, y + e.clientY - last.clientY, z); last = e;
    }
  });
  const end = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) { last = null; view.classList.remove("is-drag"); } };
  view.addEventListener("pointerup", end); view.addEventListener("pointercancel", end);
  view.addEventListener("wheel", (e) => {
    e.preventDefault();
    if (e.ctrlKey || e.metaKey) zoomAt(e.clientX, e.clientY, z * Math.exp(-e.deltaY * 0.01));
    else set(x - e.deltaX, y - e.deltaY, z);
  }, { passive: false });
  view.addEventListener("keydown", (e) => {
    if (e.target !== view) return;
    const s = 80, k = { ArrowLeft: [s, 0], ArrowRight: [-s, 0], ArrowUp: [0, s], ArrowDown: [0, -s] }[e.key];
    if (k) { e.preventDefault(); set(x + k[0], y + k[1], z, true); }
    if (e.key === "+" || e.key === "=") zoomAt(innerWidth / 2, innerHeight / 2, z * 1.25, true);
    if (e.key === "-") zoomAt(innerWidth / 2, innerHeight / 2, z / 1.25, true);
    if (e.key === "0") fit();
  });
  document.getElementById("cv-in").onclick = () => zoomAt(innerWidth / 2, innerHeight / 2, z * 1.25, true);
  document.getElementById("cv-out").onclick = () => zoomAt(innerWidth / 2, innerHeight / 2, z / 1.25, true);
  document.getElementById("cv-fit").onclick = () => fit();
  // jump buttons
  const nav = document.querySelector(".cv-jumps");
  for (const f of frames) {
    const b = document.createElement("button"); b.type = "button"; b.textContent = f.dataset.title;
    b.onclick = () => fit({ l: f.offsetLeft, t: f.offsetTop - 40, w: f.offsetWidth, h: f.offsetHeight + 40 });
    nav.append(b);
  }
  world.addEventListener("transitionend", () => world.classList.remove("is-anim"));
  fit(innerWidth < 760 ? { l: 0, t: -40, w: frames[0].offsetWidth, h: frames[0].offsetHeight + 40 } : B, false);
})();
