// Measures how long a link or button click takes to show the next page.
// Usage: npm run measure:nav  (site served at $DS_URL, default http://localhost:4173/; point it at production too)
//
// "Shown" = the first frame of the next page: its pagereveal event, the moment the page transition starts drawing it
// (or its first animation frame where pagereveal is missing). Read in that page as an absolute time, compared with
// the click time taken in the old page. For native transitions also report click to animation
// completion separately, so a slow finish cannot hide behind a fast first frame.
// Chrome is driven over raw CDP, not Playwright: Playwright's instrumentation delays cross-document view transitions
// by ~350ms, which a real visitor never sees. Any DevTools client turns prerendering off, so this measures the
// prefetch-only path: the slower case. A real Chromium visitor also gets the hovered page prerendered.
// Desktop: 1440×900, the pointer rests on the link 250ms before the click, like a person aiming at it.
// Phone: 390×844 touch emulation with the CPU 4× slower; a tap gives no hover. Reported, not gated: CPU-bound.
// ONLY=desktop|phone and ROUTE='["label","start","selector"]' narrow a run.
// Each run uses a fresh browser context (empty cache), loads the start page, waits 800ms, then clicks.
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BASE = process.env.DS_URL || "http://localhost:4173/";
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const RUNS = +(process.env.RUNS || 5);
const LIMIT = +(process.env.NAV_LIMIT || 100); // ms, gates the desktop routes; phone (CPU 4× slower) is reported
if (!Number.isInteger(RUNS) || RUNS < 1 || !Number.isFinite(LIMIT) || LIMIT <= 0) throw new Error("Invalid measurement settings");
const median = (a) => { const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// [label, start page, link or submit button selector on it]
const ROUTES = process.env.ROUTE ? [JSON.parse(process.env.ROUTE)] : [
  ["홈 → 문서", "", '.st-nav a[href="/docs/"]'],
  ["홈 → 새싹 마켓", "", '[data-site] .sc-logo[href="/examples/sprout/"]'],
  ["홈 → 노을 스테이", "", '[data-site] .sc-logo[href="/examples/noeul/"]'],
  ["홈 → 물결 노트", "", '[data-site] .sc-logo[href="/examples/mulgyeol/"]'],
  ["홈 → 장바구니 담기", "", '[data-demo="add"] button[value="tomato"]'],
  ["홈 → 숙소 상세", "", '[data-demo="book"] .sc-item a[href*="/s/seaside.html"]'],
  ["홈 → 숙소 예약", "", '[data-demo="book"] button[value="seaside"]'],
  ["홈 → 노트 만들기", "", '[data-demo="note"] button'],
  ["문서 → 예시 목록", "docs/", '.st-nav a[href="/examples/"]'],
  ["예시 목록 → 새싹 마켓", "examples/", 'a[href="/examples/sprout/"]'],
  ["새싹 마켓 → 상품", "examples/sprout/", 'a[href="/examples/sprout/p/tomato.html"]'],
  ["상품 → 장바구니", "examples/sprout/p/tomato.html", 'a[href="/examples/sprout/cart.html"]'],
  ["노을 스테이 → 숙소", "examples/noeul/", 'a[href="/examples/noeul/s/hanok.html"]'],
  ["문서 → English (같은 문서)", "docs/", '.st-lang a[data-lang="en"]'],
  ["상품 → English (같은 문서)", "examples/sprout/p/tomato.html", '.st-lang a[data-lang="en"]'],
];
const DEVICES = {
  desktop: { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false },
  phone: { width: 390, height: 844, deviceScaleFactor: 3, mobile: true },
};
// A language switch stays on the same document (site.js swaps <body>): there "shown" is the first frame after <html lang> changes.
const STAMP = `(() => { const now = () => performance.timeOrigin + performance.now();
  const mark = (event) => {
    window.__shownAt = now();
    if (event.viewTransition) window.__transitionEnd = event.viewTransition.finished.then(now, () => null);
  };
  if ("onpagereveal" in window) addEventListener("pagereveal", mark, { once: true }); else requestAnimationFrame(mark);
  new MutationObserver(() => requestAnimationFrame(() => { window.__swappedAt = now(); }))
    .observe(document, { subtree: true, attributes: true, attributeFilter: ["lang"] }); })();`;

// ── minimal CDP client ───────────────────────────────────
const profile = mkdtempSync(join(tmpdir(), "ds-nav-"));
const chrome = spawn(CHROME, [`--user-data-dir=${profile}`, "--remote-debugging-port=0", "--headless", "--no-first-run", "--no-default-browser-check", "--window-size=1440,900", ...(process.env.CI ? ["--no-sandbox"] : []), "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
let diagnostics = "";
chrome.stderr.on("data", chunk => { diagnostics = (diagnostics + chunk).slice(-2000); });
process.on("exit", () => { if (!chrome.killed) chrome.kill(); });
let endpoint;
for (let i = 0; i < 300 && chrome.exitCode === null; i++) {
  try {
    const [port, path] = readFileSync(join(profile, "DevToolsActivePort"), "utf8").split("\n");
    if (port && path) { endpoint = `ws://127.0.0.1:${port}${path}`; break; }
  } catch (err) { if (err.code !== "ENOENT") throw err; }
  await sleep(100);
}
if (!endpoint) throw new Error(`Chrome failed to start: ${diagnostics}`);
const ws = new WebSocket(endpoint);
await new Promise((resolve, reject) => {
  ws.addEventListener("open", resolve, { once: true });
  ws.addEventListener("error", reject, { once: true });
});
let seq = 0;
const pending = new Map();
ws.addEventListener("message", (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } });
const send = (method, params = {}, sessionId) => new Promise((res, rej) => {
  const id = ++seq;
  pending.set(id, (d) => (d.error ? rej(new Error(`${method}: ${d.error.message}`)) : res(d.result)));
  ws.send(JSON.stringify({ id, method, params, sessionId }));
});

const out = {};
console.log((await send("Browser.getVersion")).product);
for (const [dev, m] of Object.entries(DEVICES).filter(([k]) => !process.env.ONLY || k === process.env.ONLY)) {
  for (const [label, from, sel] of ROUTES) {
    const runs = [], finishes = [];
    for (let r = 0; r < RUNS; r++) {
      const { browserContextId } = await send("Target.createBrowserContext");
      const { targetId } = await send("Target.createTarget", { url: "about:blank", browserContextId });
      const { sessionId: s } = await send("Target.attachToTarget", { targetId, flatten: true });
      const cmd = (method, params) => send(method, params, s);
      const js = async (expression) => (await cmd("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result.value;
      await cmd("Page.enable");
      // LATENCY=<ms>: add a round-trip delay to every request (a local server has none; production has some)
      if (process.env.LATENCY) { await cmd("Network.enable"); await cmd("Network.emulateNetworkConditions", { offline: false, latency: +process.env.LATENCY, downloadThroughput: -1, uploadThroughput: -1 }); }
      await cmd("Page.addScriptToEvaluateOnNewDocument", { source: STAMP });
      await cmd("Emulation.setDeviceMetricsOverride", m);
      if (m.mobile) await cmd("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
      const start = new URL(from, BASE).href;
      await cmd("Page.navigate", { url: start });
      for (let i = 0; i < 100 && (await js("document.readyState").catch(() => "")) !== "complete"; i++) await sleep(50);
      if (m.mobile) await cmd("Emulation.setCPUThrottlingRate", { rate: 4 });
      await sleep(800); // reading time: lets prefetch finish, as it would for a person
      const box = await js(`(() => { const a = [...document.querySelectorAll(${JSON.stringify(sel)})].find((el) => el.getClientRects().length) /* the visible one: a link can sit in the header on desktop and the tab bar on phones */; a.scrollIntoView({ block: "center", behavior: "instant" });
        const b = a.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2;
        return { x, y, path: a.pathname || new URL(a.form.action).pathname, hit: document.elementFromPoint(x, y)?.closest("a,button") === a }; })()`);
      if (!box?.path) throw new Error(`${dev} ${label}: no visible control for ${sel}`);
      await sleep(100);
      let t0;
      if (m.mobile) {
        t0 = await js("performance.timeOrigin + performance.now()");
        await cmd("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: box.x, y: box.y }] });
        await cmd("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      } else {
        await cmd("Input.dispatchMouseEvent", { type: "mouseMoved", x: box.x, y: box.y });
        await sleep(250);
        t0 = await js("performance.timeOrigin + performance.now()");
        await cmd("Input.dispatchMouseEvent", { type: "mousePressed", x: box.x, y: box.y, button: "left", clickCount: 1 });
        await cmd("Input.dispatchMouseEvent", { type: "mouseReleased", x: box.x, y: box.y, button: "left", clickCount: 1 });
      }
      let shown;
      for (let i = 0; i < 100 && !shown; i++) {
        await sleep(30);
        shown = await js(`location.pathname === ${JSON.stringify(box.path)} && [window.__swappedAt, window.__shownAt].find((v) => v > ${t0})`).catch(() => null);
      }
      if (!shown) throw new Error(`${dev} ${label}: next page never showed (at ${await js("location.href")}, hit ${JSON.stringify(box)})`);
      runs.push(shown - t0);
      const finished = await js("window.__transitionEnd");
      if (finished >= shown) finishes.push(finished - t0);
      await send("Target.disposeBrowserContext", { browserContextId });
    }
    const k = `${dev} · ${label}`;
    const samples = runs.map(ms => +ms.toFixed(2));
    out[k] = { median: median(runs), max: Math.round(Math.max(...runs)), samples };
    if (finishes.length === RUNS) {
      out[k].transitionEndMedian = median(finishes);
      console.log(`  ${k} · click to transition end ${out[k].transitionEndMedian.toFixed(2)}ms (median)`);
    }
    console.log(dev.padEnd(8), label.padEnd(16), `median ${out[k].median.toFixed(2)}ms  max ${out[k].max}ms  samples [${samples.join(", ")}]`);
  }
}
ws.close();
chrome.kill();
await sleep(300);
rmSync(profile, { recursive: true, force: true });

if (process.env.NAV_OUT) writeFileSync(process.env.NAV_OUT, JSON.stringify({ base: BASE, runs: RUNS, out }, null, 2) + "\n");
if (!Object.keys(out).length) throw new Error("No routes measured");
const slow = Object.entries(out).filter(([k, v]) => k.startsWith("desktop") && !(v.median < LIMIT));
if (slow.length) { console.error(`\nExpected < ${LIMIT}ms:\n- ` + slow.map(([k, v]) => `${k}: ${v.median}ms`).join("\n- ")); process.exit(1); }
if (process.env.ONLY !== "phone") console.log(`\nDesktop routes under ${LIMIT}ms (median of ${RUNS}).`);
