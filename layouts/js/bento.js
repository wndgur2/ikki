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

// 새싹 마켓: add to cart → badge count pops, toast confirms.
(() => {
  const btn = document.querySelector("[data-cart-btn]"), count = document.querySelector("[data-cart-count]");
  if (!btn) return;
  let n = 0;
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cart]");
    if (!b) return;
    count.textContent = ++n;
    btn.classList.add("has-items");
    btn.setAttribute("aria-label", `장바구니, ${n}개`);
    count.animate([{ transform: "scale(1.5)" }, { transform: "scale(1)" }], { duration: 320, easing: "cubic-bezier(.34,1.56,.64,1)" });
    window.ds?.toast(`장바구니에 담았어요 · ${b.dataset.cart}`, { tone: "success" });
  });
})();

// 팀 채팅: scripted teammates reply while the tile is on screen; your own messages go in too.
(() => {
  const list = document.querySelector("[data-chat]"), form = document.querySelector("[data-chat-form]");
  if (!list) return;
  const typing = list.nextElementSibling, who = typing.querySelector("[data-typing]");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const SCRIPT = [
    ["지", "지민", "배포 끝! 프리뷰 링크 공유할게요"],
    ["서", "서연", "알림 카드 쌓이는 거 진짜 자연스럽다"],
    ["도", "도윤", "다크 모드 대비도 전부 AA 통과했어요"],
    ["지", "지민", "노을 스테이 색으로 바꿔 봤는데 컴포넌트 그대로 써요"],
    ["서", "서연", "CSS 6KB 맞아요? 😮"],
    ["도", "도윤", "웹폰트 없이 시스템 글꼴이라 0KB 추가"],
  ];
  const MAX = 5;
  const add = (html, me) => {
    const el = document.createElement("div");
    el.className = `cx-msg${me ? " me" : ""}`;
    el.innerHTML = html;
    window.ds.insert(el, list, null);
    const msgs = list.querySelectorAll(".cx-msg:not([data-leaving])");
    if (msgs.length > MAX) window.ds.dismiss(msgs[0]);
  };
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  let i = 0, timer = 0, visible = false;
  const step = () => {
    clearTimeout(timer);
    if (!visible || still.matches || document.hidden) return;
    const [a, name, text] = SCRIPT[i++ % SCRIPT.length];
    who.textContent = name;
    typing.classList.add("on");
    timer = setTimeout(() => {
      typing.classList.remove("on");
      add(`<span class="ds-avatar">${a}</span><p><b>${name}</b>${text}</p>`);
      timer = setTimeout(step, 2600);
    }, 1300);
  };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? (timer = setTimeout(step, 800)) : (clearTimeout(timer), typing.classList.remove("on")); }).observe(list);
  document.addEventListener("visibilitychange", () => !document.hidden && visible && step());
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = form.querySelector("input"), v = input.value.trim();
    if (!v) return;
    add(`<p>${esc(v)}</p>`, true);
    input.value = "";
  });
})();
