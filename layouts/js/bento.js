// Home page widgets: cursor light, interactive example sites and team chat.
(() => {
  // site.mount (site.js) restarts these after the language changes in place; plain start on pages without it
  const mount = window.site?.mount || ((fn) => fn(new AbortController().signal));

  // Cursor light: write the pointer position into each tile's --mx/--my (used only by a transform).
  mount((signal) => {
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
  });

  const EN = () => document.documentElement.lang === "en"; // read at use: the language can change in place

  // Keep drafts and mutations out of URLs. The destination takes the action
  // once, after activation. A canceled navigation cannot affect a later visit.
  mount((signal) => {
    const count = document.querySelector("[data-sc-count]");
    if (!count) return;
    const refresh = () => {
      let total = 0;
      try { total = JSON.parse(localStorage.getItem("sprout-cart") || "[]").reduce((n, row) => n + row.qty, 0); } catch {}
      count.hidden = !total;
      count.textContent = total > 99 ? "99+" : total;
    };
    refresh();
    addEventListener("pageshow", refresh, { signal });
    addEventListener("storage", refresh, { signal });
    for (const form of document.querySelectorAll("form[data-demo]")) {
      if (form.dataset.demo === "book") {
        // Keep normal link behavior, including opening a stay in a new tab.
        const syncStays = () => {
          const query = new URLSearchParams(new FormData(form));
          for (const link of form.querySelectorAll(".sc-item a")) link.hash = query;
        };
        syncStays();
        form.addEventListener("change", syncStays);
        addEventListener("pageshow", syncStays, { signal });
      }
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const action = form.dataset.demo, id = event.submitter?.value;
        if (action === "book") {
          const query = new URLSearchParams(new FormData(form));
          query.set("stay", id);
          location.assign(form.action + "#" + query);
          return;
        }
        const payload = action === "add" ? { id } : {
          title: form.querySelector("[data-draft-title]").value,
          body: form.querySelector("[data-draft-body]").value,
        };
        const token = crypto.getRandomValues(new Uint32Array(4)).join("-");
        try {
          sessionStorage.setItem("ikki-demo", JSON.stringify({ token, action, payload }));
        } catch {
          window.ds.toast(EN() ? "Allow browser storage to continue." : "계속하려면 브라우저 저장소를 허용해 주세요.", { tone: "danger" });
          return;
        }
        location.assign(form.action + "#demo=" + token);
      });
      for (const button of form.querySelectorAll("button")) button.disabled = false;
    }
  });

  // Team chat: scripted teammates reply while the tile is on screen; your own messages go in too.
  mount((signal) => {
    const list = document.querySelector("[data-chat]"), form = document.querySelector("[data-chat-form]");
    if (!list) return;
    const typing = list.nextElementSibling, label = typing.querySelector("[data-typing-label]");
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const SCRIPTS = [[
      ["J", "Jimin", "Deploy's done. Dropping the preview link here"],
      ["S", "Seoyeon", "The way alerts stack up feels really natural"],
      ["D", "Doyun", "Dark mode passes AA on every pair, by the way"],
      ["J", "Jimin", "Swapped in the Dusk accent and every component just worked"],
      ["S", "Seoyeon", "Wait, the whole CSS is 6KB? 😮"],
      ["D", "Doyun", "System fonts, so zero extra bytes for type"],
    ], [
      ["지", "지민", "배포 끝났어요. 미리보기 링크 올릴게요"],
      ["서", "서연", "알림 카드 쌓이는 게 정말 자연스러워요"],
      ["도", "도윤", "다크 모드 색 대비도 전부 AA 넘었어요"],
      ["지", "지민", "노을 색으로 바꿔 봤는데 컴포넌트는 손댈 게 없네요"],
      ["서", "서연", "CSS가 전부 6KB라고요? 😮"],
      ["도", "도윤", "글꼴은 시스템 글꼴이라 추가 용량이 없어요"],
    ]];
    const SCRIPT = () => SCRIPTS[EN() ? 0 : 1];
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
      const [a, name, text] = SCRIPT()[i++ % SCRIPT().length];
      label.textContent = EN() ? `${name} is typing` : `${name} 님이 입력하고 있어요`;
      typing.classList.add("on");
      timer = setTimeout(() => {
        typing.classList.remove("on");
        add(`<span class="ds-avatar">${a}</span><p><b>${name}</b>${text}</p>`);
        timer = setTimeout(step, 2600);
      }, 1300);
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? (timer = setTimeout(step, 800)) : (clearTimeout(timer), typing.classList.remove("on")); });
    io.observe(list);
    signal.addEventListener("abort", () => { clearTimeout(timer); io.disconnect(); });
    document.addEventListener("visibilitychange", () => !document.hidden && visible && step(), { signal });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = form.querySelector("input"), v = input.value.trim();
      if (!v) return;
      add(`<p>${esc(v)}</p>`, true);
      input.value = "";
    });
  });
})();
