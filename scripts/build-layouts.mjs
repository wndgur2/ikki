// Generates five layout proposals (layouts/*.html) for the reference page.
// Every page uses the real dist/ds.min.css + dist/ds.js; page-specific behaviour lives in layouts/js/*.js.
// Motion rule holds everywhere: only transform and opacity animate.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { svg as I } from "./icons.mjs";
import { showcase } from "./bento-showcase.mjs";
import { asset, speculation } from "./asset.mjs";

const OUT = "layouts";
const tok = readFileSync("src/tokens.css", "utf8");
const hex = (n) => { const m = tok.match(new RegExp(`--ds-${n}:\\s*light-dark\\((#[0-9a-f]{6}),\\s*(#[0-9a-f]{6})\\)`, "i")); return [m[1].toUpperCase(), m[2].toUpperCase()]; };
const perf = JSON.parse(readFileSync("docs/perf.json", "utf8"));
const kb = (f) => (perf.size[f].gzip / 1024).toFixed(1);
const CSS_KB = kb("dist/ds.min.css"), JS_KB = kb("dist/ds.js");

export const LAYOUTS = [
  { id: "bento", n: 1, name: "Bento", ko: "벤토 그리드", line: "크기가 다른 타일이 한 화면을 채웁니다. 이 시스템으로 만든 예시 사이트 3개와 앱, 위젯이 타일 안에서 실제로 동작합니다." },
  { id: "chapters", n: 2, name: "Chapters", ko: "가로 챕터", line: "세로로 스크롤하면 화면 가득한 장이 가로로 넘어갑니다. 장마다 한 가지 이야기만 크게 보여 줍니다." },
  { id: "playground", n: 3, name: "Playground", ko: "플레이그라운드", line: "왼쪽 조절기로 모서리, 밀도, 글자 크기, 모션 속도를 바꾸면 오른쪽 실제 화면이 즉시 따라 바뀌고, 그 설정의 CSS가 만들어집니다." },
  { id: "editorial", n: 4, name: "Editorial", ko: "에디토리얼", line: "잡지처럼 거대한 타이포와 번호 매긴 장, 흐르는 띠, 스크롤에 맞춰 드러나는 그림으로 시스템을 읽게 만듭니다." },
  { id: "canvas", n: 5, name: "Canvas", ko: "무한 캔버스", line: "Figma 보드처럼 아트보드가 펼쳐진 캔버스를 끌고 확대해 둘러봅니다. 미니맵과 바로가기가 있습니다." },
];

// ── shared partials ──────────────────────────────────────
const head = (title, extra = "") => `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · 디자인 시스템 레이아웃 제안</title>
<link rel="icon" href="/icons/leaf.svg" type="image/svg+xml">
<link rel="stylesheet" href="${asset("/dist/ds.min.css")}">
<link rel="stylesheet" href="${asset("/layouts/layouts.css")}">
<script src="${asset("/dist/ds.js")}" defer></script>
${extra}${speculation}
</head>`;

const switcher = (cur) => {
  const i = LAYOUTS.findIndex((l) => l.id === cur);
  const prev = LAYOUTS[(i + LAYOUTS.length - 1) % LAYOUTS.length], next = LAYOUTS[(i + 1) % LAYOUTS.length];
  return `<nav class="lx-switch" aria-label="레이아웃 제안">
  <a class="lx-switch-btn" href="/layouts/${prev.id}.html" aria-label="이전 제안: ${prev.ko}">${I("chevron-right", 'style="transform:scaleX(-1)"')}</a>
  <a class="lx-switch-name" href="/layouts/"><b>${LAYOUTS[i].n}/5</b> ${LAYOUTS[i].ko}</a>
  <a class="lx-switch-btn" href="/layouts/${next.id}.html" aria-label="다음 제안: ${next.ko}">${I("chevron-right")}</a>
</nav>`;
};

const themeSeg = (name = "theme") => `<div class="ds-seg lx-theme" role="radiogroup" aria-label="테마">
  <label><input type="radio" name="${name}" value="system" checked><span>시스템</span></label>
  <label><input type="radio" name="${name}" value="light"><span>라이트</span></label>
  <label><input type="radio" name="${name}" value="dark"><span>다크</span></label>
</div>`;

