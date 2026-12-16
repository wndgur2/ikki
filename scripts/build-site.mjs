// Generates the system's own pages in Korean (root) and English (/en): home (bento) and docs.
// Numbers come from docs/perf.json and src/tokens.css so the pages never drift from what was measured.
// Usage: node scripts/build-site.mjs
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { svg as I, icons } from "./icons.mjs";
import { showcase } from "./bento-showcase.mjs";
import { LOCALES, makeT, href, outFile, head, siteHeader, siteFooter } from "./i18n.mjs";

const tok = readFileSync("src/tokens.css", "utf8");
const hex = (n) => { const m = tok.match(new RegExp(`--ds-${n}:\\s*light-dark\\((#[0-9a-f]{6}),\\s*(#[0-9a-f]{6})\\)`, "i")); return m ? [m[1].toUpperCase(), m[2].toUpperCase()] : ["", ""]; };
const perf = JSON.parse(readFileSync("docs/perf.json", "utf8"));
const kb = (f) => (perf.size[f].gzip / 1024).toFixed(1);
const CSS_KB = kb("dist/ds.min.css"), JS_KB = kb("dist/ds.js");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const GH = "https://github.com/wndgur2/ikki";
const write = (loc, path, html) => { const f = outFile(loc, path); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, html); return f; };

// ── shared bits (localized) ──────────────────────────────
const parts = (loc) => {
  const t = makeT(loc);
  const close = t("닫기", "Dismiss");
  return {
    t,
    buttons: () => `<div class="ds-row">
  <button class="ds-btn ds-btn--primary">${I("check")}${t("저장", "Save")}</button>
  <button class="ds-btn ds-btn--soft">${I("plus")}${t("초대", "Invite")}</button>
  <button class="ds-btn ds-btn--secondary">${t("취소", "Cancel")}</button>
  <button class="ds-btn ds-btn--ghost">${t("더 보기", "More")}${I("chevron-right")}</button>
</div>`,
    toggles: (p) => `<div>
  <label class="ds-toggle-row" for="${p}-a"><span>${t("푸시하면 바로 배포", "Deploy on push")}</span><input class="ds-switch" type="checkbox" role="switch" id="${p}-a" checked></label>
  <label class="ds-toggle-row" for="${p}-b"><span>${t("실패하면 알려 주기", "Notify me on failure")}</span><input class="ds-switch" type="checkbox" role="switch" id="${p}-b"></label>
</div>`,
    tabs: (p) => `<div class="ds-tabs">
  <div class="ds-seg" role="radiogroup" aria-label="${t("프로젝트 보기", "Project view")}">
    <label><input type="radio" name="${p}" checked><span>${I("home")}${t("개요", "Overview")}</span></label>
    <label><input type="radio" name="${p}"><span>${I("bell")}${t("활동", "Activity")}</span></label>
    <label><input type="radio" name="${p}"><span>${I("settings")}${t("설정", "Settings")}</span></label>
  </div>
  <div class="ds-panels">
    <p class="ds-muted">${t("이번 주에는 12번 모두 배포에 성공했어요. 빌드에는 평균 41초가 걸렸어요.", "12 deploys this week, none failed. Builds took 41 seconds on average.")}</p>
    <p class="ds-muted">${t("지민 님이 3분 전에 main에 푸시했어요. 미리보기가 준비됐어요.", "Jimin pushed to main 3 minutes ago. The preview is ready.")}</p>
    <p class="ds-muted">${t("서울 리전에 자동으로 배포해요.", "Region: Seoul. Auto-deploy is on.")}</p>
  </div>
</div>`,
    alertBench: (p) => `<div class="ds-row" style="--ds-gap:6px">
  <button class="ds-btn ds-btn--sm ds-btn--secondary" data-lx-alert="${p}" data-tone="success">${I("check-circle")}${t("성공", "Success")}</button>
  <button class="ds-btn ds-btn--sm ds-btn--secondary" data-lx-alert="${p}" data-tone="warn">${I("alert-triangle")}${t("주의", "Warning")}</button>
  <button class="ds-btn ds-btn--sm ds-btn--secondary" data-lx-alert="${p}" data-tone="danger">${I("x-circle")}${t("오류", "Error")}</button>
</div>
<div class="ds-stack" id="${p}" style="--ds-gap:10px">
  <div class="ds-alert ds-alert--success" role="status"><strong>${t("배포를 마쳤어요", "Deployed")}</strong><span>${t("모든 리전에 새 버전을 적용했어요.", "The new version is live in every region.")}</span><button class="ds-alert-close" data-ds-dismiss aria-label="${close}"></button></div>
  <div class="ds-alert ds-alert--warn" role="status"><strong>${t("사용량이 80%를 넘었어요", "80% of your quota used")}</strong><span>${t("사용량을 줄이거나 상위 요금제로 변경해 주세요.", "Upgrade your plan or trim usage before it runs out.")}</span><button class="ds-alert-close" data-ds-dismiss aria-label="${close}"></button></div>
</div>`,
    toastButtons: (dlg) => `<div class="ds-row" style="--ds-gap:6px">
  <button class="ds-btn ds-btn--sm ds-btn--secondary" data-ds-toast="${t("설정을 저장했어요", "Settings saved")}" data-ds-tone="success">${I("check-circle")}${t("토스트", "Toast")}</button>
  <button class="ds-btn ds-btn--sm ds-btn--secondary" data-ds-toast="${t("링크를 복사했어요", "Link copied")}">${I("copy")}${t("링크 복사", "Copy link")}</button>
  <button class="ds-btn ds-btn--sm ds-btn--danger" commandfor="${dlg}" command="show-modal">${I("trash")}${t("삭제", "Delete")}</button>
</div>`,
    badges: () => `<div class="ds-row" style="--ds-gap:6px">
  <span class="ds-badge ds-badge--accent ds-badge--dot">${t("운영 중", "Live")}</span>
  <span class="ds-badge">${t("초안", "Draft")}</span>
  <span class="ds-badge ds-badge--info">${t("검토 중", "In review")}</span>
  <span class="ds-badge ds-badge--warn">${t("대기", "Queued")}</span>
  <span class="ds-badge ds-badge--danger">${t("실패", "Failed")}</span>
  <span class="ds-badge ds-badge--accent">${I("check")}${t("인증됨", "Verified")}</span>
</div>`,
    progress: () => `<div class="ds-stack" style="--ds-gap:12px">
  <div class="ds-progress" role="progressbar" aria-valuenow="64" aria-valuemin="0" aria-valuemax="100" aria-label="${t("사용량", "Usage")}"><span style="--value:.64"></span></div>
  <div class="ds-progress ds-progress--indeterminate" role="progressbar" aria-label="${t("불러오는 중", "Loading")}"><span></span></div>
</div>`,
    dialog: (id) => `<dialog class="ds-dialog" id="${id}" closedby="any" aria-labelledby="${id}-t">
  <h2 id="${id}-t">${t("프로젝트를 삭제할까요?", "Delete this project?")}</h2>
  <p>${t("‘새싹 마켓’과 배포 기록이 모두 지워져요. 되돌릴 수 없어요.", "“Sprout Market” and its whole deploy history will be gone. This can’t be undone.")}</p>
  <div class="ds-dialog-actions">
    <button class="ds-btn ds-btn--secondary" commandfor="${id}" command="close">${t("취소", "Cancel")}</button>
    <button class="ds-btn ds-btn--danger" commandfor="${id}" command="close" data-ds-toast="${t("프로젝트를 삭제했어요", "Project deleted")}">${I("trash")}${t("삭제", "Delete")}</button>
  </div>
</dialog>`,
  };
};

