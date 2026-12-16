// Measures the three success criteria against the built files and the reference page.
// Usage: npm run build && npm run measure  (needs the site served at $DS_URL, default http://localhost:4173/)
// Component checks run on the docs page (/docs/); the busiest scenario runs on the home page (/).
import { readFileSync, writeFileSync } from "node:fs";
import { gzipSync, brotliCompressSync, constants } from "node:zlib";
import { chromium } from "playwright-core";

const BASE = process.env.DS_URL || "http://localhost:4173/";
const URL = new globalThis.URL("docs/", BASE).href;
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const CPU_SLOWDOWN = 4; // Lighthouse's "mid-tier mobile" CPU throttle
const RUNS = 5;
const MIN_FPS = 58;
const MAX_P95_MS = 17;

const median = (a) => { const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const kb = (n) => (n / 1024).toFixed(2);

// ── 1. Size ──────────────────────────────────────────────
const size = {};
for (const f of ["dist/ds.min.css", "dist/ds.js"]) {
  const buf = readFileSync(f);
  size[f] = {
    raw: buf.length,
    gzip: gzipSync(buf, { level: 9 }).length,
    brotli: brotliCompressSync(buf, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).length,
  };
}

// ── Contrast (WCAG 2.x) from tokens.css ──────────────────
const tokens = readFileSync("src/tokens.css", "utf8");
const pair = (name) => {
  const m = tokens.match(new RegExp(`--ds-${name}:\\s*light-dark\\((#[0-9a-f]{6}),\\s*(#[0-9a-f]{6})\\)`, "i"));
  return m ? [m[1], m[2]] : null;
};
const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
// Every foreground/background pair the components draw. Text needs 4.5:1; control edges, icons and focus rings 3:1 (WCAG 1.4.11).
const contrastPairs = [
  ...["bg", "surface", "surface-2", "raised"].flatMap((bg) => [["ink", bg, 4.5], ["ink-2", bg, 4.5]]),
  ["ink-3", "bg", 4.5], ["ink-3", "raised", 4.5], ["ink-3", "surface", 4.5],
  ["on-accent", "accent", 4.5], ["accent-ink", "accent-soft", 4.5], ["accent-ink", "bg", 4.5], ["accent-ink", "raised", 4.5],
  ["on-danger", "danger", 4.5], ["danger-ink", "danger-soft", 4.5], ["danger-ink", "raised", 4.5],
  ["warn-ink", "warn-soft", 4.5], ["info-ink", "info-soft", 4.5],
  ["on-inverse", "inverse", 4.5], ["inverse-ok", "inverse", 3], ["inverse-bad", "inverse", 3],
  ["border-strong", "raised", 3], ["border-strong", "bg", 3], ["border-strong", "surface-2", 3],
  ["accent", "raised", 3], ["accent", "bg", 3], ["accent", "surface-2", 3], ["danger", "raised", 3],
  ["focus", "bg", 3], ["focus", "raised", 3],
];
const contrast = contrastPairs.map(([fg, bg, min]) => {
  const f = pair(fg), b = pair(bg);
  const light = ratio(f[0], b[0]), dark = ratio(f[1], b[1]);
  return { fg, bg, min, light: +light.toFixed(2), dark: +dark.toFixed(2), pass: light >= min && dark >= min };
});

// ── Browser ──────────────────────────────────────────────
const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true };

// Frame sampler: counts requestAnimationFrame callbacks; a frame over 25ms means at least one dropped 60Hz frame.
const sampler = `window.__sample = (ms) => new Promise((res) => {
  const t = []; const t0 = performance.now();
  const f = (now) => { t.push(now); if (now - t0 < ms) requestAnimationFrame(f); else res(t); };
  requestAnimationFrame(f);
});`;
const frameStats = (t) => {
  const d = t.slice(1).map((v, i) => v - t[i]);
  const dur = (t.at(-1) - t[0]) / 1000;
  return { fps: (d.length / dur), p95: [...d].sort((a, b) => a - b)[Math.floor(d.length * 0.95)], dropped: d.filter((x) => x > 25).length, frames: d.length };
};

