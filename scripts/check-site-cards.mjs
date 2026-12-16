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
          // inset(0 right calc(100% - height) …) crops the page without distorting text.
          const [, right, height] = first.clipPath.match(/^inset\(0px ([\d.]+)px calc\(100% - ([\d.]+)px/);
          await zoom.finished;
          window.zoom = matrix.a === matrix.d
            ? [matrix.e, matrix.f, matrix.a * (innerWidth - right), matrix.d * height]
            : "distorted";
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
    const cards = page.locator("section[data-site]");
    const paths = ["sprout", "noeul", "mulgyeol"].map(id => prefix + "examples/" + id + "/");
    assert.deepEqual(await cards.locator(".sc-logo").evaluateAll(links => links.map(a => a.pathname)), paths);
    const activate = async (i, target, suffix) => {
      const card = cards.nth(i);
      await card.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
      if (mode !== "no-js") await page.waitForFunction(() => !document.activeViewTransition);
      if (mode !== "no-js") await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
      const box = await card.boundingBox();
      const control = card.locator(target);
      if (mode === "keyboard") await control.press("Enter");
      else if (mobile) await control.tap();
      else await control.click();
      await page.waitForURL(url => url.pathname === paths[i] + suffix, { timeout: 5000 });
      await checkZoom(box);
      return box;
    };
    const back = async (i, box) => {
      await page.goBack();
      await page.waitForURL(url => url.pathname === prefix);
      await checkZoom();
      if (mode === "keyboard" || mode === "touch") {
        const after = (await cards.nth(i).boundingBox()).y;
        assert.ok(Math.abs(after - box.y) < 5, paths[i] + " lost its card position " + box.y + " → " + after);
      }
    };
    for (const i of paths.keys()) {
      await back(i, await activate(i, ".sc-logo", ""));
    }
    if (mode === "no-js") {
      assert.equal(await cards.locator("form button:disabled").count(), 7);
      await back(0, await activate(0, ".sc-item a[href$='carrot.html']", "p/carrot.html"));
      await back(1, await activate(1, ".sc-item a[href$='earth.html']", "s/earth.html"));
      await back(2, await activate(2, "a[href$='app.html']", "app.html"));
    } else {
      const cart = await activate(0, 'button[value="carrot"]', "cart.html");
      const qty = page.locator('.sp-line-item[data-id="carrot"] input');
      assert.equal(await qty.inputValue(), "1");
      await page.reload();
      await page.waitForFunction(() => window.zoom === "none");
      assert.equal(await qty.inputValue(), "1");
      await back(0, cart);
      assert.equal(await page.locator("[data-sc-count]").innerText(), "1");

      await cards.nth(1).locator('[name="next"]').selectOption("3");
      await cards.nth(1).locator('[name="g"]').selectOption("1");
      const booking = await activate(1, 'button[value="earth"]', "book.html");
      await page.waitForSelector("[data-bk-form-wrap]", { timeout: 3000 });
      const dates = new URLSearchParams(new URL(page.url()).hash.slice(1));
      assert.equal(dates.get("stay"), "earth");
      assert.equal(Date.parse(dates.get("out")) - Date.parse(dates.get("in")), 3 * 86400000);
      assert.equal(await page.locator("#bk-g").inputValue(), "1");
      assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem("dusk-trips")).filter(trip => !trip.seed)), []);
      await back(1, booking);

      const title = "장보기 <ideas>", body = "Milk & eggs\n#주말";
      await cards.nth(2).locator("input").fill(title);
      await cards.nth(2).locator("textarea").fill(body);
      const editor = await activate(2, "button", "app.html");
      assert.equal(await page.locator("[data-title]").inputValue(), title);
      assert.equal(await page.locator("[data-body]").inputValue(), body);
      assert.ok(await page.locator("[data-body]").isVisible());
      assert.equal(new URL(page.url()).hash, "");
      await page.reload();
      await page.waitForFunction(() => window.zoom === "none");
      assert.equal(await page.evaluate(title => JSON.parse(localStorage.getItem("ripple-notes-2")).filter(n => n.title === title).length, title), 1);
      await back(2, editor);
    }
    assert.deepEqual(errors, []);
    console.log(mode, prefix, "all three demos opened and returned");
    await page.close();
  }
} finally {
  await browser.close();
}
