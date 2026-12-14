// Runs in <head>: honour a language the visitor picked before, then wire theme radios and language links.
(() => {
  const KEY = "ds-lang", root = document.documentElement, alt = window.__lang || {};
  try {
    const th = localStorage.getItem("ds-theme"); // set before first paint so a saved dark theme never flashes light
    if (th === "light" || th === "dark") root.dataset.theme = th;
    const want = localStorage.getItem(KEY);
    if (want && want !== root.lang && alt[want]) location.replace(alt[want] + location.hash);
  } catch {}
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-lang]");
    if (a) try { localStorage.setItem(KEY, a.dataset.lang); } catch {}
  });
  document.addEventListener("DOMContentLoaded", () => {
    const cur = root.dataset.theme || "system";
    for (const r of document.querySelectorAll('input[name="theme"]')) {
      r.checked = r.value === cur;
      r.addEventListener("change", () => r.checked && window.ds?.setTheme(r.value === "system" ? null : r.value));
    }
  });
})();