const buttons = () => `<div class="ds-row">
  <button class="ds-btn ds-btn--primary">${I("check")}저장하기</button>
  <button class="ds-btn ds-btn--soft">${I("plus")}초대하기</button>
  <button class="ds-btn ds-btn--secondary">취소</button>
  <button class="ds-btn ds-btn--ghost">더 보기${I("chevron-right")}</button>
</div>`;

const field = (id, label, ph, icon) => `<div class="ds-field">
  <label class="ds-label" for="${id}">${label}</label>
  ${icon ? `<span class="ds-input-icon">${I(icon)}<input class="ds-input" id="${id}" placeholder="${ph}"></span>` : `<input class="ds-input" id="${id}" placeholder="${ph}">`}
</div>`;

const toggles = (p) => `<div>
  <label class="ds-toggle-row" for="${p}-a"><span>푸시하면 자동 배포</span><input class="ds-switch" type="checkbox" role="switch" id="${p}-a" checked></label>
  <label class="ds-toggle-row" for="${p}-b"><span>실패 알림 받기</span><input class="ds-switch" type="checkbox" role="switch" id="${p}-b"></label>
</div>`;

const tabs = (p) => `<div class="ds-tabs">
  <div class="ds-seg" role="radiogroup" aria-label="프로젝트 보기">
    <label><input type="radio" name="${p}" checked><span>${I("home")}개요</span></label>
    <label><input type="radio" name="${p}"><span>${I("bell")}활동</span></label>
    <label><input type="radio" name="${p}"><span>${I("settings")}설정</span></label>
  </div>
  <div class="ds-panels">
    <p class="ds-muted">이번 주 배포 12회, 실패 0회. 평균 빌드 시간은 41초입니다.</p>
    <p class="ds-muted">지민 님이 3분 전에 main에 푸시했습니다. 미리보기가 준비됐습니다.</p>
    <p class="ds-muted">리전은 서울, 자동 배포는 켜져 있습니다.</p>
  </div>
</div>`;

const alertBench = (p) => `<div class="ds-row" style="--ds-gap:6px">
  <button class="ds-btn ds-btn--sm ds-btn--secondary" data-lx-alert="${p}" data-tone="success">${I("check-circle")}성공</button>
  <button class="ds-btn ds-btn--sm ds-btn--secondary" data-lx-alert="${p}" data-tone="warn">${I("alert-triangle")}주의</button>
  <button class="ds-btn ds-btn--sm ds-btn--secondary" data-lx-alert="${p}" data-tone="danger">${I("x-circle")}오류</button>
</div>
<div class="ds-stack" id="${p}" style="--ds-gap:10px">
  <div class="ds-alert ds-alert--success" role="status"><strong>배포를 마쳤어요</strong><span>새 버전이 모든 리전에 적용되었습니다.</span><button class="ds-alert-close" data-ds-dismiss aria-label="닫기"></button></div>
  <div class="ds-alert ds-alert--warn" role="status"><strong>사용량 80% 도달</strong><span>요금제를 올리거나 사용량을 줄여 주세요.</span><button class="ds-alert-close" data-ds-dismiss aria-label="닫기"></button></div>
</div>`;

const toastButtons = () => `<div class="ds-row" style="--ds-gap:6px">
  <button class="ds-btn ds-btn--sm ds-btn--secondary" data-ds-toast="설정을 저장했어요" data-ds-tone="success">${I("check-circle")}토스트</button>
  <button class="ds-btn ds-btn--sm ds-btn--secondary" data-ds-toast="링크를 복사했어요">${I("copy")}링크 복사</button>
  <button class="ds-btn ds-btn--sm ds-btn--danger" commandfor="lx-dlg" command="show-modal">${I("trash")}삭제</button>
</div>`;

const badges = () => `<div class="ds-row" style="--ds-gap:6px">
  <span class="ds-badge ds-badge--accent ds-badge--dot">운영 중</span>
  <span class="ds-badge ds-badge--info">검토 중</span>
  <span class="ds-badge ds-badge--warn">대기</span>
  <span class="ds-badge ds-badge--danger">실패</span>
  <span class="ds-badge ds-badge--accent">${I("check")}Verified</span>
</div>`;