// ── Home: bento ─────────────────────────────────────────
const SWATCHES = ["accent", "accent-soft", "accent-ink", "ink", "ink-2", "surface-2"];
const ICON_SET = ["check", "plus", "search", "home", "user", "bell", "settings", "calendar", "copy", "share", "trash", "eye", "info", "leaf", "arrow-right", "external"];

const home = (loc) => {
  const p = parts(loc), t = p.t, path = "/";
  return `${head({ loc, path, title: t("이끼 · 깔끔하고 빠른 웹 디자인 시스템", "Ikki · A clean, fast design system for the web"), desc: t("CSS 한 파일로 시작하는 따뜻하고 가벼운 디자인 시스템.", "A warm, lightweight design system that starts with one CSS file."), css: ["/layouts/layouts.css", "/layouts/bento.css"], js: ["/layouts/js/common.js", "/layouts/js/bento.js", "/layouts/js/trails.js"] })}
<body class="lx-bento">
${siteHeader(loc, path, "home")}
<main data-spot>
<div class="bt-grid g1">
  <section class="bt t-hero" style="--i:0">
    <p class="lx-eyebrow">${t("이끼 디자인 시스템", "Ikki design system")}</p>
    <h1>${t("깔끔하고,<br><em>빠르게.</em>", "Clean.<br><em>Fast.</em>")}</h1>
    <p class="ds-lead">${t("CSS 파일 하나로 버튼부터 탭까지 바로 쓸 수 있어요.<br>브랜드에 맞게 색과 모서리를 바꿔 보세요.", "One CSS file gives you buttons, inputs and tabs. Adjust colors and corner radii to suit your brand.")}</p>
    <div class="ds-row"><a class="ds-btn ds-btn--primary ds-btn--lg" href="${href(loc, "/docs/")}">${t("시작하기", "Get started")}${I("arrow-right")}</a><a class="ds-btn ds-btn--secondary ds-btn--lg" href="#made">${t("데모 보기", "See it in use")}</a></div>
  </section>
  <section class="bt t-num" style="--i:1"><b>${CSS_KB}<small>KB</small></b><span>${t("CSS 용량(gzip)", "All the CSS, gzipped")}</span></section>
  <section class="bt t-num t-accent" style="--i:2"><b>60<small>fps</small></b><span>${t("모바일 · CPU 4배 감속", "On a phone slowed 4×")}</span></section>
  <section class="bt t-brands" style="--i:3">
    <h2 class="bt-label">${t("브랜드별 강조색", "Four brands, one system")}</h2>
    <div class="bt-brands">${[["moss", t("새싹 마켓", "Sprout Market"), "#386F3B"], ["dusk", t("노을 스테이", "Dusk Stay"), "#A8452B"], ["wave", t("물결 노트", "Ripple Notes"), "#2C6386"], ["plum", t("자두 플레이어", "Jadu Player"), "#80406F"]].map(([k, n, h]) => `<span class="br-${k}"><i></i><b>${n}</b><code>${h}</code></span>`).join("")}</div>
  </section>
</div>
<h2 class="bt-sec" id="made"><span>01</span>${t("직접 써보기", "Built with Ikki")}</h2>
<div class="bt-grid g2">
  ${showcase(loc)}
</div>
<h2 class="bt-sec" id="basics"><span>02</span>${t("기본 스타일과 컴포넌트", "Foundations")}<a class="bt-more" href="${href(loc, "/docs/")}">${t("문서 보기", "Read the docs")}${I("arrow-right")}</a></h2>
<div class="bt-grid g3">
  <section class="bt t-color" style="--i:0">
    <h2 class="bt-label">${t("색", "Color")}</h2>
    <div class="bt-sw">${SWATCHES.map((n) => `<span style="--c:var(--ds-${n})" title="${n} ${hex(n).join(" / ")}"><i></i><code>${n}</code></span>`).join("")}</div>
  </section>
  <section class="bt t-type" style="--i:1"><h2 class="bt-label">${t("글자", "Type")}</h2><p class="bt-aa">Aa<span>가</span></p><p class="ds-small ds-muted">${t("기기에 설치된 글꼴을 사용해요. 웹폰트는 따로 불러오지 않아요.", "System fonts, so there’s nothing to download.")}</p></section>
  <section class="bt t-dark" style="--i:2">
    <h2 class="bt-label">${t("다크 모드", "Dark mode")}</h2>
    ${p.toggles("bt-t")}
    <div class="ds-progress" role="progressbar" aria-valuenow="64" aria-valuemin="0" aria-valuemax="100" aria-label="${t("사용량", "Usage")}"><span style="--value:.64"></span></div>
  </section>
  <section class="bt t-motion" style="--i:3"><h2 class="bt-label">${t("모션", "Motion")}</h2><div class="bt-orbit" aria-hidden="true"><i></i><i></i><i></i></div><p class="ds-small ds-muted">${t("transform과 opacity로 움직임을 표현해요.", "Only transform and opacity move.")}</p></section>
  <section class="bt t-tabs" style="--i:4"><h2 class="bt-label">${t("탭", "Tabs")}</h2>${p.tabs("bt-tab")}</section>
  <section class="bt t-alerts" style="--i:5"><h2 class="bt-label">${t("알림", "Alerts")}</h2>${p.alertBench("bt-alerts")}</section>
  <section class="bt t-buttons" style="--i:6"><h2 class="bt-label">${t("버튼", "Buttons")}</h2>${p.buttons()}${p.toastButtons("home-dlg")}</section>
  <section class="bt t-form" style="--i:7"><h2 class="bt-label">${t("입력", "Inputs")}</h2>
    <div class="ds-field"><label class="ds-label" for="bt-q">${t("검색", "Search")}</label><span class="ds-input-icon">${I("search")}<input class="ds-input" id="bt-q" placeholder="${t("프로젝트 이름", "Project name")}"></span></div>
    <div class="ds-stack" style="--ds-gap:10px">
      <label class="ds-check"><input type="checkbox" checked>${t("주간 리포트 받기", "Weekly report")}</label>
      <label class="ds-check"><input type="checkbox">${t("새 소식 받기", "Product news")}</label>
      <label class="ds-check"><input type="radio" name="bt-ship" checked>${t("일반 배송", "Standard delivery")}</label>
      <label class="ds-check"><input type="radio" name="bt-ship">${t("빠른 배송", "Express delivery")}</label>
    </div>
  </section>
  <section class="bt t-icons" style="--i:8"><h2 class="bt-label">${t("아이콘", "Icons")}</h2><div class="bt-icons">${ICON_SET.map((n) => I(n)).join("")}</div></section>
  <section class="bt t-radius" style="--i:9"><h2 class="bt-label">${t("모서리", "Corners")}</h2><div class="bt-nest" aria-hidden="true"><i></i><i></i><i></i></div><p class="ds-small ds-muted">${t("요소가 높을수록 모서리가 더 둥글어져요.", "Roundness follows height.")}</p></section>
  <section class="bt t-badges" style="--i:10"><h2 class="bt-label">${t("상태 표시", "Status")}</h2>${p.badges()}${p.progress()}</section>
</div>
</main>
${siteFooter(loc)}
${p.dialog("home-dlg")}
</body>
</html>
`;
};

