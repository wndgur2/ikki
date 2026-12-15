import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const base = process.env.DS_URL || "http://127.0.0.1:4173/";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
});
try {
  for (const [from, to, sharedPhoto, reduced] of [
    ["/", "/docs/", false, false],
    ["/en/", "/en/docs/", false, true],
    ["/examples/sprout/", "/examples/sprout/p/tomato.html", true, false],
    ["/examples/noeul/", "/examples/noeul/s/hanok.html", true, false],
  ]) {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 }, reducedMotion: reduced ? "reduce" : "no-preference",
    });
    const errors = [];
    page.on("pageerror", err => errors.push(err.message));
    // Record the first frame in the destination, before the transition finishes.
    await page.addInitScript(() => {
      addEventListener("pagereveal", event => requestAnimationFrame(() => {
        window.reveal = {
          snapshot: !!event.viewTransition,
          hero: !!document.querySelector('[data-vt][style*="ex-hero"]'),
          moving: !!document.querySelector("main")?.getAnimations().length,
        };
      }), { once: true });
    });
    await page.goto(new URL(from, base).href);
    await page.waitForFunction(() => window.reveal);
    const link = page.locator(`a[href="${to}"]:visible`).first();
    await link.scrollIntoViewIfNeeded();
    await link.focus();
    await link.press("Enter");
    await page.waitForURL(url => url.pathname === to);
    await page.waitForFunction(() => window.reveal);
    const frame = await page.evaluate(() => window.reveal);
    assert.equal(frame.snapshot, sharedPhoto, to);
    assert.equal(frame.hero, sharedPhoto, to);
    if (!sharedPhoto) assert.equal(frame.moving, !reduced, to);
    assert.deepEqual(errors, [], to);
    console.log(from, "→", to, frame);
    await page.close();
  }
  // With scripts disabled there is no pageswap handler to cancel a snapshot.
  // The language link must already receive taps when the new page loads.
  const phone = await browser.newPage({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
    javaScriptEnabled: false, colorScheme: "dark",
  });
  await phone.goto(base);
  await phone.locator('.st-nav a[href="/docs/"]').tap();
  await phone.waitForURL(url => url.pathname === "/docs/");
  const english = phone.locator('.st-lang a[data-lang="en"]');
  assert.ok(await english.evaluate(link => {
    const r = link.getBoundingClientRect();
    return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest("a") === link;
  }), "language link blocked after navigation without JS");
  await english.tap();
  await phone.waitForURL(url => url.pathname === "/en/docs/");
  await phone.close();
} finally {
  await browser.close();
}