const progress = () => `<div class="ds-stack" style="--ds-gap:12px">
  <div class="ds-progress" role="progressbar" aria-valuenow="64" aria-valuemin="0" aria-valuemax="100" aria-label="사용량"><span style="--value:.64"></span></div>
  <div class="ds-progress ds-progress--indeterminate" role="progressbar" aria-label="불러오는 중"><span></span></div>
</div>`;

const checks = (p) => `<div class="ds-stack" style="--ds-gap:10px">
  <label class="ds-check"><input type="checkbox" checked>주간 리포트 받기</label>
  <label class="ds-check"><input type="checkbox">마케팅 소식 받기</label>
  <label class="ds-check"><input type="radio" name="${p}" checked>일반 배송</label>
  <label class="ds-check"><input type="radio" name="${p}">빠른 배송</label>
</div>`;

const acc = () => `<div class="ds-acc-group">
  <details class="ds-acc" open><summary>요금은 언제 청구되나요?</summary><p>매달 1일에 지난달 사용량만큼 청구됩니다.</p></details>
  <details class="ds-acc"><summary>팀원을 몇 명까지 초대할 수 있나요?</summary><p>프로 요금제는 10명, 팀 요금제는 제한이 없습니다.</p></details>
</div>`;

const dialog = () => `<dialog class="ds-dialog" id="lx-dlg" closedby="any" aria-labelledby="lx-dlg-t">
  <h2 id="lx-dlg-t">프로젝트를 삭제할까요?</h2>
  <p>‘새싹 마켓’과 배포 기록이 모두 삭제됩니다. 되돌릴 수 없습니다.</p>
  <div class="ds-dialog-actions">
    <button class="ds-btn ds-btn--secondary" commandfor="lx-dlg" command="close">취소</button>
    <button class="ds-btn ds-btn--danger" commandfor="lx-dlg" command="close" data-ds-toast="프로젝트를 삭제했어요">${I("trash")}삭제</button>
  </div>
</dialog>`;

const SWATCHES = ["accent", "accent-soft", "accent-ink", "ink", "ink-2", "surface-2", "danger", "warn-soft", "info-soft"];
const ICON_SET = ["check", "plus", "search", "home", "user", "bell", "settings", "calendar", "copy", "share", "trash", "eye", "info", "leaf", "arrow-right", "external"];
const foot = (cur, js = []) => `${dialog()}
${switcher(cur)}
<script src="${asset("/layouts/js/common.js")}" defer></script>
${js.map((f) => `<script src="${asset(`/layouts/js/${f}.js`)}" defer></script>`).join("\n")}
</body>
</html>
`;

