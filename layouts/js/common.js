// Shared behaviour for the layout proposals: theme switch + alert bench.
(() => {
  const theme = () => document.documentElement.dataset.theme || "system";
  // site.mount (site.js) runs this again after the language changes in place
  (window.site?.mount || ((fn) => fn()))(() => {
    for (const r of document.querySelectorAll('.lx-theme input[name="theme"]')) {
      r.checked = r.value === theme();
      r.addEventListener("change", () => r.checked && window.ds?.setTheme(r.value));
    }
  });
  const EN = () => document.documentElement.lang === "en"; // read at use: the language can switch in place
  const TONE_SETS = [{
    success: ["Deployed", "The new version is live in every region."],
    warn: ["80% of your quota used", "Upgrade your plan or trim usage before it runs out."],
    danger: ["Build failed", "Step 3 has an error. Check the log for details."],
  }, {
    success: ["배포를 마쳤어요", "모든 리전에 새 버전을 적용했어요."],
    warn: ["사용량이 80%를 넘었어요", "사용량을 줄이거나 상위 요금제로 변경해 주세요."],
    danger: ["빌드에 실패했어요", "3단계에서 오류가 났어요. 로그를 확인해 주세요."],
  }];
  const TONES = () => TONE_SETS[EN() ? 0 : 1];
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-lx-alert]");
    if (!b) return;
    const box = document.getElementById(b.dataset.lxAlert), tone = b.dataset.tone, [t, d] = TONES()[tone];
    const el = document.createElement("div");
    el.className = `ds-alert ds-alert--${tone}`;
    el.setAttribute("role", tone === "danger" ? "alert" : "status");
    el.innerHTML = `<strong>${t}</strong><span>${d}</span><button class="ds-alert-close" data-ds-dismiss aria-label="${EN() ? "Dismiss" : "닫기"}"></button>`;
    window.ds.insert(el, box);
    const items = box.querySelectorAll(".ds-alert:not([data-leaving])");
    if (items.length > 3) window.ds.dismiss(items[items.length - 1]);
  });
})();