const scenarios = {
  "모션 레인 4개 왕복 (스위치 토글)": async (page) => {
    await page.evaluate(() => document.querySelector("#motion").scrollIntoView());
    return page.evaluate(async () => {
      const sw = document.getElementById("motion-go");
      const iv = setInterval(() => sw.click(), 400);
      const t = await window.__sample(4000); clearInterval(iv); return t;
    });
  },
  "대화상자 열기·닫기 반복 (바텀 시트)": async (page) => page.evaluate(async () => {
    const d = document.getElementById("dlg-delete");
    const iv = setInterval(() => (d.open ? d.close() : d.showModal()), 450);
    const t = await window.__sample(4000); clearInterval(iv); d.close(); return t;
  }),
  "토스트 연속 표시": async (page) => page.evaluate(async () => {
    const iv = setInterval(() => window.ds.toast("저장했어요", { tone: "success", timeout: 900 }), 300);
    const t = await window.__sample(4000); clearInterval(iv); return t;
  }),
  "알림 추가·닫기 반복 (아래 알림이 미끄러짐)": async (page) => {
    await page.evaluate(() => document.querySelector("#alerts").scrollIntoView({ block: "center" }));
    return page.evaluate(async () => {
      const tones = ["success", "info", "warn", "danger"]; let i = 0;
      const iv = setInterval(() => {
        const box = document.getElementById("alerts");
        if (i % 2) window.ds.dismiss(box.querySelector(".ds-alert:not([data-leaving])"));
        else document.querySelector(`[data-add-alert="${tones[(i / 2) % 4]}"]`).click();
        i++;
      }, 350);
      const t = await window.__sample(4000); clearInterval(iv); return t;
    });
  },
  "스켈레톤·스피너·진행바 상시 애니메이션": async (page) => {
    await page.evaluate(() => document.querySelector(".ds-skeleton").scrollIntoView({ block: "center" }));
    return page.evaluate(() => window.__sample(4000));
  },
  "스위치·체크박스·탭 연타": async (page) => {
    await page.evaluate(() => document.querySelector(".ds-tabs").scrollIntoView({ block: "center" }));
    return page.evaluate(async () => {
      const els = [...document.querySelectorAll('.ds-switch, .ds-check input[type="checkbox"]:not(:disabled), .ds-tabs input')];
      let i = 0; const iv = setInterval(() => els[i++ % els.length].click(), 120);
      const t = await window.__sample(4000); clearInterval(iv); return t;
    });
  },
  "홈: 사이트 카드 스크롤 + 숲길 탭 전환 + 음악 재생 + 채팅": async (page) => {
    await page.goto(BASE, { waitUntil: "load" });
    await page.evaluate(() => document.getElementById("made").scrollIntoView());
    await page.waitForTimeout(600);
    return page.evaluate(async () => {
      document.querySelector(".mu-toggle").click();
      const cards = [...document.querySelectorAll("a[data-site]")];
      const tabs = [...document.querySelectorAll(".ph-bar input")];
      if (cards.length !== 3 || tabs.length !== 3) throw new Error("Missing site cards or Trails tabs");
      const stops = [...cards, document.querySelector(".t-phone"), document.querySelector(".t-music"), document.querySelector(".t-chat")];
      let i = 0;
      const iv = setInterval(() => {
        stops[i % stops.length].scrollIntoView({ block: "center" });
        tabs[i % tabs.length].click();
        i++;
      }, 500);
      const t = await window.__sample(4000); clearInterval(iv); return t;
    });
  },
};

const fps = {};
for (const [name, run] of Object.entries(scenarios)) {
  const runs = [];
  for (let r = 0; r < RUNS; r++) {
    const ctx = await browser.newContext(phone);
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await page.addInitScript(sampler);
    await page.goto(URL, { waitUntil: "load" });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU_SLOWDOWN });
    await cdp.send("Performance.enable");
    const before = Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((m) => [m.name, m.value]));
    const st = frameStats(await run(page));
    const after = Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((m) => [m.name, m.value]));
    runs.push({ ...st, layouts: after.LayoutCount - before.LayoutCount });
    await ctx.close();
  }
  fps[name] = {
    fps: +median(runs.map((r) => r.fps)).toFixed(1),
    p95: +median(runs.map((r) => r.p95)).toFixed(1),
    dropped: median(runs.map((r) => r.dropped)),
    frames: median(runs.map((r) => r.frames)),
    layouts: median(runs.map((r) => r.layouts)),
  };
}