// ── 1. Bento ─────────────────────────────────────────────
const bento = () => `${head("Bento", `<link rel="stylesheet" href="${asset("/site/site.css")}">\n<link rel="stylesheet" href="${asset("/layouts/bento.css")}">\n<script src="${asset("/site/site.js")}"></script>\n`)}
<body class="lx-bento">
<header class="bt-top">
  <a class="lx-brand" href="/"><span class="lx-mark">${I("leaf")}</span>디자인 시스템</a>
  <nav class="bt-nav" aria-label="섹션"><a href="#bt-made">예시</a><a href="#bt-base">기초</a><a href="https://github.com/wndgur2/ikki">GitHub</a></nav>
  ${themeSeg()}
</header>
<main data-spot>
<div class="bt-grid g1">
  <section class="bt t-hero" style="--i:0">
    <p class="lx-eyebrow">Calm, rounded, fast</p>
    <h1>깔끔하고,<br>둥글고, <em>빠르게.</em></h1>
    <p class="ds-lead">따뜻한 종이색 위에 이끼색 하나. 모든 컴포넌트가 CSS만으로 움직이고, 강조색 토큰 하나로 브랜드가 바뀝니다.</p>
    <div class="ds-row"><a class="ds-btn ds-btn--primary ds-btn--lg" href="#bt-made">${I("arrow-right")}예시 사이트 보기</a><a class="ds-btn ds-btn--secondary ds-btn--lg" href="#bt-base">기초 둘러보기</a></div>
  </section>
  <section class="bt t-num" style="--i:1"><b>${CSS_KB}<small>KB</small></b><span>CSS 전체 gzip</span></section>
  <section class="bt t-num t-accent" style="--i:2"><b>60<small>fps</small></b><span>4배 느린 폰에서도</span></section>
  <section class="bt t-brands" style="--i:3">
    <h2 class="bt-label">브랜드 4개, 시스템 1개</h2>
    <div class="bt-brands">${[["moss", "새싹 마켓", "#386F3B"], ["dusk", "노을 스테이", "#A8452B"], ["wave", "물결 노트", "#2C6386"], ["plum", "자두 플레이어", "#80406F"]].map(([k, n, h]) => `<span class="br-${k}"><i></i><b>${n}</b><code>${h}</code></span>`).join("")}</div>
  </section>
</div>
<h2 class="bt-sec" id="bt-made"><span>01</span>이 시스템으로 만든 것</h2>
<div class="bt-grid g2">
  ${showcase()}
</div>
<h2 class="bt-sec" id="bt-base"><span>02</span>기초</h2>
<div class="bt-grid g3">
  <section class="bt t-color" style="--i:0">
    <h2 class="bt-label">색</h2>
    <div class="bt-sw">${SWATCHES.slice(0, 6).map((n) => `<span style="--c:var(--ds-${n})" title="${n} ${hex(n).join(" / ")}"><i></i><code>${n}</code></span>`).join("")}</div>
  </section>
  <section class="bt t-type" style="--i:1"><h2 class="bt-label">타이포</h2><p class="bt-aa">Aa<span>가</span></p><p class="ds-small ds-muted">시스템 글꼴 · 0KB · 한영 한 줄</p></section>
  <section class="bt t-dark" style="--i:2">
    <h2 class="bt-label">다크에서도</h2>
    ${toggles("bt-t")}
    <div class="ds-progress" role="progressbar" aria-valuenow="64" aria-valuemin="0" aria-valuemax="100" aria-label="사용량"><span style="--value:.64"></span></div>
  </section>
  <section class="bt t-motion" style="--i:3"><h2 class="bt-label">모션</h2><div class="bt-orbit" aria-hidden="true"><i></i><i></i><i></i></div><p class="ds-small ds-muted">transform · opacity만</p></section>
  <section class="bt t-tabs" style="--i:4"><h2 class="bt-label">탭</h2>${tabs("bt-tab")}</section>
  <section class="bt t-alerts" style="--i:5"><h2 class="bt-label">알림</h2>${alertBench("bt-alerts")}</section>
  <section class="bt t-buttons" style="--i:6"><h2 class="bt-label">버튼</h2>${buttons()}${toastButtons()}</section>
  <section class="bt t-form" style="--i:7"><h2 class="bt-label">입력</h2>${field("bt-q", "검색", "Search projects", "search")}${checks("bt-ship")}</section>
  <section class="bt t-icons" style="--i:8"><h2 class="bt-label">아이콘 24</h2><div class="bt-icons">${ICON_SET.map((n) => I(n)).join("")}</div></section>
  <section class="bt t-radius" style="--i:9"><h2 class="bt-label">모서리</h2><div class="bt-nest" aria-hidden="true"><i></i><i></i><i></i></div><p class="ds-small ds-muted">연속 곡선 · 높이의 34%</p></section>
  <section class="bt t-badges" style="--i:10"><h2 class="bt-label">상태</h2>${badges()}${progress()}</section>
</div>
</main>
${foot("bento", ["bento"])}`;

