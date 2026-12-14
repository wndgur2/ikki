// Content-hashed asset URLs: "/site/site.css" -> "/site/site.css?v=1a2b3c4d".
// Vercel serves anything with ?v= as immutable, so a page change never waits on a CSS/JS revalidation round trip.
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const seen = new Map();
export const asset = (url) => {
  if (!seen.has(url)) seen.set(url, `${url}?v=${createHash("sha1").update(readFileSync(`.${url}`)).digest("hex").slice(0, 8)}`);
  return seen.get(url);
};

// Speculation rules (Chromium): fetch every same-site page's HTML as soon as the page is idle,
// and prerender the one under the pointer (hover ~200ms, or pointerdown on touch).
export const speculation = `<script type="speculationrules">{"prefetch":[{"where":{"href_matches":"/*"},"eagerness":"immediate"}],"prerender":[{"where":{"href_matches":"/*"},"eagerness":"moderate"}]}</script>`;
