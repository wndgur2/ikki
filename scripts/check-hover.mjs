import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
});
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 940 }, reducedMotion: "no-preference" });
  await page.goto(process.env.DS_URL || "http://127.0.0.1:4173/");
  await page.waitForFunction(() => !document.documentElement.classList.contains("st-cv"));
  await page.locator(".t-num").first().evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
  let reference;
  for (const selector of [".t-num", ".t-wallet", ".t-music", ".t-chat", ".t-color", ".t-site.br-moss", ".t-site.br-dusk", ".t-site.br-wave", ".t-phone"]) {
    const card = page.locator(selector).first();
    await card.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await card.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
    const box = await card.boundingBox();
    const fixed = selector === ".t-phone";
    for (const enter of [true, false]) {
      // Sample the actual transition in the browser. A declared duration can still produce a jump.
      const event = enter ? "pointerenter" : "pointerleave";
      await card.evaluate((el, event) => {
        window.lift = null;
        el.addEventListener(event, () => {
          const lift = el.getAnimations().find(a => a.transitionProperty === "translate");
          if (lift) lift.pause();
          window.lift = lift;
        }, { once: true });
      }, event);
      await page.mouse.move(enter ? box.x + 42 : 5, box.y + box.height / 2);
      assert.equal(await card.evaluate(el => el.matches(":hover")), enter, selector);
      const motion = await card.evaluate(el => {
        const a = window.lift;
        if (!a) return null;
        const { duration, easing } = a.effect.getTiming();
        a.currentTime = duration / 2;
        const middle = el.getBoundingClientRect().top;
        a.finish();
        return { duration, easing, middle };
      });
      const end = (await card.boundingBox()).y;
      const distance = end - box.y;
      if (fixed) assert.equal(motion, null, selector);
      else {
        assert.ok(motion && motion.middle < box.y && motion.middle > box.y - 3, selector + " jumped");
        const timing = [motion.duration, motion.easing];
        reference ??= timing;
        assert.deepEqual(timing, reference, selector);
      }
      assert.ok(Math.abs(distance - (enter && !fixed ? -3 : 0)) < 0.01, selector);
    }
    console.log(selector, fixed ? "stationary" : "smooth enter and leave");
  }
} finally {
  await browser.close();
}