// ── 2. Chapters (vertical scroll → horizontal story) ─────
const chapters = () => `${head("Chapters")}
<body class="lx-chapters">
<div class="ch-bar" aria-hidden="true"><i></i></div>
<header class="ch-top">
  <a class="lx-brand" href="/"><span class="lx-mark">${I("leaf")}</span>디자인 시스템</a>
  <nav class="ch-dots" aria-label="장">${["시작", "색", "타이포", "모양", "컴포넌트", "성능"].map((t, i) => `<button data-ch="${i}" aria-label="${i + 1}장 ${t}"><span>${String(i).padStart(2, "0")}</span>${t}</button>`).join("")}</nav>
  ${themeSeg()}
</header>
<main class="ch-scroll" style="--n:6">
  <div class="ch-pin">
    <div class="ch-rail">
      <section class="ch ch-0" style="--k:0">
        <p class="ch-num">00</p>
        <h1 class="ch-title">깔끔하고, 둥글고,<br><em>빠른</em> 인터페이스</h1>
        <p class="ds-lead">아래로 스크롤하세요. 장이 옆으로 넘어갑니다.</p>
        <p class="ch-hint" aria-hidden="true">${I("arrow-right")} Scroll</p>
      </section>
      <section class="ch ch-1" style="--k:1">
        <div class="ch-head"><p class="ch-num">01</p><h2 class="ch-title">색</h2><p class="ds-muted">종이색 바탕, 이끼색 하나. 녹색은 행동과 상태에만.</p></div>
        <div class="ch-bands">${SWATCHES.map((n) => `<span style="--c:var(--ds-${n})"><code>${n}<br>${hex(n)[0]}</code></span>`).join("")}</div>
      </section>
      <section class="ch ch-2" style="--k:2">
        <div class="ch-head"><p class="ch-num">02</p><h2 class="ch-title">타이포</h2><p class="ds-muted">기기 글꼴 그대로. 한글과 영문이 한 줄에.</p></div>
        <p class="ch-giant">Calm<br><span>차분하게</span></p>
      </section>
      <section class="ch ch-3" style="--k:3">
        <div class="ch-head"><p class="ch-num">03</p><h2 class="ch-title">모양과 모션</h2><p class="ds-muted">작은 것은 덜, 큰 것은 더 둥글게. 나가는 것은 짧게, 들어오는 것은 길게.</p></div>
        <div class="ch-shapes" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      </section>
      <section class="ch ch-4" style="--k:4">
        <div class="ch-head"><p class="ch-num">04</p><h2 class="ch-title">컴포넌트</h2></div>
        <div class="ch-comp">
          <div class="ds-card">${tabs("ch-tab")}</div>
          <div class="ds-card">${toggles("ch-t")}${buttons()}</div>
          <div class="ds-card">${alertBench("ch-alerts")}${toastButtons()}</div>
        </div>
      </section>
      <section class="ch ch-5" style="--k:5">
        <div class="ch-head"><p class="ch-num">05</p><h2 class="ch-title">성능</h2></div>
        <div class="ch-stats">
          <p><b>60</b><span>fps · CPU 4배 감속 폰</span></p>
          <p><b>${CSS_KB}</b><span>KB · CSS 전체 gzip</span></p>
          <p><b>9/9</b><span>JS 없이 동작</span></p>
          <p><b>32/32</b><span>WCAG AA 대비</span></p>
        </div>
      </section>
    </div>
  </div>
</main>
${foot("chapters", ["chapters"])}`;

