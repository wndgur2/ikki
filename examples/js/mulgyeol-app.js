// Ripple Notes app: notes live in localStorage only. List, search, pin, autosave, delete, keyboard shortcuts.
window.ex.ready((signal) => {
  const d = document, { store, t, toast } = window.ex;
  const KEY = "ripple-notes";
  const app = d.querySelector("[data-app]");
  const $ = (s) => app.querySelector(s) || d.querySelector(s);
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const PIN = '<svg class="ds-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M15 3.5l5.5 5.5-2.5 1-3 3 .5 4-1.5 1.5-3.5-3.5L6 19.5l-1.5-1.5L9 13.5 5.5 10 7 8.5l4 .5 3-3z"/></svg>';
  const now = Date.now(), H = 3600e3;
  const seed = () => [
    { id: "n1", pinned: true, updated: now - .2 * H, title: t("12월 제품 회의", "December product sync"), body: t("참석: 서연, 도윤, 지민\n\n결정\n- 홈 화면은 벤토 그리드로 바꾸고 이번 주에 배포\n- 예시 사이트 세 곳을 별도 주소로 공개\n\n할 일\n- 영어판 문구 검수 (서연)\n- 모바일 60fps 다시 측정 (도윤)\n- 다음 회의: 월요일 오전 10시", "Attendees: Seoyeon, Doyun, Jimin\n\nDecisions\n- Ship the bento home page this week\n- Publish the three example sites at their own URLs\n\nTo-dos\n- Review the English copy (Seoyeon)\n- Re-measure 60fps on mobile (Doyun)\n- Next sync: Monday 10 am") },
    { id: "n2", pinned: false, updated: now - 3 * H, title: t("출시 체크리스트", "Launch checklist"), body: t("- [x] CSS 15KB 이하 확인\n- [x] 명도 대비 AA\n- [ ] 404 페이지 문구\n- [ ] 소셜 미리보기 이미지\n- [ ] 공지 글 초안", "- [x] CSS under 15 KB\n- [x] AA contrast\n- [ ] 404 page copy\n- [ ] Social preview image\n- [ ] Announcement draft") },
    { id: "n3", pinned: false, updated: now - 27 * H, title: t("채용 인터뷰 질문", "Interview questions"), body: t("1. 최근에 성능 문제를 해결한 경험을 이야기해 주세요.\n2. 접근성 때문에 디자인을 바꾼 적이 있나요?\n3. 코드 리뷰에서 가장 자주 남기는 말은?", "1. Tell us about a performance problem you fixed recently.\n2. Have you ever changed a design for accessibility?\n3. What do you say most often in code review?") },
    { id: "n4", pinned: false, updated: now - 74 * H, title: t("읽을거리", "Reading list"), body: t("- 스크롤 기반 애니메이션 정리\n- corner-shape 제안서\n- light-dark() 실제로 써 보기", "- Scroll-driven animations, explained\n- The corner-shape proposal\n- light-dark() in practice") },
  ];
  let notes = store.get(KEY, null) || seed();
  let cur = notes[0]?.id, q = "", flt = "all", saveTimer;
  const persist = () => store.set(KEY, notes);
  const find = (id) => notes.find((n) => n.id === id);

  const list = $("[data-list]"), title = $("[data-title]"), body = $("[data-body]");
  const ago = (ts) => {
    const m = Math.round((Date.now() - ts) / 60e3);
    if (m < 1) return t("방금", "just now");
    if (m < 60) return t(`${m}분 전`, `${m} min ago`);
    const h = Math.round(m / 60);
    if (h < 24) return t(`${h}시간 전`, `${h} h ago`);
    return t(`${Math.round(h / 24)}일 전`, `${Math.round(h / 24)} d ago`);
  };
  const hl = (s) => { const e = esc(s); if (!q) return e; const i = s.toLowerCase().indexOf(q); return i < 0 ? e : esc(s.slice(0, i)) + "<mark>" + esc(s.slice(i, i + q.length)) + "</mark>" + esc(s.slice(i + q.length)); };
  const snippet = (n) => {
    const b = n.body.replace(/\s+/g, " ").trim();
    if (!q) return b.slice(0, 90);
    const i = b.toLowerCase().indexOf(q);
    return i < 0 ? b.slice(0, 90) : (i > 20 ? "…" : "") + b.slice(Math.max(0, i - 20), i + 70);
  };
  const visible = () => notes
    .filter((n) => (flt === "all" || n.pinned) && (!q || (n.title + " " + n.body).toLowerCase().includes(q)))
    .sort((a, b) => (b.pinned - a.pinned) || (b.updated - a.updated));
  const item = (n) => {
    const li = d.createElement("li");
    li.className = "mg-note"; li.dataset.id = n.id; li.tabIndex = 0; li.setAttribute("role", "option");
    li.setAttribute("aria-selected", n.id === cur);
    li.innerHTML = `<b>${n.pinned ? PIN : ""}${hl(n.title || t("제목 없음", "Untitled"))}</b><span>${hl(snippet(n)) || t("내용 없음", "No content")}</span><time>${ago(n.updated)}</time>`;
    return li;
  };
  const renderList = () => {
    const v = visible();
    list.replaceChildren(...v.map(item));
    $("[data-list-empty]").hidden = v.length > 0;
    $("[data-count]").textContent = t(`${v.length}개`, `${v.length}`);
    $("[data-list-title]").textContent = flt === "pinned" ? t("고정됨", "Pinned") : t("모든 노트", "All notes");
  };
  const counts = () => {
    const n = find(cur); if (!n) return;
    const chars = n.body.replace(/\s/g, "").length;
    $("[data-words]").textContent = t(`${chars.toLocaleString()}자`, `${(n.body.trim().split(/\s+/).filter(Boolean).length).toLocaleString()} words`);
    $("[data-edited]").textContent = t(`${ago(n.updated)} 고침`, `Edited ${ago(n.updated)}`);
  };
  const open = (id, { focus } = {}) => {
    cur = id;
    const n = find(id);
    $("[data-ed-empty]").hidden = !!n;
    if (!n) { title.value = body.value = ""; return; }
    title.value = n.title; body.value = n.body;
    const pin = $("[data-pin]");
    pin.setAttribute("aria-pressed", n.pinned);
    pin.setAttribute("aria-label", n.pinned ? t("고정 풀기", "Unpin") : t("고정", "Pin"));
    pin.dataset.dsTip = n.pinned ? t("고정 풀기", "Unpin") : t("고정", "Pin");
    list.querySelectorAll(".mg-note").forEach((li) => li.setAttribute("aria-selected", li.dataset.id === id));
    $("[data-saved]").textContent = ""; $("[data-saved]").classList.remove("is-on");
    counts();
    if (focus) (focus === "title" ? title : body).focus();
  };
  const show = (view) => { app.dataset.view = view; };

  renderList(); open(cur);

  const newNote = () => {
    const n = { id: "n" + Date.now().toString(36), pinned: false, updated: Date.now(), title: "", body: "" };
    notes.unshift(n); persist();
    q = ""; $("[data-q]").value = ""; flt = "all"; app.querySelector('input[name="flt"][value="all"]').checked = true;
    renderList();
    const li = list.querySelector(`[data-id="${n.id}"]`);
    li?.classList.add("is-new");
    open(n.id, { focus: "title" }); show("edit");
  };
  d.querySelectorAll("[data-new]").forEach((b) => b.addEventListener("click", newNote));

  const edited = () => {
    const n = find(cur); if (!n) return;
    n.title = title.value; n.body = body.value; n.updated = Date.now();
    const s = $("[data-saved]"); s.textContent = t("저장 중…", "Saving…"); s.classList.remove("is-on");
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      persist(); s.textContent = t("저장했어요", "Saved"); s.classList.add("is-on");
      const li = list.querySelector(`[data-id="${cur}"]`);
      if (li) li.replaceWith(item(n));
      if (list.firstElementChild?.dataset.id !== cur && !n.pinned) renderList();
      counts();
    }, 450);
  };
  title.addEventListener("input", edited); body.addEventListener("input", edited);
  title.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); body.focus(); body.setSelectionRange(0, 0); } });

  list.addEventListener("click", (e) => { const li = e.target.closest(".mg-note"); if (li) { open(li.dataset.id); show("edit"); } });
  list.addEventListener("keydown", (e) => {
    const li = e.target.closest(".mg-note"); if (!li) return;
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(li.dataset.id, { focus: "body" }); show("edit"); }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); (e.key === "ArrowDown" ? li.nextElementSibling : li.previousElementSibling)?.focus(); }
  });
  $("[data-back]").addEventListener("click", () => { show("list"); renderList(); });

  $("[data-q]").addEventListener("input", (e) => { q = e.target.value.trim().toLowerCase(); renderList(); });
  app.addEventListener("change", (e) => { if (e.target.name === "flt") { flt = e.target.value; renderList(); } });

  $("[data-pin]").addEventListener("click", () => {
    const n = find(cur); if (!n) return;
    n.pinned = !n.pinned; persist(); renderList(); open(cur);
    toast(n.pinned ? t("맨 위에 고정했어요", "Pinned to the top") : t("고정을 풀었어요", "Unpinned"), { timeout: 1800 });
  });

  d.querySelector('[commandfor="del-dlg"][command="show-modal"]').addEventListener("click", () => {
    const n = find(cur);
    d.querySelector("[data-del-name]").textContent = n ? t(`‘${n.title || "제목 없음"}’ 노트를 지우면 되돌릴 수 없어요.`, `“${n.title || "Untitled"}” will be gone for good.`) : "";
  });
  d.querySelector("[data-del]").addEventListener("click", () => {
    const i = visible().findIndex((n) => n.id === cur);
    const li = list.querySelector(`[data-id="${cur}"]`);
    notes = notes.filter((n) => n.id !== cur); persist();
    const next = visible()[Math.min(i, visible().length - 1)];
    if (li && window.ds) { window.ds.dismiss(li); setTimeout(renderList, 320); } else renderList();
    open(next?.id); show("list");
    toast(t("노트를 지웠어요", "Note deleted"));
  });

  d.addEventListener("keydown", (e) => {
    const typing = e.target.closest("input, textarea, [contenteditable]");
    if (e.key === "/" && !typing) { e.preventDefault(); $("[data-q]").focus(); }
    else if ((e.key === "n" || e.key === "N") && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); newNote(); }
    else if (e.key === "Escape" && e.target === $("[data-q]") && q) { e.target.value = ""; q = ""; renderList(); }
  }, { signal });
  const tick = setInterval(() => { counts(); list.querySelectorAll(".mg-note time").forEach((tm) => { const n = find(tm.parentElement.dataset.id); if (n) tm.textContent = ago(n.updated); }); }, 60e3);
  addEventListener("storage", (e) => { if (e.key === KEY) { notes = store.get(KEY, []); renderList(); open(find(cur) ? cur : notes[0]?.id); } }, { signal });
  // the language changed in place: save a pending edit now, the page starts again from what is saved
  signal.addEventListener("abort", () => { clearInterval(tick); if (saveTimer) { clearTimeout(saveTimer); persist(); } });
});
