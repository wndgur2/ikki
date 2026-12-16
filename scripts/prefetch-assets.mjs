// Runs last in `npm run pages`. For every generated page: find the same-site pages it links to, collect the
// CSS/JS those pages load, and add <link rel="prefetch"> for the ones this page doesn't already have.
// Speculation rules prefetch only HTML, so without this the first visit to a new kind of page would still
// fetch its stylesheet over the network before it could draw. Assets are content-hashed and immutable,
// so they are fetched once, at idle priority, and every later page change reads them from cache.
import { readFileSync, writeFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOTS = ["index.html", "en", "docs", "examples", "layouts"];
const files = [];
const walk = (p) => (statSync(p).isDirectory() ? readdirSync(p).forEach((f) => walk(join(p, f))) : p.endsWith(".html") && files.push(p));
ROOTS.filter(existsSync).forEach(walk);

const fileFor = (path) => { const f = path.slice(1) + (path.endsWith("/") ? "index.html" : ""); return existsSync(f) && statSync(f).isFile() ? f : null; };
const assetsOf = new Map();
const assets = (f) => {
  if (!assetsOf.has(f)) {
    const head = readFileSync(f, "utf8").split("</head>")[0];
    assetsOf.set(f, new Set([...head.matchAll(/<(?:link rel="stylesheet" href|script src)="(\/[^"]+\?v=[0-9a-f]+)"/g)].map((m) => m[1])));
  }
  return assetsOf.get(f);
};

const MARK = "<!-- prefetch -->";
for (const f of files) assets(f); // read every head before any file is rewritten
for (const f of files) {
  const html = readFileSync(f, "utf8");
  const own = assets(f), want = new Set();
  for (const [, p] of html.split("</head>")[1].matchAll(/(?:href|action)="(\/[^"#?]*)"/g)) {
    const t = fileFor(p);
    if (t && t !== f) for (const a of assets(t)) if (!own.has(a)) want.add(a);
  }
  if (!want.size || html.includes(MARK)) continue;
  writeFileSync(f, html.replace("</head>", `${MARK}\n${[...want].sort().map((a) => `<link rel="prefetch" href="${a}">`).join("\n")}\n</head>`));
}
console.log(`prefetch links added to ${files.length} pages`);
