// The simulated clock runs for 30 seconds per route. Only transitions write to storage.
(() => {
  const key = "ikki-trails-v1";
  const duration = 30000;
  const mount = window.site?.mount || ((fn) => fn(new AbortController().signal));
  let memory;
  mount((signal) => {
    const phone = document.querySelector(".ph");
    if (!phone) return;
    const find = (selector) => phone.querySelector(selector);
    const tabs = [...phone.querySelectorAll(".ph-bar input")];
    const [home, , stats] = phone.querySelectorAll(".ph-screen");
    const rows = [...phone.querySelectorAll("button.ph-row")];
    const courses = new Map(rows.map(row => [row.dataset.id, row]));
    const toggle = find("[data-toggle]");
    const finish = find("[data-finish]");
    const status = find("[data-status]");
    const hint = find("[data-hint]");
    const greeting = home.querySelector("h3");
    const initial = [status.textContent, hint.textContent, greeting.textContent];
    const t = (ko, en) => document.documentElement.lang === "en" ? en : ko;
    const format = mins => Math.floor(mins / 60) + ":" + String(mins % 60).padStart(2, "0");
    const valid = item => item && courses.has(item.id) && Number.isFinite(item.ms) && item.ms >= 0 && item.ms <= duration;
    const empty = () => ({ id: rows[0].dataset.id, ms: 0, start: null, history: [] });
    let state;
    let timer;
    function warn() {
      find("[data-summary]").textContent = find("[data-storage]").textContent = t("저장 불가 · 브라우저 저장을 허용하세요", "Allow browser storage to save hikes");
    }
    function load() {
      try {
        const saved = JSON.parse(localStorage.getItem(key));
        if (saved && valid(saved) && (saved.start === null || Number.isFinite(saved.start)) &&
            Array.isArray(saved.history) && saved.history.every(r => valid(r) && Number.isFinite(new Date(r.date).getTime()))) return saved;
      } catch { warn(); return memory || empty(); }
      return empty();
    }
    function save() {
      memory = state;
      try { localStorage.setItem(key, JSON.stringify(state)); }
      catch { warn(); }
    }
    function elapsed() {
      const delta = state.start === null ? 0 : Math.max(0, Date.now() - state.start);
      return Math.min(duration, state.ms + delta);
    }
    function values(id, ms) {
      const { km, minutes, climb } = courses.get(id).dataset;
      const fraction = ms / duration;
      return [Math.round(km * 100 * fraction), Math.round(minutes * fraction), Math.round(climb * fraction)];
    }
    function numbers(panel, values) {
      panel.querySelectorAll(".ph-stats b").forEach((b, i) => { b.textContent = values[i].toLocaleString("en-US"); });
    }
    function history() {
      const list = find(".ph-history");
      list.replaceChildren();
      const totals = [0, 0, 0];
      const samples = ["bukhan", "gwanak", "namsan"].map(id => ({ id, ms: duration }));
      const records = [...state.history, ...samples];
      const maxDistance = records.reduce((max, r) => Math.max(max, values(r.id, r.ms)[0]), 1);
      for (const { id, ms, date } of records) {
        const metrics = values(id, ms);
        metrics.forEach((v, i) => { totals[i] += v; });
        const [distance, minutes, climb] = metrics;
        const row = document.createElement("div");
        row.className = "ph-row";
        const title = courses.get(id).querySelector(".ph-row-t").cloneNode(true);
        title.style.setProperty("--distance", distance / maxDistance);
        title.querySelector("small").textContent = distance / 100 + " km · " + format(minutes) + " · ↑" + climb + " m";
        const stamp = document.createElement("small");
        stamp.textContent = date ? new Date(date).toLocaleDateString(document.documentElement.lang, { month: "numeric", day: "numeric" }) : t("예시", "Sample");
        row.append(title, stamp);
        list.append(row);
      }
      find(".ph-big b").textContent = totals[0] / 100;
      numbers(stats, [list.childElementCount, format(totals[1]), totals[2]]);
    }
    function show(index, panel) {
      tabs[index].checked = true;
      panel.scrollTop = 0;
      panel.querySelector("h3").focus({ preventScroll: true });
    }
    const path = find(".ph-map path");
    const marker = find(".ph-map circle");
    const origin = path.getPointAtLength(0);
    function tick() {
      const ms = elapsed();
      const [distance, minutes, climb] = values(state.id, ms);
      numbers(home, [distance / 100, format(minutes), climb]);
      const point = path.getPointAtLength(path.getTotalLength() * ms / duration);
      marker.setAttribute("cx", point.x);
      marker.setAttribute("cy", point.y);
      greeting.textContent = Math.floor(100 * ms / duration) + "% · " + (ms === duration ? t("도착", "Arrived") :
        state.start === null ? t("일시정지", "Paused") : t("산행 중", "Hiking"));
      if (ms === duration) {
        clearInterval(timer);
        if (document.activeElement === toggle) finish.focus();
        toggle.hidden = true;
      }
    }
    function render() {
      clearInterval(timer);
      const course = courses.get(state.id);
      const active = state.start !== null || state.ms > 0;
      for (const row of rows) {
        row.disabled = active;
        row.setAttribute("aria-pressed", String(row === course));
      }
      hint.textContent = active ? t("홈에서 산행 종료 후 변경할 수 있어요", "Finish your hike on Home to switch") : initial[1];
      find("[data-name]").textContent = course.querySelector("b").textContent;
      find(".ph-card .ds-badge").replaceWith(course.querySelector(".ds-badge").cloneNode(true));
      toggle.hidden = false;
      finish.hidden = !active;
      if (active) {
        status.textContent = t("모의 산행 · 종료하면 기록 저장", "Simulation · Finish to save");
        toggle.textContent = state.start === null ? t("재개", "Resume") : t("일시정지", "Pause");
        tick();
        if (state.start !== null && !toggle.hidden) timer = setInterval(tick, 250);
      } else {
        status.textContent = initial[0];
        greeting.textContent = initial[2];
        toggle.textContent = t("출발", "Start");
        marker.setAttribute("cx", origin.x);
        marker.setAttribute("cy", origin.y);
        const { km, minutes, climb } = course.dataset;
        numbers(home, [km, format(minutes), climb]);
      }
    }
    for (const row of rows) row.onclick = () => {
      state.id = row.dataset.id;
      save();
      render();
      show(0, home);
    };
    toggle.onclick = () => {
      if (state.start === null) state.start = Date.now();
      else {
        state.ms = Math.max(1, elapsed());
        state.start = null;
      }
      save();
      render();
    };
    finish.onclick = () => {
      if (state.start === null && !state.ms) return;
      const ms = elapsed();
      state.history.unshift({ id: state.id, ms, date: Date.now() });
      state.ms = 0;
      state.start = null;
      save();
      render();
      history();
      show(2, stats);
    };
    function refresh() {
      state = load();
      render();
      history();
    }
    signal.addEventListener("abort", () => clearInterval(timer));
    addEventListener("pageshow", e => { if (e.persisted) refresh(); }, { signal });
    addEventListener("storage", e => { if (e.key === key) refresh(); }, { signal });
    find(".ph-actions").hidden = false;
    refresh();
  });
})();