// ── 3. Playground ────────────────────────────────────────
const playground = () => `${head("Playground")}
<body class="lx-play">
<aside class="pg-panel" aria-label="토큰 조절기">
  <a class="lx-brand" href="/"><span class="lx-mark">${I("leaf")}</span>디자인 시스템</a>
  <h1 class="pg-h">토큰 조절기</h1>
  <p class="ds-small ds-muted">값을 바꾸면 오른쪽 화면이 바로 바뀝니다. 대비는 바뀌지 않는 값만 열어 두었습니다.</p>
  <div class="pg-ctl"><span class="ds-label">테마</span>${themeSeg()}</div>
  <div class="pg-ctl"><label class="ds-label" for="pg-r">모서리 <output id="pg-r-out">1.0×</output></label><input class="pg-range" id="pg-r" type="range" min="0" max="2" step="0.1" value="1" data-var="--pg-r" data-out="×"></div>
  <div class="pg-ctl"><label class="ds-label" for="pg-d">밀도 <output id="pg-d-out">44px</output></label><input class="pg-range" id="pg-d" type="range" min="36" max="56" step="2" value="44" data-var="--pg-h" data-out="px"></div>
  <div class="pg-ctl"><label class="ds-label" for="pg-f">글자 크기 <output id="pg-f-out">16px</output></label><input class="pg-range" id="pg-f" type="range" min="14" max="19" step="1" value="16" data-var="--pg-f" data-out="px"></div>
  <div class="pg-ctl"><span class="ds-label">모션 속도</span>
    <div class="ds-seg" role="radiogroup" aria-label="모션 속도">
      <label><input type="radio" name="pg-m" value="0.5"><span>0.5×</span></label>
      <label><input type="radio" name="pg-m" value="1" checked><span>1×</span></label>
      <label><input type="radio" name="pg-m" value="2"><span>2×</span></label>
    </div></div>
  <div class="pg-ctl"><div class="pg-code-head"><span class="ds-label">이 설정의 CSS</span><button class="ds-btn ds-btn--sm ds-btn--ghost" id="pg-copy">${I("copy")}복사</button></div><pre class="pg-code" id="pg-code"></pre></div>
  <button class="ds-btn ds-btn--secondary ds-btn--block" id="pg-reset">기본값으로</button>
</aside>
<main class="pg-stage" id="pg-stage">
  <div class="pg-canvas">
    <section class="ds-card pg-app">
      <header class="pg-app-head"><div><p class="ds-small ds-muted">새싹 마켓</p><h2 class="ds-h3">프로젝트 설정</h2></div><span class="ds-badge ds-badge--accent ds-badge--dot">운영 중</span></header>
      <div class="pg-two">${field("pg-name", "프로젝트 이름", "새싹 마켓")}${field("pg-domain", "도메인", "sprout.market")}</div>
      ${toggles("pg-t")}
      ${tabs("pg-tab")}
      <div class="ds-row" style="justify-content:flex-end"><button class="ds-btn ds-btn--secondary">되돌리기</button><button class="ds-btn ds-btn--primary" data-ds-toast="설정을 저장했어요" data-ds-tone="success">${I("check")}저장</button></div>
    </section>
    <section class="ds-card pg-side">
      <h2 class="ds-h3">알림</h2>${alertBench("pg-alerts")}
    </section>
    <section class="ds-card pg-side">
      <h2 class="ds-h3">팀</h2>
      ${field("pg-q", "검색", "이름이나 이메일", "search")}
      <ul class="pg-people">${[["지", "지민", "관리자"], ["서", "서연", "편집자"], ["도", "도윤", "보기 전용"]].map(([a, n, r]) => `<li><span class="ds-avatar">${a}</span><span><b>${n}</b><small>${r}</small></span><button class="ds-btn ds-btn--sm ds-btn--ghost ds-btn--icon" aria-label="${n} 설정" data-ds-tip="설정">${I("settings")}</button></li>`).join("")}</ul>
      ${toastButtons()}
    </section>
    <section class="ds-card pg-side">
      <h2 class="ds-h3">요금</h2>
      <p class="pg-price"><b>₩19,000</b><span>/ 월</span></p>
      ${checks("pg-ship")}
      ${progress()}
      ${acc()}
    </section>
  </div>
</main>
${foot("playground", ["playground"])}`;

