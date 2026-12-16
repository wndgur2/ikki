// Serve the built site first, as for npm run measure.
import { strict as assert } from "node:assert";
import { chromium } from "playwright-core";

const base = process.env.DS_URL || "http://localhost:4173/";
const chrome = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const browser = await chromium.launch({ executablePath: chrome });
const shape = (el) => el.evaluate((e) => {
  const s = getComputedStyle(e);
  return [s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomRightRadius, s.borderBottomLeftRadius].map(parseFloat);
});
try {
  // The two library files alone must also work without Dusk's stylesheet or JS.
  const plain = await browser.newPage({ javaScriptEnabled: false });
  const asset = (name) => new URL("dist/" + name, base).href;
  await plain.setContent(`
    <link rel="stylesheet" href="${asset("ds.min.css")}">
    <link rel="stylesheet" href="${asset("ds-date-range.min.css")}">
    <div class="ds-date-fields"><button>From</button><button aria-current="step">To</button></div>
    <div class="ds-date-grid">
      ${"<span></span>".repeat(5)}
      <button data-range="start">6</button><button data-range="middle">7</button>
      <button data-range="middle">8</button><button data-range="end">9</button>
    </div>`);
  const days = plain.locator(".ds-date-grid button");
  const r = (await shape(days.first()))[0];
  assert.ok(r > 0);
  assert.deepEqual(await shape(days.nth(1)), [0, r, r, 0]);
  assert.deepEqual(await shape(days.nth(2)), [r, 0, 0, r]);
  assert.deepEqual(await shape(days.last()), [0, r, r, 0]);
  const field = plain.locator('[aria-current="step"]');
  assert.ok((await shape(field))[1] > 0);
  assert.notEqual(await field.evaluate(e => getComputedStyle(e).boxShadow), "none");
  await plain.close();
  console.log("PASS standalone library, no JS, week boundary and joined fields");

  for (const [width, colorScheme, reducedMotion] of [[1710, "light", "no-preference"], [390, "dark", "reduce"], [320, "light", "reduce"]]) {
    const page = await browser.newPage({ viewport: { width, height: 960 }, colorScheme, reducedMotion, timezoneId: "Asia/Seoul" });
    page.setDefaultTimeout(5000);
    await page.clock.setFixedTime(new Date("2026-12-15T03:00:00Z"));
    await page.goto(new URL("/en/examples/noeul/s/studio.html#in=2027-01-11&out=2027-01-13&g=2", base).href);
    const day = (n) => page.locator(`[data-d="2027-01-${n}"]`);
    const go = page.locator("[data-book-go]");
    const offset = () => go.evaluate((el) => el.getBoundingClientRect().top - el.closest("[data-book]").getBoundingClientRect().top);
    const gridTop = () => day(13).evaluate((el) => el.getBoundingClientRect().top + scrollY);
    const initial = await offset();
    const initialTop = await gridTop();
    assert.equal(await page.locator(".no-total dd").textContent(), "₩417,000");
    assert.equal(await page.locator(".no-month-t").first().textContent(), "January 2027");
    const start = await shape(day(11));
    assert.ok(start[0] > 0 && !start[1] && !start[2] && start[3] === start[0]);
    assert.deepEqual(await shape(day(13)), [0, start[0], start[0], 0]);
    assert.deepEqual(await shape(day(12)), [0, 0, 0, 0]);
    await day(13).click();
    assert.equal(new URL(page.url()).hash, "#in=2027-01-13&g=2");
    assert.equal(await go.getAttribute("href"), null);
    assert.equal(await go.getAttribute("aria-disabled"), "true");
    assert.equal(await page.locator(".no-total dd").textContent(), "—");
    assert.equal(await offset(), initial, "CTA moved after changing check-in");
    assert.equal(await gridTop(), initialTop, "Date row moved after changing check-in");
    const active = page.locator('.ds-date-fields [aria-current="step"]');
    const radius = await page.locator(".ds-date-fields").evaluate(e => parseFloat(getComputedStyle(e).borderRadius) - 1);
    assert.deepEqual(await shape(active), [0, radius, radius, 0]);
    await page.reload();
    assert.equal(await day(13).getAttribute("data-range"), "single");
    await page.locator('[data-lang="ko"]').click();
    await page.waitForSelector('html[lang="ko"] [data-range="single"]');
    assert.equal(await page.locator(".no-month-t").first().textContent(), "2027년 1월");
    assert.equal(await day(13).getAttribute("data-range"), "single");
    await day(15).click();
    assert.equal(await offset(), initial, "CTA moved after completing range");
    assert.equal(await day(15).evaluate(e => getComputedStyle(e).outlineStyle), "none");
    assert.match(await go.getAttribute("href"), /in=2027-01-13&out=2027-01-15&g=2/);
    await page.locator("[data-cal-clear]").click();
    await page.reload();
    assert.equal(await page.locator("[data-range]").count(), 0);
    assert.deepEqual(await shape(active), [radius, 0, 0, radius]);
    if (width <= 640) await page.locator("[data-cal-next]").click();
    // Jan 17 is booked for the night but valid for departure.
    await day(16).press("Enter");
    await day(17).press("Enter");
    assert.equal(await day(17).getAttribute("data-range"), "end");
    assert.ok(await day(17).evaluate(e => e.matches(":focus-visible") && parseFloat(getComputedStyle(e).outlineOffset) < 0));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    console.log(`PASS ${width}px ${colorScheme}, motion ${reducedMotion}, KO/EN, keyboard, URL, CTA`);
    await page.close();
  }
} finally {
  await browser.close();
}