// ── Docs ────────────────────────────────────────────────
const SCENARIO_EN = {
  "모션 레인 4개 왕복 (스위치 토글)": "Four motion lanes back and forth (switch toggle)",
  "대화상자 열기·닫기 반복 (바텀 시트)": "Dialog opening and closing (bottom sheet)",
  "토스트 연속 표시": "Toasts in a row",
  "알림 추가·닫기 반복 (아래 알림이 미끄러짐)": "Alerts added and dismissed (the rest slide)",
  "스켈레톤·스피너·진행바 상시 애니메이션": "Skeleton, spinner and progress running nonstop",
  "스위치·체크박스·탭 연타": "Rapid switch, checkbox and tab taps",
  "홈: 예시 사이트 전환 + 음악 재생 + 채팅": "Home: switching sites, music playing, chat",
};
const NOJS_EN = { "스위치": "Switch", "체크박스": "Checkbox", "라디오": "Radio", "탭": "Tabs", "아코디언": "Accordion", "툴팁": "Tooltip", "입력 오류 표시": "Input error state", "모션 데모": "Motion demo", "대화상자 (command 속성)": "Dialog (command attribute)" };

const COLORS = ["accent", "accent-soft", "accent-ink", "ink", "ink-2", "ink-3", "bg", "surface", "surface-2", "raised", "border-strong", "inverse", "danger", "danger-soft", "warn-soft", "info-soft"];

