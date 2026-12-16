// Ripple Notes: notes live in localStorage only. List, search, tags, pin, preview, trash, share, export, keyboard shortcuts.
// The same file draws the read-only shared-note page (share.html#<id>).
window.ex.ready((signal) => {
  const d = document, { store, t, toast, esc } = window.ex, md = window.mgmd;
  const KEY = "ripple-notes-2";
  const on = (el, ev, fn) => el?.addEventListener(ev, fn, { signal });
  const now = Date.now(), H = 3600e3;
  const seed = () => [
    { id: "n1", pinned: true, shared: true, updated: now - .2 * H, title: t("12월 제품 회의", "December product sync"), body: t("참석: 서연, 도윤, 지민 #회의 #제품\n\n## 결정\n- 홈 화면은 **벤토 그리드**로 바꾸고 이번 주에 배포\n- 예시 사이트 세 곳을 별도 주소로 공개\n\n## 할 일\n- [x] 회의록 공유\n- [ ] 영어판 문구 검수 (서연)\n- [ ] 모바일 60fps 다시 측정 (도윤)\n\n> 다음 회의는 월요일 오전 10시", "Attendees: Seoyeon, Doyun, Jimin #meeting #product\n\n## Decisions\n- Ship the **bento** home page this week\n- Publish the three example sites at their own URLs\n\n## To-dos\n- [x] Share the minutes\n- [ ] Review the English copy (Seoyeon)\n- [ ] Re-measure 60fps on mobile (Doyun)\n\n> Next sync: Monday 10 am") },
    { id: "n2", pinned: false, updated: now - 3 * H, title: t("출시 체크리스트", "Launch checklist"), body: t("#출시 #제품\n\n- [x] CSS 15KB 이하 확인\n- [x] 명도 대비 AA\n- [ ] 404 페이지 문구\n- [ ] 소셜 미리보기 이미지\n- [ ] 공지 글 초안", "#launch #product\n\n- [x] CSS under 15 KB\n- [x] AA contrast\n- [ ] 404 page copy\n- [ ] Social preview image\n- [ ] Announcement draft") },
    { id: "n3", pinned: false, updated: now - 27 * H, title: t("채용 인터뷰 질문", "Interview questions"), body: t("#채용\n\n1. 최근에 성능 문제를 해결한 경험을 이야기해 주세요.\n2. 접근성 때문에 디자인을 바꾼 적이 있나요?\n3. 코드 리뷰에서 가장 자주 남기는 말은?", "#hiring\n\n1. Tell us about a performance problem you fixed recently.\n2. Have you ever changed a design for accessibility?\n3. What do you say most often in code review?") },
    { id: "n4", pinned: false, updated: now - 74 * H, title: t("읽을거리", "Reading list"), body: t("#읽기\n\n- 스크롤 기반 애니메이션 정리\n- `corner-shape` 제안서\n- `light-dark()` 실제로 써 보기", "#reading\n\n- Scroll-driven animations, explained\n- The `corner-shape` proposal\n- `light-dark()` in practice") },
    { id: "n5", pinned: false, trashed: now - 30 * H, updated: now - 120 * H, title: t("지난 분기 메모", "Last quarter's scratch"), body: t("이제 필요 없는 메모예요. #회의", "Not needed any more. #meeting") },
  ];
  const ago = (ts) => {
    const m = Math.round((Date.now() - ts) / 60e3);
    if (m < 1) return t("방금", "just now");
    if (m < 60) return t(`${m}분 전`, `${m} min ago`);
    const h = Math.round(m / 60);
    if (h < 24) return t(`${h}시간 전`, `${h} h ago`);
    return t(`${Math.round(h / 24)}일 전`, `${Math.round(h / 24)} d ago`);
  };
  const load = () => { const x = store.get(KEY, null); if (Array.isArray(x)) return x.filter((n) => n && n.id); const s = seed(); store.set(KEY, s); return s; };

  // ── shared-note page ──
  const sp = d.querySelector("[data-share-page]");
  if (sp) {
    const draw = () => {
      const id = decodeURIComponent(location.hash.slice(1)), n = load().find((x) => x.id === id);
      const ok = n && n.shared && !n.trashed;
      sp.querySelector("[data-sh-loading]").hidden = true;
      sp.querySelector("[data-sh-full]").hidden = sp.querySelector("[data-sh-cta]").hidden = !ok;
      sp.querySelector("[data-sh-error]").hidden = !!ok;
      if (!ok) {
        sp.querySelector("[data-sh-err-msg]").textContent = !id ? t("링크에 노트 주소가 빠져 있어요.", "The link is missing the note's address.")
          : !n ? t("노트가 지워졌거나 다른 브라우저에서 만든 노트예요.", "The note was deleted, or it was made in another browser.")
          : t("작성자가 공유를 껐어요. 다시 켜면 같은 링크로 볼 수 있어요.", "The writer turned sharing off. The same link works again once it's back on.");
        d.title = t("볼 수 없는 노트 · 물결 노트", "Note unavailable · Ripple Notes");
        return;
      }
      const r = md.render(n.body, { readonly: true }), tk = md.tasks(n.body);
      sp.querySelector("[data-sh-title]").textContent = n.title || t("제목 없음", "Untitled");
      sp.querySelector("[data-sh-meta]").textContent = [t(`${ago(n.updated)} 고침`, `Edited ${ago(n.updated)}`), t(`${n.body.replace(/\s/g, "").length.toLocaleString()}자`, `${n.body.trim().split(/\s+/).filter(Boolean).length} words`), tk.all ? t(`할 일 ${tk.done}/${tk.all}`, `${tk.done}/${tk.all} done`) : ""].filter(Boolean).join(" · ");
      sp.querySelector("[data-sh-tags]").innerHTML = md.tags(n.body).map((g) => `<span class="ds-badge">#${esc(g)}</span>`).join("");
      sp.querySelector("[data-sh-body]").innerHTML = r.html;
      sp.querySelectorAll("[data-sh-body] .mg-tag").forEach((b) => { b.disabled = true; });
      const toc = sp.querySelector("[data-sh-toc]");
      toc.hidden = r.heads.length < 2;
      toc.querySelector("[data-sh-toc-list]").innerHTML = r.heads.map((h) => `<a href="#${location.hash.slice(1)}" data-to="${h.id}" class="lv${h.level}">${esc(h.text)}</a>`).join("");
      d.title = `${n.title || t("제목 없음", "Untitled")} · ${t("물결 노트", "Ripple Notes")}`;
    };
    on(sp, "click", (e) => { const a = e.target.closest("[data-to]"); if (a) { e.preventDefault(); d.getElementById(a.dataset.to)?.scrollIntoView({ behavior: "smooth" }); } });
    on(window, "hashchange", draw);
    on(window, "storage", (e) => { if (e.key === KEY) draw(); });
    draw();
    return;
  }

  // ── the app ──
  const app = d.querySelector("[data-app]");
  if (!app) return;
  const $ = (s) => app.querySelector(s) || d.querySelector(s);
  const PIN = '<svg class="ds-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M15 3.5l5.5 5.5-2.5 1-3 3 .5 4-1.5 1.5-3.5-3.5L6 19.5l-1.5-1.5L9 13.5 5.5 10 7 8.5l4 .5 3-3z"/></svg>';
  const DAY = 864e5, KEEP_DAYS = 30;
  let notes = load();
  // trash keeps a note for 30 days, like the real thing
  notes = notes.filter((n) => !n.trashed || Date.now() - n.trashed < KEEP_DAYS * DAY);
  let q = "", flt = "all", tag = "", saveTimer, mode = "write";
  let cur = notes.find((n) => !n.trashed)?.id;
  const savedEl = $("[data-saved]");
  const persist = () => {
    const ok = store.set(KEY, notes);
    savedEl.classList.toggle("is-bad", !ok);
    if (!ok) savedEl.textContent = t("이 기기에 저장하지 못했어요. 저장 공간을 확인해 주세요.", "Couldn't save on this device. Check its storage.");
    return ok;
  };
  const find = (id) => notes.find((n) => n.id === id);
  const list = $("[data-list]"), title = $("[data-title]"), body = $("[data-body]"), preview = $("[data-preview]");

  const hl = (s) => { const e = esc(s); if (!q) return e; const i = s.toLowerCase().indexOf(q); return i < 0 ? e : esc(s.slice(0, i)) + "<mark>" + esc(s.slice(i, i + q.length)) + "</mark>" + esc(s.slice(i + q.length)); };
  const plain = (s) => s.replace(/^#{1,3}\s+/gm, "").replace(/^\s*[-*]\s+\[( |x|X)\]\s*/gm, "").replace(/(^|\s)#[\p{L}\p{N}_-]+/gu, "$1").replace(/[*`>]/g, "").replace(/\s+/g, " ").trim();
  const snippet = (n) => {
    const b = plain(n.body);
    if (!q) return b.slice(0, 90);
    const i = b.toLowerCase().indexOf(q);
    return i < 0 ? b.slice(0, 90) : (i > 20 ? "…" : "") + b.slice(Math.max(0, i - 20), i + 70);
  };
  const visible = () => notes
    .filter((n) => (flt === "trash" ? n.trashed : !n.trashed && (flt === "all" || n.pinned)))
    .filter((n) => !tag || md.tags(n.body).includes(tag))
    .filter((n) => !q || (n.title + " " + n.body).toLowerCase().includes(q))
    .sort((a, b) => (flt === "trash" ? b.trashed - a.trashed : (b.pinned - a.pinned) || (b.updated - a.updated)));
  const item = (n) => {
    const li = d.createElement("li");
    li.className = "mg-note"; li.dataset.id = n.id; li.tabIndex = 0; li.setAttribute("role", "option");
    li.setAttribute("aria-selected", n.id === cur);
    const tk = md.tasks(n.body), tg = md.tags(n.body).slice(0, 3);
    const left = n.trashed ? Math.max(1, KEEP_DAYS - Math.floor((Date.now() - n.trashed) / DAY)) : 0;
    li.innerHTML = `<b>${n.pinned && !n.trashed ? PIN : ""}${hl(n.title || t("제목 없음", "Untitled"))}${n.shared && !n.trashed ? `<i class="mg-shared" title="${t("공유 중", "Shared")}"></i>` : ""}</b><span>${hl(snippet(n)) || t("내용 없음", "No content")}</span>
      <small>${n.trashed ? t(`${left}일 뒤 완전히 지워져요`, `Gone for good in ${left} d`) : `<time>${ago(n.updated)}</time>`}${tk.all && !n.trashed ? `<em class="${tk.done === tk.all ? "is-done" : ""}">${tk.done}/${tk.all}</em>` : ""}${tg.map((g) => `<u>#${esc(g)}</u>`).join("")}</small>`;
    return li;
  };
  const renderTags = () => {
    const count = {};
    notes.filter((n) => !n.trashed).forEach((n) => md.tags(n.body).forEach((g) => { count[g] = (count[g] || 0) + 1; }));
    const all = Object.entries(count).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    if (tag && !count[tag]) tag = "";
    $("[data-tags]").innerHTML = all.length ? all.map(([g, c]) => `<button type="button" class="mg-tagbtn" data-tag="${esc(g)}" aria-pressed="${g === tag}">#${esc(g)}<span>${c}</span></button>`).join("")
      : `<p class="ds-small ds-muted">${t("본문에 #태그를 쓰면 여기에 모여요.", "Write a #tag in a note to see it here.")}</p>`;
    const tc = notes.filter((n) => n.trashed).length;
    $("[data-trash-count]").textContent = tc || "";
  };
  const renderList = () => {
    const v = visible();
    list.replaceChildren(...v.map(item));
    const empty = $("[data-list-empty]");
    empty.hidden = v.length > 0;
    $("[data-empty-msg]").textContent = q ? t(`‘${q}’와 맞는 노트가 없어요.`, `No notes match “${q}”.`)
      : flt === "trash" ? t("휴지통이 비어 있어요. 지운 노트는 30일 동안 여기에 있어요.", "The trash is empty. Deleted notes stay here for 30 days.")
      : flt === "pinned" ? t("고정한 노트가 없어요. 자주 여는 노트를 고정해 보세요.", "Nothing pinned yet. Pin the notes you open most.")
      : t("아직 노트가 없어요. N을 눌러 첫 노트를 써 보세요.", "No notes yet. Press N to write your first one.");
    $("[data-empty-ic]").innerHTML = (q ? $('[data-q]').previousElementSibling : flt === "trash" ? app.querySelector('input[value="trash"] + span .ds-icon') : app.querySelector('input[value="all"] + span .ds-icon'))?.outerHTML || "";
    $("[data-count]").textContent = t(`${v.length}개`, `${v.length}`);
    $("[data-list-title]").textContent = flt === "pinned" ? t("고정됨", "Pinned") : flt === "trash" ? t("휴지통", "Trash") : t("모든 노트", "All notes");
    $("[data-empty-trash]").hidden = flt !== "trash" || !v.length;
    const bar = $("[data-tagbar]");
    bar.hidden = !tag;
    $("[data-tagbar-label]").textContent = tag ? t(`#${tag} 태그만 보는 중`, `Showing #${tag} only`) : "";
    renderTags();
  };
  const counts = () => {
    const n = find(cur); if (!n) return;
    const tk = md.tasks(n.body);
    $("[data-words]").textContent = t(`${n.body.replace(/\s/g, "").length.toLocaleString()}자`, `${(n.body.trim().split(/\s+/).filter(Boolean).length).toLocaleString()} words`);
    $("[data-tasks]").textContent = tk.all ? t(`할 일 ${tk.done}/${tk.all}`, `${tk.done}/${tk.all} to-dos done`) : "";
    $("[data-edited]").textContent = t(`${ago(n.updated)} 고침`, `Edited ${ago(n.updated)}`);
  };
  const drawPreview = () => {
    const n = find(cur);
    preview.innerHTML = n ? md.render(n.body, { readonly: !!n.trashed }).html || `<p class="ds-muted">${t("내용 없음", "No content")}</p>` : "";
  };
  const setMode = (m) => {
    mode = m;
    const n = find(cur), view = m === "view" || !!n?.trashed;
    body.hidden = view; preview.hidden = !view;
    app.querySelector(`input[name="mode"][value="${view ? "view" : "write"}"]`).checked = true;
    if (view) drawPreview();
  };
  const open = (id, { focus } = {}) => {
    cur = id;
    const n = find(id);
    $("[data-ed-empty]").hidden = !!n;
    if (!n) { title.value = body.value = ""; preview.innerHTML = ""; return; }
    title.value = n.title; body.value = n.body;
    const trashed = !!n.trashed;
    title.readOnly = body.readOnly = trashed;
    $("[data-trashbar]").hidden = !trashed;
    $("[data-tools]").hidden = trashed;
    app.querySelector(".mg-mode").hidden = trashed;
    const pin = $("[data-pin]");
    pin.setAttribute("aria-pressed", !!n.pinned);
    pin.setAttribute("aria-label", n.pinned ? t("고정 풀기", "Unpin") : t("고정", "Pin"));
    pin.dataset.dsTip = n.pinned ? t("고정 풀기", "Unpin") : t("고정", "Pin");
    $("[data-share-open]").classList.toggle("is-on", !!n.shared);
    list.querySelectorAll(".mg-note").forEach((li) => li.setAttribute("aria-selected", li.dataset.id === id));
    if (!savedEl.classList.contains("is-bad")) { savedEl.textContent = ""; savedEl.classList.remove("is-on"); }
    setMode(mode);
    counts();
    if (focus && !trashed) (focus === "title" ? title : body).focus();
  };
  const show = (view) => { app.dataset.view = view; };
  const setFilter = (f) => { flt = f; app.querySelector(`input[name="flt"][value="${f}"]`).checked = true; };

  renderList(); open(cur);

  const newNote = (draft) => {
    const n = { id: "n" + Date.now().toString(36), pinned: false, updated: Date.now(), title: draft?.title ?? "", body: draft?.body ?? (tag ? `#${tag}\n\n` : "") };
    notes.unshift(n); persist();
    q = ""; $("[data-q]").value = ""; setFilter("all");
    renderList();
    list.querySelector(`[data-id="${n.id}"]`)?.classList.add("is-new");
    mode = "write";
    show("edit"); open(n.id, { focus: draft?.title ? "body" : "title" });
  };
  app.querySelectorAll("[data-new]").forEach((b) => on(b, "click", () => newNote()));
  const draft = window.ex.takeDemo("note");
  if (draft) newNote(draft);

  const edited = () => {
    const n = find(cur); if (!n || n.trashed) return;
    n.title = title.value; n.body = body.value; n.updated = Date.now();
    if (!savedEl.classList.contains("is-bad")) { savedEl.textContent = t("저장 중…", "Saving…"); savedEl.classList.remove("is-on"); }
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      saveTimer = 0;
      if (persist()) { savedEl.textContent = t("저장했어요", "Saved"); savedEl.classList.add("is-on"); }
      const li = list.querySelector(`[data-id="${cur}"]`);
      if (li) li.replaceWith(item(n));
      if (list.firstElementChild?.dataset.id !== cur && !n.pinned) renderList(); else renderTags();
      counts();
    }, 450);
  };
  on(title, "input", edited); on(body, "input", edited);
  on(title, "keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); body.focus(); body.setSelectionRange(0, 0); } });
  // Enter inside a list keeps the list going; Enter on an empty item ends it
  on(body, "keydown", (e) => {
    if (e.key !== "Enter" || e.shiftKey || e.isComposing) return;
    const v = body.value, s = body.selectionStart, ls = v.lastIndexOf("\n", s - 1) + 1, line = v.slice(ls, s);
    const m = /^(\s*)([-*] \[[ xX]\] |[-*] |(\d+)\. )(.*)$/.exec(line); if (!m) return;
    e.preventDefault();
    if (!m[4].trim()) { body.setRangeText("", ls, s, "end"); }
    else { const next = m[3] ? `${+m[3] + 1}. ` : m[2].replace(/\[[xX]\]/, "[ ]"); body.setRangeText("\n" + m[1] + next, s, body.selectionEnd, "end"); }
    edited();
  });

  on(list, "click", (e) => { const li = e.target.closest(".mg-note"); if (li) { open(li.dataset.id); show("edit"); } });
  on(list, "keydown", (e) => {
    const li = e.target.closest(".mg-note"); if (!li) return;
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(li.dataset.id, { focus: "body" }); show("edit"); }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); (e.key === "ArrowDown" ? li.nextElementSibling : li.previousElementSibling)?.focus(); }
  });
  on($("[data-back]"), "click", () => { show("list"); renderList(); });

  on($("[data-q]"), "input", (e) => { q = e.target.value.trim().toLowerCase(); renderList(); });
  on(app, "change", (e) => {
    if (e.target.name === "flt") {
      flt = e.target.value; renderList();
      const first = visible()[0];
      if (!find(cur) || !!find(cur).trashed !== (flt === "trash")) open(first?.id);
      show("list");
    } else if (e.target.name === "mode") setMode(e.target.value);
  });
  const pickTag = (g) => { tag = tag === g ? "" : g; if (flt === "trash") setFilter("all"); renderList(); show("list"); };
  on($("[data-tags]"), "click", (e) => { const b = e.target.closest("[data-tag]"); if (b) pickTag(b.dataset.tag); });
  on($("[data-tag-clear]"), "click", () => { tag = ""; renderList(); });

  // preview: tick a to-do, or jump to a tag
  on(preview, "change", (e) => {
    const c = e.target.closest("input[data-line]"), n = find(cur); if (!c || !n || n.trashed) return;
    body.value = md.toggle(body.value, +c.dataset.line);
    c.closest("li").classList.toggle("is-done", c.checked);
    edited();
  });
  on(preview, "click", (e) => { const b = e.target.closest(".mg-tag"); if (b) pickTag(b.dataset.tag); });

  on($("[data-pin]"), "click", () => {
    const n = find(cur); if (!n) return;
    n.pinned = !n.pinned; persist(); renderList(); open(cur);
    toast(n.pinned ? t("맨 위에 고정했어요", "Pinned to the top") : t("고정을 풀었어요", "Unpinned"), { timeout: 1800 });
  });

  // trash: soft delete first, then restore or delete for good
  const leave = (id, then) => {
    const li = list.querySelector(`[data-id="${id}"]`), i = visible().findIndex((n) => n.id === id);
    then();
    const v = visible(), next = v[Math.min(Math.max(i, 0), v.length - 1)];
    if (li && window.ds) { window.ds.dismiss(li); setTimeout(renderList, 320); } else renderList();
    open(next?.id); show("list");
  };
  on($("[data-trash]"), "click", () => {
    const n = find(cur); if (!n) return;
    leave(n.id, () => { n.trashed = Date.now(); n.pinned = false; n.shared = false; persist(); });
    toast(t("휴지통으로 옮겼어요. 30일 동안 되살릴 수 있어요.", "Moved to trash. You can restore it for 30 days."), { timeout: 3500 });
  });
  on($("[data-restore]"), "click", () => {
    const n = find(cur); if (!n) return;
    leave(n.id, () => { delete n.trashed; n.updated = Date.now(); persist(); });
    toast(t(`‘${n.title || "제목 없음"}’을 되살렸어요`, `Restored “${n.title || "Untitled"}”`), { tone: "success" });
  });
  let delMode = "one";
  const delDlg = d.getElementById("del-dlg");
  on($("[data-forever]"), "click", () => {
    delMode = "one"; const n = find(cur);
    d.querySelector("[data-del-title]").textContent = t("완전히 지울까요?", "Delete forever?");
    d.querySelector("[data-del-name]").textContent = n ? t(`‘${n.title || "제목 없음"}’ 노트를 지우면 되돌릴 수 없어요.`, `“${n.title || "Untitled"}” will be gone for good.`) : "";
  });
  on($("[data-empty-trash]"), "click", () => {
    delMode = "all"; const c = notes.filter((n) => n.trashed).length;
    d.querySelector("[data-del-title]").textContent = t("휴지통을 비울까요?", "Empty the trash?");
    d.querySelector("[data-del-name]").textContent = t(`노트 ${c}개가 완전히 지워지고 되돌릴 수 없어요.`, `${c} ${c === 1 ? "note" : "notes"} will be gone for good.`);
    delDlg.showModal();
  });
  on(d.querySelector("[data-del]"), "click", () => {
    if (delMode === "all") {
      const c = notes.filter((n) => n.trashed).length;
      notes = notes.filter((n) => !n.trashed); persist(); renderList(); open(undefined);
      toast(t(`노트 ${c}개를 완전히 지웠어요`, `Deleted ${c} for good`));
    } else {
      const id = cur;
      leave(id, () => { notes = notes.filter((n) => n.id !== id); persist(); });
      toast(t("노트를 완전히 지웠어요", "Note deleted for good"));
    }
  });

  // share: a read-only link to share.html#<id>
  const shareOn = d.querySelector("[data-share-on]"), shareUrl = d.querySelector("[data-share-url]"), shareView = d.querySelector("[data-share-view]");
  const shareBase = shareView.getAttribute("href").split("#")[0];
  const paintShare = () => {
    const n = find(cur); if (!n) return;
    shareOn.checked = !!n.shared;
    const url = new URL(`${shareBase}#${n.id}`, location.href).href;
    shareUrl.value = n.shared ? url : t("공유를 켜면 링크가 생겨요", "Turn sharing on to get a link");
    shareUrl.disabled = d.querySelector("[data-share-copy]").disabled = !n.shared;
    shareView.href = `${shareBase}#${n.id}`;
    shareView.classList.toggle("is-off", !n.shared); shareView.toggleAttribute("aria-disabled", !n.shared);
    $("[data-share-open]").classList.toggle("is-on", !!n.shared);
  };
  on($("[data-share-open]"), "click", paintShare);
  on(shareOn, "change", () => {
    const n = find(cur); if (!n) return;
    n.shared = shareOn.checked; persist(); paintShare();
    const li = list.querySelector(`[data-id="${cur}"]`); if (li) li.replaceWith(item(n));
    toast(n.shared ? t("링크가 있는 누구나 읽을 수 있어요", "Anyone with the link can read it") : t("공유를 껐어요. 이전 링크는 더 이상 열리지 않아요.", "Sharing is off. The old link no longer opens."), { timeout: 2600 });
  });
  on(d.querySelector("[data-share-copy]"), "click", async () => {
    try { await navigator.clipboard.writeText(shareUrl.value); toast(t("링크를 복사했어요", "Link copied"), { tone: "success" }); }
    catch { shareUrl.select(); toast(t("링크를 복사하지 못했어요. 선택된 링크를 직접 복사해 주세요.", "Couldn't copy. Select the link and copy it yourself."), { tone: "danger" }); }
  });
  on(shareView, "click", (e) => { if (shareView.hasAttribute("aria-disabled")) e.preventDefault(); });

  // export: a .md file made in the browser
  on($("[data-export]"), "click", () => {
    const n = find(cur); if (!n) return;
    const name = (n.title || t("제목 없음", "Untitled")).replace(/[\\/:*?"<>|]+/g, " ").trim().slice(0, 60) || "note";
    const a = d.createElement("a");
    a.href = URL.createObjectURL(new Blob([`# ${n.title || ""}\n\n${n.body}\n`], { type: "text/markdown;charset=utf-8" }));
    a.download = `${name}.md`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1e3);
    toast(t(`‘${name}.md’로 내보냈어요`, `Exported “${name}.md”`), { tone: "success" });
  });

  // offline: keep writing, say so
  const offline = d.querySelector("[data-offline]");
  const net = () => { offline.hidden = navigator.onLine; };
  on(window, "online", () => { net(); toast(t("다시 연결됐어요", "Back online"), { tone: "success", timeout: 1800 }); });
  on(window, "offline", net);
  net();

  on(d, "keydown", (e) => {
    const typing = e.target.closest("input, textarea, [contenteditable]");
    if (e.key === "/" && !typing) { e.preventDefault(); $("[data-q]").focus(); }
    else if ((e.key === "n" || e.key === "N") && !typing && !e.metaKey && !e.ctrlKey && !e.altKey && !d.querySelector("dialog[open]")) { e.preventDefault(); newNote(); }
    else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "e" && !find(cur)?.trashed) { e.preventDefault(); setMode(mode === "view" ? "write" : "view"); }
    else if (e.key === "Escape" && e.target === $("[data-q]") && q) { e.target.value = ""; q = ""; renderList(); }
  });
  const tick = setInterval(() => { counts(); list.querySelectorAll(".mg-note time").forEach((tm) => { const n = find(tm.closest(".mg-note").dataset.id); if (n) tm.textContent = ago(n.updated); }); }, 60e3);
  on(window, "storage", (e) => { if (e.key === KEY) { notes = load(); renderList(); open(find(cur) ? cur : visible()[0]?.id); } });
  // the language changed in place: save a pending edit now, the page starts again from what is saved
  signal.addEventListener("abort", () => { clearInterval(tick); if (saveTimer) { clearTimeout(saveTimer); persist(); } });
});
