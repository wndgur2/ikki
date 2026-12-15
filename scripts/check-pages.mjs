// Check the actual HTML served by Vercel, in both languages, without external services.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { chromium } from "playwright-core";

const mode = process.argv[2];
assert.ok(["runtime", "design"].includes(mode));
const base = process.env.DS_URL || "http://127.0.0.1:4173/";
const paths = execFileSync("git", ["ls-files", "-z", "*.html"], { encoding: "utf8" })
  .split("\0").filter(f => f && !f.startsWith("artifact/"));
assert.ok(paths.includes("index.html") && paths.includes("en/index.html"));
const failures = new Set();
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
});
try {
  const configs = mode === "runtime" ? [[1440, "light"]] :
    [[320, "light"], [390, "dark"], [768, "light"], [1440, "dark"]];
  for (const [width, colorScheme] of configs) {
    const page = await browser.newPage({
      viewport: { width, height: 900 }, colorScheme, hasTouch: width < 768, isMobile: width < 768,
      reducedMotion: mode === "design" ? "reduce" : "no-preference",
    });
    const fail = text => failures.add(`${width}px ${page.url()} — ${text}`);
    if (mode === "runtime") {
      page.on("pageerror", err => fail(err.stack || err.message));
      page.on("console", msg => { if (msg.type() === "error") fail(msg.text()); });
      page.on("response", res => { if (res.status() >= 400) fail(`${res.status()} ${res.url()}`); });
      page.on("requestfailed", req => {
        const error = req.failure()?.errorText;
        if (error !== "net::ERR_ABORTED") fail(`${error} ${req.url()}`);
      });
    }
    for (const path of paths) {
      const url = new URL(path.replace(/(^|\/)index\.html$/, "$1"), base);
      const response = await page.goto(url.href);
      assert.ok(response.ok(), `${url} HTTP ${response.status()}`);
      await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
      if (mode !== "design") continue;
      // Force the offscreen examples into view. A containing section can clip
      // oversized grid tracks without changing the document's scroll width.
      if (path === "docs/index.html" || path === "en/docs/index.html") {
        const demo = page.locator("#c-dialog");
        await page.locator('.dc-side a[href="#c-dialog"]').click();
        await demo.waitFor({ state: "visible" });
        const before = await demo.boundingBox();
        const target = path.startsWith("en/") ? "ko" : "en";
        const link = await page.locator(`.st-lang a[data-lang="${target}"]`).first().boundingBox();
        // Clicking the sticky control by coordinates avoids scrolling it into view.
        await page.mouse.click(link.x + link.width / 2, link.y + link.height / 2);
        await page.waitForSelector(`html[lang="${target}"] #c-dialog`);
        const after = await demo.boundingBox();
        if (after.y < 0 || after.y > 450 || Math.abs(before.y - after.y) > 100)
          fail(`lost reading position on language switch: ${before.y} → ${after.y}`);
        await page.evaluate(() => localStorage.removeItem("ds-lang"));
      }
      const errors = await page.evaluate(() => {
        const issues = [];
        const root = document.documentElement;
        if (root.scrollWidth > root.clientWidth + 1) issues.push(`page width ${root.scrollWidth}px`);
        for (const card of document.querySelectorAll(".dc-demo")) {
          if (card.offsetWidth > card.parentElement.clientWidth + 1) issues.push(`clipped demo #${card.id}`);
        }
        const main = document.querySelector("main") || document.body;
        if (!main.innerText.trim() || !main.checkVisibility({checkOpacity:true, checkVisibilityCSS:true}))
          issues.push("empty or invisible content");
        for (const link of document.querySelectorAll('link[rel="stylesheet"]'))
          if (!link.sheet) issues.push(`missing CSS ${link.href}`);
        for (const img of document.images)
          if (img.complete && !img.naturalWidth) issues.push(`broken image ${img.src}`);
        for (const el of document.querySelectorAll("button, .ds-btn, .bt-label, h1, h2")) {
          // Icon buttons include intentionally larger touch targets and tooltip pseudo-elements.
          if (el.textContent.trim() && el.clientWidth && el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).textOverflow !== "ellipsis")
            issues.push(`overflow ${el.tagName}.${el.className} ${el.textContent.trim().slice(0, 35)}`);
        }
        return issues;
      });
      if (errors.length) {
        fail(errors.join(", "));
        if (process.env.CI) {
          mkdirSync("ui-failures", { recursive: true });
          await page.screenshot({ path: `ui-failures/${width}-${path.replaceAll("/", "-")}.png`, fullPage: true });
        }
      }
    }
    console.log(`${mode}: ${paths.length} pages at ${width}px (${colorScheme})`);
    await page.close();
  }
} finally {
  await browser.close();
}
if (failures.size) {
  console.error([...failures].join("\n"));
  process.exitCode = 1;
}