// ── 4. Editorial ─────────────────────────────────────────
const marquee = (words) => `<div class="ed-marquee" aria-hidden="true"><div>${[0, 1].map(() => `<span>${words.map((w) => `<b>${w}</b>${I("leaf")}`).join("")}</span>`).join("")}</div></div>`;
const editorial = () => `${head("Editorial")}
<body class="lx-ed">
<header class="ed-top">
  <a class="lx-brand" href="/"><span class="lx-mark">${I("leaf")}</span>디자인 시스템</a>
  <p class="ed-issue">Vol. 02 — 2026 겨울호</p>
  ${themeSeg()}
</header>
<main>
  <section class="ed-cover">
    <p class="lx-eyebrow">A field guide to calm interfaces</p>
    <h1 class="ed-mast"><span style="--d:0">깔끔하고,</span><span style="--d:1">둥글고,</span><span style="--d:2"><em>빠르게</em>.</span></h1>
    <div class="ed-deck"><p class="ds-lead">따뜻한 종이색 바탕, 형광기 없는 이끼색 하나, 그리고 transform과 opacity만으로 움직이는 화면. 이 호에서는 그 규칙을 한 장씩 넘겨 봅니다.</p><p class="ed-byline">글·디자인 — 디자인 시스템 팀<br>측정 — Chrome, CPU 4배 감속</p></div>
  </section>
  ${marquee(["Ikki #386F3B", "Paper #FCFAF6", "Superellipse", "440ms ease-out", "WCAG AA 32/32", `${CSS_KB}KB gzip`, "No webfont"])}
  <section class="ed-ch">
    <aside class="ed-side"><p class="ed-n">01</p><p class="ed-k">색</p></aside>
    <div class="ed-body">
      <h2 class="ed-h">녹색은 <em>말할 때만</em> 씁니다.</h2>
      <p class="ed-p ed-drop">강조색은 하나뿐입니다. 주 버튼, 켜진 스위치, 진행바처럼 행동과 상태를 말할 때만 등장하고, 나머지는 종이와 먹의 단계로 이야기합니다. 32개의 색 조합이 라이트와 다크에서 모두 WCAG AA를 넘습니다.</p>
      <figure class="ed-fig ed-reveal"><div class="ed-chips">${SWATCHES.map((n) => `<span style="--c:var(--ds-${n})"><i></i><b>${n}</b><code>${hex(n)[0]}</code></span>`).join("")}</div><figcaption>Fig. 01 — 팔레트. 왼쪽부터 강조, 먹, 상태.</figcaption></figure>
    </div>
  </section>
  <blockquote class="ed-pull ed-reveal">“나가는 것은 짧게,<br>들어오는 것은 <em>길게</em>.”</blockquote>
  <section class="ed-ch ed-invert">
    <aside class="ed-side"><p class="ed-n">02</p><p class="ed-k">모션</p></aside>
    <div class="ed-body">
      <h2 class="ed-h">레이아웃은 <em>움직이지 않습니다.</em></h2>
      <p class="ed-p">높이도, 그림자도 애니메이션하지 않습니다. 미리 그려 둔 층의 투명도와 위치만 바꿉니다. 그래서 느린 폰에서도 프레임이 떨어지지 않습니다.</p>
      <figure class="ed-fig ed-reveal"><div class="ed-grid2"><div class="ds-card">${tabs("ed-tab")}</div><div class="ds-card">${alertBench("ed-alerts")}</div></div><figcaption>Fig. 02 — 탭 전환과 알림 추가. 직접 눌러 보세요.</figcaption></figure>
    </div>
  </section>
  <section class="ed-ch">
    <aside class="ed-side"><p class="ed-n">03</p><p class="ed-k">부품</p></aside>
    <div class="ed-body">
      <h2 class="ed-h">작은 것은 덜, <em>큰 것은 더</em> 둥글게.</h2>
      <figure class="ed-fig ed-reveal"><div class="ed-grid3">
        <div class="ds-card">${buttons()}${toastButtons()}</div>
        <div class="ds-card">${toggles("ed-t")}${checks("ed-ship")}</div>
        <div class="ds-card">${field("ed-q", "검색", "Search projects", "search")}${badges()}${progress()}</div>
      </div><figcaption>Fig. 03 — 버튼, 선택 컨트롤, 입력과 상태.</figcaption></figure>
    </div>
  </section>
  <section class="ed-stats">
    ${[["60", "fps", "CPU 4배 감속에서 6개 시나리오"], [CSS_KB, "KB", "CSS 전체 gzip"], ["0", "KB", "웹폰트 다운로드"], ["9/9", "", "JS 없이 동작"]].map(([b, u, t]) => `<p class="ed-reveal"><b>${b}<small>${u}</small></b><span>${t}</span></p>`).join("")}
  </section>
  ${marquee(["다음 호: 데이터 표", "차트 색", "빈 상태", "온보딩"])}
</main>
${foot("editorial", [])}`;

