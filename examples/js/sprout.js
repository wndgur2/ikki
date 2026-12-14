// Sprout Market: cutoff countdown, cart (localStorage only), filters, product options, cart page, weekly box.
window.ex.ready((signal) => {
  const d = document, { won, store, t, toast, eul } = window.ex;
  const KEY = "sprout-cart";
  const cat = JSON.parse(d.getElementById("catalog")?.textContent || "{}");
  const cart = () => store.get(KEY, []);
  const save = (c) => { store.set(KEY, c); paintCount(true); };
  const count = (c = cart()) => c.reduce((n, l) => n + l.qty, 0);

  const badge = d.querySelector("[data-cart-count]");
  const paintCount = (bump) => {
    if (!badge) return;
    const n = count();
    badge.textContent = n > 99 ? "99+" : n;
    badge.hidden = n === 0;
    badge.closest("a")?.setAttribute("aria-label", t(`장바구니, ${n}개`, `Cart, ${n} items`));
    if (bump && n) { badge.classList.remove("is-bump"); void badge.offsetWidth; badge.classList.add("is-bump"); }
  };
  paintCount(false);
  addEventListener("pageshow", (e) => e.persisted && paintCount(false), { signal });

  const add = (id, size = 0, qty = 1) => {
    const c = cart();
    const line = c.find((l) => l.id === id && l.size === size);
    if (line) line.qty = Math.min(20, line.qty + qty); else c.push({ id, size, qty });
    save(c);
    const p = cat[id];
    if (p) toast(t(`${eul(`${p.name} ${p.units[size]}`)} 담았어요`, `Added ${p.name} (${p.units[size]})`), { tone: "success" });
  };

  // cutoff countdown to 23:00 today (or tomorrow if it has passed)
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

  d.addEventListener("click", (e) => {
    const a = e.target.closest("[data-add]");
    if (a) { add(a.dataset.add, +a.dataset.size || 0); return; }
    const pd = e.target.closest("[data-add-pd], [data-buy-now]");
    if (pd) {
      const id = pd.dataset.addPd || pd.dataset.buyNow;
      const size = +(d.querySelector('input[name="size"]:checked')?.value || 0);
      const qty = +(d.getElementById("qty")?.value || 1);
      add(id, size, qty);
    }
  }, { signal });

  // home: search + category, with a "nothing found" line
  const search = d.querySelector("[data-search]");
  const today = d.querySelector(".sp-today");
  if (today) {
    const cards = [...today.querySelectorAll(".sp-card")], empty = today.querySelector("[data-empty]");
    const run = () => {
      const q = (search?.value || "").trim().toLowerCase();
      const c = today.querySelector('input[name="cat"]:checked')?.value || "all";
      let shown = 0;
      cards.forEach((el) => {
        const hit = !q || el.dataset.name.toLowerCase().includes(q);
        el.hidden = !hit;
        if (hit && (c === "all" || el.dataset.cat === c)) shown++;
      });
      empty.hidden = shown > 0;
    };
    search?.addEventListener("input", () => { run(); if (search.value && today.getBoundingClientRect().top > innerHeight * .6) today.scrollIntoView({ behavior: "smooth" }); });
    today.addEventListener("change", run);
  }

  // weekly box total
  const box = d.querySelector(".sp-box-form");
  if (box) {
    const out = box.querySelector("[data-box-total]");
    const run = () => { out.textContent = won(+box.querySelector('input[name="size"]:checked').value * +box.querySelector('input[name="freq"]:checked').value); };
    box.addEventListener("change", run); run();
  }

  // product page: line total follows size and quantity
  const pdp = d.querySelector("[data-product]");
  if (pdp) {
    const out = pdp.querySelector("[data-line-total]");
    const run = () => { out.textContent = won(+pdp.querySelector('input[name="size"]:checked').dataset.price * (+d.getElementById("qty").value || 1)); };
    pdp.addEventListener("input", run); pdp.addEventListener("change", run); run();
  }

  // cart page
  const page = d.querySelector("[data-cart-page]");
  if (page) {
    const FREE = 30000, SHIP = 3000;
    const list = page.querySelector("[data-cart-list]"), full = page.querySelector("[data-cart-full]");
    const empty = page.querySelector("[data-cart-empty]"), done = page.querySelector("[data-cart-done]");
    const totals = () => {
      const c = cart().filter((l) => cat[l.id]);
      const items = c.reduce((s, l) => s + cat[l.id].prices[l.size] * l.qty, 0);
      const ship = items >= FREE || !items ? 0 : SHIP;
      page.querySelector("[data-sum-items]").textContent = won(items);
      page.querySelector("[data-sum-ship]").textContent = ship ? won(ship) : t("무료", "Free");
      page.querySelector("[data-sum-total]").textContent = won(items + ship);
      page.querySelector("[data-free-bar]").style.setProperty("--value", Math.min(1, items / FREE).toFixed(3));
      page.querySelector("[data-free-bar]").parentElement.setAttribute("aria-valuenow", Math.round(Math.min(1, items / FREE) * 100));
      page.querySelector("[data-free-msg]").textContent = items >= FREE ? t("무료 배송으로 받아요", "You've got free delivery") : t(`${won(FREE - items)}만 더 담으면 무료 배송이에요`, `Add ${won(FREE - items)} more for free delivery`);
      const dlg = d.querySelector("[data-order-summary]");
      if (dlg) dlg.textContent = t(`상품 ${count(c)}개, 합계 ${won(items + ship)}. 내일 아침 7시 전에 도착해요.`, `${count(c)} items, ${won(items + ship)} in total. Arrives before 7 am tomorrow.`);
      const has = c.length > 0;
      full.hidden = !has; empty.hidden = has || !done.hidden;
    };
    const row = (l) => {
      const p = cat[l.id], li = d.createElement("div");
      li.className = "sp-line-item"; li.dataset.id = l.id; li.dataset.size = l.size;
      li.innerHTML = `<a class="sp-line-art" href="${p.url}" data-vt="${p.url}" tabindex="-1" aria-hidden="true">${p.art}</a>
        <div class="sp-line-info"><a href="${p.url}">${p.name}</a><span class="ds-small ds-muted">${p.units[l.size]} · ${p.farm}</span>
          <div class="sp-line-ctl"><div class="ex-step" data-min="1" data-max="20"><button class="ds-btn ds-btn--secondary ds-btn--icon ds-btn--sm" type="button" data-step="-1" aria-label="${t("빼기", "Decrease")}"><svg class="ds-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg></button><input class="ds-input" type="number" inputmode="numeric" min="1" max="20" value="${l.qty}" aria-label="${t(`${p.name} 수량`, `${p.name} quantity`)}"><button class="ds-btn ds-btn--secondary ds-btn--icon ds-btn--sm" type="button" data-step="1" aria-label="${t("더하기", "Increase")}"><svg class="ds-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div></div></div>
        <div class="sp-line-price"><b data-line>${won(p.prices[l.size] * l.qty)}</b><button class="ds-btn ds-btn--ghost ds-btn--sm" type="button" data-remove>${t("빼기", "Remove")}</button></div>`;
      window.ex.clampStep(li.querySelector(".ex-step"));
      return li;
    };
    cart().filter((l) => cat[l.id]).forEach((l) => list.append(row(l)));
    totals();
    list.addEventListener("input", (e) => {
      const li = e.target.closest(".sp-line-item"); if (!li) return;
      const c = cart(), l = c.find((x) => x.id === li.dataset.id && x.size === +li.dataset.size);
      if (!l) return;
      l.qty = Math.min(20, Math.max(1, +e.target.value || 1));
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
    d.querySelector("[data-place-order]")?.addEventListener("click", () => {
      save([]); full.hidden = true; empty.hidden = true; done.hidden = false;
      done.querySelector(".ex-done").style.animation = "none"; void done.offsetWidth; done.querySelector(".ex-done").style.animation = "";
      scrollTo({ top: 0, behavior: "smooth" });
    });
    addEventListener("storage", (e) => { if (e.key === KEY) location.reload(); }, { signal });
    let seen = "";
    addEventListener("pagehide", () => { seen = JSON.stringify(cart()); }, { signal });
    addEventListener("pageshow", (e) => { if (e.persisted && JSON.stringify(cart()) !== seen) location.reload(); }, { signal });
  }
});
