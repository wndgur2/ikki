// Dusk Stay: wishlist (localStorage only), search, booking calculator, wishlist page.
window.ex.ready((signal) => {
  const d = document, { won, store, t, toast } = window.ex;
  const KEY = "dusk-wish";
  const wish = () => store.get(KEY, []);
  const badge = d.querySelector("[data-wish-count]");
  const paint = () => {
    const w = wish();
    d.querySelectorAll("[data-wish]").forEach((c) => { c.checked = w.includes(c.dataset.wish); });
    if (badge) { badge.textContent = w.length; badge.hidden = !w.length; }
  };
  paint();
  addEventListener("pageshow", paint, { signal });

  const page = d.querySelector("[data-wish-page]");
  const paintPage = (animate) => {
    if (!page) return;
    const w = wish(), cards = [...page.querySelectorAll(".no-card")];
    cards.forEach((c) => {
      const on = w.includes(c.dataset.stay);
      if (!on && !c.hidden && animate && window.ds) { window.ds.dismiss(c); setTimeout(() => { c.hidden = true; c.removeAttribute("data-leaving"); page.querySelector(".no-grid").append(c); }, 300); }
      else c.hidden = !on;
    });
    page.querySelector("[data-wish-empty]").hidden = w.length > 0;
    page.querySelector("[data-wish-sub]").textContent = w.length ? t(`${w.length}곳을 찜해 뒀어요. 이 브라우저에만 저장돼요.`, `${w.length} saved. They're kept in this browser only.`) : "";
  };
  paintPage(false);

  d.addEventListener("change", (e) => {
    const c = e.target.closest("[data-wish]");
    if (!c) return;
    const id = c.dataset.wish, w = wish().filter((x) => x !== id);
    if (c.checked) w.push(id);
    store.set(KEY, w);
    paint(); paintPage(true);
    toast(c.checked ? t("찜했어요", "Saved") : t("찜을 풀었어요", "Removed from saved"), { tone: c.checked ? "success" : "neutral", timeout: 1800 });
  }, { signal });

  // home search: destination text + guest count
  const form = d.querySelector("[data-search-form]");
  if (form) {
    const grid = d.querySelector(".no-stays"), out = grid.querySelector("[data-result]");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = form.q.value.trim().toLowerCase(), g = +form.g.value || 1;
      let n = 0;
      grid.querySelectorAll(".no-card").forEach((c) => {
        const hit = (!q || c.dataset.q.toLowerCase().includes(q)) && +c.dataset.guests >= g;
        c.hidden = !hit; if (hit) n++;
      });
      grid.querySelector('input[name="area"][value="all"]').checked = true;
      out.hidden = false;
      out.innerHTML = (n ? t(`${n}곳을 찾았어요.`, `${n} ${n === 1 ? "stay" : "stays"} found.`) : t("조건에 맞는 숙소가 없어요.", "No stays match.")) + ` <a href="#stays" data-reset>${t("모두 보기", "Show all")}</a>`;
      grid.scrollIntoView({ behavior: "smooth" });
    });
    grid.addEventListener("click", (e) => {
      if (!e.target.closest("[data-reset]")) return;
      e.preventDefault();
      grid.querySelectorAll(".no-card").forEach((c) => (c.hidden = false));
      out.hidden = true; form.reset();
    });
  }

  // stay page: price follows nights and guests
  const stay = d.querySelector("[data-stay-page]");
  if (stay) {
    const price = +stay.dataset.price, fee = +stay.dataset.fee;
    const nightsIn = stay.querySelector('[id^="n-"]'), guestsIn = stay.querySelector('[id^="g-"]'), dateIn = stay.querySelector("[data-checkin]");
    const fmt = (dt) => `${dt.getMonth() + 1}/${dt.getDate()}`;
    const run = () => {
      const n = +nightsIn.value || 1, g = +guestsIn.value || 1, total = price * n + fee;
      stay.querySelector("[data-nights-label]").textContent = `${won(price)} × ${n}${t("박", n === 1 ? " night" : " nights")}`;
      stay.querySelector("[data-stay-sum]").textContent = won(price * n);
      stay.querySelector("[data-book-total]").textContent = won(total);
      const start = new Date((dateIn.value || "2026-12-18") + "T00:00"), end = new Date(start);
      end.setDate(end.getDate() + n);
      d.querySelector("[data-dlg-dates]").textContent = `${fmt(start)} – ${fmt(end)} · ${n}${t("박", n === 1 ? " night" : " nights")}`;
      d.querySelector("[data-dlg-guests]").textContent = t(`${g}명`, `${g} ${g === 1 ? "guest" : "guests"}`);
      d.querySelector("[data-dlg-total]").textContent = won(total);
    };
    stay.addEventListener("input", run); stay.addEventListener("change", run); run();
    d.querySelector("[data-send-request]")?.addEventListener("click", () => toast(t("예약 요청을 보냈어요 (예시)", "Booking request sent (demo)"), { tone: "success" }));
    d.querySelector("[data-share]")?.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(location.href); toast(t("링크를 복사했어요", "Link copied")); }
      catch { toast(t("링크를 복사하지 못했어요", "Couldn't copy the link"), { tone: "danger" }); }
    });
  }
});