const docs = (loc) => {
  const p = parts(loc), t = p.t, path = "/docs/";
  const code = (s) => `<pre><code>${esc(s.trim())}</code></pre>`;
  const demo = (id, title, desc, preview, snippet, wide = false) => `<article class="dc-demo${wide ? " wide" : ""}" id="${id}">
  <div class="dc-demo-head"><h3>${title}</h3>${desc ? `<p>${desc}</p>` : ""}</div>
  <div class="dc-preview">${preview}</div>
  <details class="dc-code"><summary>${I("chevron-right")}${t("코드 보기", "Show code")}</summary>${code(snippet)}</details>
</article>`;
  const fps = Object.entries(perf.fps).filter(([k]) => !k.startsWith("__"));
  const minFps = Math.min(...fps.map(([, v]) => v.fps));
  const noJs = Object.entries(perf.noJs);
  const passCount = perf.contrast.filter((c) => c.pass).length;

  const side = [
    [t("시작", "Start"), [["start", t("시작하기", "Getting started")], ["theming", t("브랜드 색 바꾸기", "Your brand color")]]],
    [t("토큰", "Tokens"), [["color", t("색", "Color")], ["type", t("글자", "Type")], ["space", t("간격과 모서리", "Spacing & corners")], ["icons", t("아이콘", "Icons")], ["motion", t("모션", "Motion")]]],
    [t("컴포넌트", "Components"), [["c-button", t("버튼", "Button")], ["c-input", t("입력", "Input")], ["c-choice", t("선택", "Choice")], ["c-tabs", t("탭", "Tabs")], ["c-acc", t("아코디언", "Accordion")], ["c-alert", t("알림", "Alert")], ["c-badge", t("배지와 아바타", "Badge & avatar")], ["c-progress", t("진행과 로딩", "Progress")], ["c-dialog", t("대화상자와 토스트", "Dialog & toast")]]],
    [t("참고", "Reference"), [["js", "JavaScript API"], ["perf", t("성능과 접근성", "Performance")]]],
  ];

  return `${head({ loc, path, title: t("문서 · 이끼 디자인 시스템", "Docs · Ikki design system"), desc: t("설치, 토큰, 컴포넌트, 성능 측정 결과.", "Install, tokens, components and measured performance."), css: ["/site/docs.css"], js: ["/site/docs.js"] })}
<body>
${siteHeader(loc, path, "docs")}
<div class="dc">
<nav class="dc-side" aria-label="${t("문서 목차", "On this page")}">
  ${side.map(([g, items]) => `<p>${g}</p>${items.map(([id, n]) => `<a href="#${id}">${n}</a>`).join("")}`).join("\n  ")}
</nav>
<main class="dc-main">

<section id="start">
  <p class="dc-eyebrow">${t("문서", "Docs")}</p>
  <h1>${t("시작하기", "Getting started")}</h1>
  <p class="dc-intro">${t(
    "CSS 파일 하나만 연결하면 버튼과 입력창, 탭을 바로 쓸 수 있어요. 토스트 알림처럼 JavaScript가 필요한 기능을 쓸 때만 ds.js를 추가하세요. 별도의 빌드 도구나 프레임워크는 필요 없어요.",
    "Ikki is one CSS file plus an optional JS file. No build step, no framework. Drop it into a page and buttons, inputs, tabs and dialogs just work.")}</p>
  <ol class="dc-steps">
    <li><b>${t("스타일시트와 필요한 스크립트를 연결하세요", "Link the stylesheet and any scripts you need")}</b>${code(`<link rel="stylesheet" href="https://design-system-lime-zeta.vercel.app/dist/ds.min.css">
<script src="https://design-system-lime-zeta.vercel.app/dist/ds.js" defer></script>`)}</li>
    <li><b>${t("HTML 요소에 클래스를 추가하세요", "Use the classes")}</b>${code(`<button class="ds-btn ds-btn--primary">${t("저장", "Save")}</button>
<input class="ds-input" placeholder="name@example.com">
<input class="ds-switch" type="checkbox" role="switch">`)}</li>
    <li><b>${t("원하는 스타일만 바꾸세요", "Override what you need")}</b><p class="ds-muted">${t(
      "이끼는 모든 스타일을 CSS 레이어 안에 정의해요. 레이어 밖에 작성한 스타일은 <code>!important</code> 없이도 우선 적용돼요.",
      "Every rule lives in a cascade layer, so your own CSS wins without <code>!important</code>.")}</p>${code(`.ds-btn { border-radius: 999px; }   /* ${t("버튼 모서리를 둥글게", "that's all it takes")} */`)}</li>
  </ol>
  <div class="dc-facts">
    <div class="stat"><b>${CSS_KB}KB</b><span>${t("CSS 용량(gzip)", "All CSS (gzip)")}</span></div>
    <div class="stat"><b>${JS_KB}KB</b><span>${t("JS 용량(gzip, 선택 사항)", "Optional JS (gzip)")}</span></div>
    <div class="stat"><b>0KB</b><span>${t("웹폰트", "Web fonts")}</span></div>
    <div class="stat"><b>${noJs.filter(([, v]) => v).length} / ${noJs.length}</b><span>${t("JS 없이 동작하는 컴포넌트", "Components that work without JS")}</span></div>
  </div>
</section>

<section id="theming">
  <h2>${t("브랜드 색 바꾸기", "Your brand color")}</h2>
  <p>${t(
    "강조색 토큰 6개를 바꾸면 모든 컴포넌트에 새 색이 적용돼요. <code>light-dark()</code>에 라이트 모드와 다크 모드의 색을 순서대로 지정하세요. 아래 네 브랜드의 색 조합은 모두 WCAG AA 대비 기준을 충족해요.",
    "Override six accent tokens and every component follows. Write the light and dark values together with <code>light-dark()</code>. The four below are the ones the example sites use, all checked for WCAG AA contrast.")}</p>
  <div class="dc-brands" style="margin-block:20px">
    ${[["moss", t("이끼 (기본)", "Ikki (default)")], ["dusk", t("노을", "Dusk")], ["wave", t("물결", "Ripple")], ["plum", t("자두", "Plum")]].map(([k, n]) => `<div class="dc-brand br-${k}"><b><i></i>${n}</b><div class="ds-row" style="--ds-gap:6px"><button class="ds-btn ds-btn--primary ds-btn--sm">${t("예약", "Book")}</button><button class="ds-btn ds-btn--soft ds-btn--sm">${t("찜", "Save")}</button><span class="ds-badge ds-badge--accent ds-badge--dot">${t("새 소식", "New")}</span></div><input class="ds-switch" type="checkbox" role="switch" checked aria-label="${n}"></div>`).join("")}
  </div>
  ${code(`.brand-dusk {
  --ds-accent:       light-dark(#a8452b, #ee9c7f);
  --ds-accent-hover: light-dark(#8a3620, #f6b8a1);
  --ds-on-accent:    light-dark(#fff, #2a1209);
  --ds-accent-soft:  light-dark(#fbe9e1, #3a2219);
  --ds-accent-ink:   light-dark(#8a3620, #f6b8a1);
  --ds-focus:        var(--ds-accent);
}`)}
</section>

<section id="color">
  <h2>${t("색", "Color")}</h2>
  <p>${t(
    "바탕은 따뜻한 종이색이고, 강조색은 튀지 않는 이끼색 하나예요. 초록은 누를 수 있는 것과 상태에만 써요. 각 칸의 값은 라이트 / 다크예요.",
    "Backgrounds are warm paper. The accent is one muted moss green, used only for things you can press and for status. Each swatch shows light / dark.")}</p>
  <div class="swatches" style="margin-top:20px">
    ${COLORS.map((n) => `<div class="sw"><div style="background:var(--ds-${n})"></div><p>${n}<code>${hex(n).join(" / ")}</code></p></div>`).join("\n    ")}
  </div>
  <h3>${t("대비", "Contrast")}</h3>
  <p class="ds-muted ds-small" style="margin-bottom:12px">${t(
    `글자는 4.5:1, 입력창 테두리·아이콘·포커스 링은 3:1(WCAG 1.4.11)을 넘어야 해요. 조합 ${perf.contrast.length}개 중 ${passCount}개가 라이트와 다크 모두 통과했어요. 값은 <code>npm run measure</code>가 tokens.css에서 계산해요.`,
    `Text needs 4.5:1; input borders, icons and focus rings need 3:1 (WCAG 1.4.11). ${passCount} of ${perf.contrast.length} pairs pass in both light and dark. <code>npm run measure</code> computes these from tokens.css.`)}</p>
  <div class="table-wrap">
    <table id="contrast-table">
      <thead><tr><th>${t("글자·선", "Foreground")}</th><th>${t("바탕", "Background")}</th><th>${t("예시", "Sample")}</th><th>${t("기준", "Needs")}</th><th>${t("라이트", "Light")}</th><th>${t("다크", "Dark")}</th></tr></thead>
      <tbody>
        ${perf.contrast.map((c) => `<tr><td><code>${c.fg}</code></td><td><code>${c.bg}</code></td><td><span class="cx" style="background:var(--ds-${c.bg})${c.min > 3 ? `;color:var(--ds-${c.fg})` : ""}">${c.min > 3 ? "Aa 가" : `<i style="border-color:var(--ds-${c.fg})"></i>`}</span></td><td>${c.min}:1 ${c.min > 3 ? t("글자", "text") : t("선·아이콘", "lines")}</td><td><b>${c.light}</b></td><td><b>${c.dark}</b></td></tr>`).join("\n        ")}
      </tbody>
    </table>
  </div>
</section>

<section id="type">
  <h2>${t("글자", "Type")}</h2>
  <p>${t(
    "기기에 Pretendard가 설치돼 있으면 먼저 사용하고, 없으면 시스템 글꼴을 사용해요. 큰 제목은 화면 너비에 맞춰 크기가 바뀌어요.",
    "Ikki uses the fonts already on the device: Pretendard if installed, otherwise SF, Segoe UI or Roboto. Korean and Latin sit on one baseline, and large headings scale smoothly with the viewport.")}</p>
  <div style="margin-top:12px">
    <div class="type-row"><code>display · 36–60px</code><p style="font-size:var(--ds-text-4xl)">${t("차분하게 반응하는 화면", "Calm by design")}</p></div>
    <div class="type-row"><code>h1 · 30–44px</code><p style="font-size:var(--ds-text-3xl)">${t("더 빠르게 만들기", "Build faster")}</p></div>
    <div class="type-row"><code>h2 · 24–32px</code><p style="font-size:var(--ds-text-2xl)">${t("프로젝트 설정", "Project settings")}</p></div>
    <div class="type-row"><code>h3 · 20–24px</code><p style="font-size:var(--ds-text-xl)">${t("푸시하면 배포", "Deploy on push")}</p></div>
    <div class="type-row"><code>lead · 18px</code><p class="body ds-muted" style="font-size:var(--ds-text-lg)">${t("작은 화면에서도 같은 코드로 동작해요.", "The same code runs on a small screen.")}</p></div>
    <div class="type-row"><code>body · 16px / 1.6</code><p class="body" style="font-size:var(--ds-text-md)">${t("본문은 16px, 줄 간격 1.6이에요. “API 키 3개, 가동률 99.9%”처럼 섞어 써도 한 줄에 맞아요.", "Body text is 16px with 1.6 line height. Mixed copy like “3 API keys, 99.9% uptime” stays on one line.")}</p></div>
    <div class="type-row"><code>label · 14px 600</code><p class="body" style="font-size:var(--ds-text-sm);font-weight:600">${t("이메일 주소", "Email address")}</p></div>
    <div class="type-row"><code>caption · 12px 600</code><p class="body" style="font-size:var(--ds-text-xs);font-weight:600;letter-spacing:.02em">${t("운영 중 · v0.2", "LIVE · v0.2")}</p></div>
    <div class="type-row"><code>mono · 14px</code><p class="body" style="font-family:var(--ds-mono);font-size:var(--ds-text-sm)">npm run build → dist/ds.min.css (${CSS_KB}KB gzip)</p></div>
  </div>
</section>

<section id="space">
  <h2>${t("간격과 모서리", "Spacing & corners")}</h2>
  <p>${t(
    "간격은 4px 단위예요. 모서리는 작은 요소일수록 덜, 큰 면일수록 더 둥글어요. 지원하는 브라우저(Chrome 139+)에서는 원호 대신 곡률이 서서히 바뀌는 연속 곡선을 써요.",
    "Spacing moves in 4px steps. Small elements get tighter corners, large surfaces get rounder ones. Where supported (Chrome 139+), corners use a continuous curve instead of a circular arc.")}</p>
  <div class="split" style="margin-top:20px">
    <div>${[[1, 4], [2, 8], [3, 12], [4, 16], [6, 24], [8, 32], [12, 48], [16, 64]].map(([n, px]) => `<div class="space-row"><span>space-${n} · ${px}</span><i style="width:${px}px"></i></div>`).join("")}</div>
    <div class="radii">${[["xs", 6], ["sm", 10], ["md", 14], ["lg", 20], ["xl", 28]].map(([n, px]) => `<div style="border-radius:var(--ds-radius-${n})">${n} · ${px}</div>`).join("")}<div style="border-radius:var(--ds-radius-full);place-items:center">full</div></div>
  </div>
</section>

<section id="icons">
  <h2>${t("아이콘", "Icons")}</h2>
  <p>${t(
    `24px 격자에 1.75px 선으로 그린 ${Object.keys(icons).length}개예요. 글자색을 따라가고 글자 크기에 맞춰 커져요. <code>icons/*.svg</code>를 그대로 넣어도 되고, 마스크 클래스(<code>ds-i-check</code>)로 써도 돼요.`,
    `${Object.keys(icons).length} icons on a 24px grid with a 1.75px stroke. They take the text color and scale with font size. Inline <code>icons/*.svg</code>, or use the mask classes (<code>ds-i-check</code>).`)}</p>
  <div class="icons" style="margin-top:20px">${Object.keys(icons).map((n) => `<div class="ic">${I(n)}<span>${n}</span></div>`).join("")}</div>
</section>

<section id="motion">
  <h2>${t("모션", "Motion")}</h2>
  <p>${t(
    "짧은 반응에는 120ms, 일반적인 전환에는 200ms, 이동 거리가 길 때는 320ms를 사용해요. 살짝 튀는 효과는 spring 곡선으로 표현해요. 기기에서 ‘동작 줄이기’를 켜면 애니메이션을 생략해요.",
    "Quick feedback takes 120ms, ordinary transitions 200ms, big moves 320ms. The little bounce on press comes from a spring curve. Only transform and opacity animate, so frames hold up on slow phones. With Reduce Motion on, everything switches instantly.")}</p>
  <label class="ds-toggle-row" style="justify-content:flex-start;gap:12px;margin:20px 0 14px" for="motion-go"><input class="ds-switch" type="checkbox" role="switch" id="motion-go"><span>${t("움직여 보기", "Play")}</span></label>
  <div class="lanes">
    <div class="lane"><span>dur-1 · 120ms · ease</span><div><i></i></div></div>
    <div class="lane"><span>dur-2 · 200ms · ease</span><div><i></i></div></div>
    <div class="lane"><span>dur-3 · 320ms · ease</span><div><i></i></div></div>
    <div class="lane"><span>dur-3 · 320ms · spring</span><div><i></i></div></div>
  </div>
</section>

<section id="components">
  <h2>${t("컴포넌트", "Components")}</h2>
  <p style="margin-bottom:24px">${t("전부 직접 눌러 볼 수 있어요. 토스트와 알림 닫기를 빼면 JavaScript 없이 동작해요.", "Everything here is live. Apart from toasts and dismissing alerts, none of it needs JavaScript.")}</p>
  <div class="dc-demos">

${demo("c-button", t("버튼", "Button"), t("주 버튼은 화면에 하나만 두세요. 아이콘만 있는 버튼에는 <code>aria-label</code>과 툴팁을 달아요.", "Keep one primary button per view. Icon-only buttons need an <code>aria-label</code> and a tooltip."), `
    <p class="spec-label">${t("종류", "Variants")}</p>
    <div class="ds-row">
      <button class="ds-btn ds-btn--primary">${I("check")}${t("저장", "Save")}</button>
      <button class="ds-btn ds-btn--soft">${I("plus")}${t("초대", "Invite")}</button>
      <button class="ds-btn ds-btn--secondary">${t("취소", "Cancel")}</button>
      <button class="ds-btn">${I("copy")}${t("복제", "Duplicate")}</button>
      <button class="ds-btn ds-btn--ghost">${t("더 보기", "More")}${I("chevron-right")}</button>
      <button class="ds-btn ds-btn--danger">${I("trash")}${t("삭제", "Delete")}</button>
    </div>
    <p class="spec-label">${t("크기와 상태", "Sizes and states")}</p>
    <div class="ds-row">
      <button class="ds-btn ds-btn--primary ds-btn--sm">${t("작게", "Small")}</button>
      <button class="ds-btn ds-btn--primary">${t("기본", "Default")}</button>
      <button class="ds-btn ds-btn--primary ds-btn--lg">${t("크게", "Large")}</button>
      <button class="ds-btn ds-btn--secondary ds-btn--icon" aria-label="${t("추가", "Add")}" data-ds-tip="${t("추가", "Add")}">${I("plus")}</button>
      <button class="ds-btn ds-btn--secondary ds-btn--icon" aria-label="${t("공유", "Share")}" data-ds-tip="${t("공유", "Share")}">${I("share")}</button>
      <button class="ds-btn ds-btn--primary" aria-busy="true">${t("저장 중", "Saving")}</button>
      <button class="ds-btn ds-btn--primary" disabled>${t("비활성", "Disabled")}</button>
    </div>`, `<button class="ds-btn ds-btn--primary">${t("저장", "Save")}</button>
<button class="ds-btn ds-btn--soft">${t("초대", "Invite")}</button>
<button class="ds-btn ds-btn--secondary ds-btn--sm">${t("취소", "Cancel")}</button>
<button class="ds-btn ds-btn--icon" aria-label="${t("공유", "Share")}" data-ds-tip="${t("공유", "Share")}">…</button>
<button class="ds-btn ds-btn--primary" aria-busy="true">${t("저장 중", "Saving")}</button>`)}

${demo("c-input", t("입력", "Input"), t("오류는 사용자가 입력을 마친 뒤에만 보여 줘요(<code>:user-invalid</code>). 잘못된 이메일을 넣고 다른 곳을 눌러 보세요.", "Errors appear only after someone finishes typing (<code>:user-invalid</code>). Type a bad email and click away."), `
    <div class="dc-two">
      <div class="ds-field">
        <label class="ds-label" for="f-email">${t("이메일", "Email")}</label>
        <input class="ds-input" id="f-email" type="email" placeholder="name@example.com" required>
        <p class="ds-hint">${t("영수증을 이 주소로 보내요.", "We’ll send receipts here.")}</p>
      </div>
      <div class="ds-field">
        <label class="ds-label" for="f-search">${t("검색", "Search")}</label>
        <span class="ds-input-icon">${I("search")}<input class="ds-input" id="f-search" type="search" placeholder="${t("프로젝트 찾기", "Find a project")}"></span>
      </div>
      <div class="ds-field">
        <label class="ds-label" for="f-plan">${t("요금제", "Plan")}</label>
        <select class="ds-select" id="f-plan"><option>${t("무료", "Free")}</option><option>${t("프로", "Pro")}</option><option>${t("팀", "Team")}</option></select>
      </div>
      <div class="ds-field">
        <label class="ds-label" for="f-memo">${t("메모", "Notes")}</label>
        <textarea class="ds-textarea" id="f-memo" placeholder="${t("자유롭게 적어 주세요", "Anything we should know?")}"></textarea>
      </div>
    </div>`, `<div class="ds-field">
  <label class="ds-label" for="email">${t("이메일", "Email")}</label>
  <input class="ds-input" id="email" type="email" required>
  <p class="ds-hint">${t("영수증을 이 주소로 보내요.", "We’ll send receipts here.")}</p>
</div>
<span class="ds-input-icon"><svg class="ds-icon">…</svg><input class="ds-input"></span>
<select class="ds-select">…</select>
<textarea class="ds-textarea"></textarea>`)}

${demo("c-choice", t("선택", "Choice"), t("켜고 끄면 바로 적용되는 설정은 스위치, 제출해야 적용되는 건 체크박스를 써요.", "Use a switch when the change applies right away, a checkbox when it applies on submit."), `
    <div class="dc-two">
      <div class="ds-stack" style="--ds-gap:12px">
        <label class="ds-check"><input type="checkbox" checked>${t("주간 리포트 받기", "Weekly report")}</label>
        <label class="ds-check"><input type="checkbox">${t("새 소식 받기", "Product news")}</label>
        <label class="ds-check"><input type="checkbox" disabled>${t("지금은 고를 수 없어요", "Not available right now")}</label>
      </div>
      <div class="ds-stack" style="--ds-gap:12px" role="radiogroup" aria-label="${t("배송 방법", "Delivery")}">
        <label class="ds-check"><input type="radio" name="ship" checked>${t("일반 배송", "Standard delivery")}</label>
        <label class="ds-check"><input type="radio" name="ship">${t("빠른 배송", "Express delivery")}</label>
      </div>
      <div>
        <label class="ds-toggle-row" for="s-1"><span>${t("기기 테마 따라가기", "Match device theme")}</span><input class="ds-switch" type="checkbox" role="switch" id="s-1" checked></label>
        <label class="ds-toggle-row" for="s-2"><span>${t("소리로 알려 주기", "Sound alerts")}</span><input class="ds-switch" type="checkbox" role="switch" id="s-2"></label>
      </div>
    </div>`, `<label class="ds-check"><input type="checkbox">${t("주간 리포트 받기", "Weekly report")}</label>
<label class="ds-check"><input type="radio" name="ship">${t("일반 배송", "Standard delivery")}</label>
<label class="ds-toggle-row" for="sound">
  <span>${t("소리로 알려 주기", "Sound alerts")}</span>
  <input class="ds-switch" type="checkbox" role="switch" id="sound">
</label>`)}

${demo("c-tabs", t("탭", "Tabs"), t("방향키로 탭을 이동할 수 있어요. 라디오 버튼과 <code>:has()</code>를 사용해 JavaScript 없이 최대 5개 패널을 전환해요.", "Built on radio buttons, so arrow keys work, and <code>:has()</code> swaps the panels with no JS. Up to five panels."), `
    ${p.tabs("tab1")}
    <p class="spec-label">${t("세그먼트", "Segmented control")}</p>
    <div class="ds-seg" role="radiogroup" aria-label="${t("기간", "Range")}" style="justify-self:start">
      ${[t("일", "Day"), t("주", "Week"), t("월", "Month"), t("년", "Year")].map((x, i) => `<label><input type="radio" name="range"${i ? "" : " checked"}><span>${x}</span></label>`).join("")}
    </div>`, `<div class="ds-tabs">
  <div class="ds-seg" role="radiogroup" aria-label="${t("프로젝트 보기", "Project view")}">
    <label><input type="radio" name="view" checked><span>${t("개요", "Overview")}</span></label>
    <label><input type="radio" name="view"><span>${t("활동", "Activity")}</span></label>
  </div>
  <div class="ds-panels">
    <div>…</div>
    <div>…</div>
  </div>
</div>`)}

${demo("c-acc", t("아코디언", "Accordion"), t("<code>&lt;details&gt;</code>를 사용해 JavaScript 없이 열고 닫을 수 있어요. 접힌 내용도 브라우저에서 검색할 수 있어요.", "Plain <code>&lt;details&gt;</code>, so find-in-page reaches hidden text and no JS is needed."), `
    <div class="ds-acc-group">
      <details class="ds-acc" open><summary>${t("요금은 언제 나가요?", "When am I billed?")}</summary><p>${t("매달 1일에 지난달 쓴 만큼 나가요.", "On the 1st of each month, for what you used the month before.")}</p></details>
      <details class="ds-acc"><summary>${t("팀원은 몇 명까지 초대할 수 있어요?", "How many people can I invite?")}</summary><p>${t("프로 요금제는 10명, 팀 요금제는 제한이 없어요.", "Up to 10 on Pro. No limit on Team.")}</p></details>
      <details class="ds-acc"><summary>${t("해지하면 데이터는 어떻게 돼요?", "What happens to my data if I cancel?")}</summary><p>${t("30일 동안 보관한 뒤 지워요.", "We keep it for 30 days, then delete it.")}</p></details>
    </div>`, `<div class="ds-acc-group">
  <details class="ds-acc" open>
    <summary>${t("요금은 언제 나가요?", "When am I billed?")}</summary>
    <p>…</p>
  </details>
</div>`)}

${demo("c-alert", t("알림", "Alert"), t("× 로 닫으면 아래 알림이 빈자리로 미끄러져 올라와요. 버튼으로 다시 넣어 보세요.", "Dismiss one and the rest slide up into the gap. Add more with the buttons."), `
    <div class="ds-row" style="--ds-gap:6px">
      <button class="ds-btn ds-btn--sm ds-btn--secondary" data-add-alert="success">${I("check-circle")}${t("성공", "Success")}</button>
      <button class="ds-btn ds-btn--sm ds-btn--secondary" data-add-alert="info">${I("info")}${t("안내", "Info")}</button>
      <button class="ds-btn ds-btn--sm ds-btn--secondary" data-add-alert="warn">${I("alert-triangle")}${t("주의", "Warning")}</button>
      <button class="ds-btn ds-btn--sm ds-btn--secondary" data-add-alert="danger">${I("x-circle")}${t("오류", "Error")}</button>
    </div>
    <div class="ds-stack alerts" id="alerts" style="--ds-gap:10px">
      <div class="ds-alert ds-alert--success" role="status"><strong>${t("배포를 마쳤어요", "Deployed")}</strong><span>${t("모든 리전에 새 버전을 적용했어요.", "The new version is live in every region.")}</span><button class="ds-alert-close" data-ds-dismiss aria-label="${t("닫기", "Dismiss")}"></button></div>
      <div class="ds-alert" role="status"><strong>${t("점검 예정", "Scheduled maintenance")}</strong><span>${t("12월 20일 새벽 2시에 10분간 점검해요.", "10 minutes at 2 a.m. on December 20.")}</span><button class="ds-alert-close" data-ds-dismiss aria-label="${t("닫기", "Dismiss")}"></button></div>
      <div class="ds-alert ds-alert--danger" role="alert"><strong>${t("결제하지 못했어요", "Payment failed")}</strong><span>${t("카드 정보를 확인해 주세요.", "Check your card details.")}</span><button class="ds-alert-close" data-ds-dismiss aria-label="${t("닫기", "Dismiss")}"></button></div>
    </div>`, `<div class="ds-alert ds-alert--success" role="status">
  <strong>${t("배포를 마쳤어요", "Deployed")}</strong>
  <span>${t("모든 리전에 새 버전을 적용했어요.", "The new version is live in every region.")}</span>
  <button class="ds-alert-close" data-ds-dismiss aria-label="${t("닫기", "Dismiss")}"></button>
</div>`)}

${demo("c-badge", t("배지와 아바타", "Badge & avatar"), "", `
    ${p.badges()}
    <div class="ds-row"><span class="ds-avatars"><span class="ds-avatar">${t("지", "J")}</span><span class="ds-avatar">${t("민", "M")}</span><span class="ds-avatar">${t("서", "S")}</span><span class="ds-avatar" style="background:var(--ds-surface-2);color:var(--ds-ink-2)">+4</span></span></div>`, `<span class="ds-badge ds-badge--accent ds-badge--dot">${t("운영 중", "Live")}</span>
<span class="ds-badge ds-badge--warn">${t("대기", "Queued")}</span>
<span class="ds-avatars">
  <span class="ds-avatar">${t("지", "J")}</span><span class="ds-avatar">${t("민", "M")}</span>
</span>`)}

${demo("c-progress", t("진행과 로딩", "Progress"), t("스켈레톤과 스피너는 transform만 움직여서 오래 떠 있어도 레이아웃을 다시 계산하지 않아요.", "Skeletons and spinners only move transform, so they never trigger layout however long they run."), `
    ${p.progress()}
    <div class="ds-row" style="--ds-gap:16px">
      <span class="ds-skeleton" style="width:2.5rem;height:2.5rem;border-radius:50%"></span>
      <span class="ds-stack" style="--ds-gap:8px;flex:1"><span class="ds-skeleton" style="width:60%"></span><span class="ds-skeleton" style="width:85%"></span></span>
      <span class="ds-spinner" style="color:var(--ds-accent)" role="status" aria-label="${t("불러오는 중", "Loading")}"></span>
    </div>`, `<div class="ds-progress" role="progressbar" aria-valuenow="64" aria-valuemin="0" aria-valuemax="100">
  <span style="--value:.64"></span>
</div>
<span class="ds-skeleton" style="width:60%"></span>
<span class="ds-spinner" role="status" aria-label="${t("불러오는 중", "Loading")}"></span>`)}

${demo("c-dialog", t("대화상자와 토스트", "Dialog & toast"), t("대화상자는 <code>command</code> 속성으로 열어요. 모바일에서는 화면 아래에서 올라와요. 토스트 알림은 최신 알림이 맨 아래에 오도록 최대 4개까지 표시해요.", "Dialogs open with the <code>command</code> attribute, no JS required, and turn into a bottom sheet on phones. New toasts push older ones up (four at most)."), `
    <div class="ds-row" style="--ds-gap:6px">
      <button class="ds-btn ds-btn--danger" commandfor="dlg-delete" command="show-modal">${I("trash")}${t("프로젝트 삭제", "Delete project")}</button>
      <button class="ds-btn ds-btn--secondary" data-ds-toast="${t("설정을 저장했어요", "Settings saved")}" data-ds-tone="success">${I("check-circle")}${t("토스트", "Toast")}</button>
      <button class="ds-btn ds-btn--secondary" data-ds-toast="${t("연결이 끊겼어요. 다시 시도해 주세요", "Connection lost. Try again")}" data-ds-tone="danger">${I("x-circle")}${t("오류 토스트", "Error toast")}</button>
      <button class="ds-btn ds-btn--soft" id="toast-burst">${t("3개 연달아", "Three in a row")}</button>
    </div>`, `<button class="ds-btn ds-btn--danger" commandfor="confirm" command="show-modal">${t("삭제", "Delete")}</button>
<dialog class="ds-dialog" id="confirm" closedby="any">
  <h2>${t("프로젝트를 삭제할까요?", "Delete this project?")}</h2>
  <div class="ds-dialog-actions">
    <button class="ds-btn ds-btn--secondary" commandfor="confirm" command="close">${t("취소", "Cancel")}</button>
  </div>
</dialog>

<button data-ds-toast="${t("저장했어요", "Saved")}" data-ds-tone="success">…</button>`)}
  </div>
</section>

<section id="js">
  <h2>JavaScript API</h2>
  <p>${t(
    `ds.js(${JS_KB}KB)는 없어도 돼요. 넣으면 오래된 브라우저용 대화상자 폴백, 토스트, 알림 닫기 애니메이션, 테마 저장이 생겨요.`,
    `ds.js (${JS_KB}KB) is optional. It adds a dialog fallback for older browsers, toasts, alert dismiss animations and a saved theme preference.`)}</p>
  ${code(`ds.toast("${t("저장했어요", "Saved")}", { tone: "success" });  ${t("// 새 토스트가 오면 먼저 뜬 것이 위로 밀려요", "// older toasts get pushed up")}
ds.insert(alertEl, list);                 ${t("// 들어오면 아래 요소가 밀려 내려가요", "// items below slide down to make room")}
ds.dismiss(alertEl);                      ${t("// 닫히면 아래 요소가 빈자리로 올라와요", "// items below slide up into the gap")}
ds.setTheme("dark");                      ${t('// "light" | "dark" | null (기기 설정)', '// "light" | "dark" | null (follow device)')}`)}
</section>

<section id="perf">
  <h2>${t("성능과 접근성", "Performance")}</h2>
  <p>${t(
    `${perf.date}에 헤드리스 Chrome에서 측정했어요. 화면 너비는 390px, CPU 감속은 ${perf.cpuSlowdown}배로 설정했어요. 아래 수치는 시나리오별로 ${perf.runs}회 측정한 중앙값이에요. <code>npm run measure</code>로 직접 측정할 수 있어요.`,
    `Measured on ${perf.date}: headless Chrome emulating a 390px-wide phone with the CPU slowed ${perf.cpuSlowdown}× (Lighthouse’s mid-tier mobile), median of ${perf.runs} runs per scenario. Rerun with <code>npm run measure</code>.`)}</p>
  <div class="dc-facts" style="margin-bottom:24px">
    <div class="stat"><b>${minFps}fps</b><span>${t("최저 프레임 속도", "Heaviest scenario")}</span></div>
    <div class="stat"><b>${CSS_KB}KB</b><span>${t("CSS gzip · 목표 15KB 이하", "CSS gzip · budget 15KB")}</span></div>
    <div class="stat"><b>${perf.cls}</b><span>${t("누적 레이아웃 이동(CLS)", "Layout shift (CLS)")}</span></div>
    <div class="stat"><b>${passCount} / ${perf.contrast.length}</b><span>${t("WCAG AA 통과한 색 조합", "Color pairs passing WCAG AA")}</span></div>
  </div>
  <div class="table-wrap">
    <table>
      <thead><tr><th>${t("시나리오 (4초씩)", "Scenario (4s each)")}</th><th>fps</th><th>${t("25ms 넘은 프레임", "Frames over 25ms")}</th></tr></thead>
      <tbody>${fps.map(([k, v]) => `<tr><td>${loc === "en" ? SCENARIO_EN[k] || k : k}</td><td><b>${v.fps}</b></td><td>${v.dropped} / ${v.frames}</td></tr>`).join("")}</tbody>
    </table>
  </div>
  <h3>${t("JavaScript를 끈 상태", "With JavaScript off")}</h3>
  <div class="ds-row" style="--ds-gap:6px">${noJs.map(([k, v]) => `<span class="ds-badge ${v ? "ds-badge--accent" : "ds-badge--danger"}">${v ? I("check") : I("close")}${loc === "en" ? NOJS_EN[k] || k : k}</span>`).join("")}</div>
</section>

</main>
</div>
${siteFooter(loc)}
${p.dialog("dlg-delete")}
</body>
</html>
`;
};

const out = [];
for (const loc of LOCALES) {
  out.push(write(loc, "/", home(loc)));
  out.push(write(loc, "/docs/", docs(loc)));
}
console.log(`${out.length} pages → ${out.join(", ")}`);
