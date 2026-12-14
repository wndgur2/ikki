// Shared behaviour for the layout proposals: theme switch + alert bench.
(() => {
  const theme = () => document.documentElement.dataset.theme || "system";
  for (const r of document.querySelectorAll('.lx-theme input[name="theme"]')) {
    r.checked = r.value === theme();
    r.addEventListener("change", () => r.checked && window.ds?.setTheme(r.value));
  }
  const TONES = {
    success: ["배포를 마쳤어요", "새 버전이 모든 리전에 적용되었습니다."],
    warn: ["사용량 80% 도달", "요금제를 올리거나 사용량을 줄여 주세요."],
    danger: ["빌드에 실패했어요", "로그에서 3번째 단계 오류를 확인해 주세요."],
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-lx-alert]");
    if (!b) return;
    const box = document.getElementById(b.dataset.lxAlert), tone = b.dataset.tone, [t, d] = TONES[tone];
    const el = document.createElement("div");
    el.className = `ds-alert ds-alert--${tone}`;
    el.setAttribute("role", tone === "danger" ? "alert" : "status");
    el.innerHTML = `<strong>${t}</strong><span>${d}</span><button class="ds-alert-close" data-ds-dismiss aria-label="닫기"></button>`;
    window.ds.insert(el, box);
    const items = box.querySelectorAll(".ds-alert:not([data-leaving])");
    if (items.length > 3) window.ds.dismiss(items[items.length - 1]);
  });
})();
