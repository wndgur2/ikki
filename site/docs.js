// Docs page: alert bench (add one of each tone) and the three-toast burst.
(window.site?.mount || ((fn) => fn()))((signal) => {
  const EN = () => document.documentElement.lang === "en"; // read at use: the language can switch in place
  const COPIES = [{
    success: ["Deployed", "The new version is live in every region."],
    info: ["Scheduled maintenance", "10 minutes at 2 a.m. on December 20."],
    warn: ["80% of your quota used", "Upgrade your plan or trim usage before it runs out."],
    danger: ["Payment failed", "Check your card details."],
  }, {
    success: ["배포를 마쳤어요", "새 버전이 모든 리전에 나갔어요."],
    info: ["점검 예정", "12월 20일 새벽 2시에 10분간 점검해요."],
    warn: ["사용량이 80%를 넘었어요", "요금제를 올리거나 사용량을 줄여 주세요."],
    danger: ["결제하지 못했어요", "카드 정보를 확인해 주세요."],
  }];
  const COPY = () => COPIES[EN() ? 0 : 1];
  const box = document.getElementById("alerts");
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-add-alert]");
    if (!b || !box) return;
    const tone = b.dataset.addAlert, [title, body] = COPY()[tone];
    const el = document.createElement("div");
    el.className = "ds-alert" + (tone === "info" ? "" : ` ds-alert--${tone}`);
    el.setAttribute("role", tone === "danger" ? "alert" : "status");
    el.innerHTML = `<strong>${title}</strong><span>${body}</span><button class="ds-alert-close" data-ds-dismiss aria-label="${EN() ? "Dismiss" : "닫기"}"></button>`;
    window.ds.insert(el, box);
  }, { signal });
  document.getElementById("toast-burst")?.addEventListener("click", () => {
    const msgs = EN() ? ["Upload started", "3 files uploaded", "Previews ready"] : ["올리기 시작했어요", "파일 3개를 올렸어요", "미리보기를 만들었어요"];
    msgs.forEach((m, i) => setTimeout(() => window.ds?.toast(m, { tone: i === 2 ? "success" : "neutral" }), i * 350));
  });
});
