import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const base = process.env.DS_URL || "http://127.0.0.1:4173/";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
});
try {
  for (const [width, colorScheme, mode] of [
    [1440, "light", "keyboard"], [390, "dark", "touch"],
    [390, "light", "reduce"], [1440, "dark", "no-js"],
  ]) {
    const mobile = width < 760;
    const page = await browser.newPage({
      viewport: { width, height: 844 }, colorScheme, isMobile: mobile, hasTouch: mobile,
      reducedMotion: mode === "reduce" ? "reduce" : "no-preference", javaScriptEnabled: mode !== "no-js",
    });
    const errors = [];
    page.on("pageerror", err => errors.push(err.message));
    // Measure the incoming viewport and the shared card on return.
    await page.addInitScript(() => {
      addEventListener("pagereveal", async ({ viewTransition }) => {
        if (viewTransition) {
          await viewTransition.ready;
          const paired = document.getAnimations().some(a => a.effect.pseudoElement === "::view-transition-group(site-card)");
          await viewTransition.finished;
          window.zoom = paired ? "collapse" : "none";
          return;
        }
        requestAnimationFrame(async () => {
          const zoom = document.body.getAnimations().find(a => a.id === "site-expand");
          if (!zoom) { window.zoom = "none"; return; }
          const first = zoom.effect.getKeyframes()[0];
          const matrix = new DOMMatrix(first.transform);
          await zoom.finished;
          window.zoom = [matrix.e, matrix.f, matrix.a * innerWidth, matrix.d * innerHeight];
        });
      });
      addEventListener("pageswap", () => { delete window.zoom; });
    });
    const checkZoom = async (card) => {
      if (mode === "no-js") return;
      await page.waitForFunction(() => window.zoom !== undefined);
      const result = await page.evaluate(() => window.zoom);
      if (mode === "reduce") assert.equal(result, "none", page.url());
      else if (!card) assert.equal(result, "collapse", page.url());
      else {
        const bounds = [card.x, card.y, card.width, card.height];
        assert.ok(bounds.every((n, i) => Math.abs(n - result[i]) < 5), page.url() + " zoomed from " + result + " instead of " + bounds);
      }
    };
    await page.goto(base);
    const prefix = mode === "touch" || mode === "no-js" ? "/en/" : "/";
    if (prefix === "/en/") {
      await page.locator('.st-lang a[data-lang="en"]').click();
      await page.waitForSelector('html[lang="en"] .t-site');
    }
    const cards = page.locator("a[data-site]");
    const paths = ["sprout", "noeul", "mulgyeol"].map(id => prefix + "examples/" + id + "/");
    assert.deepEqual(await cards.evaluateAll(links => links.map(a => a.pathname)), paths);
    assert.equal(await cards.locator("button, input, a, [tabindex]").count(), 0);
    for (const [i, path] of paths.entries()) {
      const card = cards.nth(i);
      await card.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
      if (mode !== "no-js") await page.waitForFunction(() => !document.activeViewTransition);
      if (mode !== "no-js") await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
      const box = await card.boundingBox();

      if (mode === "keyboard") await card.press("Enter");
      else if (mobile) await card.locator(".sc-preview").tap();
      else await card.locator("h3").click();
      await page.waitForURL(url => url.pathname === path);
      await checkZoom(box);
      await page.goBack();
      await page.waitForURL(url => url.pathname === prefix);
      await checkZoom();
      if (mode === "keyboard" || mode === "touch") {
        const after = (await card.boundingBox()).y;
        assert.ok(Math.abs(after - box.y) < 5, path + " lost its card position " + box.y + " → " + after);
      }
    }
    assert.deepEqual(errors, []);
    console.log(mode, prefix, "all three previews opened and returned");
    await page.close();
  }
} finally {
  await browser.close();
}
