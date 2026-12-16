// Compare the selected text to its highlight AND the highlight to the page behind it.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const base = process.env.DS_URL || "http://127.0.0.1:4173/";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
});
try {
  for (const colorScheme of ["light", "dark"]) {
    const page = await browser.newPage({ colorScheme, reducedMotion: "reduce" });
    await page.goto(base);
    await page.waitForFunction(() => !document.documentElement.classList.contains("st-cv"));
    const lead = page.locator(".t-hero .ds-lead");
    const box = await lead.boundingBox();
    await page.mouse.move(box.x + 6, box.y + 14);
    await page.mouse.down();
    await page.mouse.move(box.x + 140, box.y + 14, { steps: 8 });
    await page.mouse.up();
    assert.ok(await page.evaluate(() => getSelection().toString().length > 0), "drag must select text");

    const tools = page.locator(".sc-book .sc-tools");
    await tools.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
    const row = await tools.boundingBox();
    await page.mouse.move(row.x + row.width - 6, row.y + row.height + 10);
    await page.mouse.down();
    await page.mouse.move(row.x + row.width / 2, row.y + 12, { steps: 10 });
    await page.mouse.up();
    for (const select of await tools.locator("select").all()) {
      assert.equal(await select.evaluate(el => getComputedStyle(el).userSelect), "none");
    }
    assert.equal(await page.evaluate(() => getSelection().toString().trim()), "", "dragging between controls selected a stay");
    for (const item of await page.locator(".sc-item").all()) {
      await item.scrollIntoViewIfNeeded();
      const gap = await item.evaluate(el => {
        const text = el.querySelector("a div").getBoundingClientRect();
        const button = el.querySelector("button").getBoundingClientRect();
        return document.elementFromPoint((text.right + button.left) / 2, text.y + text.height / 2)?.closest("a") != null;
      });
      assert.equal(gap, false, "empty space navigates to a detail page");
    }

    const check = async (selector, surface) => {
      const [ink, fill, background] = await page.locator(selector).first().evaluate((el, surface) => {
        const selection = getComputedStyle(el, "::selection");
        return [selection.color, selection.backgroundColor, getComputedStyle(el.closest(surface)).backgroundColor];
      }, surface);
      const luminance = color => {
        assert.match(color, /^rgb\(/, selector + " should have an opaque selection and surface");
        const [r, g, b] = color.match(/\d+/g).map(n => n / 255).map(c =>
          c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4);
        return .2126 * r + .7152 * g + .0722 * b;
      };
      const contrast = color => {
        const [lo, hi] = [luminance(fill), luminance(color)].sort((a, b) => a - b);
        return (hi + .05) / (lo + .05);
      };
      const msg = [colorScheme, selector, ink, fill, background].join(" ");
      assert.ok(contrast(ink) >= 4.5, "selected text hard to read " + msg);
      assert.ok(contrast(background) >= 3, "highlight hard to see " + msg);
      console.log(colorScheme, selector, "text", contrast(ink).toFixed(2), "surface", contrast(background).toFixed(2));
    };
    await check(".t-hero .ds-lead", ".t-hero");
    await check(".t-accent small", ".t-accent");
    await check(".sc-harvest p", ".sc-harvest");
    await check(".sc-notes p", ".sc-notes");
    await check(".br-dusk .sc-item h4", ".br-dusk");
    await check(".sc-paper textarea", ".sc-paper");
    await page.goto(new URL("docs/", base).href);
    await check("pre code", "pre");
    await page.close();
  }
} finally {
  await browser.close();
}
