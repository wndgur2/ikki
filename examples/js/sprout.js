// Sprout Market: cutoff countdown, cart, search/sort, product options, checkout, orders.
// Everything lives in localStorage; nothing is sent anywhere.
window.ex.ready((signal) => {
  const d = document, { won, store, t, toast, eul, esc, busy, clampStep } = window.ex;
  const KEY = "sprout-cart", ORDERS = "sprout-orders", ALERTS = "sprout-alerts";
  const FREE = 30000, SHIP = 3000, STEP_MS = 20e3;
  const cat = JSON.parse(d.getElementById("catalog")?.textContent || "{}");
  const cart = () => store.get(KEY, []).filter((l) => cat[l.id]);
  const save = (c) => { if (!store.set(KEY, c)) toast(t("저장하지 못했어요. 브라우저 저장 공간을 확인해 주세요.", "Couldn't save. Check your browser storage."), { tone: "danger" }); paintCount(true); };
  const count = (c = cart()) => c.reduce((n, l) => n + l.qty, 0);
  const maxOf = (id) => Math.min(20, cat[id]?.stock ?? 20);
  const on = (el, ev, fn) => el?.addEventListener(ev, fn, { signal });

  // ── cart badges (header + tab bar) ──
  const badges = [...d.querySelectorAll("[data-cart-count]")];
  const paintCount = (bump) => {
    const n = count();
    badges.forEach((b) => {
      b.textContent = n > 99 ? "99+" : n; b.hidden = n === 0;
      if (bump && n) { b.classList.remove("is-bump"); void b.offsetWidth; b.classList.add("is-bump"); }
    });
    d.querySelector("[data-cart-link]")?.setAttribute("aria-label", t(`장바구니, ${n}개`, `Cart, ${n} items`));
  };
  paintCount(false);
  on(window, "pageshow", (e) => e.persisted && paintCount(false));

  const add = (id, size = 0, qty = 1) => {
    const p = cat[id]; if (!p || !p.stock) return;
    const c = cart(), line = c.find((l) => l.id === id && l.size === size), max = maxOf(id);
    const before = line ? line.qty : 0, now = Math.min(max, before + qty);
    if (now === before) { toast(t(`${p.name}은 한 번에 ${max}개까지 담을 수 있어요`, `You can add up to ${max} of ${p.name} per order`), { tone: "danger" }); return; }
    if (line) line.qty = now; else c.push({ id, size, qty: now });
    save(c);
    toast(now - before < qty
      ? t(`남은 수량만큼 ${now - before}개만 담았어요`, `Only ${now - before} added: that's all that's left`)
      : t(`${eul(`${p.name} ${p.units[size]}`)} 담았어요`, `Added ${p.name} (${p.units[size]})`), { tone: "success" });
  };

  // ── cutoff countdown to 23:00 today (or tomorrow if it has passed) ──
  const cd = d.querySelector("[data-countdown]");
  if (cd) {
    const tick = () => {
      const now = new Date(), end = new Date(now);
      end.setHours(23, 0, 0, 0);
      if (end <= now) end.setDate(end.getDate() + 1);
      const s = Math.floor((end - now) / 1000), p = (n) => String(n).padStart(2, "0");
      cd.textContent = `${p(Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`;
    };
    tick();
    const id = setInterval(tick, 1000);
    signal.addEventListener("abort", () => clearInterval(id));
  }

  on(d, "click", (e) => {
    const a = e.target.closest("[data-add]");
    if (a) { add(a.dataset.add, +a.dataset.size || 0); return; }
    const pd = e.target.closest("[data-add-pd], [data-buy-now]");
    if (pd) {
      const id = pd.dataset.addPd || pd.dataset.buyNow;
      add(id, +(d.querySelector('input[name="size"]:checked')?.value || 0), +(d.getElementById("qty")?.value || 1));
      return;
    }
    const h = e.target.closest("[data-helpful]");
    if (h) {
      const was = h.getAttribute("aria-pressed") === "true";
      h.setAttribute("aria-pressed", !was);
      h.querySelector("b").textContent = +h.dataset.helpful + (was ? 0 : 1);
    }
  });

  // ── home: search + category + hide sold out + sort ──
  const search = d.querySelector("[data-search]");
  const today = d.querySelector(".sp-today");
  if (today) {
    const grid = today.querySelector(".sp-grid"), cards = [...grid.querySelectorAll(".sp-card")];
    const empty = today.querySelector("[data-empty]"), countEl = today.querySelector("[data-count]");
    const sortSel = today.querySelector("[data-sort]"), instock = today.querySelector("[data-instock]");
    const run = () => {
      const q = (search?.value || "").trim().toLowerCase();
      const c = today.querySelector('input[name="cat"]:checked')?.value || "all";
      let shown = 0;
      cards.forEach((el) => {
        const hit = (!q || el.dataset.name.toLowerCase().includes(q)) && !(instock.checked && el.hasAttribute("data-out"));
        el.hidden = !hit;
        if (hit && (c === "all" || el.dataset.cat === c)) shown++;
      });
      empty.hidden = shown > 0;
      empty.querySelector("[data-empty-title]").textContent = q ? t(`‘${q}’에 맞는 상품이 없어요`, `Nothing matches “${q}”`) : t("찾는 상품이 없어요", "Nothing matches");
      countEl.textContent = q ? t(`‘${q}’ 상품 ${shown}개`, `${shown} for “${q}”`) : t(`상품 ${shown}개`, `${shown} products`);
    };
    // order only: cards keep their DOM position, so focus and scroll stay put
    const sort = () => {
      const k = sortSel.value, key = (el) => (k === "low" ? +el.dataset.price : k === "high" ? -el.dataset.price : k === "reviews" ? -el.dataset.reviews : +el.dataset.i);
      [...cards].sort((a, b) => key(a) - key(b)).forEach((el, i) => { el.style.order = i; });
    };
    const find = (smooth) => { today.scrollIntoView({ behavior: smooth ? "smooth" : "instant" }); search?.focus({ preventScroll: true }); };
    on(search, "input", () => { run(); if (search.value && today.getBoundingClientRect().top > innerHeight * .6) today.scrollIntoView({ behavior: "smooth" }); });
    today.addEventListener("change", (e) => { if (e.target === sortSel) sort(); else run(); });
    today.querySelector("[data-clear]").addEventListener("click", () => {
      if (search) search.value = "";
      instock.checked = false;
      today.querySelector('input[name="cat"][value="all"]').checked = true;
      run();
    });
    run(); sort();
    if (location.hash === "#find") find(false);
    on(window, "hashchange", () => { if (location.hash === "#find") find(true); });
  }

  // ── weekly box total ──
  const box = d.querySelector(".sp-box-form");
  if (box) {
    const out = box.querySelector("[data-box-total]");
    const run = () => { out.textContent = won(+box.querySelector('input[name="size"]:checked').value * +box.querySelector('input[name="freq"]:checked').value); };
    box.addEventListener("change", run); run();
  }

  // ── product page: line total follows size and quantity; sold-out restock alert ──
  const pdp = d.querySelector("[data-product]");
  if (pdp) {
    const out = pdp.querySelector("[data-line-total]"), qty = d.getElementById("qty"), hint = pdp.querySelector("[data-stock-hint]");
    if (out) {
      const id = pdp.dataset.product, base = hint.textContent;
      const run = () => {
        out.textContent = won(+pdp.querySelector('input[name="size"]:checked').dataset.price * (+qty.value || 1));
        const full = +qty.value >= maxOf(id);
        hint.textContent = full ? t("남은 수량을 모두 골랐어요.", "That's everything we have left.") : base;
        hint.classList.toggle("is-warn", full);
      };
      pdp.addEventListener("input", run); pdp.addEventListener("change", run); run();
    }
    const r = pdp.querySelector("[data-restock]");
    if (r) {
      const paint = () => {
        const onAlert = store.get(ALERTS, []).includes(r.dataset.restock);
        r.setAttribute("aria-pressed", onAlert);
        r.classList.toggle("ds-btn--primary", !onAlert); r.classList.toggle("ds-btn--soft", onAlert);
        r.querySelector("[data-restock-label]").textContent = onAlert ? t("알림 켜 둠", "Alert is on") : t("재입고 알림 받기", "Notify me");
      };
      paint();
      r.addEventListener("click", () => {
        const list = store.get(ALERTS, []), id = r.dataset.restock, has = list.includes(id);
        store.set(ALERTS, has ? list.filter((x) => x !== id) : [...list, id]);
        paint();
        toast(has ? t("재입고 알림을 껐어요", "Alert turned off") : t("내일 아침 8시에 열리면 알려 드릴게요 (예시)", "We'll tell you when it reopens at 8 am (demo)"), { tone: has ? "neutral" : "success" });
      });
    }
  }

  // ── pricing shared by cart, checkout and orders ──
  const COUPONS = {
    SPROUT10: { min: 15000, label: t("10% 할인", "10% off"), off: (items) => Math.min(5000, Math.round(items * .1 / 10) * 10) },
    FREESHIP: { min: 0, label: t("배송비 무료", "Free delivery"), ship: true },
  };
  const quote = (lines, code) => {
    const ok = lines.filter((l) => cat[l.id].stock > 0);
    const items = ok.reduce((s, l) => s + cat[l.id].prices[l.size] * l.qty, 0);
    const cp = COUPONS[code], ship = items >= FREE || !items ? 0 : SHIP;
    const disc = cp?.ship ? ship : cp?.off ? cp.off(items) : 0;
    return { ok, items, ship, disc, total: items + ship - disc };
  };
  const minusSvg = '<svg class="ds-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>';
  const plusSvg = '<svg class="ds-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  const miniLine = (l, p = cat[l.id]) => `<li><span class="sp-co-art" aria-hidden="true">${p.art}</span><span><b>${esc(p.name)}</b><span class="ds-small ds-muted">${esc(p.units[l.size])} × ${l.qty}</span></span><span class="sp-co-price">${won(p.prices[l.size] * l.qty)}</span></li>`;

  // ── cart page ──
  const page = d.querySelector("[data-cart-page]");
  if (page) {
    const item = window.ex.takeDemo("add");
    if (item) add(item.id);
    const list = page.querySelector("[data-cart-list]"), full = page.querySelector("[data-cart-full]"), empty = page.querySelector("[data-cart-empty]");
    const outAlert = page.querySelector("[data-out-alert]"), go = page.querySelector("[data-to-checkout]");
    const totals = () => {
      const c = cart(), q = quote(c);
      page.querySelector("[data-sum-items]").textContent = won(q.items);
      page.querySelector("[data-sum-ship]").textContent = q.ship ? won(q.ship) : t("무료", "Free");
      page.querySelector("[data-sum-total]").textContent = won(q.total);
      const v = Math.min(1, q.items / FREE);
      page.querySelector("[data-free-bar]").style.setProperty("--value", v.toFixed(3));
      page.querySelector("[data-free-bar]").parentElement.setAttribute("aria-valuenow", Math.round(v * 100));
      page.querySelector("[data-free-msg]").textContent = q.items >= FREE ? t("무료 배송으로 받아요", "You've got free delivery") : t(`${won(FREE - q.items)}만 더 담으면 무료 배송이에요`, `Add ${won(FREE - q.items)} more for free delivery`);
      const nOut = c.length - q.ok.length;
      outAlert.hidden = !nOut;
      outAlert.querySelector("[data-out-title]").textContent = t(`품절된 상품이 ${nOut}개 있어요`, `${nOut} ${nOut === 1 ? "item has" : "items have"} sold out`);
      go.classList.toggle("is-off", !q.ok.length);
      go.setAttribute("aria-disabled", !q.ok.length);
      full.hidden = !c.length; empty.hidden = c.length > 0;
    };
    const row = (l) => {
      const p = cat[l.id], li = d.createElement("div"), out = !p.stock, max = maxOf(l.id);
      li.className = "sp-line-item" + (out ? " is-out" : ""); li.dataset.id = l.id; li.dataset.size = l.size;
      li.innerHTML = `<a class="sp-line-art" href="${p.url}" data-vt="${p.url}" tabindex="-1" aria-hidden="true">${p.art}</a>
        <div class="sp-line-info"><a href="${p.url}">${esc(p.name)}</a><span class="ds-small ds-muted">${esc(p.units[l.size])} · ${esc(p.farm)}</span>
          <div class="sp-line-ctl">${out ? `<span class="ds-badge ds-badge--danger">${t("오늘 품절", "Sold out today")}</span>` : `<div class="ex-step" data-min="1" data-max="${max}"><button class="ds-btn ds-btn--secondary ds-btn--icon ds-btn--sm" type="button" data-step="-1" aria-label="${t("빼기", "Decrease")}">${minusSvg}</button><input class="ds-input" type="number" inputmode="numeric" min="1" max="${max}" value="${Math.min(l.qty, max)}" aria-label="${t(`${esc(p.name)} 수량`, `${esc(p.name)} quantity`)}"><button class="ds-btn ds-btn--secondary ds-btn--icon ds-btn--sm" type="button" data-step="1" aria-label="${t("더하기", "Increase")}">${plusSvg}</button></div>`}</div></div>
        <div class="sp-line-price"><b data-line>${out ? "—" : won(p.prices[l.size] * l.qty)}</b><button class="ds-btn ds-btn--ghost ds-btn--sm" type="button" data-remove>${t("빼기", "Remove")}</button></div>`;
      const st = li.querySelector(".ex-step"); if (st) clampStep(st);
      return li;
    };
    const render = () => { list.replaceChildren(...cart().map(row)); totals(); };
    page.querySelector("[data-cart-loading]").hidden = true;
    render();
    list.addEventListener("input", (e) => {
      const li = e.target.closest(".sp-line-item"); if (!li) return;
      const c = cart(), l = c.find((x) => x.id === li.dataset.id && x.size === +li.dataset.size);
      if (!l) return;
      l.qty = Math.min(maxOf(l.id), Math.max(1, +e.target.value || 1));
      save(c);
      li.querySelector("[data-line]").textContent = won(cat[l.id].prices[l.size] * l.qty);
      totals();
    });
    list.addEventListener("click", (e) => {
      const b = e.target.closest("[data-remove]"); if (!b) return;
      const li = b.closest(".sp-line-item");
      save(cart().filter((x) => !(x.id === li.dataset.id && x.size === +li.dataset.size)));
      const name = cat[li.dataset.id].name;
      window.ds ? window.ds.dismiss(li) : li.remove();
      setTimeout(totals, cart().length ? 0 : 260);
      toast(t(`${eul(name)} 뺐어요`, `Removed ${name}`));
    });
    go.addEventListener("click", (e) => { if (go.getAttribute("aria-disabled") === "true") e.preventDefault(); });
    on(window, "storage", (e) => { if (e.key === KEY) render(); });
    let seen = "";
    on(window, "pagehide", () => { seen = JSON.stringify(cart()); });
    on(window, "pageshow", (e) => { if (e.persisted && JSON.stringify(cart()) !== seen) render(); });
  }

  // ── checkout ──
  const co = d.querySelector("[data-checkout]");
  if (co) {
    const form = co.querySelector("[data-co-form]"), field = co.querySelector("[data-coupon-field]");
    const input = co.querySelector("#coupon"), hint = co.querySelector("[data-coupon-hint]"), hintText = hint.textContent;
    const submit = co.querySelector("[data-co-submit]"), applyBtn = co.querySelector("[data-coupon-apply]");
    let code = "";
    const paint = () => {
      const q = quote(cart(), code);
      co.querySelector("[data-co-loading]").hidden = true;
      co.querySelector("[data-co-full]").hidden = !q.ok.length;
      co.querySelector("[data-co-empty]").hidden = q.ok.length > 0;
      if (!q.ok.length) return;
      co.querySelector("[data-co-items]").innerHTML = q.ok.map((l) => miniLine(l)).join("");
      co.querySelector("[data-co-count]").textContent = t(`${count(q.ok)}개`, `${count(q.ok)} items`);
      co.querySelector("[data-sum-items]").textContent = won(q.items);
      co.querySelector("[data-sum-ship]").textContent = q.ship ? won(q.ship) : t("무료", "Free");
      co.querySelector("[data-disc-row]").hidden = !q.disc;
      co.querySelector("[data-sum-disc]").textContent = "−" + won(q.disc);
      co.querySelector("[data-sum-total]").textContent = won(q.total);
      co.querySelector("[data-co-pay]").textContent = t(`${won(q.total)} 주문하기`, `Place order · ${won(q.total)}`);
    };
    const setHint = (msg, bad) => { hint.textContent = msg; field.classList.toggle("ex-field-bad", !!bad); input.setAttribute("aria-invalid", !!bad); };
    const clear = () => { code = ""; input.value = ""; input.readOnly = false; applyBtn.textContent = t("적용", "Apply"); setHint(hintText); paint(); };
    const apply = () => {
      if (code) return clear();
      const v = input.value.trim().toUpperCase(), cp = COUPONS[v], items = quote(cart()).items;
      if (!v) return setHint(t("쿠폰 번호를 넣어 주세요.", "Enter a coupon code."), true);
      if (!cp) return setHint(t("쓸 수 없는 쿠폰이에요. 번호를 다시 확인해 주세요.", "That code doesn't work. Check it and try again."), true);
      if (items < cp.min) return setHint(t(`${won(cp.min)} 이상 담으면 쓸 수 있어요. 지금 ${won(items)}이에요.`, `Works on orders over ${won(cp.min)}. You're at ${won(items)}.`), true);
      code = v; input.value = v; input.readOnly = true; applyBtn.textContent = t("빼기", "Remove");
      setHint(t(`${v} · ${cp.label} 적용했어요`, `${v} applied · ${cp.label}`));
      paint();
      toast(t("쿠폰을 적용했어요", "Coupon applied"), { tone: "success" });
    };
    applyBtn.addEventListener("click", apply);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); apply(); } });
    input.addEventListener("input", () => { if (field.classList.contains("ex-field-bad")) setHint(hintText); });
    form.addEventListener("change", (e) => {
      if (e.target.name === "pack") co.querySelector("[data-pack-hint]").textContent = e.target.value === "bag" ? t("다음 배송 때 문 앞에 두시면 보냉백을 가져가요.", "Leave the bag out on your next delivery and we'll take it back.") : t("종이 상자와 종이 테이프만 써요.", "Paper box and paper tape only.");
    });
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (submit.hasAttribute("aria-busy")) return;
      const c = cart(), q = quote(c, code);
      if (!q.ok.length) return paint();
      await busy(submit, 900);
      const f = new FormData(form), now = new Date(), p2 = (n) => String(n).padStart(2, "0");
      const id = `SP${String(now.getFullYear()).slice(2)}${p2(now.getMonth() + 1)}${p2(now.getDate())}-${Math.floor(1000 + Math.random() * 9000)}`;
      const order = { id, at: Date.now(), lines: q.ok, items: q.items, ship: q.ship, disc: q.disc, total: q.total, code, slot: f.get("slot"), drop: f.get("drop"), pack: f.get("pack"), pay: f.get("pay"), canceled: false };
      if (!store.set(ORDERS, [order, ...store.get(ORDERS, [])])) { toast(t("주문을 저장하지 못했어요. 다시 시도해 주세요.", "Couldn't save the order. Please try again."), { tone: "danger" }); return; }
      store.set(KEY, c.filter((l) => !cat[l.id].stock)); // sold-out lines stay for later
      location.assign(`orders.html#${id}`);
    });
    on(window, "storage", (e) => { if (e.key === KEY) paint(); });
    paint();
  }

  // ── orders ──
  const op = d.querySelector("[data-orders-page]");
  if (op) {
    const SLOT = { dawn: t("내일 새벽 5–7시", "Tomorrow, 5–7 am"), morning: t("내일 아침 7–10시", "Tomorrow, 7–10 am"), evening: t("내일 저녁 6–9시", "Tomorrow, 6–9 pm") };
    const DROP = { door: t("문 앞", "At the door"), guard: t("경비실", "With the concierge"), locker: t("택배함", "In the parcel locker") };
    const PAY = { sprout: t("새싹페이 (예시)", "Sprout Pay (demo)"), card: t("카드 (예시)", "Card (demo)"), bank: t("계좌이체 (예시)", "Bank transfer (demo)") };
    const orders = () => store.get(ORDERS, []);
    const stepOf = (o) => (o.canceled ? -1 : Math.min(3, Math.floor((Date.now() - o.at) / STEP_MS)));
    const when = (ts) => new Intl.DateTimeFormat(d.documentElement.lang, { month: "long", day: "numeric", hour: "numeric", minute: "2-digit" }).format(ts);
    const status = (o) => { const s = stepOf(o); return s < 0 ? ["danger", t("취소됨", "Canceled")] : s === 3 ? ["accent", t("도착", "Delivered")] : ["info", t("배송 준비 중", "In progress")]; };
    const sec = op.querySelector("[data-order]"), track = [...op.querySelectorAll("[data-od-track] li")];
    let cur = null, timer, lastSig = "";
    const list = () => {
      const all = orders(), sig = JSON.stringify([cur?.id, all.map((o) => [o.id, status(o)[1]])]);
      op.querySelector("[data-orders-loading]").hidden = true;
      op.querySelector("[data-orders-empty]").hidden = all.length > 0;
      if (sig === lastSig) return; // the 1 s tick only repaints when a status changes
      lastSig = sig;
      op.querySelector("[data-order-list]").innerHTML = all.map((o) => {
        const [tone, label] = status(o), first = cat[o.lines[0]?.id], n = o.lines.length - 1;
        return `<li><a class="sp-ol-item${cur?.id === o.id ? " is-cur" : ""}" href="#${o.id}"${cur?.id === o.id ? ' aria-current="true"' : ""}><span class="sp-co-art" aria-hidden="true">${first?.art || ""}</span><span class="sp-ol-main"><b>${esc(first?.name || "")}${n ? t(` 외 ${n}개`, ` + ${n} more`) : ""}</b><span class="ds-small ds-muted">${when(o.at)} · ${o.id}</span></span><span class="sp-ol-end"><span class="ds-badge ds-badge--${tone}">${label}</span><b>${won(o.total)}</b></span></a></li>`;
      }).join("");
    };
    const detail = () => {
      clearInterval(timer);
      const id = decodeURIComponent(location.hash.slice(1)), o = orders().find((x) => x.id === id);
      cur = o || null; sec.hidden = !o;
      if (!o) return list();
      const fresh = Date.now() - o.at < 15e3 && !o.canceled;
      op.querySelector("[data-od-done]").hidden = !fresh;
      op.querySelector("[data-od-no]").textContent = t(`주문번호 ${o.id}`, `Order ${o.id}`);
      op.querySelector("[data-od-title]").textContent = o.canceled ? t("취소한 주문", "Canceled order") : fresh ? t("주문이 들어갔어요", "Order placed") : t("주문 상세", "Order details");
      op.querySelector("[data-od-sub]").textContent = o.canceled ? when(o.at) : t(`${SLOT[o.slot]}, ${DROP[o.drop]}에 둘게요.`, `${SLOT[o.slot]}, left ${DROP[o.drop].toLowerCase()}.`);
      op.querySelector("[data-od-items]").innerHTML = o.lines.filter((l) => cat[l.id]).map((l) => miniLine(l)).join("");
      op.querySelector("[data-od-info]").innerHTML = [
        [t("받을 시간", "Window"), SLOT[o.slot]], [t("놓아 둘 곳", "Leave it"), DROP[o.drop]], [t("포장", "Packaging"), o.pack === "bag" ? t("다회용 보냉백", "Reusable cool bag") : t("종이 상자", "Paper box")],
        [t("결제", "Paid with"), PAY[o.pay]], [t("상품 금액", "Items"), won(o.items)], [t("배송비", "Delivery"), o.ship ? won(o.ship) : t("무료", "Free")],
        ...(o.disc ? [[t(`쿠폰 ${o.code}`, `Coupon ${o.code}`), "−" + won(o.disc)]] : []), [t("합계", "Total"), `<b>${won(o.total)}</b>`],
      ].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
      const tick = () => {
        const s = stepOf(o);
        op.querySelector("[data-od-canceled]").hidden = s >= 0;
        op.querySelector("[data-od-track]").hidden = s < 0;
        op.querySelector("[data-od-demo]").hidden = s < 0 || s === 3;
        track.forEach((li, i) => { li.classList.toggle("is-done", i <= s); i === s ? li.setAttribute("aria-current", "step") : li.removeAttribute("aria-current"); });
        op.querySelector("[data-cancel-open]").hidden = s !== 0; // only before the farm starts picking
        if (s === 3 || s < 0) clearInterval(timer);
        list();
      };
      tick();
      timer = setInterval(tick, 1000);
      if (fresh) scrollTo({ top: 0 });
    };
    op.querySelector("[data-reorder]").addEventListener("click", () => {
      if (!cur) return;
      const c = cart();
      let added = 0;
      cur.lines.forEach((l) => {
        if (!cat[l.id]?.stock) return;
        const line = c.find((x) => x.id === l.id && x.size === l.size);
        if (line) line.qty = Math.min(maxOf(l.id), line.qty + l.qty); else c.push({ ...l, qty: Math.min(maxOf(l.id), l.qty) });
        added++;
      });
      if (added) save(c);
      toast(added ? t("장바구니에 다시 담았어요", "Added to your cart again") : t("모두 품절이라 담지 못했어요", "Everything's sold out, so nothing was added"), { tone: added ? "success" : "danger" });
    });
    d.querySelector("[data-cancel]")?.addEventListener("click", () => {
      const all = orders(), o = cur && all.find((x) => x.id === cur.id);
      if (!o || stepOf(o) !== 0) { toast(t("이미 수확을 시작해서 취소할 수 없어요", "Picking has started, so it can't be canceled"), { tone: "danger" }); return; }
      o.canceled = true; store.set(ORDERS, all);
      detail();
      toast(t("주문을 취소했어요", "Order canceled"));
    });
    detail();
    on(window, "hashchange", () => { detail(); scrollTo({ top: 0, behavior: "smooth" }); });
    on(window, "storage", (e) => { if (e.key === ORDERS) detail(); });
    signal.addEventListener("abort", () => clearInterval(timer));
  }
});