// ── 5. Canvas ────────────────────────────────────────────
const frame = (id, x, y, w, title, body) => `<section class="cv-frame" id="${id}" style="--x:${x}px;--y:${y}px;width:${w}px" data-title="${title}"><h2 class="cv-frame-t">${title}</h2><div class="cv-frame-b">${body}</div></section>`;
const canvas = () => `${head("Canvas")}
<body class="lx-canvas">
<header class="cv-top">
  <a class="lx-brand" href="/"><span class="lx-mark">${I("leaf")}</span>디자인 시스템</a>
  <nav class="cv-jumps" aria-label="아트보드"></nav>
  ${themeSeg()}
</header>
<div class="cv-view" id="cv-view" tabindex="0" aria-label="캔버스. 끌어서 이동하고, Ctrl 또는 두 손가락으로 확대합니다.">
  <div class="cv-world" id="cv-world">
    ${frame("cv-cover", 0, 0, 760, "Cover", `<p class="lx-eyebrow">Calm, rounded, fast</p><h1 class="cv-title">깔끔하고, 둥글고,<br><em>빠른</em> 인터페이스</h1><p class="ds-lead">빈 곳을 끌어서 둘러보세요. Ctrl+휠 또는 두 손가락으로 확대합니다.</p>`)}
    ${frame("cv-color", 820, 0, 560, "Color", `<div class="cv-sw">${SWATCHES.map((n) => `<span style="--c:var(--ds-${n})"><i></i><b>${n}</b><code>${hex(n).join(" / ")}</code></span>`).join("")}</div>`)}
    ${frame("cv-type", 0, 420, 760, "Type", `<p class="cv-type-xl">Calm by design</p><p class="cv-type-l">차분하게 반응하는 화면</p><p>본문은 16px, 줄 간격 1.6. Mixed text like “API 키 3개, 99.9% uptime” keeps one baseline.</p>`)}
    ${frame("cv-icons", 820, 640, 560, "Icons", `<div class="cv-icons">${ICON_SET.map((n) => `<span>${I(n)}<small>${n}</small></span>`).join("")}</div>`)}
    ${frame("cv-buttons", 1440, 0, 620, "Buttons", `${buttons()}${toastButtons()}`)}
    ${frame("cv-forms", 1440, 330, 620, "Forms", `<div class="cv-two">${field("cv-q", "검색", "Search projects", "search")}${field("cv-n", "프로젝트 이름", "새싹 마켓")}</div><div class="cv-two">${toggles("cv-t")}${checks("cv-ship")}</div>`)}
    ${frame("cv-nav", 0, 860, 760, "Tabs & Accordion", `${tabs("cv-tab")}${acc()}`)}
    ${frame("cv-feedback", 1440, 860, 620, "Feedback", `${alertBench("cv-alerts")}${badges()}${progress()}`)}
  </div>
</div>
<div class="cv-tools">
  <button class="ds-btn ds-btn--secondary ds-btn--icon ds-btn--sm" id="cv-out" aria-label="축소" data-ds-tip="축소">${I("minus")}</button>
  <output id="cv-zoom" class="cv-zoom">100%</output>
  <button class="ds-btn ds-btn--secondary ds-btn--icon ds-btn--sm" id="cv-in" aria-label="확대" data-ds-tip="확대">${I("plus")}</button>
  <button class="ds-btn ds-btn--secondary ds-btn--sm" id="cv-fit">전체 보기</button>
</div>
<div class="cv-mini" aria-hidden="true"><div class="cv-mini-in" id="cv-mini"></div></div>
${foot("canvas", ["canvas"])}`;

// ── gallery ──────────────────────────────────────────────
const gallery = () => `${head("레이아웃 제안")}
<body class="lx-gallery">
<main class="ds-container">
  <a class="lx-brand" href="/"><span class="lx-mark">${I("leaf")}</span>디자인 시스템</a>
  <h1 class="lg-h">레이아웃 제안 5가지</h1>
  <p class="ds-lead">레퍼런스 페이지를 어떻게 보여 줄지에 대한 다섯 가지 방향입니다. 모두 실제 컴포넌트로 만들어 직접 눌러 볼 수 있습니다.</p>
  <ol class="lg-list">
    ${LAYOUTS.map((l) => `<li><a class="lg-card lg-${l.id}" href="/layouts/${l.id}.html"><span class="lg-n">${String(l.n).padStart(2, "0")}</span><span class="lg-art" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="lg-txt"><b>${l.ko} <small>${l.name}</small></b><span>${l.line}</span></span>${I("arrow-right")}</a></li>`).join("")}
  </ol>
</main>
<script src="${asset("/layouts/js/common.js")}" defer></script>
</body>
</html>
`;

mkdirSync(OUT, { recursive: true });
const pages = { "index.html": gallery(), "bento.html": bento(), "chapters.html": chapters(), "playground.html": playground(), "editorial.html": editorial(), "canvas.html": canvas() };
for (const [f, s] of Object.entries(pages)) writeFileSync(`${OUT}/${f}`, s);
console.log(Object.keys(pages).length, "pages →", OUT);
