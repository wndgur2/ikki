import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const base = process.env.DS_URL || "http://127.0.0.1:4173/";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
});
try {
  for (const mobile of [false, true]) {
    const page = await browser.newPage({
      viewport: { width: mobile ? 390 : 1440, height: 900 },
      isMobile: mobile, hasTouch: mobile, colorScheme: mobile ? "dark" : "light",
      reducedMotion: mobile ? "reduce" : "no-preference",
    });
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    const start = new Date("2026-12-16T04:00:00Z");
    await page.clock.setFixedTime(start);
    await page.goto(base);
    const phone = page.locator(".ph");
    const tab = i => phone.locator(".ph-bar label").nth(i).click();
    const capture = async name => {
      if (!process.env.TRAILS_OUT) return;
      await phone.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
      await phone.screenshot({ path: process.env.TRAILS_OUT + "/" + (mobile ? "mobile-" : "desktop-") + name + ".png", animations: "disabled" });
    };
    const toggle = phone.locator("[data-toggle]");
    const finish = phone.locator("[data-finish]");
    const course = phone.locator('[data-id="gwanak"]');
    if (mobile) await tab(1);
    else await phone.locator(".ph-bar input").first().press("ArrowRight");
    await course.waitFor();
    await capture("courses");
    if (mobile) await course.tap();
    else await course.press("Enter");
    assert.equal(await phone.locator("[data-name]").innerText(), "관악산 연주대");
    await toggle.click();
    assert.ok(await course.isDisabled());
    await page.clock.setFixedTime(new Date(+start + 15000));
    await toggle.click();
    const metrics = phone.locator(".ph-card .ph-stats b");
    assert.deepEqual(await metrics.allTextContents(), ["3.4", "1:40", "315"]);
    await capture("paused");
    await page.reload();
    await page.clock.setFixedTime(new Date(+start + 60000));
    await page.locator('a[data-lang="en"]').first().click();
    await page.waitForFunction(() => document.documentElement.lang === "en" && document.querySelector("[data-toggle]")?.textContent === "Resume");
    assert.deepEqual(await metrics.allTextContents(), ["3.4", "1:40", "315"]);
    await toggle.click();
    await page.clock.setFixedTime(new Date(+start + 75000));
    await toggle.waitFor({ state: "hidden" });
    await capture("arrival");
    await finish.click();
    const total = phone.locator(".ph-big b");
    assert.equal(await total.innerText(), "21.3");
    assert.deepEqual(await phone.locator(".ph-screen:last-child .ph-stats b").allTextContents(), ["4", "9:45", "1,590"]);
    await capture("stats");
    await page.locator('a[data-lang="ko"]').first().click();
    await page.waitForFunction(() => document.documentElement.lang === "ko");
    await page.reload();
    await tab(2);
    assert.equal(await total.innerText(), "21.3");
    assert.equal(await phone.locator(".ph-history b").first().innerText(), "관악산 연주대");
    await tab(0);
    await toggle.click();
    await page.clock.setFixedTime(new Date(+start + 90000));
    await finish.click();
    assert.equal(await total.innerText(), "24.7");
    assert.deepEqual(errors, []);
    await page.close();
    console.log("Trails passed", mobile ? "mobile" : "desktop");
  }
} finally {
  await browser.close();
}
