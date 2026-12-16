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
    // Both snapshots must exist for the browser to interpolate the card and viewport.
    await page.addInitScript(() => {
      addEventListener("pagereveal", async ({ viewTransition }) => {
        if (!viewTransition) { window.zoom = false; return; }
        await viewTransition.ready;
        const animations = document.getAnimations();
        const zoom = animations.some(a => a.effect.pseudoElement === "::view-transition-group(site-card)");
        await viewTransition.finished;
        window.zoom = zoom;
      });
      addEventListener("pageswap", () => { delete window.zoom; });
    });
    const checkZoom = async () => {
      if (mode === "no-js") return;
      await page.waitForFunction(() => window.zoom !== undefined);
      assert.equal(await page.evaluate(() => window.zoom), mode !== "reduce", page.url());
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
      const top = (await card.boundingBox()).y;

      if (mode === "keyboard") await card.press("Enter");
      else if (mobile) await card.locator(".sc-preview").tap();
      else await card.locator("h3").click();
      await page.waitForURL(url => url.pathname === path);
      await checkZoom();
      await page.goBack();
      await page.waitForURL(url => url.pathname === prefix);
      await checkZoom();
      if (mode === "keyboard" || mode === "touch") {
        const after = (await card.boundingBox()).y;
        assert.ok(Math.abs(after - top) < 5, path + " lost its card position " + top + " → " + after);
      }
    }
    assert.deepEqual(errors, []);
    console.log(mode, prefix, "all three previews opened and returned");
    await page.close();
  }
} finally {
  await browser.close();
}
