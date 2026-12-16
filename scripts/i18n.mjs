// Build-time i18n. Every page is generated once per locale: Korean at the root, English under /en.
// Usage: const t = makeT(loc); t("저장했어요", "Saved"). Links go through href(loc, path).
import { svg as I } from "./icons.mjs";
import { asset, speculation } from "./asset.mjs";

export const LOCALES = ["ko", "en"];
const NAME = { ko: "한국어", en: "English" };
export const makeT = (loc) => (ko, en) => (loc === "en" ? en : ko);
export const href = (loc, path) => (loc === "en" ? `/en${path}` : path);
// file on disk for a path such as "/docs/" or "/examples/sprout/cart.html"
export const outFile = (loc, path) => {
  const p = (loc === "en" ? `en${path}` : path.slice(1)) || "index.html";
  return p.endsWith("/") ? `${p}index.html` : p;
};

export const head = ({ loc, path, title, desc = "", css = [], js = [], cls = "" }) => `<!DOCTYPE html>
<html lang="${loc}"${cls ? ` class="${cls}"` : ""}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
${desc ? `<meta name="description" content="${desc}">\n` : ""}${LOCALES.map((l) => `<link rel="alternate" hreflang="${l}" href="${href(l, path)}">`).join("\n")}
<link rel="icon" href="/icons/leaf.svg" type="image/svg+xml">
<link rel="stylesheet" href="${asset("/dist/ds.min.css")}">
<link rel="stylesheet" href="${asset("/site/site.css")}">
${css.map((c) => `<link rel="stylesheet" href="${asset(c)}">`).join("\n")}
<script>window.__lang=${JSON.stringify(Object.fromEntries(LOCALES.map((l) => [l, href(l, path)])))}</script>
<script src="${asset("/site/site.js")}"></script>
<script src="${asset("/dist/ds.js")}" defer></script>
${js.map((s) => `<script src="${asset(s)}" defer></script>`).join("\n")}
${speculation}
</head>`;

export const langSwitch = (loc, path) => `<nav class="st-lang" aria-label="${loc === "en" ? "Language" : "언어"}">${LOCALES.map((l) => `<a href="${href(l, path)}" hreflang="${l}" lang="${l}" data-lang="${l}"${l === loc ? ' aria-current="true"><span class="st-lang-pill" aria-hidden="true"></span' : ""}>${NAME[l]}</a>`).join("")}</nav>`;

export const themeSwitch = (loc) => {
  const t = makeT(loc);
  return `<div class="ds-seg st-theme" role="radiogroup" aria-label="${t("테마", "Theme")}">
  <label><input type="radio" name="theme" value="system" checked><span>${t("시스템", "Auto")}</span></label>
  <label><input type="radio" name="theme" value="light"><span>${t("라이트", "Light")}</span></label>
  <label><input type="radio" name="theme" value="dark"><span>${t("다크", "Dark")}</span></label>
</div>`;
};

export const brand = (loc) => `<a class="st-brand" href="${href(loc, "/")}"><span class="st-mark">${I("leaf")}</span>${makeT(loc)("이끼", "Ikki")}</a>`;

// Header for the system's own pages (home, docs, examples hub).
export const siteHeader = (loc, path, active) => {
  const t = makeT(loc);
  const nav = [["/", t("홈", "Home"), "home"], ["/docs/", t("문서", "Docs"), "docs"], ["/examples/", t("예시 사이트", "Examples"), "examples"]];
  return `<header class="st-head">
  ${brand(loc)}
  <nav class="st-nav" aria-label="${t("주요 메뉴", "Main")}">${nav.map(([p, n, k]) => `<a href="${href(loc, p)}"${k === active ? ' aria-current="page"' : ""}>${n}</a>`).join("")}<a href="https://github.com/wndgur2/ikki">GitHub</a></nav>
  <div class="st-tools">${langSwitch(loc, path)}${themeSwitch(loc)}</div>
</header>`;
};

export const siteFooter = (loc) => {
  const t = makeT(loc);
  return `<footer class="st-foot">
  <p>${brand(loc)}</p>
  <p class="ds-small ds-muted">${t("CSS 파일 하나로 시작하는 가벼운 웹 디자인 시스템.", "One CSS file, one optional JS file. A warm, lightweight design system for the web.")}</p>
  <p class="ds-small ds-muted"><a href="${href(loc, "/docs/")}">${t("문서", "Docs")}</a> · <a href="${href(loc, "/examples/")}">${t("예시 사이트", "Examples")}</a> · <a href="/layouts/">${t("레이아웃 시안", "Layout drafts")}</a> · <a href="https://github.com/wndgur2/ikki">GitHub</a></p>
</footer>`;
};

// Thin bar on top of every example site: says it's a demo and links back.
export const ribbon = (loc, path) => {
  const t = makeT(loc);
  return `<div class="st-ribbon">
  <a href="${href(loc, "/examples/")}">${I("chevron-right", 'style="transform:scaleX(-1)"')}${t("예시 사이트 목록", "All examples")}</a>
  <span>${path.startsWith("/examples/mulgyeol/") ? t("체험용 앱이에요. 노트는 이 브라우저에만 저장돼요.", "Demo app. Notes are saved only in this browser.") : t("체험용 사이트예요. 실제로 주문하거나 예약할 수 없어요.", "Demo site. No real orders or bookings are made.")}</span>
  ${langSwitch(loc, path)}
</div>`;
};
