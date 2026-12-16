// Dusk Stay: wishlist, search and sort, availability calendar, booking request, trips.
// Everything lives in localStorage; no request leaves the browser.
window.ex.ready((signal) => {
  const d = document, { won, store, t, toast, esc, iso, parse, addDays, today, day, short, params, busy, clampStep } = window.ex;
  const WISH = "dusk-wish", TRIPS = "dusk-trips";
  const FEE = 25000, MAX_NIGHTS = 14, CONFIRM_MS = 8e3;
  const on = (el, ev, fn) => el?.addEventListener(ev, fn, { signal });
  const DATA = JSON.parse(d.getElementById("stay-data")?.textContent || "{}");
  const art = (id) => d.querySelector(`template[data-art="${id}"]`)?.innerHTML || "";

  // ── availability and price: the same rules on every page ──
  // A night is booked when a hash of (stay, date) lands in the bottom 22%: stable across visits and pages.
  const booked = (id, dt) => { let h = 2166136261; for (const c of id + iso(dt)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) % 100 < 22; };
  const free = (id, a, b) => { for (let x = a; x < b; x = addDays(x, 1)) if (booked(id, x)) return false; return true; };
  const nights = (a, b) => Math.round((b - a) / 864e5);
  const rate = (price, dt) => (dt.getDay() === 5 || dt.getDay() === 6 ? Math.round(price * 1.2 / 1000) * 1000 : price); // Fri, Sat nights
  const quote = (price, a, b) => {
    let n = 0, wk = 0, room = 0, wkRate = 0;
    for (let x = a; x < b; x = addDays(x, 1)) { const r = rate(price, x); room += r; n++; if (r !== price) { wk++; wkRate = r; } }
    const long = n >= 7 ? Math.round(room * .1 / 1000) * 1000 : 0;
    return { n, wk, wkRate, room, long, total: room - long + FEE };
  };
  const nightsLabel = (n) => t(`${n}박`, `${n} ${n === 1 ? "night" : "nights"}`);
  const guestsLabel = (g) => t(`${g}명`, `${g} ${g === 1 ? "guest" : "guests"}`);
  const breakdown = (price, q) => [
    q.n - q.wk ? [`${won(price)} × ${nightsLabel(q.n - q.wk)}`, won(price * (q.n - q.wk))] : null,
    q.wk ? [t(`주말 ${won(q.wkRate)} × ${q.wk}박`, `Weekend ${won(q.wkRate)} × ${q.wk}`), won(q.wkRate * q.wk)] : null,
    q.long ? [t("7박 이상 10% 할인", "7+ nights, 10% off"), `<span class="no-save-amt">−${won(q.long)}</span>`] : null,
    [t("청소비", "Cleaning"), won(FEE)],
  ].filter(Boolean).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("") + `<div class="no-total"><dt>${t("합계", "Total")}</dt><dd>${won(q.total)}</dd></div>`;
  // first free stay of `len` nights starting `from` days out
  const firstFree = (id, from = 3, len = 2) => { for (let i = from; i < 90; i++) { const a = addDays(today(), i), b = addDays(a, len); if (free(id, a, b)) return [a, b]; } return [null, null]; };
  const stayDates = (id, p) => id && /^[1-5]$/.test(p.next)
    ? firstFree(id, 0, +p.next) : [parse(p.in), parse(p.out)];
  const deadline = (a) => { const x = new Date(a); x.setHours(15); return new Date(x - 48 * 3600e3); }; // free cancellation until 48 h before 3 pm check-in

  // ── wishlist (every page) ──
  const wish = () => store.get(WISH, []);
  const paint = () => {
    const w = wish();
    d.querySelectorAll("[data-wish]").forEach((c) => { c.checked = w.includes(c.dataset.wish); });
    d.querySelectorAll("[data-wish-count]").forEach((b) => { b.textContent = w.length; b.hidden = !w.length; });
  };
  paint();
  on(window, "pageshow", paint);
  const wpage = d.querySelector("[data-wish-page]");
  const paintPage = (animate) => {
    if (!wpage) return;
    const w = wish(), cards = [...wpage.querySelectorAll(".no-card")];
    cards.forEach((c) => {
      const yes = w.includes(c.dataset.stay);
      if (!yes && !c.hidden && animate && window.ds) { window.ds.dismiss(c); setTimeout(() => { c.hidden = true; c.removeAttribute("data-leaving"); wpage.querySelector(".no-grid").append(c); }, 300); }
      else c.hidden = !yes;
    });
    wpage.querySelector("[data-wish-empty]").hidden = w.length > 0;
    wpage.querySelector("[data-wish-sub]").textContent = w.length ? t(`${w.length}곳을 찜해 뒀어요. 이 브라우저에만 저장돼요.`, `${w.length} saved. They're kept in this browser only.`) : "";
  };
  paintPage(false);
  on(d, "change", (e) => {
    const c = e.target.closest("[data-wish]");
    if (!c) return;
    const id = c.dataset.wish, w = wish().filter((x) => x !== id);
    if (c.checked) w.push(id);
    store.set(WISH, w);
    paint(); paintPage(true);
    toast(c.checked ? t("찜했어요", "Saved") : t("찜을 풀었어요", "Removed from saved"), { tone: c.checked ? "success" : "neutral", timeout: 1800 });
  });

  // ── home: search (place, date, guests) + area chips + sort ──
  const form = d.querySelector("[data-search-form]");
  if (form) {
    const grid = d.querySelector(".no-stays"), cards = [...grid.querySelectorAll(".no-card")];
    const out = grid.querySelector("[data-result]"), empty = grid.querySelector("[data-stays-empty]"), sortSel = grid.querySelector("[data-sort]");
    const inEl = form.querySelector("[data-search-in]");
    inEl.min = iso(today()); inEl.max = iso(addDays(today(), 180));
    let q = "", g = 0, inD = null;
    const run = () => {
      const area = grid.querySelector('input[name="area"]:checked')?.value || "all";
      let n = 0, full = 0;
      cards.forEach((c) => {
        const id = c.dataset.stay;
        const match = (!q || c.dataset.q.toLowerCase().includes(q)) && +c.dataset.guests >= g;
        const open = !inD || free(id, inD, addDays(inD, 1));
        if (match && !open) full++;
        c.hidden = !(match && open);
        if (!c.hidden && (area === "all" || c.dataset.cat === area)) n++;
        // carry the search into the stay page, so its calendar opens on the chosen dates
        const a = c.querySelector(".no-card-link"), base = a.getAttribute("href").split("#")[0];
        a.setAttribute("href", inD || g ? `${base}#${new URLSearchParams({ ...(inD && { in: iso(inD) }), ...(g && { g }) })}` : base);
      });
      empty.hidden = n > 0;
      out.textContent = (q || g || inD ? t(`조건에 맞는 숙소 ${n}곳`, `${n} ${n === 1 ? "stay" : "stays"} match`) : t(`숙소 ${n}곳`, `${n} stays`))
        + (full ? t(` · ${full}곳은 그날 마감이라 뺐어요`, ` · ${full} booked that night`) : "");
    };
    const sort = () => {
      const k = sortSel.value, key = (c) => (k === "low" ? +c.dataset.price : k === "rating" ? -c.dataset.rating : k === "reviews" ? -c.dataset.reviews : +c.dataset.i);
      [...cards].sort((a, b) => key(a) - key(b)).forEach((c, i) => { c.style.order = i; });
    };
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      q = form.q.value.trim().toLowerCase(); g = +form.g.value || 0; inD = parse(inEl.value);
      if (inD && inD < today()) inD = null;
      grid.querySelector('input[name="area"][value="all"]').checked = true;
      run();
      grid.scrollIntoView({ behavior: "smooth" });
    });
    grid.addEventListener("change", (e) => { if (e.target === sortSel) sort(); else run(); });
    empty.querySelector("[data-reset]").addEventListener("click", () => { form.reset(); q = ""; g = 0; inD = null; grid.querySelector('input[name="area"][value="all"]').checked = true; run(); });
    run();
  }

  // ── stay page: calendar + price ──
  const stay = d.querySelector("[data-stay-page]");
  if (stay) {
    const id = stay.dataset.stayPage, price = +stay.dataset.price, max = +stay.dataset.max;
    const cal = stay.querySelector("[data-cal]"), err = stay.querySelector("[data-cal-err]"), sum = stay.querySelector("[data-cal-sum]");
    const box = stay.querySelector("[data-book]"), go = box.querySelector("[data-book-go]"), gIn = box.querySelector(`#g-${id}`);
    const first = new Date(today().getFullYear(), today().getMonth(), 1), last = new Date(first.getFullYear(), first.getMonth() + 5, 1);
    const p = params(), bookingPath = go.href.split("#")[0];
    // A guests-only hash means the dates were cleared.
    let [a, b] = p.next || p.in || p.out || p.g ? stayDates(id, p) : firstFree(id);
    if (a && (a < today() || booked(id, a))) a = null;
    if (!a || (b && (b <= a || nights(a, b) > MAX_NIGHTS || !free(id, a, b)))) b = null;
    if (p.g) { gIn.value = Math.min(max, Math.max(1, +p.g || 1)); clampStep(gIn.closest(".ex-step")); }
    let view = new Date((a || today()).getFullYear(), (a || today()).getMonth(), 1);
    if (view > addDays(last, -1)) view = new Date(first);
    const months = () => (matchMedia("(max-width: 640px)").matches ? 1 : 2);
    const monthNames = "January February March April May June July August September October November December".split(" ");
    const fmtMonth = (m) => t(`${m.getFullYear()}년 ${m.getMonth() + 1}월`, `${monthNames[m.getMonth()]} ${m.getFullYear()}`);
    const WD = t("일월화수목금토", "SMTWTFS").split("");
    const say = (msg) => { err.textContent = msg || ""; err.hidden = !msg; };

    const draw = () => {
      const now = today(), html = [];
      for (let k = 0; k < months(); k++) {
        const m = new Date(view.getFullYear(), view.getMonth() + k, 1), n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
        let cells = "";
        for (let i = 0; i < m.getDay(); i++) cells += "<span></span>";
        for (let i = 1; i <= n; i++) {
          const x = new Date(m.getFullYear(), m.getMonth(), i), s = iso(x);
          const past = x < now || x >= addDays(last, 0);
          const off = booked(id, x);
          // a booked night can still be the check-out day when every night before it is free
          const asEnd = a && !b && x > a && nights(a, x) <= MAX_NIGHTS && free(id, a, x);
          const isA = a && +x === +a, isB = b && +x === +b, inR = a && b && x > a && x < b;
          const dis = past || (off && !asEnd && !isB);
          const range = isA ? (b ? "start" : "single") : isB ? "end" : inR ? "middle" : "";
          const cls = [past && "is-past", off && "is-off", (x.getDay() === 5 || x.getDay() === 6) && "is-wk", +x === +now && "is-today", isA && "is-a", isB && "is-b"].filter(Boolean).join(" ");
          const state = past ? t("선택할 수 없음", "unavailable") : isA ? t("체크인", "check-in") : isB ? t("체크아웃", "check-out") : dis ? t("예약 마감", "booked") : t("예약 가능", "available");
          cells += `<button type="button" class="${cls}" data-d="${s}"${range ? ` data-range="${range}"` : ""}${dis ? " disabled" : ""} aria-pressed="${!!(isA || isB)}" aria-label="${day(x)}, ${state}">${i}</button>`;
        }
        html.push(`<div class="no-month"><p class="no-month-t">${fmtMonth(m)}</p><div class="no-wd" aria-hidden="true">${WD.map((w) => `<span>${w}</span>`).join("")}</div><div class="ds-date-grid">${cells}</div></div>`);
      }
      cal.innerHTML = html.join("");
      stay.querySelector("[data-cal-prev]").disabled = view <= first;
      stay.querySelector("[data-cal-next]").disabled = new Date(view.getFullYear(), view.getMonth() + months(), 1) >= last;
    };
    // Keep three rows in the card, including while dates are incomplete.
    // The request page retains the itemized weekend rates and long-stay discount.
    const estimate = (q) => {
      const label = !q ? t("숙박 요금", "Room") : q.long ? t(`${q.n}박 · 10% 할인`, `${q.n} nights · 10% off`)
        : q.wk ? t(`${q.n}박 · 주말 포함`, `${nightsLabel(q.n)} · weekend`) : `${won(price)} × ${nightsLabel(q.n)}`;
      return `<div><dt>${label}</dt><dd>${q ? won(q.room - q.long) : "—"}</dd></div>
        <div><dt>${t("청소비", "Cleaning")}</dt><dd>${won(FEE)}</dd></div>
        <div class="no-total"><dt>${t("합계", "Total")}</dt><dd>${q ? won(q.total) : "—"}</dd></div>`;
    };
    const selection = () => new URLSearchParams({ ...(a && { in: iso(a) }), ...(b && { out: iso(b) }), g: +gIn.value || 1 });
    const paintBox = () => {
      box.querySelector("[data-in-label]").textContent = a ? short(a) : t("날짜 고르기", "Add date");
      box.querySelector("[data-out-label]").textContent = b ? short(b) : t("날짜 고르기", "Add date");
      box.querySelectorAll(".no-date").forEach((x, i) => {
        if (i === 0 ? !a : a && !b) x.setAttribute("aria-current", "step");
        else x.removeAttribute("aria-current");
      });
      const query = selection();
      history.replaceState(history.state, "", `#${query}`);
      const q = a && b ? quote(price, a, b) : null;
      box.querySelector("[data-break]").innerHTML = estimate(q);
      if (q) {
        sum.textContent = t(`${day(a)} – ${day(b)} · ${nightsLabel(q.n)}`, `${day(a)} – ${day(b)} · ${nightsLabel(q.n)}`);
        go.href = `${bookingPath}#stay=${id}&${query}`;
        go.classList.remove("is-off"); go.removeAttribute("aria-disabled");
        go.textContent = t("예약 요청하기", "Request to book");
      } else {
        go.removeAttribute("href");
        sum.textContent = a ? t(`${day(a)} 체크인 · 체크아웃 날짜를 골라 주세요.`, `Check-in ${day(a)} · now pick check-out.`) : t("체크인 날짜를 골라 주세요.", "Pick your check-in date.");
        go.textContent = a ? t("체크아웃 날짜를 골라 주세요", "Pick a check-out date") : t("날짜를 골라 주세요", "Pick your dates");
        go.classList.add("is-off"); go.setAttribute("aria-disabled", "true");
      }
    };
    const update = () => { draw(); paintBox(); };
    cal.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-d]"); if (!btn) return;
      const x = parse(btn.dataset.d);
      say("");
      if (!a || b || x <= a) {
        // A booked departure may be deselected but cannot become a new arrival.
        if (!booked(id, x)) a = x;
        b = null;
      }
      else if (nights(a, x) > MAX_NIGHTS) { say(t(`${MAX_NIGHTS}박 이내로 날짜를 다시 선택해 주세요.`, `You can book up to ${MAX_NIGHTS} nights at a time.`)); return; }
      else if (!free(id, a, x)) { say(t("그 사이에 이미 예약된 날이 있어요. 마감된 날 앞까지만 고를 수 있어요.", "Someone's already booked a night in between. Pick a check-out on or before the next booked night.")); return; }
      else b = x;
      const keep = btn.dataset.d;
      update();
      if (e.detail === 0) cal.querySelector(`[data-d="${keep}"]`)?.focus({ preventScroll: true });
    });
    // hover preview of the range while choosing check-out
    cal.addEventListener("pointerover", (e) => {
      if (!a || b) return;
      const btn = e.target.closest("button[data-d]"), x = btn && !btn.disabled && parse(btn.dataset.d);
      const valid = x && x > a && nights(a, x) <= MAX_NIGHTS && free(id, a, x);
      const start = iso(a);
      cal.querySelectorAll("button[data-d]").forEach((el) => {
        el.toggleAttribute("data-preview", !!valid && el.dataset.d > start && el.dataset.d <= btn.dataset.d);
      });
    });
    cal.addEventListener("pointerleave", () => cal.querySelectorAll("[data-preview]").forEach((el) => el.removeAttribute("data-preview")));
    stay.querySelector("[data-cal-prev]").addEventListener("click", () => { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); draw(); });
    stay.querySelector("[data-cal-next]").addEventListener("click", () => { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); draw(); });
    stay.querySelector("[data-cal-clear]").addEventListener("click", () => { a = b = null; say(""); update(); });
    box.querySelectorAll(".no-date").forEach((field, i) => field.addEventListener("click", () => {
      const target = (i && b) || a || today();
      view = new Date(target.getFullYear(), target.getMonth(), 1);
      if (!i) a = null;
      b = null;
      say(""); update();
      stay.querySelector("#dates").scrollIntoView({ block: "start" });
      (cal.querySelector(`[data-d="${iso(target)}"]:enabled`) || cal.querySelector("button:enabled"))?.focus({ preventScroll: true });
    }));
    box.addEventListener("input", paintBox);
    const mq = matchMedia("(max-width: 640px)");
    on(mq, "change", draw);
    update();
    d.querySelector("[data-share]")?.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(new URL(`#${selection()}`, location.href).href); toast(t("선택한 날짜가 포함된 링크를 복사했어요.", "Link copied, dates included.")); }
      catch { toast(t("링크를 복사하지 못했어요", "Couldn't copy the link"), { tone: "danger" }); }
    });
  }

  // ── trips store ──
  const trips = () => {
    let list = store.get(TRIPS, null);
    if (!Array.isArray(list)) { // one finished trip, so the Past tab isn't empty on a first visit
      const a = addDays(today(), -46);
      list = [{ code: "DS-PAST1", stay: "attic", in: iso(a), out: iso(addDays(a, 2)), g: 2, total: quote(DATA.attic?.price || 98000, a, addDays(a, 2)).total, at: Date.now() - 60 * 864e5, canceled: false, seed: true }];
      store.set(TRIPS, list);
    }
    return list;
  };
  const statusOf = (tr) => (tr.canceled ? "cx" : parse(tr.out) <= today() ? "past" : Date.now() - tr.at < CONFIRM_MS ? "wait" : "ok");

  // ── booking request page ──
  const bk = d.querySelector("[data-book-page]");
  if (bk) {
    on(window, "hashchange", () => location.reload()); // another stay or other dates: start the page over
    const p = params(), s = DATA[p.stay], g = Math.round(+p.g || 2);
    // Resolve a flexible booking once. Reloads and language changes keep those exact dates.
    const [a, b] = stayDates(s && p.stay, p);
    if (p.next && a && b) {
      const query = new URLSearchParams({ stay: p.stay, in: iso(a), out: iso(b), g });
      history.replaceState(history.state, "", "#" + query);
    }
    const show = (k) => { bk.querySelector("[data-bk-loading]").hidden = true; ["form-wrap", "error", "done"].forEach((x) => { bk.querySelector(`[data-bk-${x}]`).hidden = x !== k; }); };
    const fail = (title, msg, url, label) => {
      bk.querySelector("[data-bk-err-title]").textContent = title;
      bk.querySelector("[data-bk-err-msg]").textContent = msg;
      if (url) { const go = bk.querySelector("[data-bk-err-go]"); go.href = url; go.textContent = label; }
      bk.querySelector("[data-bk-back]").hidden = !url;
      show("error");
    };
    const back = s && `${s.url}#${new URLSearchParams({ ...(a && { in: iso(a) }), ...(b && { out: iso(b) }), g })}`;
    const dup = s && a && b && trips().find((x) => x.stay === p.stay && !x.canceled && parse(x.in) < b && parse(x.out) > a);
    if (!s) fail(t("숙소를 찾을 수 없어요", "We couldn't tell which stay"), t("숙소 목록에서 다시 선택해 주세요.", "The link may be cut short, or the stay is no longer listed. Pick it again from the list."));
    else if (!a || !b || b <= a) fail(t("숙박 날짜를 선택해 주세요", "Dates are missing"), t("숙소 페이지에서 체크인과 체크아웃 날짜를 골라 주세요.", "Pick check-in and check-out dates on the stay page."), back, t("날짜 고르러 가기", "Pick dates"));
    else if (a < today()) fail(t("지난 날짜예요", "Those dates have passed"), t(`${day(a)}은 이미 지났어요. 다른 날짜를 골라 주세요.`, `${day(a)} has already passed. Pick other dates.`), back, t("날짜 다시 고르기", "Pick new dates"));
    else if (nights(a, b) > MAX_NIGHTS) fail(t("숙박 기간이 너무 길어요", "That's too long"), t(`${MAX_NIGHTS}박 이내로 날짜를 다시 선택해 주세요.`, `You can book up to ${MAX_NIGHTS} nights at a time.`), back, t("날짜 다시 고르기", "Pick new dates"));
    else if (!free(p.stay, a, b)) fail(t("그 사이에 예약이 들어왔어요", "Someone just booked those dates"), t("고른 날짜 중 하루가 이미 예약됐어요. 다른 날짜로 다시 골라 주세요.", "One of those nights is already taken. Please pick different dates."), back, t("날짜 다시 고르기", "Pick new dates"));
    else if (dup) fail(t("이미 요청한 예약이 있어요", "You've already requested this"), t(`${short(parse(dup.in))} – ${short(parse(dup.out))}에 같은 숙소로 보낸 요청이 있어요.`, `You already have a request here for ${short(parse(dup.in))} – ${short(parse(dup.out))}.`), "trips.html", t("내 여행 보기", "See your trips"));
    else {
      const q = quote(s.price, a, b), gIn = bk.querySelector("#bk-g"), wrap = gIn.closest(".ex-step");
      wrap.dataset.max = s.guests; gIn.max = s.guests; gIn.value = Math.min(s.guests, Math.max(1, g)); clampStep(wrap);
      bk.querySelector("[data-bk-back]").href = back;
      bk.querySelector("[data-bk-change]").href = back;
      bk.querySelector("[data-bk-art]").innerHTML = art(p.stay);
      bk.querySelector("[data-bk-name]").textContent = s.name;
      bk.querySelector("[data-bk-where]").textContent = s.where;
      bk.querySelector("[data-bk-rate]").textContent = t(`★ ${s.rating} · 후기 ${s.reviews}개`, `★ ${s.rating} · ${s.reviews} reviews`);
      bk.querySelector("[data-bk-dates]").textContent = `${day(a)} – ${day(b)} · ${nightsLabel(q.n)}`;
      bk.querySelector("[data-bk-max]").textContent = t(`최대 ${s.guests}명까지 묵을 수 있어요`, `Sleeps up to ${s.guests}`);
      bk.querySelector("[data-break]").innerHTML = breakdown(s.price, q);
      bk.querySelector("[data-msg-label]").textContent = t(`${s.host} 님에게 한마디`, `A note for ${s.host}`);
      const dl = deadline(a);
      bk.querySelector("[data-bk-policy]").textContent = dl > Date.now()
        ? t(`${day(dl)} 오후 3시 전까지는 무료로 취소할 수 있어요. 그 뒤에는 첫날 요금(${won(rate(s.price, a))})만 받아요.`, `Cancel for free before 3 pm on ${day(dl)}. After that, only the first night (${won(rate(s.price, a))}) is charged.`)
        : t(`체크인까지 48시간이 안 남아서, 취소하면 첫날 요금(${won(rate(s.price, a))})은 돌려받지 못해요.`, `Check-in is less than 48 hours away, so the first night (${won(rate(s.price, a))}) can't be refunded.`);
      const f = bk.querySelector("[data-bk-form]"), msg = f.msg, field = bk.querySelector("[data-msg-field]"), hint = bk.querySelector("[data-msg-hint]"), hint0 = hint.textContent;
      const count = () => { bk.querySelector("[data-msg-count]").textContent = `${msg.value.length} / 500`; if (msg.value.trim().length >= 10 && field.classList.contains("ex-field-bad")) { field.classList.remove("ex-field-bad"); hint.textContent = hint0; } };
      msg.addEventListener("input", count);
      show("form-wrap");
      const submit = bk.querySelector("[data-bk-submit]");
      f.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (submit.hasAttribute("aria-busy")) return;
        if (msg.value.trim().length < 10) {
          field.classList.add("ex-field-bad");
          hint.textContent = msg.value.trim() ? t(`조금만 더 적어 주세요. 지금 ${msg.value.trim().length}자예요.`, `A little more, please: ${msg.value.trim().length} characters so far.`) : t("호스트에게 한마디를 남겨 주세요.", "Please leave a note for your host.");
          msg.focus(); return;
        }
        if (!f.rules.checked) { f.rules.reportValidity(); return; }
        await busy(submit, 900);
        if (!free(p.stay, a, b)) { fail(t("그 사이에 예약이 들어왔어요", "Someone just booked those dates"), t("요청을 보내는 사이에 다른 분이 먼저 예약했어요.", "Someone else booked while you were sending."), back, t("날짜 다시 고르기", "Pick new dates")); return; }
        const code = "DS-" + Math.random().toString(36).slice(2, 7).toUpperCase();
        const tr = { code, stay: p.stay, in: iso(a), out: iso(b), g: +gIn.value, total: q.total, msg: msg.value.trim(), eta: f.eta.value, at: Date.now(), canceled: false };
        if (!store.set(TRIPS, [...trips(), tr])) { toast(t("요청을 저장하지 못했어요. 다시 시도해 주세요.", "Couldn't save the request. Please try again."), { tone: "danger" }); return; }
        bk.querySelector("[data-bk-done-msg]").textContent = t(`체험용 예약은 몇 초 뒤에 자동으로 확정돼요. 내 여행에서 확인해 보세요.`, `${s.host} usually replies within an hour. It's a demo, so it confirms in a few seconds.`);
        bk.querySelector("[data-bk-code]").textContent = t(`예약 번호 ${code}`, `Booking ${code}`);
        show("done");
        scrollTo({ top: 0, behavior: "smooth" });
      });
    }
  }

  // ── trips page ──
  const tp = d.querySelector("[data-trips-page]");
  if (tp) {
    let cxCode = null, seen = {}, timer;
    const card = (tr) => {
      const s = DATA[tr.stay]; if (!s) return "";
      const a = parse(tr.in), b = parse(tr.out), st = statusOf(tr), left = nights(today(), a);
      const badge = { wait: ["warn", t("확정 대기", "Awaiting host")], ok: ["accent", t("확정", "Confirmed")], past: ["info", t("다녀옴", "Completed")], cx: ["danger", t("취소함", "Canceled")] }[st];
      const dday = st === "ok" || st === "wait" ? (left > 0 ? t(`${left}일 남았어요`, `In ${left} ${left === 1 ? "day" : "days"}`) : t("오늘 체크인", "Check-in today")) : "";
      return `<li class="no-trip${st === "cx" ? " is-cx" : ""}">
        <a class="no-trip-art" href="${s.url}" tabindex="-1" aria-hidden="true">${art(tr.stay)}</a>
        <div class="no-trip-main">
          <p class="no-trip-top"><span class="ds-badge ds-badge--${badge[0]}${st === "wait" ? " ds-badge--dot" : ""}">${badge[1]}</span>${dday ? `<b class="no-dday">${dday}</b>` : ""}</p>
          <a class="no-trip-name" href="${s.url}">${esc(s.name)}</a>
          <p class="ds-small ds-muted">${esc(s.where)} · ${t(`호스트 ${esc(s.host)} 님`, `Hosted by ${esc(s.host)}`)}</p>
          <p class="no-trip-dates">${day(a)} – ${day(b)} · ${nightsLabel(nights(a, b))} · ${guestsLabel(tr.g)}</p>
        </div>
        <div class="no-trip-end"><b>${won(tr.total)}</b><span class="ds-small ds-muted no-code-sm">${tr.code}</span>
          ${st === "ok" || st === "wait" ? `<button class="ds-btn ds-btn--ghost ds-btn--sm" type="button" data-cx-open="${tr.code}">${t("예약 취소", "Cancel")}</button>` : st === "past" ? `<button class="ds-btn ds-btn--secondary ds-btn--sm" type="button" data-ds-toast="${t("후기 쓰기 화면은 예시에 없어요", "Reviews aren't part of this demo")}">${t("후기 남기기", "Write a review")}</button>` : ""}
        </div>
      </li>`;
    };
    const render = () => {
      const all = trips(), groups = { up: [], past: [], cx: [] };
      all.forEach((tr) => { const st = statusOf(tr); groups[st === "wait" || st === "ok" ? "up" : st].push(tr); });
      groups.up.sort((x, y) => x.in.localeCompare(y.in)); groups.past.sort((x, y) => y.in.localeCompare(x.in)); groups.cx.sort((x, y) => y.at - x.at);
      for (const k of ["up", "past", "cx"]) {
        tp.querySelector(`[data-trips="${k}"]`).innerHTML = groups[k].map(card).join("");
        tp.querySelector(`[data-trips-empty="${k}"]`).hidden = groups[k].length > 0;
        tp.querySelector(`[data-tc="${k}"]`).textContent = groups[k].length || "";
      }
      tp.querySelectorAll("[data-trips-loading]").forEach((x) => { x.hidden = true; });
      // the host "confirms" a few seconds after the request: tell the user once, while they're here
      all.forEach((tr) => { const st = statusOf(tr); if (seen[tr.code] === "wait" && st === "ok") toast(t(`${DATA[tr.stay]?.host} 님이 예약을 확정했어요`, `${DATA[tr.stay]?.host} confirmed your booking`), { tone: "success" }); seen[tr.code] = st; });
      clearTimeout(timer);
      const next = all.filter((tr) => statusOf(tr) === "wait").map((tr) => tr.at + CONFIRM_MS - Date.now());
      if (next.length) timer = setTimeout(render, Math.max(50, Math.min(...next) + 30));
    };
    tp.addEventListener("click", (e) => {
      const b = e.target.closest("[data-cx-open]"); if (!b) return;
      const tr = trips().find((x) => x.code === b.dataset.cxOpen), s = DATA[tr?.stay]; if (!tr || !s) return;
      cxCode = tr.code;
      const a = parse(tr.in), first = rate(s.price, a);
      d.querySelector("[data-cx-msg]").textContent = deadline(a) > Date.now()
        ? t(`${s.name} · ${short(a)} 체크인. 지금 취소하면 ${won(tr.total)} 전액을 돌려받아요.`, `${s.name}, checking in ${short(a)}. Cancel now and you get the full ${won(tr.total)} back.`)
        : t(`${s.name} · ${short(a)} 체크인. 48시간이 안 남아서 첫날 요금 ${won(first)}은 돌려받지 못해요.`, `${s.name}, checking in ${short(a)}. It's within 48 hours, so the first night (${won(first)}) isn't refunded.`);
      d.getElementById("cx-dlg").showModal();
    });
    d.querySelector("[data-cx]")?.addEventListener("click", () => {
      const all = trips(), tr = all.find((x) => x.code === cxCode); if (!tr) return;
      tr.canceled = true; tr.at = Date.now(); store.set(TRIPS, all);
      render();
      toast(t("예약을 취소했어요", "Booking canceled"));
    });
    render();
    on(window, "storage", (e) => { if (e.key === TRIPS) render(); });
    signal.addEventListener("abort", () => clearTimeout(timer));
  }
});