// Idle animations must not cause layout: count layouts while only infinite CSS animations run.
{
  const ctx = await browser.newContext(phone);
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await page.goto(URL, { waitUntil: "load" });
  await page.evaluate(() => document.querySelector(".ds-skeleton").scrollIntoView({ block: "center" }));
  await page.waitForTimeout(500);
  await cdp.send("Performance.enable");
  const m = async () => Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((x) => [x.name, x.value]));
  const a = await m(); await page.waitForTimeout(3000); const b = await m();
  fps.__idleLayouts = b.LayoutCount - a.LayoutCount;
  fps.__idleStyle = b.RecalcStyleCount - a.RecalcStyleCount;
  await ctx.close();
}

// ── Network + CLS ────────────────────────────────────────
const net = { fonts: 0, scripts: [], css: [] };
let cls = 0;
{
  const ctx = await browser.newContext(phone);
  const page = await ctx.newPage();
  page.on("request", (r) => {
    const t = r.resourceType();
    if (t === "font") net.fonts++;
    if (t === "script") net.scripts.push(r.url().replace(BASE, ""));
    if (t === "stylesheet") net.css.push(r.url().replace(BASE, ""));
  });
  await page.addInitScript(() => {
    window.__cls = 0;
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto(URL, { waitUntil: "load" });
  await page.waitForTimeout(1500);
  cls = await page.evaluate(() => window.__cls);
  await ctx.close();
}

// ── 3. Works without JavaScript ──────────────────────────
const noJs = {};
{
  const ctx = await browser.newContext({ ...phone, javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: "load" });
  const check = async (name, fn) => { try { noJs[name] = !!(await fn()); } catch { noJs[name] = false; } };
  // Playwright's own evaluate still works with page JS disabled; clicks are real input events.
  await check("스위치", async () => { await page.locator("#s-2").click(); return page.locator("#s-2").isChecked(); });
  await check("체크박스", async () => { const c = page.locator('.ds-check input[type="checkbox"]').nth(1); await c.click(); return c.isChecked(); });
  await check("라디오", async () => { const r = page.locator('input[name="ship"]').nth(1); await r.click(); return r.isChecked(); });
  await check("탭", async () => { await page.locator(".ds-tabs .ds-seg label").nth(1).click(); return page.locator(".ds-panels > *").nth(1).isVisible(); });
  await check("아코디언", async () => { await page.locator(".ds-acc summary").nth(1).click(); return page.locator(".ds-acc").nth(1).evaluate((e) => e.open); });
  await check("툴팁", async () => { const b = page.locator("[data-ds-tip]").first(); await b.focus(); await page.keyboard.press("Tab"); await page.keyboard.press("Shift+Tab"); await page.waitForTimeout(600); return b.evaluate((e) => getComputedStyle(e, "::after").opacity === "1"); });
  await check("입력 오류 표시", async () => { await page.locator("#f-email").fill("abc"); await page.keyboard.press("Tab"); return page.locator("#f-email").evaluate((e) => e.matches(":user-invalid")); });
  // Smooth scrolling on a long page can outlast Playwright's "stable" wait; jump first, as a user who already scrolled there would be.
  await check("모션 데모", async () => { await page.locator("#motion").evaluate((e) => e.scrollIntoView({ behavior: "instant" })); await page.locator('label[for="motion-go"]').click(); return page.locator("#motion-go").isChecked(); });
  await check("대화상자 (command 속성)", async () => {
    const native = await page.evaluate(() => "command" in HTMLButtonElement.prototype);
    await page.locator('[commandfor="dlg-delete"][command="show-modal"]').click();
    return native && page.locator("#dlg-delete").evaluate((d) => d.open);
  });
  await ctx.close();
}
const chromeVersion = browser.version();
await browser.close();

// ── Report ───────────────────────────────────────────────
const cssGz = size["dist/ds.min.css"].gzip;
const fpsRows = Object.entries(fps).filter(([k]) => !k.startsWith("__"));
const minFps = Math.min(...fpsRows.map(([, v]) => v.fps));
const frameFailures = fpsRows.filter(([, v]) => !(v.fps >= MIN_FPS && v.p95 <= MAX_P95_MS));
const allNoJs = Object.values(noJs).every(Boolean);
const result = { date: new Date().toLocaleDateString("sv-SE"), chrome: chromeVersion, cpuSlowdown: CPU_SLOWDOWN, runs: RUNS, size, net, cls, fps, noJs, contrast };
writeFileSync("docs/perf.json", JSON.stringify(result, null, 2) + "\n");

const md = [
  `# 성능 측정 결과 (${result.date})`,
  "",
  `환경: Chrome ${chromeVersion} 헤드리스, 390×844 모바일 에뮬레이션(DPR 3, 터치), CPU ${CPU_SLOWDOWN}배 감속(Lighthouse "mid-tier mobile" 기준), 시나리오마다 ${RUNS}회 실행 후 중앙값.`,
  "재현: `npm run build && npm run measure` (저장소 루트를 http://localhost:4173/ 에 띄운 상태)",
  "",
  "## 완성 기준",
  "",
  "| 기준 | 목표 | 측정 | 결과 |",
  "|---|---|---|---|",
  `| 1. 애니메이션 프레임 | 60fps (최소 ${MIN_FPS}fps, p95 ≤ ${MAX_P95_MS}ms) | 최저 시나리오 ${minFps.toFixed(1)}fps | ${frameFailures.length ? "미달" : "통과"} |`,
  `| 2. CSS 크기 | gzip 15KB 이하 | gzip ${kb(cssGz)}KB (brotli ${kb(size["dist/ds.min.css"].brotli)}KB, 원본 ${kb(size["dist/ds.min.css"].raw)}KB) | ${cssGz <= 15 * 1024 ? "통과" : "미달"} |`,
  `| 3. JS 없이 동작 | 기본 컴포넌트 전부 | ${Object.values(noJs).filter(Boolean).length}/${Object.keys(noJs).length} 통과 | ${allNoJs ? "통과" : "아래 표 참고"} |`,
  "",
  "## 1. 프레임 (rAF 기준, 4초씩)",
  "",
  "| 시나리오 | fps | p95 프레임 간격 | 25ms 넘은 프레임 | 레이아웃 횟수 |",
  "|---|---|---|---|---|",
  ...fpsRows.map(([k, v]) => `| ${k} | ${v.fps} | ${v.p95}ms | ${v.dropped} / ${v.frames} | ${v.layouts} |`),
  "",
  `상시 애니메이션(스켈레톤·스피너·진행바)만 3초 돌 때 레이아웃 ${fps.__idleLayouts}회, 스타일 재계산 ${fps.__idleStyle}회.`,
  "",
  "## 2. 크기와 네트워크",
  "",
  "| 파일 | 원본 | gzip | brotli |",
  "|---|---|---|---|",
  ...Object.entries(size).map(([f, s]) => `| ${f} | ${kb(s.raw)}KB | ${kb(s.gzip)}KB | ${kb(s.brotli)}KB |`),
  "",
  `웹폰트 요청 ${net.fonts}개, 스크립트 ${net.scripts.length}개(${net.scripts.join(", ")}), CLS ${cls.toFixed(4)}.`,
  "",
  "## 3. JavaScript를 끈 상태",
  "",
  "| 컴포넌트 | 동작 |",
  "|---|---|",
  ...Object.entries(noJs).map(([k, v]) => `| ${k} | ${v ? "동작" : "안 됨"} |`),
  "",
  "## 대비 (WCAG)",
  "",
  "| 글자 / 배경 | 기준 | 라이트 | 다크 | 결과 |",
  "|---|---|---|---|---|",
  ...contrast.map((c) => `| ${c.fg} / ${c.bg} | ${c.min}:1 | ${c.light}:1 | ${c.dark}:1 | ${c.pass ? "통과" : "미달"} |`),
  "",
].join("\n");
writeFileSync("docs/perf.md", md);
console.log(md);

// ── Gate (CI) ────────────────────────────────────────────
const failures = [];
if (result.size["dist/ds.min.css"].gzip > 15 * 1024) failures.push(`CSS gzip ${result.size["dist/ds.min.css"].gzip}B > 15KB`);
for (const c of contrast) if (!c.pass) failures.push(`contrast ${c.fg}/${c.bg} ${c.light}/${c.dark} < ${c.min}`);
for (const [k, v] of Object.entries(noJs)) if (!v) failures.push(`no-JS: ${k}`);
for (const [k, v] of frameFailures) failures.push(`${k}: ${v.fps}fps, p95 ${v.p95}ms`);
if (failures.length) { console.error("\nFAILED:\n- " + failures.join("\n- ")); process.exit(1); }
console.log("\nAll gates passed.");
