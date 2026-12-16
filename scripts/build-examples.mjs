// Generates the example sites in Korean (/examples/…) and English (/en/examples/…).
// Brands are fictional. Nothing is ordered or booked; no payment or personal data is collected.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { svg as I } from "./icons.mjs";
import { LOCALES, makeT, href, outFile, head, ribbon, siteHeader, siteFooter } from "./i18n.mjs";
import { ic, icx, basket, produce, scene, stayScene } from "./ex-art.mjs";

const won = (n) => `₩${n.toLocaleString("ko-KR")}`;
const pages = [];
const page = ({ loc, path, title, desc, cls, css = [], js = [], body, bodyCls = "" }) => {
  pages.push([outFile(loc, path), `${head({ loc, path, title, desc, cls, css: ["/examples/examples.css", ...css], js: ["/examples/js/ex.js", ...js] })}
<body class="ex ${bodyCls}">
${ribbon(loc, path)}
${body}
</body>
</html>
`]);
};
// Phone-only bottom tab bar. items: [key, url, icon, label, extra html]
const tabbar = (loc, items, active) => `<nav class="ex-tabbar" aria-label="${makeT(loc)("주요 메뉴", "Main")}">${items.map(([k, url, icon, label, extra = ""]) => `<a href="${url}"${k === active ? ' aria-current="page"' : ""}>${icon}<span>${label}</span>${extra}</a>`).join("")}</nav>`;
// Checkout-style step list: steps before `cur` are done, `cur` is the current one
const steps = (loc, labels, cur) => `<ol class="ex-steps" aria-label="${makeT(loc)("진행 단계", "Progress")}">${labels.map((l, i) => `<li${i < cur ? ' class="is-done"' : i === cur ? ' aria-current="step"' : ""}><span>${i < cur ? I("check") : i + 1}</span>${l}</li>`).join("")}</ol>`;
const skel = (n, cls) => Array.from({ length: n }, () => `<div class="${cls}" aria-hidden="true"><span class="ds-skeleton"></span><span class="ds-skeleton"></span><span class="ds-skeleton"></span></div>`).join("");
const stars = (r) => `<span class="ex-rate">${ic.star}<b>${r.toFixed(2).replace(/0$/, "")}</b></span>`;
const stepper = (t, id, val, min, max, label) => `<div class="ex-step" data-min="${min}" data-max="${max}">
  <button class="ds-btn ds-btn--secondary ds-btn--icon ds-btn--sm" type="button" data-step="-1" aria-label="${t("빼기", "Decrease")}">${icx.minus}</button>
  <input class="ds-input" id="${id}" type="number" inputmode="numeric" min="${min}" max="${max}" value="${val}" aria-label="${label}">
  <button class="ds-btn ds-btn--secondary ds-btn--icon ds-btn--sm" type="button" data-step="1" aria-label="${t("더하기", "Increase")}">${I("plus")}</button>
</div>`;

// ═════════════════════════════════════════════════════════════════════════
// Sprout Market · 새싹 마켓
// ═════════════════════════════════════════════════════════════════════════
const PRODUCTS = [
  { id: "tomato", stock: 24, cat: "veg", name: ["대추방울토마토", "Cherry tomatoes"], units: ["500g", "1kg"], price: 6900, farm: ["햇살농원 · 논산", "Haetsal Farm · Nonsan"], rating: 4.9, reviews: 412, tag: ["오늘 수확", "Picked today"],
    desc: ["껍질이 얇고 달아서 씻어서 바로 집어 먹기 좋아요. 새벽에 따서 그날 보내요.", "Thin-skinned and sweet enough to snack on straight from the box. Picked at dawn, shipped the same day."], keep: ["실온에 두고 사흘 안에", "Room temperature, within 3 days"] },
  { id: "carrot", stock: 40, cat: "veg", name: ["흙당근", "Field carrots"], units: ["1kg", "2kg"], price: 4500, farm: ["두메농장 · 제주", "Dume Farm · Jeju"], rating: 4.8, reviews: 268, tag: null,
    desc: ["제주 화산토에서 자라 단맛이 진해요. 흙을 털지 않고 보내서 더 오래 싱싱해요.", "Grown in Jeju's volcanic soil, so they come out extra sweet. We leave the soil on, which keeps them fresh longer."], keep: ["신문지에 싸서 냉장 보관", "Wrap in paper and refrigerate"] },
  { id: "lettuce", stock: 15, cat: "veg", name: ["버터헤드 상추", "Butterhead lettuce"], units: ["2입", "4입"], unitsEn: ["2 heads", "4 heads"], price: 3800, farm: ["초록뜰 · 이천", "Choroktteul · Icheon"], rating: 4.9, reviews: 187, tag: ["오늘 수확", "Picked today"],
    desc: ["잎이 부드럽고 고소해요. 샐러드로도, 쌈으로도 잘 어울려요.", "Soft, buttery leaves that work just as well in a salad as wrapped around grilled meat."], keep: ["물기를 빼고 냉장 보관", "Pat dry and refrigerate"] },
  { id: "potato", stock: 30, cat: "veg", name: ["수미감자", "Sumi potatoes"], units: ["2kg", "4kg"], price: 7900, farm: ["고랭지밭 · 평창", "Highland Field · Pyeongchang"], rating: 4.8, reviews: 331, tag: null,
    desc: ["해발 700m 고랭지에서 키웠어요. 속이 포슬포슬해서 찌거나 구워 먹기 좋아요.", "Grown 700 m up in the Pyeongchang highlands. Fluffy inside, made for steaming or roasting."], keep: ["서늘하고 어두운 곳에", "Somewhere cool and dark"] },
  { id: "cucumber", stock: 5, cat: "veg", name: ["백오이", "White cucumbers"], units: ["5입", "10입"], unitsEn: ["5 pcs", "10 pcs"], price: 4200, farm: ["물빛농장 · 천안", "Mulbit Farm · Cheonan"], rating: 4.7, reviews: 142, tag: null,
    desc: ["아삭하고 물이 많아요. 무침이나 오이냉국에 특히 잘 맞아요.", "Crisp and juicy. Perfect for quick pickles or a bowl of chilled cucumber soup."], keep: ["하나씩 싸서 냉장 보관", "Wrap individually and refrigerate"] },
  { id: "pumpkin", stock: 12, cat: "veg", name: ["미니 단호박", "Mini kabocha"], units: ["2입", "4입"], unitsEn: ["2 pcs", "4 pcs"], price: 6500, farm: ["바람골 · 해남", "Baramgol · Haenam"], rating: 4.9, reviews: 209, tag: ["인기", "Popular"],
    desc: ["한 끼에 하나씩 쓰기 좋은 크기예요. 쪄 먹으면 밤처럼 달고 포근해요.", "Just the right size for one meal. Steam one and it tastes sweet and nutty, almost like chestnuts."], keep: ["실온 보관, 자른 뒤에는 냉장", "Room temperature; refrigerate once cut"] },
  { id: "apple", stock: 6, cat: "fruit", name: ["부사 사과", "Fuji apples"], units: ["1.5kg", "3kg"], price: 15900, farm: ["능금마을 · 청송", "Neunggeum Village · Cheongsong"], rating: 4.9, reviews: 526, tag: ["제철", "In season"],
    desc: ["청송의 쌀쌀한 밤이 만든 단단한 과육과 꿀 같은 단맛. 껍질째 드셔도 돼요.", "Firm, crunchy and honey-sweet thanks to Cheongsong's cold nights. Fine to eat skin and all."], keep: ["비닐에 담아 냉장 보관", "Bag and refrigerate"] },
  { id: "strawberry", stock: 0, cat: "fruit", name: ["설향 딸기", "Seolhyang strawberries"], units: ["500g", "1kg"], price: 12800, farm: ["하얀집 · 논산", "Hayanjip · Nonsan"], rating: 4.8, reviews: 377, tag: ["오늘 수확", "Picked today"],
    desc: ["향이 진하고 과즙이 많아요. 쉽게 물러서 받은 날 드시는 게 제일 맛있어요.", "Fragrant and juicy. They bruise easily, so they're at their best the day they arrive."], keep: ["씻지 말고 냉장, 이틀 안에", "Refrigerate unwashed, eat within 2 days"] },
];
const unitOf = (p, loc, i) => (loc === "en" && p.unitsEn ? p.unitsEn[i] : p.units[i]);
const price2 = (p) => Math.round((p.price * 1.9) / 100) * 100;
const L = (loc, pair) => (loc === "en" ? pair[1] : pair[0]);
const sp = (loc, p) => href(loc, `/examples/sprout/${p}`);
const maxQty = (p) => Math.min(20, p.stock);
// star split per average rating, for the review summary bars (5★ → 1★, percent)
const dist = (r) => (r >= 4.9 ? [89, 8, 2, 1, 0] : r >= 4.8 ? [82, 12, 4, 1, 1] : [76, 16, 5, 2, 1]);
const spTabs = (loc, active) => {
  const t = makeT(loc);
  return tabbar(loc, [
    ["home", sp(loc, ""), I("home"), t("홈", "Home")],
    ["find", sp(loc, "#find"), I("search"), t("찾기", "Search")],
    ["cart", sp(loc, "cart.html"), icx.box, t("장바구니", "Cart"), `<span class="sp-count" data-cart-count hidden>0</span>`],
    ["orders", sp(loc, "orders.html"), icx.clock, t("주문 내역", "Orders")],
  ], active);
};

const spHead = (loc, { search = false } = {}) => {
  const t = makeT(loc);
  return `<div class="sp-promo"><span>${icx.truck}${t("오늘 밤 11시까지 주문하면 내일 아침 7시 전에 도착해요", "Order by 11 pm for delivery before 7 am")}</span><span class="sp-cd">${icx.clock}<span data-cutoff-label>${t("마감까지", "Cutoff in")}</span> <b data-countdown>--:--:--</b></span></div>
<header class="ex-head sp-head">
  <a class="ex-logo" href="${sp(loc, "")}"><span class="ex-logo-mark">${I("leaf")}</span>${t("새싹 마켓", "Sprout Market")}</a>
  <nav class="ex-nav"><a href="${sp(loc, "#today")}">${t("오늘 들어온 것", "Fresh today")}</a><a href="${sp(loc, "#box")}">${t("정기 배송", "Weekly box")}</a><a href="${sp(loc, "#farms")}">${t("농가", "Our farms")}</a><a href="${sp(loc, "orders.html")}">${t("주문 내역", "Orders")}</a></nav>
  ${search ? `<label class="ds-input-icon sp-search">${I("search")}<input class="ds-input" type="search" placeholder="${t("토마토, 사과…", "Tomatoes, apples…")}" aria-label="${t("상품 검색", "Search products")}" data-search></label>` : ""}
  <a class="sp-cart" href="${sp(loc, "cart.html")}" aria-label="${t("장바구니", "Cart")}" data-cart-link>${icx.box}<span class="sp-count" data-cart-count hidden>0</span></a>
</header>`;
};
const spFoot = (loc) => {
  const t = makeT(loc);
  return `<footer class="ex-foot">
  <div class="ex-wrap ex-foot-in">
    <div><a class="ex-logo" href="${sp(loc, "")}"><span class="ex-logo-mark">${I("leaf")}</span>${t("새싹 마켓", "Sprout Market")}</a><p class="ds-small ds-muted">${t("가까운 농가의 오늘을 내일 아침 식탁에.", "Today's harvest from nearby farms, on your table tomorrow morning.")}</p></div>
    <div><b>${t("쇼핑", "Shop")}</b><a href="${sp(loc, "#today")}">${t("오늘 들어온 것", "Fresh today")}</a><a href="${sp(loc, "#box")}">${t("정기 배송", "Weekly box")}</a><a href="${sp(loc, "cart.html")}">${t("장바구니", "Cart")}</a><a href="${sp(loc, "orders.html")}">${t("주문 내역", "Orders")}</a></div>
    <div><b>${t("도움말", "Help")}</b><a href="${sp(loc, "#faq")}">${t("자주 묻는 질문", "FAQ")}</a><a href="${sp(loc, "#farms")}">${t("농가 이야기", "Farm stories")}</a></div>
  </div>
  <p class="ex-wrap ds-small ds-muted ex-legal">${t("새싹 마켓은 이끼 디자인 시스템의 예시 사이트예요. 상품과 농가, 후기는 지어낸 것이고 실제로 주문되지 않아요.", "Sprout Market is a demo for the Ikki design system. Products, farms and reviews are made up, and nothing is actually ordered.")}</p>
</footer>`;
};
const productCard = (loc, p, i = 0) => {
  const t = makeT(loc);
  const out = p.stock === 0;
  return `<article class="sp-card ex-reveal${out ? " is-out" : ""}" data-cat="${p.cat}" data-name="${p.name[0]} ${p.name[1].toLowerCase()}" data-price="${p.price}" data-reviews="${p.reviews}" data-i="${PRODUCTS.indexOf(p)}"${out ? " data-out" : ""} style="--i:${i}">
  <a class="sp-card-link" href="${sp(loc, `p/${p.id}.html`)}">
    <span class="sp-thumb" data-vt="${sp(loc, `p/${p.id}.html`)}">${produce[p.id]}${out ? `<span class="ds-badge sp-tag sp-tag--out">${t("오늘 품절", "Sold out today")}</span>` : p.tag ? `<span class="ds-badge ds-badge--accent sp-tag">${L(loc, p.tag)}</span>` : ""}</span>
    <span class="sp-meta">${stars(p.rating)}<span class="ds-small ds-muted">${L(loc, p.farm)}</span></span>
    <span class="sp-name">${L(loc, p.name)} <span class="ds-muted">${unitOf(p, loc, 0)}</span></span>
    ${p.stock && p.stock <= 6 ? `<span class="sp-low">${t(`${p.stock}개 남았어요`, `Only ${p.stock} left`)}</span>` : ""}
  </a>
  <div class="sp-buy"><b>${won(p.price)}</b>${out ? `<button class="ds-btn ds-btn--secondary ds-btn--sm" type="button" disabled>${t("품절", "Sold out")}</button>` : `<button class="ds-btn ds-btn--soft ds-btn--sm" type="button" data-add="${p.id}" data-size="0">${I("plus")}${t("담기", "Add")}</button>`}</div>
</article>`;
};
const catalogJson = (loc) => `<script type="application/json" id="catalog">${JSON.stringify(Object.fromEntries(PRODUCTS.map((p) => [p.id, { name: L(loc, p.name), units: [unitOf(p, loc, 0), unitOf(p, loc, 1)], prices: [p.price, price2(p)], stock: p.stock, farm: L(loc, p.farm), url: sp(loc, `p/${p.id}.html`), art: produce[p.id] }])))}</script>`;

const REVIEWS_SP = [
  ["지", ["토마토가 정말 달아요. 아이가 간식으로 한 팩을 다 먹었어요.", "The tomatoes are ridiculously sweet. My kid finished a whole box as a snack."], ["대추방울토마토", "Cherry tomatoes"]],
  ["현", ["아침 6시 반에 문 앞에 와 있었어요. 상추가 아직 차가워서 놀랐어요.", "It was at my door by 6:30 am, and the lettuce was still cold."], ["버터헤드 상추", "Butterhead lettuce"]],
  ["수", ["흙이 묻어 와서 처음엔 당황했는데, 2주 넘게 싱싱하게 먹었어요.", "Was surprised by the soil at first, but they stayed fresh for over two weeks."], ["흙당근", "Field carrots"]],
  ["민", ["정기 배송 넉 달째예요. 매주 뭐가 올지 기다려져요.", "Four months on the weekly box. Opening it is the best part of my week."], ["정기 배송", "Weekly box"]],
  ["은", ["사과가 단단하고 아삭해요. 마트 사과랑은 확실히 달라요.", "Crunchy, dense apples. Nothing like the ones from the supermarket."], ["부사 사과", "Fuji apples"]],
  ["도", ["단호박 하나에 딱 한 끼라 버리는 게 없어요.", "One squash, one meal. Nothing goes to waste."], ["미니 단호박", "Mini kabocha"]],
];

const sproutHome = (loc) => {
  const t = makeT(loc);
  const sizes = [["s", t("1–2인", "For 1–2"), t("6–8가지", "6–8 items"), 19900], ["m", t("3–4인", "For 3–4"), t("10–12가지", "10–12 items"), 29900], ["l", t("대가족", "Big family"), t("14–16가지", "14–16 items"), 39900]];
  const farms = [
    ["sun", t("햇살농원 김순자 님", "Kim Sunja, Haetsal Farm"), t("토마토는 해 뜨기 전에 따야 제일 달아요.", "Tomatoes are sweetest if you pick them before sunrise."), { sky: ["#fde7c8", "#f6c79a"], hills: ["#9cc27f", "#6fa05a", "#4c7c45"] }],
    ["dume", t("두메농장 고민석 님", "Ko Minseok, Dume Farm"), t("흙 묻은 채로 보내야 오래 가요. 씻는 건 드시기 직전에.", "Leave the soil on and they last. Wash them right before you cook."), { sky: ["#e7efe0", "#cfe0c5"], hills: ["#7fa36b", "#5a8650", "#3d6438"] }],
    ["apple", t("능금마을 박영희 님", "Park Younghee, Neunggeum Village"), t("사과는 밤이 추워야 맛이 들어요. 올해 겨울이 딱 좋았어요.", "Apples need cold nights to sweeten up. This winter has been perfect."), { sky: ["#f9ddd0", "#f0b8a0"], hills: ["#a6b97f", "#7f9a5e", "#5b7640"] }],
  ];
  const faq = [
    [t("어디까지 배송되나요?", "Where do you deliver?"), t("서울과 경기, 인천 대부분 지역에 새벽 배송해요. 그 밖의 지역은 다음 날 오후에 도착해요.", "Early-morning delivery covers most of Seoul, Gyeonggi and Incheon. Everywhere else gets it the next afternoon.")],
    [t("받은 상품 상태가 좋지 않으면요?", "What if something arrives damaged?"), t("사진 한 장만 보내 주세요. 묻지 않고 다시 보내 드리거나 환불해 드려요.", "Send us a photo. We'll replace it or refund you, no questions asked.")],
    [t("정기 배송은 쉬어 갈 수 있나요?", "Can I skip a week?"), t("배송 이틀 전까지 앱에서 한 번 누르면 그 주는 건너뛰어요.", "Yes. Skip any delivery up to two days before with a single tap.")],
    [t("포장재는 어떻게 하나요?", "What about packaging?"), t("종이 상자와 종이 테이프만 써요. 보냉 팩은 다음 배송 때 문 앞에 두시면 가져가요.", "Paper boxes and paper tape only. Leave the ice packs out on your next delivery and we'll take them back.")],
  ];
  const path = "/examples/sprout/";
  page({ loc, path, cls: "br-moss", title: t("새싹 마켓 · 오늘 딴 채소, 내일 아침 도착", "Sprout Market · Picked today, at your door tomorrow"), desc: t("가까운 농가 32곳의 제철 채소와 과일을 새벽에 배송해요.", "Seasonal produce from 32 nearby farms, delivered before breakfast."),
    css: ["/examples/sprout.css"], js: ["/examples/js/sprout.js"], bodyCls: "sp ex-landing",
    body: `${spHead(loc, { search: true })}
<main>
<section class="ex-wrap sp-hero">
  <div class="sp-hero-txt">
    <p class="ex-eyebrow">${I("leaf")}${t("오늘 새벽 수확", "Harvested this morning")}</p>
    <h1 class="sp-h1">${t("밭에서 식탁까지,<br>하룻밤이면 돼요.", "From the field<br>to your table overnight.")}</h1>
    <p class="ds-lead">${t("가까운 농가 32곳에서 그날 딴 채소와 과일을, 다음 날 아침 문 앞에 놓아 드려요.", "Fruit and veg from 32 nearby farms, picked the day before and on your doorstep by breakfast.")}</p>
    <div class="ds-row"><a class="ds-btn ds-btn--primary ds-btn--lg" href="#today">${t("오늘 들어온 것 보기", "Shop today's harvest")}${I("arrow-right")}</a><a class="ds-btn ds-btn--secondary ds-btn--lg" href="#box">${t("정기 배송 알아보기", "How the weekly box works")}</a></div>
    <dl class="sp-stats"><div><dt>${t("함께하는 농가", "Partner farms")}</dt><dd>32</dd></div><div><dt>${t("수확부터 배송까지", "Field to door")}</dt><dd>19${t("시간", "h")}</dd></div><div><dt>${t("다시 주문하는 분", "Order again")}</dt><dd>71%</dd></div></dl>
  </div>
  <div class="sp-hero-art">${basket}<span class="sp-chip c1">${ic.star}4.9 · ${t("후기 2,300개", "2,300 reviews")}</span><span class="sp-chip c2">${icx.truck}${t("내일 06:40 도착", "Arrives 6:40 am")}</span></div>
</section>

<section class="ex-wrap ex-sec sp-today" id="today">
  <div class="ex-sec-head">
    <div><p class="ex-eyebrow">${t("오늘 들어온 것", "Fresh today")}</p><h2 class="ex-h2">${t("어제 딴 것만 올려요", "Only what was picked yesterday")}</h2></div>
    <div class="sp-chips" role="radiogroup" aria-label="${t("분류", "Category")}">
      <label><input type="radio" name="cat" value="all" checked><span>${t("전체", "All")}</span></label>
      <label><input type="radio" name="cat" value="veg"><span>${t("채소", "Vegetables")}</span></label>
      <label><input type="radio" name="cat" value="fruit"><span>${t("과일", "Fruit")}</span></label>
    </div>
  </div>
  <div class="sp-tools">
    <p class="ds-small ds-muted" data-count aria-live="polite">${t(`상품 ${PRODUCTS.length}개`, `${PRODUCTS.length} products`)}</p>
    <label class="ds-check ds-small"><input type="checkbox" data-instock>${t("품절 숨기기", "Hide sold out")}</label>
    <select class="ds-select sp-sort" data-sort aria-label="${t("정렬", "Sort")}"><option value="rec">${t("추천순", "Recommended")}</option><option value="low">${t("낮은 가격순", "Price: low to high")}</option><option value="high">${t("높은 가격순", "Price: high to low")}</option><option value="reviews">${t("후기 많은 순", "Most reviewed")}</option></select>
  </div>
  <div class="sp-grid">${PRODUCTS.map((p, i) => productCard(loc, p, i)).join("")}</div>
  <div class="ex-empty" data-empty hidden>
    <span class="ex-empty-ic">${I("search")}</span>
    <h3 class="ex-h3" data-empty-title>${t("찾는 상품이 없어요", "Nothing matches")}</h3>
    <p class="ds-muted">${t("이름을 줄여서 찾거나, 분류를 ‘전체’로 바꿔 보세요.", "Try a shorter name, or switch the category back to All.")}</p>
    <button class="ds-btn ds-btn--secondary" type="button" data-clear>${t("조건 지우기", "Clear filters")}</button>
  </div>
</section>

<section class="ex-sec sp-box" id="box">
  <div class="ex-wrap sp-box-in">
    <div class="sp-box-txt">
      <p class="ex-eyebrow">${t("정기 배송", "Weekly box")}</p>
      <h2 class="ex-h2">${t("뭘 살지 고민하지 마세요", "Stop deciding what to buy")}</h2>
      <p class="ds-lead">${t("그 주에 가장 맛있는 걸 농부가 골라 담아요. 쉬어 가거나 그만두는 것도 언제든 돼요.", "Every week our farmers pack whatever's best right now. Skip a week or stop whenever you like.")}</p>
      <ul class="sp-ticks"><li>${I("check")}${t("한 상자에 농가 4곳 이상", "At least four farms in every box")}</li><li>${I("check")}${t("레시피 카드 동봉", "Recipe cards included")}</li><li>${I("check")}${t("배송비 없음", "Free delivery")}</li></ul>
    </div>
    <form class="sp-box-form" onsubmit="return false">
      <fieldset class="sp-sizes"><legend class="ds-label">${t("몇 명이 드세요?", "Who's eating?")}</legend>
        ${sizes.map(([k, n, d, pr], i) => `<label class="sp-size"><input type="radio" name="size" value="${pr}"${i === 1 ? " checked" : ""}><span class="sp-size-n">${n}</span><span class="ds-small ds-muted">${d}</span><b>${won(pr)}</b></label>`).join("")}
      </fieldset>
      <div class="ds-field"><span class="ds-label">${t("얼마나 자주요?", "How often?")}</span>
        <div class="ds-seg" role="radiogroup" aria-label="${t("배송 주기", "Frequency")}"><label><input type="radio" name="freq" value="4" checked><span>${t("매주", "Weekly")}</span></label><label><input type="radio" name="freq" value="2"><span>${t("2주에 한 번", "Every 2 weeks")}</span></label></div>
      </div>
      <p class="sp-box-total"><span>${t("한 달에", "Per month")}</span><b data-box-total>${won(29900 * 4)}</b></p>
      <button class="ds-btn ds-btn--primary ds-btn--lg ds-btn--block" type="button" data-ds-toast="${t("정기 배송을 예약했어요 (예시)", "Your weekly box is set up (demo)")}" data-ds-tone="success">${t("이 구성으로 시작하기", "Start with this box")}</button>
    </form>
  </div>
</section>

<section class="ex-wrap ex-sec" id="farms">
  <div class="ex-sec-head"><div><p class="ex-eyebrow">${t("농가 이야기", "Farm stories")}</p><h2 class="ex-h2">${t("누가 키웠는지 알고 먹어요", "Know who grew it")}</h2></div></div>
  <div class="sp-farms">${farms.map(([id, who, q, pal], i) => `<figure class="sp-farm ex-reveal" style="--i:${i}"><div class="sp-farm-img">${scene(`farm-${id}-${loc}`, pal.sky, pal.hills, "#fff4dc")}</div><blockquote>“${q}”</blockquote><figcaption>${who}</figcaption></figure>`).join("")}</div>
</section>

<section class="ex-sec sp-reviews">
  <div class="ex-wrap ex-sec-head"><div><p class="ex-eyebrow">${t("후기", "Reviews")}</p><h2 class="ex-h2">${t("받아 보신 분들 이야기", "What customers say")}</h2></div><p class="sp-score"><b>4.9</b>${ic.star.repeat(5)}<span class="ds-small ds-muted">${t("후기 2,318개", "2,318 reviews")}</span></p></div>
  <div class="ex-rail" tabindex="0" aria-label="${t("후기 목록", "Reviews")}">${REVIEWS_SP.map(([a, txt, prod]) => `<article class="sp-review"><p class="sp-review-stars">${ic.star.repeat(5)}</p><p>${L(loc, txt)}</p><p class="sp-review-by"><span class="ds-avatar">${a}</span><span class="ds-small ds-muted">${L(loc, prod)}</span></p></article>`).join("")}</div>
</section>

<section class="ex-wrap ex-sec sp-faq" id="faq">
  <div><p class="ex-eyebrow">${t("자주 묻는 질문", "FAQ")}</p><h2 class="ex-h2">${t("궁금한 게 있으세요?", "Questions?")}</h2></div>
  <div class="ds-acc-group">${faq.map(([q, a], i) => `<details class="ds-acc"${i ? "" : " open"}><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>
</section>
</main>
${catalogJson(loc)}
${spFoot(loc)}
${spTabs(loc, "home")}` });
};

const sproutProduct = (loc, p) => {
  const t = makeT(loc);
  const path = `/examples/sprout/p/${p.id}.html`;
  const related = PRODUCTS.filter((x) => x.id !== p.id && x.cat === p.cat).slice(0, 4);
  const more = related.length < 4 ? PRODUCTS.filter((x) => x.cat !== p.cat).slice(0, 4 - related.length) : [];
  page({ loc, path, cls: "br-moss", title: `${L(loc, p.name)} ${unitOf(p, loc, 0)} · ${t("새싹 마켓", "Sprout Market")}`, desc: L(loc, p.desc),
    css: ["/examples/sprout.css"], js: ["/examples/js/sprout.js"], bodyCls: "sp",
    body: `${spHead(loc)}
<main class="ex-wrap sp-pd" data-product="${p.id}">
  <nav class="ex-crumbs" aria-label="${t("위치", "Breadcrumb")}"><a href="${sp(loc, "")}">${t("홈", "Home")}</a>${I("chevron-right")}<a href="${sp(loc, "#today")}">${p.cat === "veg" ? t("채소", "Vegetables") : t("과일", "Fruit")}</a>${I("chevron-right")}<span>${L(loc, p.name)}</span></nav>
  <div class="sp-pd-grid">
    <div class="sp-pd-art" data-vt="${sp(loc, `p/${p.id}.html`)}">${produce[p.id]}${p.tag ? `<span class="ds-badge ds-badge--accent sp-tag">${L(loc, p.tag)}</span>` : ""}</div>
    <div class="sp-pd-info">
      <p class="sp-pd-farm">${icx.tree}${L(loc, p.farm)}</p>
      <h1 class="sp-pd-h">${L(loc, p.name)}</h1>
      <p class="sp-pd-rate">${stars(p.rating)}<a href="#pd-tabs">${t(`후기 ${p.reviews}개`, `${p.reviews} reviews`)}</a></p>
      <p class="ds-lead">${L(loc, p.desc)}</p>
      <fieldset class="sp-opts"><legend class="ds-label">${t("용량", "Size")}</legend>
        ${[0, 1].map((i) => `<label class="sp-opt"><input type="radio" name="size" value="${i}"${i ? "" : " checked"} data-price="${i ? price2(p) : p.price}"><span>${unitOf(p, loc, i)}</span><b>${won(i ? price2(p) : p.price)}</b>${i ? `<span class="ds-badge ds-badge--accent">${t("5% 더 저렴", "Save 5%")}</span>` : ""}</label>`).join("")}
      </fieldset>
      ${p.stock ? `<div class="sp-qty"><span class="ds-label">${t("수량", "Quantity")}</span>${stepper(t, "qty", 1, 1, maxQty(p), t("수량", "Quantity"))}<p class="sp-line">${t("합계", "Total")} <b data-line-total>${won(p.price)}</b></p></div>
      <p class="ds-hint sp-stock" data-stock-hint>${p.stock <= 6 ? t(`오늘 ${p.stock}개 남았어요. 한 번에 ${maxQty(p)}개까지 담을 수 있어요.`, `${p.stock} left today. You can add up to ${maxQty(p)} at once.`) : t(`한 번에 ${maxQty(p)}개까지 담을 수 있어요.`, `Up to ${maxQty(p)} per order.`)}</p>
      <div class="sp-pd-cta">
        <button class="ds-btn ds-btn--primary ds-btn--lg" type="button" data-add-pd="${p.id}">${icx.box}${t("장바구니에 담기", "Add to cart")}</button>
        <a class="ds-btn ds-btn--secondary ds-btn--lg" href="${sp(loc, "checkout.html")}" data-buy-now="${p.id}">${t("바로 구매", "Buy now")}</a>
      </div>` : `<div class="ds-alert ds-alert--warn sp-soldout" role="status"><strong>${t("오늘 수확분이 다 나갔어요", "Today's harvest is gone")}</strong><span>${t("내일 아침 8시에 다시 열려요. 알림을 켜 두면 열리자마자 알려 드려요.", "It reopens at 8 am tomorrow. Turn on the alert and we'll tell you the moment it does.")}</span></div>
      <div class="sp-pd-cta">
        <button class="ds-btn ds-btn--primary ds-btn--lg" type="button" data-restock="${p.id}" aria-pressed="false">${I("bell")}<span data-restock-label>${t("재입고 알림 받기", "Notify me")}</span></button>
        <a class="ds-btn ds-btn--secondary ds-btn--lg" href="${sp(loc, "#today")}">${t("다른 상품 보기", "See what's in")}</a>
      </div>`}
      <ul class="sp-ship">
        <li>${icx.truck}<span><b>${t("내일 아침 7시 전 도착", "Arrives before 7 am tomorrow")}</b><span class="ds-small ds-muted">${t("오늘 밤 11시까지 주문하면", "When you order by 11 pm")}</span></span></li>
        <li>${icx.box}<span><b>${t("₩30,000 이상 무료 배송", "Free delivery over ₩30,000")}</b><span class="ds-small ds-muted">${t("그보다 적으면 배송비 ₩3,000", "Otherwise ₩3,000")}</span></span></li>
      </ul>
    </div>
  </div>
  <div class="ds-tabs sp-tabs" id="pd-tabs">
    <div class="ds-seg" role="radiogroup" aria-label="${t("상품 정보", "Product details")}">
      <label><input type="radio" name="pd" checked><span>${t("상세 정보", "Details")}</span></label>
      <label><input type="radio" name="pd"><span>${t("후기", "Reviews")} ${p.reviews}</span></label>
      <label><input type="radio" name="pd"><span>${t("배송·교환", "Delivery & returns")}</span></label>
    </div>
    <div class="ds-panels">
      <div><dl class="sp-spec"><div><dt>${t("산지", "Grown in")}</dt><dd>${L(loc, p.farm)}</dd></div><div><dt>${t("수확", "Harvest")}</dt><dd>${t("주문 전날 새벽", "The morning before delivery")}</dd></div><div><dt>${t("보관", "Storage")}</dt><dd>${L(loc, p.keep)}</dd></div><div><dt>${t("용량", "Sizes")}</dt><dd>${unitOf(p, loc, 0)} / ${unitOf(p, loc, 1)}</dd></div></dl></div>
      <div class="sp-rv">
        <div class="sp-rv-sum"><p class="sp-rv-score"><b>${p.rating.toFixed(1)}</b><span class="sp-review-stars">${ic.star.repeat(5)}</span><span class="ds-small ds-muted">${t(`후기 ${p.reviews}개`, `${p.reviews} reviews`)}</span></p>
          <ul class="sp-rv-bars">${dist(p.rating).map((v, i) => `<li><span>${t(`${5 - i}점`, `${5 - i}★`)}</span><span class="ds-progress" role="progressbar" aria-label="${t(`${5 - i}점`, `${5 - i} stars`)}" aria-valuenow="${v}" aria-valuemin="0" aria-valuemax="100"><span style="--value:${v / 100}"></span></span><span>${v}%</span></li>`).join("")}</ul></div>
        <div class="sp-pd-reviews">${REVIEWS_SP.slice(0, 3).map(([a, txt], i) => `<article class="sp-review"><p class="sp-review-stars">${ic.star.repeat(5)}</p><p>${L(loc, txt)}</p><p class="sp-review-by"><span class="ds-avatar">${a}</span><button class="ds-btn ds-btn--ghost ds-btn--sm sp-helpful" type="button" aria-pressed="false" data-helpful="${[14, 9, 6][i]}">${t("도움돼요", "Helpful")} <b>${[14, 9, 6][i]}</b></button></p></article>`).join("")}</div>
      </div>
      <div><p>${t("새벽 배송은 서울·경기·인천 대부분 지역에서 받을 수 있어요. 상품에 문제가 있으면 받은 날부터 7일 안에 사진과 함께 알려 주세요. 다시 보내 드리거나 환불해 드려요.", "Early-morning delivery covers most of Seoul, Gyeonggi and Incheon. If anything's wrong, send us a photo within 7 days and we'll replace it or refund you.")}</p></div>
    </div>
  </div>
  <section class="ex-sec">
    <h2 class="ex-h3">${t("이것도 함께 담아요", "Goes well with")}</h2>
    <div class="sp-grid sp-grid--4">${[...related, ...more].map((x, i) => productCard(loc, x, i)).join("")}</div>
  </section>
</main>
${catalogJson(loc)}
${spFoot(loc)}
${spTabs(loc, "")}` });
};

const sproutCart = (loc) => {
  const t = makeT(loc);
  const path = "/examples/sprout/cart.html";
  page({ loc, path, cls: "br-moss", title: `${t("장바구니", "Cart")} · ${t("새싹 마켓", "Sprout Market")}`, css: ["/examples/sprout.css"], js: ["/examples/js/sprout.js"], bodyCls: "sp",
    body: `${spHead(loc)}
<main class="ex-wrap sp-cartpage" data-cart-page>
  ${steps(loc, [t("장바구니", "Cart"), t("주문서", "Checkout"), t("주문 완료", "Done")], 0)}
  <h1 class="ex-h2">${t("장바구니", "Your cart")}</h1>
  <noscript><p class="ds-muted">${t("장바구니를 보려면 자바스크립트를 켜 주세요.", "Turn on JavaScript to see your cart.")}</p></noscript>
  <div class="sp-skel" data-cart-loading>${skel(3, "sp-skel-row")}</div>
  <div class="sp-cart-grid" data-cart-full hidden>
    <div>
      <div class="ds-alert ds-alert--warn sp-out-alert" role="status" data-out-alert hidden><strong data-out-title></strong><span>${t("품절된 상품은 주문에 들어가지 않아요. 내일 아침 다시 담아 주세요.", "Sold-out items won't be ordered. Add them again tomorrow morning.")}</span></div>
      <div class="sp-free"><p data-free-msg></p><div class="ds-progress" role="progressbar" aria-label="${t("무료 배송까지", "Towards free delivery")}" aria-valuemin="0" aria-valuemax="100"><span data-free-bar style="--value:0"></span></div></div>
      <div class="sp-lines" data-cart-list></div>
    </div>
    <aside class="ds-card sp-summary">
      <h2 class="ex-h3">${t("결제 예정 금액", "Order summary")}</h2>
      <dl><div><dt>${t("상품 금액", "Items")}</dt><dd data-sum-items>₩0</dd></div><div><dt>${t("배송비", "Delivery")}</dt><dd data-sum-ship>₩0</dd></div><div class="sp-total"><dt>${t("합계", "Total")}</dt><dd data-sum-total>₩0</dd></div></dl>
      <p class="ds-small ds-muted">${icx.truck} ${t("내일 아침 7시 전 도착", "Arrives before 7 am tomorrow")}</p>
      <a class="ds-btn ds-btn--primary ds-btn--lg ds-btn--block" href="${sp(loc, "checkout.html")}" data-to-checkout>${t("주문서 쓰기", "Go to checkout")}${I("arrow-right")}</a>
    </aside>
  </div>
  <div class="ex-empty" data-cart-empty hidden>
    <span class="ex-empty-art">${basket}</span>
    <h2 class="ex-h3">${t("장바구니가 비어 있어요", "Your cart is empty")}</h2>
    <p class="ds-muted">${t("오늘 새벽에 딴 것들이 기다리고 있어요.", "Today's harvest is waiting for you.")}</p>
    <a class="ds-btn ds-btn--primary" href="${sp(loc, "#today")}">${t("오늘 들어온 것 보기", "Shop today's harvest")}</a>
  </div>
</main>
${catalogJson(loc)}
${spFoot(loc)}
${spTabs(loc, "cart")}` });
};

const SLOTS = [["dawn", ["내일 새벽 5–7시", "Tomorrow, 5–7 am"], ["가장 많이 골라요", "Most popular"], 0], ["morning", ["내일 아침 7–10시", "Tomorrow, 7–10 am"], ["출근 전에 못 받는다면", "If you leave early"], 0], ["evening", ["내일 저녁 6–9시", "Tomorrow, 6–9 pm"], ["퇴근하고 받아요", "After work"], 0], ["tonight", ["오늘 밤 9–11시", "Tonight, 9–11 pm"], ["마감됐어요", "Fully booked"], 1]];
const PAYS = [["sprout", ["새싹페이", "Sprout Pay"], ["적립금 2% 더", "+2% points"]], ["card", ["카드", "Card"], ["등록된 예시 카드", "Saved demo card"]], ["bank", ["계좌이체", "Bank transfer"], ["예시 계좌", "Demo account"]]];

const sproutCheckout = (loc) => {
  const t = makeT(loc);
  const path = "/examples/sprout/checkout.html";
  const radio = (name, [k, label, sub, off], i) => `<label class="sp-pick${off ? " is-off" : ""}"><input type="radio" name="${name}" value="${k}"${i === 0 ? " checked" : ""}${off ? " disabled" : ""}><span class="sp-pick-t">${L(loc, label)}</span><span class="ds-small ds-muted">${L(loc, sub)}</span></label>`;
  page({ loc, path, cls: "br-moss", title: `${t("주문서", "Checkout")} · ${t("새싹 마켓", "Sprout Market")}`, css: ["/examples/sprout.css"], js: ["/examples/js/sprout.js"], bodyCls: "sp",
    body: `${spHead(loc)}
<main class="ex-wrap sp-co" data-checkout>
  ${steps(loc, [t("장바구니", "Cart"), t("주문서", "Checkout"), t("주문 완료", "Done")], 1)}
  <h1 class="ex-h2">${t("주문서", "Checkout")}</h1>
  <noscript><p class="ds-muted">${t("주문하려면 자바스크립트를 켜 주세요.", "Turn on JavaScript to place an order.")}</p></noscript>
  <div class="sp-skel" data-co-loading>${skel(2, "sp-skel-row")}</div>
  <div class="sp-cart-grid" data-co-full hidden>
    <form class="sp-co-form" id="co-form" data-co-form>
      <section class="sp-co-sec"><h2 class="sp-co-h">${icx.pin}${t("받는 곳", "Deliver to")}</h2>
        <div class="sp-addr"><div><b>${t("우리 집", "Home")} <span class="ds-badge ds-badge--accent">${t("기본", "Default")}</span></b><p>${t("새싹시 들녘로 12, 3층 (예시 주소)", "3F, 12 Field-ro, Sprout City (demo address)")}</p></div><button class="ds-btn ds-btn--secondary ds-btn--sm" type="button" disabled>${t("바꾸기", "Change")}</button></div>
        <p class="ds-hint">${t("예시 사이트라 주소를 받거나 저장하지 않아요.", "This is a demo, so no address is collected or stored.")}</p>
      </section>
      <section class="sp-co-sec"><h2 class="sp-co-h">${icx.clock}${t("받을 시간", "Delivery window")}</h2>
        <div class="sp-picks" role="radiogroup" aria-label="${t("받을 시간", "Delivery window")}">${SLOTS.map((x, i) => radio("slot", x, i)).join("")}</div>
      </section>
      <section class="sp-co-sec"><h2 class="sp-co-h">${icx.box}${t("문 앞에서", "At the door")}</h2>
        <div class="sp-co-row">
          <label class="ds-field"><span class="ds-label">${t("놓아 둘 곳", "Leave it")}</span><select class="ds-select" name="drop"><option value="door">${t("문 앞", "At the door")}</option><option value="guard">${t("경비실", "With the concierge")}</option><option value="locker">${t("택배함", "In the parcel locker")}</option></select></label>
          <div class="ds-field"><span class="ds-label">${t("포장", "Packaging")}</span><div class="ds-seg" role="radiogroup" aria-label="${t("포장", "Packaging")}"><label><input type="radio" name="pack" value="paper" checked><span>${t("종이 상자", "Paper box")}</span></label><label><input type="radio" name="pack" value="bag"><span>${t("다회용 보냉백", "Reusable cool bag")}</span></label></div></div>
        </div>
        <p class="ds-hint" data-pack-hint>${t("종이 상자와 종이 테이프만 써요.", "Paper box and paper tape only.")}</p>
      </section>
      <section class="sp-co-sec"><h2 class="sp-co-h">${ic.sparkle}${t("쿠폰", "Coupon")}</h2>
        <div class="ds-field sp-coupon" data-coupon-field>
          <label class="ds-label" for="coupon">${t("쿠폰 번호", "Coupon code")}</label>
          <div class="sp-coupon-row"><input class="ds-input" id="coupon" name="coupon" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="SPROUT10" aria-describedby="coupon-hint"><button class="ds-btn ds-btn--secondary" type="button" data-coupon-apply>${t("적용", "Apply")}</button></div>
          <p class="ds-hint" id="coupon-hint" data-coupon-hint aria-live="polite">${t("예시 쿠폰: SPROUT10 (10%, 최대 ₩5,000) · FREESHIP (배송비 무료)", "Demo codes: SPROUT10 (10% off, up to ₩5,000) · FREESHIP (free delivery)")}</p>
        </div>
      </section>
      <section class="sp-co-sec"><h2 class="sp-co-h">${I("check-circle")}${t("결제 수단", "Payment")}</h2>
        <div class="sp-picks sp-picks--3" role="radiogroup" aria-label="${t("결제 수단", "Payment")}">${PAYS.map((x, i) => radio("pay", [...x, 0], i)).join("")}</div>
        <p class="ds-hint">${t("어느 걸 골라도 실제 결제는 일어나지 않아요.", "Whichever you pick, no real payment happens.")}</p>
      </section>
      <label class="ds-check sp-agree"><input type="checkbox" name="agree" required>${t("주문 내용을 확인했어요. 예시라 결제와 배송이 실제로 일어나지 않는다는 것도 알아요.", "I've checked my order, and I know this demo doesn't charge or ship anything.")}</label>
    </form>
    <aside class="ds-card sp-summary">
      <h2 class="ex-h3">${t("주문 상품", "Your order")} <span class="ds-small ds-muted" data-co-count></span></h2>
      <ul class="sp-co-items" data-co-items></ul>
      <dl><div><dt>${t("상품 금액", "Items")}</dt><dd data-sum-items>₩0</dd></div><div><dt>${t("배송비", "Delivery")}</dt><dd data-sum-ship>₩0</dd></div><div class="sp-disc" data-disc-row hidden><dt>${t("쿠폰 할인", "Coupon")}</dt><dd data-sum-disc>−₩0</dd></div><div class="sp-total"><dt>${t("합계", "Total")}</dt><dd data-sum-total>₩0</dd></div></dl>
      <button class="ds-btn ds-btn--primary ds-btn--lg ds-btn--block" type="submit" form="co-form" data-co-submit><span data-co-pay>${t("주문하기", "Place order")}</span></button>
      <a class="ds-btn ds-btn--ghost ds-btn--sm ds-btn--block" href="${sp(loc, "cart.html")}">${t("장바구니 고치기", "Edit cart")}</a>
    </aside>
  </div>
  <div class="ex-empty" data-co-empty hidden>
    <span class="ex-empty-art">${basket}</span>
    <h2 class="ex-h3">${t("주문할 상품이 없어요", "Nothing to order yet")}</h2>
    <p class="ds-muted">${t("장바구니에 담은 게 없거나, 담은 상품이 모두 품절됐어요.", "Your cart is empty, or everything in it has sold out.")}</p>
    <a class="ds-btn ds-btn--primary" href="${sp(loc, "#today")}">${t("오늘 들어온 것 보기", "Shop today's harvest")}</a>
  </div>
</main>
${catalogJson(loc)}
${spFoot(loc)}
${spTabs(loc, "cart")}` });
};

const TRACK = [["주문 접수", "Order received", "지금", "Now"], ["농가에서 수확", "Picked at the farm", "오늘 밤", "Tonight"], ["배송 출발", "Out for delivery", "새벽 4시", "4 am"], ["문 앞 도착", "At your door", "아침 7시 전", "Before 7 am"]];
const sproutOrders = (loc) => {
  const t = makeT(loc);
  const path = "/examples/sprout/orders.html";
  page({ loc, path, cls: "br-moss", title: `${t("주문 내역", "Orders")} · ${t("새싹 마켓", "Sprout Market")}`, css: ["/examples/sprout.css"], js: ["/examples/js/sprout.js"], bodyCls: "sp",
    body: `${spHead(loc)}
<main class="ex-wrap sp-orders" data-orders-page>
  <section class="sp-od" data-order hidden aria-labelledby="od-h">
    <div class="sp-od-top">
      <span class="ex-done" data-od-done hidden>${I("check")}</span>
      <div><p class="ex-eyebrow" data-od-no></p><h1 class="ex-h2" id="od-h" data-od-title></h1><p class="ds-muted" data-od-sub></p></div>
    </div>
    <div class="ds-alert ds-alert--danger" role="status" data-od-canceled hidden><strong>${t("주문을 취소했어요", "Order canceled")}</strong><span>${t("예시라 돌려받을 금액은 없어요.", "It's a demo, so there's nothing to refund.")}</span></div>
    <ol class="sp-track" data-od-track>${TRACK.map(([a, b, c, d]) => `<li><span class="sp-track-dot"></span><b>${t(a, b)}</b><span class="ds-small ds-muted">${t(c, d)}</span></li>`).join("")}</ol>
    <p class="ds-hint sp-od-demo" data-od-demo>${t("예시라 시간이 빨리 흘러요. 20초마다 다음 단계로 넘어가요.", "It's a demo, so time runs fast: the order moves on every 20 seconds.")}</p>
    <div class="sp-od-grid">
      <div class="ds-card sp-od-box"><h2 class="ex-h3">${t("담은 상품", "Items")}</h2><ul class="sp-co-items" data-od-items></ul></div>
      <div class="ds-card sp-od-box"><h2 class="ex-h3">${t("배송·결제", "Delivery & payment")}</h2><dl class="sp-od-dl" data-od-info></dl>
        <div class="sp-od-actions"><button class="ds-btn ds-btn--secondary" type="button" data-reorder>${icx.box}${t("같은 구성으로 다시 담기", "Add these to cart again")}</button><button class="ds-btn ds-btn--ghost" type="button" commandfor="cancel-dlg" command="show-modal" data-cancel-open>${t("주문 취소", "Cancel order")}</button></div>
      </div>
    </div>
  </section>
  <section class="sp-od-list" aria-labelledby="ol-h">
    <h2 class="ex-h2" id="ol-h">${t("주문 내역", "Your orders")}</h2>
    <noscript><p class="ds-muted">${t("주문 내역을 보려면 자바스크립트를 켜 주세요.", "Turn on JavaScript to see your orders.")}</p></noscript>
    <div class="sp-skel" data-orders-loading>${skel(2, "sp-skel-row")}</div>
    <ul class="sp-ol" data-order-list></ul>
    <div class="ex-empty" data-orders-empty hidden>
      <span class="ex-empty-ic">${icx.clock}</span>
      <h3 class="ex-h3">${t("아직 주문한 게 없어요", "No orders yet")}</h3>
      <p class="ds-muted">${t("첫 주문은 배송비 없이 보내 드려요. 쿠폰 FREESHIP을 써 보세요.", "Your first delivery is on us. Try the coupon FREESHIP.")}</p>
      <a class="ds-btn ds-btn--primary" href="${sp(loc, "#today")}">${t("장 보러 가기", "Start shopping")}</a>
    </div>
  </section>
</main>
<dialog class="ds-dialog" id="cancel-dlg" closedby="any" aria-labelledby="cancel-dlg-t">
  <h2 id="cancel-dlg-t">${t("이 주문을 취소할까요?", "Cancel this order?")}</h2>
  <p>${t("농가에서 수확을 시작하기 전이라 바로 취소돼요.", "The farm hasn't started picking yet, so it cancels right away.")}</p>
  <div class="ds-dialog-actions"><button class="ds-btn ds-btn--secondary" commandfor="cancel-dlg" command="close">${t("그대로 둘게요", "Keep it")}</button><button class="ds-btn ds-btn--danger" commandfor="cancel-dlg" command="close" data-cancel>${t("취소하기", "Cancel order")}</button></div>
</dialog>
${catalogJson(loc)}
${spFoot(loc)}
${spTabs(loc, "orders")}` });
};

// ═════════════════════════════════════════════════════════════════════════
// Dusk Stay · 노을 스테이
// ═════════════════════════════════════════════════════════════════════════
const STAYS = [
  { id: "seaside", cat: "sea", name: ["바다 앞 작은 집", "Little House by the Sea"], where: ["강릉 사천진", "Sacheonjin, Gangneung"], price: 182000, rating: 4.92, reviews: 128, guests: 4, beds: [ "침실 2 · 침대 2", "2 bedrooms · 2 beds"], host: ["은주", "Eunju"], years: 6,
    pal: { sky: ["#f7cfae", "#ec9a72"], hills: ["#c8704f", "#9c4f37", "#6e3526"], sun: "#fff1d6", kind: "house", decor: "water", decorColor: "#5f8fa6" },
    am: ["waves", "wifi", "kitchen", "car", "key", "coffee"],
    desc: ["마당 끝이 바로 모래사장이에요. 해 질 무렵엔 거실 창 하나 가득 하늘이 물들어요. 근처 횟집과 카페까지 걸어서 5분이면 가요.", "The garden ends where the sand begins. At sunset the whole living-room window turns orange. Seafood places and cafés are a five-minute walk."] },
  { id: "earth", cat: "forest", name: ["숲속 흙집", "Earth House in the Woods"], where: ["평창 봉평", "Bongpyeong, Pyeongchang"], price: 146000, rating: 4.88, reviews: 96, guests: 3, beds: ["침실 1 · 침대 2", "1 bedroom · 2 beds"], host: ["태호", "Taeho"], years: 4,
    pal: { sky: ["#dbe8c8", "#f3dcb8"], hills: ["#8fb57a", "#5f8f55", "#3d6b3d"], sun: "#fff1d2", kind: "cabin", decor: "trees", decorColor: "#2f5a34" },
    am: ["tree", "flame", "wifi", "kitchen", "car", "key"],
    desc: ["직접 흙을 쌓아 지은 집이라 여름엔 시원하고 겨울엔 따뜻해요. 밤에는 장작 난로 옆에서 별을 보세요.", "Built by hand from packed earth, so it stays cool in summer and cosy in winter. Spend the evening by the wood stove under the stars."] },
  { id: "hanok", cat: "village", name: ["돌담 한옥", "Stone-wall Hanok"], where: ["경주 황남동", "Hwangnam, Gyeongju"], price: 214000, rating: 4.95, reviews: 203, guests: 4, beds: ["방 2 · 요 4채", "2 rooms · 4 floor beds"], host: ["미선", "Miseon"], years: 8,
    pal: { sky: ["#f6d4bd", "#f0b28e"], hills: ["#c98a6a", "#a0634a", "#6f3f30"], sun: "#fde6c8", kind: "hanok", decor: "none" },
    am: ["bath", "wifi", "coffee", "flame", "key", "car"],
    desc: ["100년 된 한옥을 고쳐 대청마루와 툇마루를 그대로 살렸어요. 황리단길과 대릉원이 골목 하나 건너에 있어요.", "A century-old hanok, restored with its original wooden floors and veranda. Hwangridan-gil and the royal tombs are one alley away."] },
  { id: "lake", cat: "forest", name: ["호숫가 오두막", "Lakeside Cabin"], where: ["춘천 소양호", "Soyang Lake, Chuncheon"], price: 168000, rating: 4.86, reviews: 74, guests: 2, beds: ["원룸 · 침대 1", "Studio · 1 bed"], host: ["준영", "Junyoung"], years: 3,
    pal: { sky: ["#f3d9c4", "#e3a98a"], hills: ["#9bb08a", "#6f8c66", "#4b6a4a"], sun: "#fff0dc", kind: "cabin", decor: "water", decorColor: "#7fa9b8" },
    am: ["waves", "coffee", "flame", "wifi", "car", "key"],
    desc: ["데크에서 바로 호수가 보여요. 아침엔 물안개가, 저녁엔 노을이 데크까지 내려와요. 둘이서 조용히 쉬기 좋아요.", "The deck looks straight onto the lake: mist in the morning, sunset in the evening. Made for two people who want quiet."] },
  { id: "tangerine", cat: "jeju", name: ["귤밭 별채", "Tangerine Grove Annex"], where: ["서귀포 남원", "Namwon, Seogwipo"], price: 158000, rating: 4.93, reviews: 151, guests: 3, beds: ["침실 1 · 침대 2", "1 bedroom · 2 beds"], host: ["하나", "Hana"], years: 5,
    pal: { sky: ["#fbe3c2", "#f5b98a"], hills: ["#7aa070", "#557e4e", "#3c5e38"], sun: "#fff3d6", kind: "house", decor: "citrus", decorColor: "#3f6b3a" },
    am: ["tree", "kitchen", "wifi", "car", "coffee", "key"],
    desc: ["귤밭 한가운데 있는 별채예요. 겨울에 오시면 마당 귤을 직접 따 드실 수 있어요. 바다까지는 차로 10분.", "A little annex in the middle of a tangerine grove. Come in winter and pick your own from the garden. The sea is ten minutes by car."] },
  { id: "studio", cat: "sea", name: ["노을 언덕 스튜디오", "Sunset Hill Studio"], where: ["태안 꽃지", "Kkotji, Taean"], price: 196000, rating: 4.97, reviews: 88, guests: 2, beds: ["원룸 · 침대 1", "Studio · 1 bed"], host: ["소라", "Sora"], years: 2,
    pal: { sky: ["#f8c59f", "#e57c5a"], hills: ["#d08a66", "#a8573e", "#7a3826"], sun: "#ffe7cc", kind: "studio", decor: "water", decorColor: "#6f8fa0" },
    am: ["waves", "bath", "coffee", "wifi", "car", "key"],
    desc: ["서해 일몰을 보려고 지은 집이에요. 통창 앞 욕조에 앉아 할미·할아비 바위 너머로 해가 지는 걸 보세요.", "Built for one thing: West Sea sunsets. Sit in the bath by the floor-to-ceiling window and watch the sun drop behind the twin rocks."] },
  { id: "lodge", cat: "forest", name: ["눈 덮인 산장", "Snowy Mountain Lodge"], where: ["평창 대관령", "Daegwallyeong, Pyeongchang"], price: 238000, rating: 4.9, reviews: 61, guests: 6, beds: ["침실 3 · 침대 4", "3 bedrooms · 4 beds"], host: ["동건", "Donggun"], years: 7,
    pal: { sky: ["#e3e9ef", "#f1d2c0"], hills: ["#f4f2ee", "#dfe4e6", "#c9d2d4"], sun: "#fde8d4", kind: "cabin", decor: "snow" },
    am: ["snow", "flame", "kitchen", "bath", "car", "wifi"],
    desc: ["스키장까지 차로 15분. 벽난로가 있는 거실이 넓어서 가족이나 친구들끼리 오기 좋아요. 겨울엔 체인을 꼭 챙기세요.", "Fifteen minutes from the slopes, with a big fireplace lounge for families and groups. Bring snow chains in winter."] },
  { id: "island", cat: "sea", name: ["섬마을 민박", "Island Guesthouse"], where: ["통영 욕지도", "Yokjido, Tongyeong"], price: 128000, rating: 4.84, reviews: 142, guests: 4, beds: ["방 2 · 침대 3", "2 rooms · 3 beds"], host: ["정희", "Jeonghui"], years: 11,
    pal: { sky: ["#f6d5b6", "#eea27c"], hills: ["#9fb39a", "#7b9277", "#58705a"], sun: "#fff1dc", kind: "village", decor: "islands", decorColor: "#6f9fb3" },
    am: ["waves", "kitchen", "coffee", "wifi", "key", "car"],
    desc: ["배를 타고 들어오는 섬마을이에요. 아침은 호스트가 차려 주는 집밥, 저녁은 항구 앞 포장마차에서.", "An island village you reach by ferry. Breakfast is home cooking from your host; dinner is at the stalls by the harbour."] },
  { id: "attic", cat: "village", name: ["골목 끝 다락방", "Attic at the End of the Alley"], where: ["전주 한옥마을", "Jeonju Hanok Village"], price: 98000, rating: 4.89, reviews: 233, guests: 2, beds: ["다락 · 침대 1", "Attic · 1 bed"], host: ["수빈", "Subin"], years: 4,
    pal: { sky: ["#f4d8c3", "#e9ad8e"], hills: ["#b9876b", "#93624c", "#6a4535"], sun: "#fde7d0", kind: "village", decor: "none" },
    am: ["coffee", "wifi", "key", "bath", "kitchen", "flame"],
    desc: ["골목 맨 끝, 작은 다락방이에요. 창문을 열면 기와지붕이 이어져요. 한옥마을과 남부시장이 걸어서 몇 분 거리예요.", "A small attic at the very end of the alley. Open the window and it's tiled roofs all the way. The hanok village and Nambu Market are minutes on foot."] },
];
const AMEN = { waves: ["바다 전망", "Sea view"], tree: ["숲 전망", "Forest view"], wifi: ["와이파이", "Wi-Fi"], kitchen: ["주방", "Kitchen"], car: ["무료 주차", "Free parking"], key: ["셀프 체크인", "Self check-in"], coffee: ["커피 머신", "Coffee maker"], flame: ["벽난로", "Fireplace"], bath: ["욕조", "Bathtub"], snow: ["바닥 난방", "Underfloor heating"] };
const CATS = [["all", ["전체", "All"]], ["sea", ["바다", "Seaside"]], ["forest", ["숲·산", "Woods & mountains"]], ["village", ["한옥·마을", "Hanok & villages"]], ["jeju", ["제주", "Jeju"]]];
const no = (loc, p) => href(loc, `/examples/noeul/${p}`);
const FEE = 25000;
const noTabs = (loc, active) => {
  const t = makeT(loc);
  return tabbar(loc, [
    ["home", no(loc, ""), I("search"), t("둘러보기", "Explore")],
    ["wish", no(loc, "wishlist.html"), ic.heart, t("찜", "Saved"), `<span class="ds-badge ds-badge--accent" data-wish-count hidden>0</span>`],
    ["trips", no(loc, "trips.html"), I("calendar"), t("내 여행", "Trips")],
  ], active);
};
// what the booking and trips pages need to draw any stay: names, prices, links (art comes from <template>s)
const stayData = (loc) => `<script type="application/json" id="stay-data">${JSON.stringify(Object.fromEntries(STAYS.map((s) => [s.id, { name: L(loc, s.name), where: L(loc, s.where), price: s.price, guests: s.guests, host: L(loc, s.host), rating: s.rating, reviews: s.reviews, url: no(loc, `s/${s.id}.html`) }])))}</script>
${STAYS.map((s) => `<template data-art="${s.id}">${stayScene(`t-${s.id}-${loc}`, s.pal, 0)}</template>`).join("")}`;
const REVIEWS_NO = [
  ["윤", ["사진보다 실제가 더 좋았어요. 노을 질 때 다들 말없이 창밖만 봤어요.", "Even better than the photos. When the sun went down nobody said a word."], ["2026년 11월", "November 2026"]],
  ["재", ["호스트님이 동네 맛집 지도를 손으로 그려 주셨어요. 하나도 안 틀렸어요.", "Our host hand-drew a map of local places to eat. Every single one was great."], ["2026년 10월", "October 2026"]],
  ["서", ["침구가 정말 보송했고, 아침 햇살이 예뻤어요. 다음엔 길게 머물래요.", "Crisp bedding and lovely morning light. Next time we're staying longer."], ["2026년 9월", "September 2026"]],
];
const SPOTS = [["꽃지 해수욕장", "Kkotji Beach", "태안", "Taean", "17:23"], ["다대포", "Dadaepo", "부산", "Busan", "17:19"], ["협재 해변", "Hyeopjae Beach", "제주", "Jeju", "17:38"], ["채석강", "Chaeseokgang", "부안", "Buan", "17:27"], ["궁평항", "Gungpyeong Port", "화성", "Hwaseong", "17:24"]];

const noHead = (loc) => {
  const t = makeT(loc);
  return `<header class="ex-head no-head">
  <a class="ex-logo" href="${no(loc, "")}"><span class="ex-logo-mark">${ic.sun}</span>${t("노을 스테이", "Dusk Stay")}</a>
  <nav class="ex-nav"><a href="${no(loc, "#stays")}">${t("숙소", "Stays")}</a><a href="${no(loc, "#spots")}">${t("노을 명소", "Sunset spots")}</a><a href="${no(loc, "trips.html")}">${t("내 여행", "Trips")}</a><a href="${no(loc, "#host")}">${t("호스트 되기", "Become a host")}</a></nav>
  <a class="ds-btn ds-btn--secondary ds-btn--sm no-wish-link" href="${no(loc, "wishlist.html")}">${ic.heart}${t("찜", "Saved")} <span class="ds-badge ds-badge--accent" data-wish-count hidden>0</span></a>
</header>`;
};
const noFoot = (loc) => {
  const t = makeT(loc);
  return `<footer class="ex-foot">
  <div class="ex-wrap ex-foot-in">
    <div><a class="ex-logo" href="${no(loc, "")}"><span class="ex-logo-mark">${ic.sun}</span>${t("노을 스테이", "Dusk Stay")}</a><p class="ds-small ds-muted">${t("해 지는 쪽으로 떠나는 주말.", "Weekends that face the sunset.")}</p></div>
    <div><b>${t("둘러보기", "Explore")}</b><a href="${no(loc, "#stays")}">${t("숙소", "Stays")}</a><a href="${no(loc, "#spots")}">${t("노을 명소", "Sunset spots")}</a><a href="${no(loc, "wishlist.html")}">${t("찜한 숙소", "Saved stays")}</a><a href="${no(loc, "trips.html")}">${t("내 여행", "Trips")}</a></div>
    <div><b>${t("호스트", "Hosting")}</b><a href="${no(loc, "#host")}">${t("호스트 되기", "Become a host")}</a></div>
  </div>
  <p class="ex-wrap ds-small ds-muted ex-legal">${t("노을 스테이는 이끼 디자인 시스템의 예시 사이트예요. 숙소와 호스트, 후기는 지어낸 것이고 실제로 예약되지 않아요.", "Dusk Stay is a demo for the Ikki design system. Stays, hosts and reviews are made up, and nothing is actually booked.")}</p>
</footer>`;
};
const stayCard = (loc, s, i = 0, { hidden = false } = {}) => {
  const t = makeT(loc);
  return `<article class="no-card ex-reveal" data-cat="${s.cat}" data-stay="${s.id}" data-guests="${s.guests}" data-price="${s.price}" data-rating="${s.rating}" data-reviews="${s.reviews}" data-i="${STAYS.indexOf(s)}" data-q="${s.name.join(" ")} ${s.where.join(" ")} ${CATS.find((c) => c[0] === s.cat)[1].join(" ")}" style="--i:${i}"${hidden ? " hidden" : ""}>
  <a class="no-card-link" href="${no(loc, `s/${s.id}.html`)}">
    <span class="no-img" data-vt="${no(loc, `s/${s.id}.html`)}">${stayScene(`c-${s.id}-${i}-${loc}`, s.pal, 0)}</span>
    <span class="no-row"><b>${L(loc, s.name)}</b>${stars(s.rating)}</span>
    <span class="ds-small ds-muted">${L(loc, s.where)} · ${t(`최대 ${s.guests}명`, `Sleeps ${s.guests}`)}</span>
    <span class="no-price"><b>${won(s.price)}</b> ${t("/ 박", "/ night")}</span>
  </a>
  <label class="no-fav"><input type="checkbox" data-wish="${s.id}" aria-label="${t(`${s.name[0]} 찜하기`, `Save ${s.name[1]}`)}">${ic.heart}${ic.heartFill}</label>
</article>`;
};

const noeulHome = (loc) => {
  const t = makeT(loc);
  const path = "/examples/noeul/";
  page({ loc, path, cls: "br-dusk", title: t("노을 스테이 · 해 지는 쪽으로, 이번 주말", "Dusk Stay · Head west this weekend"), desc: t("노을이 예쁜 숙소만 모았어요.", "Stays picked for their sunsets."), css: ["/examples/noeul.css"], js: ["/examples/js/noeul.js"], bodyCls: "no ex-landing",
    body: `${noHead(loc)}
<main>
<section class="no-hero">
  <div class="no-hero-art">${stayScene(`hero-${loc}`, { sky: ["#f7cfae", "#e98c63"], hills: ["#c8704f", "#9c4f37", "#6e3526"], sun: "#fde3c4", kind: "none", decor: "water", decorColor: "#4f7d92" }, 0)}</div>
  <div class="ex-wrap no-hero-in">
    <h1 class="no-h1">${t("해 지는 쪽으로,<br>이번 주말.", "Head west<br>this weekend.")}</h1>
    <p class="no-hero-sub">${t("창밖으로 노을이 보이는 숙소만 골랐어요.", "Every stay here comes with a sunset view.")}</p>
    <form class="no-search" data-search-form>
      <label class="no-f"><span>${t("어디로", "Where")}</span><span class="ds-input-icon">${ic.pin}<input class="ds-input" name="q" placeholder="${t("강릉, 제주, 한옥…", "Gangneung, Jeju, hanok…")}" aria-label="${t("여행지", "Destination")}"></span></label>
      <label class="no-f"><span>${t("체크인", "Check-in")}</span><input class="ds-input" type="date" name="in" aria-label="${t("체크인 날짜", "Check-in date")}" data-search-in></label>
      <label class="no-f no-f--s"><span>${t("인원", "Guests")}</span><span class="ds-input-icon">${I("user")}<input class="ds-input" type="number" min="1" max="8" value="2" aria-label="${t("인원", "Guests")}" name="g"></span></label>
      <button class="ds-btn ds-btn--primary ds-btn--lg" type="submit">${I("search")}<span>${t("찾기", "Search")}</span></button>
    </form>
  </div>
</section>

<section class="ex-wrap ex-sec no-stays" id="stays">
  <div class="ex-sec-head"><div><p class="ex-eyebrow">${t("이번 주말 빈 방", "Free this weekend")}</p><h2 class="ex-h2">${t("노을이 예쁜 숙소", "Stays with a view west")}</h2></div></div>
  <div class="no-chips" role="radiogroup" aria-label="${t("지역", "Area")}">${CATS.map(([k, n], i) => `<label><input type="radio" name="area" value="${k}"${i ? "" : " checked"}><span>${L(loc, n)}</span></label>`).join("")}</div>
  <div class="no-tools"><p class="ds-small ds-muted" data-result aria-live="polite">${t(`숙소 ${STAYS.length}곳`, `${STAYS.length} stays`)}</p>
    <select class="ds-select no-sort" data-sort aria-label="${t("정렬", "Sort")}"><option value="rec">${t("추천순", "Recommended")}</option><option value="low">${t("낮은 가격순", "Price: low to high")}</option><option value="rating">${t("평점 높은 순", "Top rated")}</option><option value="reviews">${t("후기 많은 순", "Most reviewed")}</option></select></div>
  <div class="no-grid">${STAYS.map((s, i) => stayCard(loc, s, i)).join("")}</div>
  <div class="ex-empty" data-stays-empty hidden>
    <span class="ex-empty-ic">${ic.sun}</span>
    <h3 class="ex-h3">${t("조건에 맞는 숙소가 없어요", "No stays match")}</h3>
    <p class="ds-muted">${t("인원을 줄이거나 다른 지역으로 찾아보세요.", "Try fewer guests or another place.")}</p>
    <button class="ds-btn ds-btn--secondary" type="button" data-reset>${t("조건 지우기", "Clear search")}</button>
  </div>
</section>

<section class="ex-sec no-spots" id="spots">
  <div class="ex-wrap ex-sec-head"><div><p class="ex-eyebrow">${t("12월 셋째 주 기준", "Third week of December")}</p><h2 class="ex-h2">${t("이번 주말 노을 명소", "Where to watch the sunset")}</h2></div></div>
  <div class="ex-rail" tabindex="0" aria-label="${t("노을 명소", "Sunset spots")}">${SPOTS.map(([a, b, c, d, time], i) => `<article class="no-spot"><span class="no-spot-img">${scene(`spot-${i}-${loc}`, [["#f8c59f", "#e57c5a"], ["#f6d5b6", "#eea27c"], ["#fbe3c2", "#f5a77a"], ["#f7cfae", "#ec9a72"], ["#f4d8c3", "#e9ad8e"]][i], [["#d08a66", "#a8573e", "#7a3826"], ["#c98a6a", "#a0634a", "#6f3f30"], ["#7aa070", "#557e4e", "#3c5e38"], ["#c8704f", "#9c4f37", "#6e3526"], ["#b9876b", "#93624c", "#6a4535"]][i])}</span><b>${loc === "en" ? b : a}</b><span class="ds-small ds-muted">${loc === "en" ? d : c} · ${t("일몰", "Sunset")} ${time}</span></article>`).join("")}</div>
</section>

<section class="ex-wrap ex-sec" id="host">
  <div class="no-host">
    <div><p class="ex-eyebrow">${t("호스트 되기", "Become a host")}</p><h2 class="ex-h2">${t("창밖 노을이 예쁜 집이라면", "Got a window that faces the sunset?")}</h2><p class="ds-lead">${t("사진 촬영부터 첫 손님 맞이까지 함께해요. 수수료는 첫 석 달 동안 받지 않아요.", "We'll help with everything from photos to your first guest, and we skip our fee for the first three months.")}</p><button class="ds-btn ds-btn--primary ds-btn--lg" type="button" data-ds-toast="${t("호스트 안내서를 보냈어요 (예시)", "Host guide sent (demo)")}" data-ds-tone="success">${t("호스트 안내 받기", "Get the host guide")}</button></div>
    <div class="no-host-art">${stayScene(`host-${loc}`, STAYS[5].pal, 2)}</div>
  </div>
</section>
</main>
${noFoot(loc)}
${noTabs(loc, "home")}` });
};

const noeulStay = (loc, s, idx) => {
  const t = makeT(loc);
  const path = `/examples/noeul/s/${s.id}.html`;
  page({ loc, path, cls: "br-dusk", title: `${L(loc, s.name)} · ${t("노을 스테이", "Dusk Stay")}`, desc: L(loc, s.desc), css: ["/dist/ds-date-range.min.css", "/examples/noeul.css"], js: ["/examples/js/noeul.js"], bodyCls: "no",
    body: `${noHead(loc)}
<main class="ex-wrap no-pd" data-stay-page="${s.id}" data-price="${s.price}" data-max="${s.guests}">
  <nav class="ex-crumbs" aria-label="${t("위치", "Breadcrumb")}"><a href="${no(loc, "")}">${t("홈", "Home")}</a>${I("chevron-right")}<a href="${no(loc, "#stays")}">${L(loc, CATS.find((c) => c[0] === s.cat)[1])}</a>${I("chevron-right")}<span>${L(loc, s.name)}</span></nav>
  <div class="no-pd-top">
    <div><h1 class="no-pd-h">${L(loc, s.name)}</h1><p class="no-pd-sub">${stars(s.rating)}<a href="#reviews">${t(`후기 ${s.reviews}개`, `${s.reviews} reviews`)}</a><span>·</span><span>${L(loc, s.where)}</span></p></div>
    <div class="ds-row"><button class="ds-btn ds-btn--ghost ds-btn--sm" type="button" data-share>${I("share")}${t("공유", "Share")}</button><label class="ds-btn ds-btn--ghost ds-btn--sm no-save"><input type="checkbox" data-wish="${s.id}">${ic.heart}${ic.heartFill}<span>${t("찜", "Save")}</span></label></div>
  </div>
  <div class="no-gallery">${[0, 1, 2, 3, 4].map((v) => `<span class="no-g g${v}"${v ? "" : ` data-vt="${no(loc, `s/${s.id}.html`)}"`}>${stayScene(`g-${s.id}-${v}-${loc}`, s.pal, v)}</span>`).join("")}</div>
  <div class="no-pd-grid">
    <div class="no-pd-main">
      <div class="no-hostline"><span class="ds-avatar">${s.host[0][0]}</span><div><b>${t(`호스트 ${s.host[0]} 님`, `Hosted by ${s.host[1]}`)}</b><p class="ds-small ds-muted">${t(`${s.years}년째 호스팅 · ${L(loc, s.beds)} · 최대 ${s.guests}명`, `Hosting for ${s.years} years · ${L(loc, s.beds)} · Sleeps ${s.guests}`)}</p></div></div>
      <ul class="no-high">
        <li>${icx.key}<span><b>${t("혼자 들어가요", "Check yourself in")}</b><span class="ds-small ds-muted">${t("현관 키패드로 체크인해요.", "With the keypad by the door.")}</span></span></li>
        <li>${ic.sun}<span><b>${t("노을이 보이는 창", "A west-facing window")}</b><span class="ds-small ds-muted">${t("오늘 일몰은 오후 5시 24분이에요.", "Sunset today is at 5:24 pm.")}</span></span></li>
        <li>${I("calendar")}<span><b>${t("48시간 전까지 무료 취소", "Free cancellation up to 48 h")}</b><span class="ds-small ds-muted">${t("그 뒤에는 첫날 요금만 받아요.", "After that, only the first night is charged.")}</span></span></li>
      </ul>
      <p class="no-desc">${L(loc, s.desc)}</p>
      <section class="no-cal-sec" id="dates" aria-labelledby="dates-h">
        <div class="no-cal-head"><div><h2 class="ex-h3" id="dates-h">${I("calendar")}${t("언제 머무실까요?", "When are you staying?")}</h2><p class="ds-muted" data-cal-sum aria-live="polite">${t("체크인 날짜를 골라 주세요.", "Pick your check-in date.")}</p></div>
          <div class="no-cal-nav"><button class="ds-btn ds-btn--secondary ds-btn--icon ds-btn--sm" type="button" data-cal-prev aria-label="${t("이전 달", "Previous month")}">${I("chevron-right", 'style="transform:scaleX(-1)"')}</button><button class="ds-btn ds-btn--secondary ds-btn--icon ds-btn--sm" type="button" data-cal-next aria-label="${t("다음 달", "Next month")}">${I("chevron-right")}</button></div></div>
        <div class="no-cal" data-cal><noscript><p class="ds-muted">${t("달력을 쓰려면 자바스크립트를 켜 주세요.", "Turn on JavaScript to use the calendar.")}</p></noscript></div>
        <p class="no-cal-err" role="alert" data-cal-err hidden></p>
        <div class="no-cal-foot"><span class="no-legend"><i class="lg-off"></i>${t("예약 마감", "Booked")}</span><span class="no-legend"><i class="lg-wk"></i>${t("주말 요금 (금·토 +20%)", "Weekend rate (Fri–Sat +20%)")}</span><button class="ds-btn ds-btn--ghost ds-btn--sm" type="button" data-cal-clear>${t("날짜 지우기", "Clear dates")}</button></div>
      </section>
      <h2 class="ex-h3">${t("편의시설", "What's here")}</h2>
      <ul class="no-amen">${s.am.map((k) => `<li>${icx[k] || ic[k]}${L(loc, AMEN[k])}</li>`).join("")}</ul>
      <h2 class="ex-h3" id="reviews">${ic.star} ${s.rating} · ${t(`후기 ${s.reviews}개`, `${s.reviews} reviews`)}</h2>
      <div class="no-reviews">${REVIEWS_NO.map(([a, txt, when]) => `<article><p class="no-rev-by"><span class="ds-avatar">${a}</span><span class="ds-small ds-muted">${L(loc, when)}</span></p><p>${L(loc, txt)}</p></article>`).join("")}</div>
    </div>
    <aside class="no-book ds-card" aria-label="${t("예약", "Booking")}" data-book>
      <p class="no-book-price"><b>${won(s.price)}</b> ${t("/ 박", "/ night")}</p>
      <div class="ds-date-fields"><button type="button" class="no-date" aria-controls="dates"><span>${t("체크인", "Check-in")}</span><b data-in-label>${t("날짜 고르기", "Add date")}</b></button><button type="button" class="no-date" aria-controls="dates"><span>${t("체크아웃", "Check-out")}</span><b data-out-label>${t("날짜 고르기", "Add date")}</b></button></div>
      <div class="ds-field"><span class="ds-label">${t("인원", "Guests")}</span><div class="no-guests">${stepper(t, `g-${s.id}`, Math.min(2, s.guests), 1, s.guests, t("인원", "Guests"))}<span class="ds-hint">${t(`최대 ${s.guests}명`, `Up to ${s.guests}`)}</span></div></div>
      <dl class="no-break" data-break></dl>
      <a class="ds-btn ds-btn--primary ds-btn--lg ds-btn--block" href="${no(loc, "book.html")}#stay=${s.id}" data-book-go>${t("예약 요청하기", "Request to book")}</a>
      <p class="ds-small ds-muted no-book-note" data-book-note>${t("예시라 실제 예약이나 결제는 없어요", "Demo only. No booking or payment.")}</p>
    </aside>
  </div>
  <section class="ex-sec"><h2 class="ex-h3">${t("비슷한 숙소", "More like this")}</h2><div class="no-grid no-grid--3">${STAYS.filter((x) => x.id !== s.id).slice(idx % 3, (idx % 3) + 3).map((x, i) => stayCard(loc, x, i)).join("")}</div></section>
</main>
${noFoot(loc)}
${noTabs(loc, "")}` });
};

const noeulWish = (loc) => {
  const t = makeT(loc);
  page({ loc, path: "/examples/noeul/wishlist.html", cls: "br-dusk", title: `${t("찜한 숙소", "Saved stays")} · ${t("노을 스테이", "Dusk Stay")}`, css: ["/examples/noeul.css"], js: ["/examples/js/noeul.js"], bodyCls: "no",
    body: `${noHead(loc)}
<main class="ex-wrap ex-sec no-wishpage" data-wish-page>
  <h1 class="ex-h2">${t("찜한 숙소", "Saved stays")}</h1>
  <p class="ds-muted" data-wish-sub></p>
  <div class="no-grid">${STAYS.map((s, i) => stayCard(loc, s, i, { hidden: true })).join("")}</div>
  <div class="ex-empty" data-wish-empty hidden>
    <span class="ex-empty-ic">${ic.heart}</span>
    <h2 class="ex-h3">${t("아직 찜한 숙소가 없어요", "Nothing saved yet")}</h2>
    <p class="ds-muted">${t("마음에 드는 숙소에서 하트를 눌러 두세요.", "Tap the heart on any stay to keep it here.")}</p>
    <a class="ds-btn ds-btn--primary" href="${no(loc, "#stays")}">${t("숙소 둘러보기", "Browse stays")}</a>
  </div>
</main>
${noFoot(loc)}
${noTabs(loc, "wish")}` });
};

const noeulBook = (loc) => {
  const t = makeT(loc);
  page({ loc, path: "/examples/noeul/book.html", cls: "br-dusk", title: `${t("예약 요청", "Request to book")} · ${t("노을 스테이", "Dusk Stay")}`, css: ["/examples/noeul.css"], js: ["/examples/js/noeul.js"], bodyCls: "no",
    body: `${noHead(loc)}
<main class="ex-wrap no-bk" data-book-page>
  <a class="ds-btn ds-btn--ghost ds-btn--sm no-bk-back" href="${no(loc, "")}" data-bk-back>${I("chevron-right", 'style="transform:scaleX(-1)"')}${t("숙소로 돌아가기", "Back to the stay")}</a>
  <noscript><p class="ds-muted">${t("예약하려면 자바스크립트를 켜 주세요.", "Turn on JavaScript to book.")}</p></noscript>
  <div class="no-bk-skel" data-bk-loading aria-hidden="true"><span class="ds-skeleton"></span><span class="ds-skeleton"></span><span class="ds-skeleton"></span></div>
  <div data-bk-form-wrap hidden>
    <h1 class="ex-h2">${t("예약 요청", "Request to book")}</h1>
    <div class="no-bk-grid">
      <form class="no-bk-form" id="bk-form" data-bk-form novalidate>
        <section class="no-bk-sec"><h2 class="ex-h3">${t("여행 정보", "Your trip")}</h2>
          <div class="no-bk-row"><div><b>${t("날짜", "Dates")}</b><p class="ds-muted" data-bk-dates></p></div><a class="ds-btn ds-btn--ghost ds-btn--sm" href="#" data-bk-change>${t("바꾸기", "Change")}</a></div>
          <div class="no-bk-row"><div><b>${t("인원", "Guests")}</b><p class="ds-muted" data-bk-max></p></div>${stepper(t, "bk-g", 2, 1, 8, t("인원", "Guests"))}</div>
        </section>
        <section class="no-bk-sec"><h2 class="ex-h3">${t("호스트에게 인사", "Say hello to your host")}</h2>
          <div class="ds-field" data-msg-field><label class="ds-label" for="bk-msg" data-msg-label></label>
            <textarea class="ds-textarea" id="bk-msg" name="msg" rows="4" minlength="10" maxlength="500" required aria-describedby="bk-msg-hint" placeholder="${t("예: 부모님과 결혼기념일 여행이에요. 노을 보러 가요!", "e.g. It's my parents' anniversary and we're coming for the sunset!")}"></textarea>
            <p class="ds-hint no-bk-hint" id="bk-msg-hint"><span data-msg-hint>${t("어떤 여행인지 한두 줄 적어 주시면 호스트가 반가워해요. (10자 이상)", "A line or two about your trip goes a long way. (10+ characters)")}</span><span data-msg-count>0 / 500</span></p>
          </div>
          <label class="ds-field"><span class="ds-label">${t("도착 예정 시간", "Arriving around")}</span><select class="ds-select" name="eta"><option value="15">${t("오후 3시", "3 pm")}</option><option value="17" selected>${t("오후 5시 (일몰 전)", "5 pm (before sunset)")}</option><option value="19">${t("저녁 7시", "7 pm")}</option><option value="21">${t("밤 9시 이후", "After 9 pm")}</option></select></label>
        </section>
        <section class="no-bk-sec"><h2 class="ex-h3">${t("취소 정책", "Cancellation")}</h2>
          <p data-bk-policy></p>
          <label class="ds-check"><input type="checkbox" name="rules" required>${t("숙소 규칙을 지킬게요: 반려동물·흡연 불가, 밤 10시 이후에는 조용히.", "I'll follow the house rules: no pets, no smoking, quiet after 10 pm.")}</label>
        </section>
        <p class="ds-small ds-muted">${t("예시 사이트라 요청은 이 브라우저에만 저장되고, 결제는 일어나지 않아요.", "This is a demo: the request is kept in this browser only, and nothing is charged.")}</p>
      </form>
      <aside class="ds-card no-bk-card">
        <div class="no-bk-stay"><span class="no-bk-art" data-bk-art></span><div><b data-bk-name></b><p class="ds-small ds-muted" data-bk-where></p><p class="ds-small" data-bk-rate></p></div></div>
        <dl class="no-break" data-break></dl>
        <button class="ds-btn ds-btn--primary ds-btn--lg ds-btn--block" type="submit" form="bk-form" data-bk-submit>${t("예약 요청 보내기", "Send request")}</button>
        <p class="ds-small ds-muted no-book-note">${t("호스트가 확정하기 전에는 요금이 나가지 않아요", "You won't be charged until the host confirms")}</p>
      </aside>
    </div>
  </div>
  <div class="ex-empty" data-bk-error hidden>
    <span class="ex-empty-ic no-err-ic">${I("alert-triangle")}</span>
    <h1 class="ex-h3" data-bk-err-title>${t("예약 정보를 다시 확인해 주세요", "Let's check those details again")}</h1>
    <p class="ds-muted" data-bk-err-msg></p>
    <div class="ds-row"><a class="ds-btn ds-btn--primary" href="${no(loc, "#stays")}" data-bk-err-go>${t("숙소 둘러보기", "Browse stays")}</a></div>
  </div>
  <div class="ex-empty" data-bk-done hidden>
    <span class="ex-done">${I("check")}</span>
    <h1 class="ex-h3">${t("요청을 보냈어요", "Request sent")}</h1>
    <p class="ds-muted" data-bk-done-msg></p>
    <p class="no-code" data-bk-code></p>
    <div class="ds-row"><a class="ds-btn ds-btn--primary" href="${no(loc, "trips.html")}">${t("내 여행 보기", "See your trips")}</a><a class="ds-btn ds-btn--secondary" href="${no(loc, "#stays")}">${t("다른 숙소 둘러보기", "Keep browsing")}</a></div>
  </div>
</main>
${stayData(loc)}
${noFoot(loc)}
${noTabs(loc, "")}` });
};

const noeulTrips = (loc) => {
  const t = makeT(loc);
  page({ loc, path: "/examples/noeul/trips.html", cls: "br-dusk", title: `${t("내 여행", "Trips")} · ${t("노을 스테이", "Dusk Stay")}`, css: ["/examples/noeul.css"], js: ["/examples/js/noeul.js"], bodyCls: "no",
    body: `${noHead(loc)}
<main class="ex-wrap ex-sec no-trips" data-trips-page>
  <h1 class="ex-h2">${t("내 여행", "Trips")}</h1>
  <div class="ds-tabs no-trip-tabs">
    <div class="ds-seg" role="radiogroup" aria-label="${t("여행 보기", "Show trips")}"><label><input type="radio" name="tt" checked><span>${t("다가오는 여행", "Upcoming")} <b data-tc="up"></b></span></label><label><input type="radio" name="tt"><span>${t("지난 여행", "Past")} <b data-tc="past"></b></span></label><label><input type="radio" name="tt"><span>${t("취소한 여행", "Canceled")} <b data-tc="cx"></b></span></label></div>
    <div class="ds-panels">
      ${[["up", t("다가오는 여행이 없어요", "No upcoming trips"), t("노을이 예쁜 곳으로 이번 주말을 잡아 보세요.", "How about a sunset this weekend?")], ["past", t("지난 여행이 아직 없어요", "No past trips yet"), t("다녀온 여행은 여기에 모여요.", "Trips you've taken will show up here.")], ["cx", t("취소한 여행이 없어요", "Nothing canceled"), t("좋은 일이에요.", "Good news.")]].map(([k, h, p]) => `<div><div class="sp-skel no-trip-skel" data-trips-loading>${skel(2, "no-skel-row")}</div><ul class="no-trip-list" data-trips="${k}"></ul><div class="ex-empty" data-trips-empty="${k}" hidden><span class="ex-empty-ic">${I("calendar")}</span><h2 class="ex-h3">${h}</h2><p class="ds-muted">${p}</p>${k === "up" ? `<a class="ds-btn ds-btn--primary" href="${no(loc, "#stays")}">${t("숙소 둘러보기", "Browse stays")}</a>` : ""}</div></div>`).join("")}
    </div>
  </div>
</main>
<dialog class="ds-dialog" id="cx-dlg" closedby="any" aria-labelledby="cx-dlg-t">
  <h2 id="cx-dlg-t">${t("예약을 취소할까요?", "Cancel this booking?")}</h2>
  <p data-cx-msg></p>
  <div class="ds-dialog-actions"><button class="ds-btn ds-btn--secondary" commandfor="cx-dlg" command="close">${t("그대로 둘게요", "Keep it")}</button><button class="ds-btn ds-btn--danger" commandfor="cx-dlg" command="close" data-cx>${t("예약 취소", "Cancel booking")}</button></div>
</dialog>
${stayData(loc)}
${noFoot(loc)}
${noTabs(loc, "trips")}` });
};

// ═════════════════════════════════════════════════════════════════════════
// Ripple Notes · 물결 노트
// ═════════════════════════════════════════════════════════════════════════
const mg = (loc, p) => href(loc, `/examples/mulgyeol/${p}`);
const mgLogo = (loc) => `<a class="ex-logo" href="${mg(loc, "")}"><span class="ex-logo-mark">${ic.wave}</span>${makeT(loc)("물결 노트", "Ripple Notes")}</a>`;
const mulgyeolHome = (loc) => {
  const t = makeT(loc);
  const path = "/examples/mulgyeol/";
  const brands = ["온새미로", "Pinefold", "모래알 스튜디오", "Tidewell", "한결랩", "고요서점"];
  const quotes = [
    ["서", t("이서윤 · 온새미로 PM", "Seoyun Lee · PM at Onsaemiro"), t("회의 끝나면 정리된 회의록이 먼저 와 있어요. 그것만으로도 매주 한 시간은 아껴요.", "By the time the meeting ends, the notes are already tidy. That alone saves me an hour a week.")],
    ["J", t("Jamie Cho · Tidewell 디자이너", "Jamie Cho · Designer at Tidewell"), t("다섯 명이 한 문서를 동시에 고쳐도 흐름이 안 끊겨요. 커서 색만 봐도 누가 뭘 하는지 알아요.", "Five of us edit the same doc and it never gets messy. You can tell who's doing what from the cursor colours.")],
    ["도", t("박도현 · 고요서점 대표", "Dohyun Park · Owner, Goyo Books"), t("검색이 정말 빨라요. 작년 재고 메모도 두 글자만 치면 나와요.", "Search is absurdly fast. Two letters and last year's stock notes pop right up.")],
  ];
  const plans = [
    [t("개인", "Personal"), "₩0", "₩0", t("혼자 쓰는 노트", "For your own notes"), [t("노트 무제한", "Unlimited notes"), t("기기 2대", "2 devices"), t("기본 검색", "Basic search")], false],
    [t("팀", "Team"), "₩8,000", "₩6,700", t("함께 쓰는 팀", "For teams writing together"), [t("실시간 함께 쓰기", "Live co-editing"), t("회의록 자동 정리", "Automatic meeting notes"), t("기기 무제한", "Unlimited devices")], true],
    [t("기업", "Enterprise"), t("문의", "Let's talk"), t("문의", "Let's talk"), t("보안과 관리가 필요할 때", "When you need security and control"), [t("SSO와 감사 로그", "SSO and audit logs"), t("전담 매니저", "Dedicated manager"), t("데이터 위치 선택", "Choose where data lives")], false],
  ];
  const faq = [
    [t("무료 요금제에 기간 제한이 있나요?", "Does the free plan expire?"), t("없어요. 혼자 쓰신다면 계속 무료예요.", "No. If it's just you, it's free for good.")],
    [t("다른 노트 앱에서 옮겨 올 수 있나요?", "Can I bring notes from another app?"), t("마크다운, HTML, 텍스트 파일을 한꺼번에 가져올 수 있어요.", "Yes. Import Markdown, HTML or plain-text files in one go.")],
    [t("오프라인에서도 되나요?", "Does it work offline?"), t("네. 연결이 끊겨도 계속 쓰고, 다시 연결되면 알아서 맞춰요.", "Yes. Keep writing offline and it syncs once you're back.")],
    [t("팀 요금은 언제 결제되나요?", "How is the team plan billed?"), t("쓰는 사람 수만큼 매달 또는 매년 결제돼요. 중간에 늘면 일할 계산해요.", "Per person, monthly or yearly. Add people mid-cycle and we prorate.")],
  ];
  page({ loc, path, cls: "br-wave", title: t("물결 노트 · 생각이 흐르는 대로 적는 노트", "Ripple Notes · Notes that keep up with you"), desc: t("메모와 회의록, 기획서를 한곳에서 함께 써요.", "Notes, meeting minutes and specs, written together in one place."), css: ["/examples/mulgyeol.css"], js: ["/examples/js/mulgyeol.js"], bodyCls: "mg ex-landing",
    body: `<header class="ex-head mg-head">
  ${mgLogo(loc)}
  <nav class="ex-nav"><a href="#features">${t("기능", "Features")}</a><a href="#pricing">${t("요금", "Pricing")}</a><a href="#customers">${t("고객 이야기", "Customers")}</a></nav>
  <a class="ds-btn ds-btn--primary ds-btn--sm" href="${mg(loc, "app.html")}">${t("앱 열기", "Open app")}${I("arrow-right")}</a>
</header>
<main>
<section class="ex-wrap mg-hero">
  <span class="ds-badge ds-badge--accent">${ic.sparkle}${t("새 기능 · 회의록을 알아서 정리해요", "New · Meeting notes that tidy themselves")}</span>
  <h1 class="mg-h1">${t("생각이 흐르는 대로 적고,<br>팀과 함께 다듬어요.", "Write the way you think.<br>Polish it together.")}</h1>
  <p class="ds-lead">${t("메모, 회의록, 기획서를 한곳에. 여럿이 동시에 고쳐도 엉키지 않아요.", "Notes, minutes and specs in one place. Edit together without tripping over each other.")}</p>
  <div class="ds-row mg-cta"><a class="ds-btn ds-btn--primary ds-btn--lg" href="${mg(loc, "app.html")}">${t("무료로 써 보기", "Try it free")}</a><a class="ds-btn ds-btn--secondary ds-btn--lg" href="#pricing">${t("요금 보기", "See pricing")}</a></div>
  <div class="mg-preview" aria-hidden="true">
    <div class="mg-pv-bar"><span class="mg-dots"><i></i><i></i><i></i></span><span class="mg-pv-url">ripple.notes</span></div>
    <div class="mg-pv-body">
      <aside><b>${t("내 노트", "My notes")}</b><i class="on">${t("12월 제품 회의", "December product sync")}</i><i>${t("출시 체크리스트", "Launch checklist")}</i><i>${t("채용 인터뷰 질문", "Interview questions")}</i><i>${t("읽을거리", "Reading list")}</i></aside>
      <div class="mg-pv-doc"><p class="mg-pv-t">${t("12월 제품 회의", "December product sync")}</p><p class="mg-pv-meta">${t("서연, 도윤, 지민 · 오늘 오전 10:00", "Seoyeon, Doyun, Jimin · Today 10:00")}</p><div class="mg-typed" data-type="${t("- 홈 화면을 벤토로 바꾸고 이번 주 배포\n- 예시 사이트 세 곳 마무리\n- 영어판 검수는 서연 님이 맡기\n- 다음 회의는 월요일 오전", "- Ship the bento home page this week\n- Finish the three example sites\n- Seoyeon owns the English review\n- Next sync Monday morning")}"></div>
        <span class="mg-cur c1"><svg viewBox="0 0 16 16"><path d="M2 1l11 6-5 1.5L6 14z"/></svg><em>${t("서연", "Seoyeon")}</em></span><span class="mg-cur c2"><svg viewBox="0 0 16 16"><path d="M2 1l11 6-5 1.5L6 14z"/></svg><em>${t("도윤", "Doyun")}</em></span>
      </div>
    </div>
  </div>
</section>

<section class="ex-wrap mg-logos" id="customers"><p class="ds-small ds-muted">${t("이미 3,200개 팀이 물결 노트에 적고 있어요", "3,200 teams already write in Ripple Notes")}</p><div>${brands.map((b, i) => `<span class="mg-logo l${i}">${b}</span>`).join("")}</div></section>

<section class="ex-wrap ex-sec" id="features">
  <div class="ex-sec-head ex-sec-head--c"><div><p class="ex-eyebrow">${t("기능", "Features")}</p><h2 class="ex-h2">${t("쓰는 데만 집중하게", "Everything gets out of the way")}</h2></div></div>
  <div class="ds-tabs mg-tabs">
    <div class="ds-seg" role="radiogroup" aria-label="${t("기능", "Features")}"><label><input type="radio" name="feat" checked><span>${t("함께 쓰기", "Co-editing")}</span></label><label><input type="radio" name="feat"><span>${t("회의록 정리", "Minutes")}</span></label><label><input type="radio" name="feat"><span>${t("빠른 검색", "Search")}</span></label></div>
    <div class="ds-panels">
      <div class="mg-feat"><div><h3 class="ex-h3">${t("다섯 명이 동시에 고쳐도 괜찮아요", "Five people, one doc, no chaos")}</h3><p class="ds-muted">${t("누가 어디를 고치는지 커서 색으로 보여요. 같은 문장을 동시에 고치면 둘 다 남겨 두고 골라요.", "Coloured cursors show who's editing where. If two people change the same sentence, both versions stay until you pick one.")}</p></div><div class="mg-vis mg-vis-co"><p><mark class="m1">${t("출시일은 1월 둘째 주로", "Launch moves to the second week of January")}</mark></p><p>${t("디자인 검토는 금요일까지", "Design review by Friday")}<span class="mg-caret c2"></span></p><p class="ds-muted">${t("QA 범위 정리 필요", "QA scope still needs work")}</p></div></div>
      <div class="mg-feat"><div><h3 class="ex-h3">${t("회의 끝나면 정리까지 끝", "Minutes that write themselves")}</h3><p class="ds-muted">${t("흩어진 메모에서 결정과 할 일을 뽑아 정리해 줘요. 담당자에게는 알림도 가요.", "Ripple pulls decisions and to-dos out of messy notes and pings whoever's on the hook.")}</p></div><div class="mg-vis mg-vis-sum"><div class="mg-raw"><p>${t("음 출시 1월?? 디자인 금욜", "uh launch jan?? design fri")}</p><p>${t("서연 영어 검수", "seoyeon english review")}</p></div>${I("arrow-right")}<div class="mg-clean"><p><b>${t("결정", "Decided")}</b> ${t("출시는 1월 둘째 주", "Launch in week 2 of January")}</p><p>${I("check")} ${t("디자인 검토 · 금", "Design review · Fri")}</p><p>${I("check")} ${t("영어판 검수 · 서연", "English review · Seoyeon")}</p></div></div></div>
      <div class="mg-feat"><div><h3 class="ex-h3">${t("두 글자면 찾아요", "Two letters is enough")}</h3><p class="ds-muted">${t("제목, 본문, 첨부 파일 속 글자까지 0.2초 안에 찾아요. / 키를 누르면 어디서든 검색창이 열려요.", "Titles, body text, even text inside attachments, in under 0.2 s. Press / anywhere to search.")}</p></div><div class="mg-vis mg-vis-search"><span class="ds-input-icon">${I("search")}<input class="ds-input" value="${t("재고", "stock")}" readonly tabindex="-1" aria-hidden="true"></span><ul><li><b>${t("2025 재고 정리", "2025 stock count")}</b><span>${t("…연말 <mark>재고</mark>는 창고 B로…", "…year-end <mark>stock</mark> moves to warehouse B…")}</span></li><li><b>${t("거래처 연락처", "Supplier contacts")}</b><span>${t("…<mark>재고</mark> 문의는 월요일에…", "…<mark>stock</mark> questions on Mondays…")}</span></li></ul></div></div>
    </div>
  </div>
</section>

<section class="mg-band"><div class="ex-wrap mg-band-in"><p><b>3,200</b><span>${t("개 팀이 쓰고 있어요", "teams writing")}</span></p><p><b>0.2${t("초", "s")}</b><span>${t("평균 검색 시간", "average search")}</span></p><p><b>99.98%</b><span>${t("지난 1년 가동률", "uptime last year")}</span></p></div></section>

<section class="ex-wrap ex-sec"><div class="mg-quotes">${quotes.map(([a, who, q], i) => `<figure class="mg-quote ex-reveal" style="--i:${i}">${icx.quote}<blockquote>${q}</blockquote><figcaption><span class="ds-avatar">${a}</span>${who}</figcaption></figure>`).join("")}</div></section>

<section class="ex-wrap ex-sec mg-pricing" id="pricing">
  <div class="ex-sec-head ex-sec-head--c"><div><p class="ex-eyebrow">${t("요금", "Pricing")}</p><h2 class="ex-h2">${t("혼자면 무료, 팀이면 한 사람당", "Free on your own. Per person for teams.")}</h2></div></div>
  <label class="ds-toggle-row mg-yearly" for="mg-year"><span>${t("1년 단위로 결제", "Pay yearly")} <span class="ds-badge ds-badge--accent">${t("두 달 무료", "2 months free")}</span></span><input class="ds-switch" type="checkbox" role="switch" id="mg-year"></label>
  <div class="mg-plans">${plans.map(([n, m, y, d, f, pop]) => `<div class="mg-plan${pop ? " is-pop" : ""}">${pop ? `<span class="ds-badge ds-badge--accent mg-pop">${t("가장 많이 써요", "Most popular")}</span>` : ""}<h3>${n}</h3><p class="ds-small ds-muted">${d}</p><p class="mg-price"><span class="m">${m}</span><span class="y">${y}</span>${m.startsWith("₩") && m !== "₩0" ? `<small>${t("/ 1인 · 월", "/ person / mo")}</small>` : ""}</p><ul>${f.map((x) => `<li>${I("check")}${x}</li>`).join("")}</ul><a class="ds-btn ${pop ? "ds-btn--primary" : "ds-btn--secondary"} ds-btn--block" href="${mg(loc, "app.html")}">${m === t("문의", "Let's talk") ? t("상담 요청", "Contact sales") : t("시작하기", "Get started")}</a></div>`).join("")}</div>
</section>

<section class="ex-wrap ex-sec mg-faq"><div><p class="ex-eyebrow">${t("자주 묻는 질문", "FAQ")}</p><h2 class="ex-h2">${t("궁금한 점", "Good questions")}</h2></div><div class="ds-acc-group">${faq.map(([q, a], i) => `<details class="ds-acc"${i ? "" : " open"}><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></section>

<section class="ex-wrap mg-final"><h2 class="ex-h2">${t("다음 회의 메모는<br>물결 노트에 적어 보세요.", "Take your next meeting's<br>notes in Ripple.")}</h2><a class="ds-btn ds-btn--primary ds-btn--lg" href="${mg(loc, "app.html")}">${t("앱 열기", "Open the app")}${I("arrow-right")}</a></section>
</main>
<footer class="ex-foot"><div class="ex-wrap ex-foot-in"><div>${mgLogo(loc)}<p class="ds-small ds-muted">${t("생각이 흐르는 대로 적는 노트.", "Notes that keep up with you.")}</p></div><div><b>${t("제품", "Product")}</b><a href="#features">${t("기능", "Features")}</a><a href="#pricing">${t("요금", "Pricing")}</a><a href="${mg(loc, "app.html")}">${t("앱", "App")}</a></div></div><p class="ex-wrap ds-small ds-muted ex-legal">${t("물결 노트는 이끼 디자인 시스템의 예시 사이트예요. 고객사와 후기, 수치는 지어낸 것이에요. 앱에 쓴 노트는 이 브라우저에만 저장돼요.", "Ripple Notes is a demo for the Ikki design system. Customers, quotes and numbers are made up. Notes you write in the app stay in this browser.")}</p></footer>` });
};

const mulgyeolApp = (loc) => {
  const t = makeT(loc);
  page({ loc, path: "/examples/mulgyeol/app.html", cls: "br-wave", title: `${t("내 노트", "My notes")} · ${t("물결 노트", "Ripple Notes")}`, css: ["/examples/mulgyeol.css"], js: ["/examples/js/mg-md.js", "/examples/js/mulgyeol-app.js"], bodyCls: "mg mg-appbody",
    body: `<div class="mg-offline" role="status" data-offline hidden>${I("info")}${t("인터넷 연결이 끊겼어요. 적는 내용은 이 기기에 그대로 저장돼요.", "You're offline. Everything you write is still saved on this device.")}</div>
<div class="mg-app" data-app data-view="list">
  <aside class="mg-side">
    ${mgLogo(loc)}
    <button class="ds-btn ds-btn--primary ds-btn--block" type="button" data-new>${I("plus")}${t("새 노트", "New note")}<kbd>N</kbd></button>
    <label class="ds-input-icon">${I("search")}<input class="ds-input" type="search" placeholder="${t("노트 검색", "Search notes")}" aria-label="${t("노트 검색", "Search notes")}" data-q><kbd class="mg-kbd">/</kbd></label>
    <div class="ds-seg mg-filter" role="radiogroup" aria-label="${t("보기", "Show")}">
      <label><input type="radio" name="flt" value="all" checked><span>${icx.note}<i>${t("모든 노트", "All notes")}</i></span></label>
      <label><input type="radio" name="flt" value="pinned"><span>${icx.pin}<i>${t("고정됨", "Pinned")}</i></span></label>
      <label><input type="radio" name="flt" value="trash"><span>${I("trash")}<i>${t("휴지통", "Trash")}</i><b data-trash-count></b></span></label>
    </div>
    <div class="mg-tags-wrap"><p class="mg-side-h">${t("태그", "Tags")}</p><div class="mg-tags" data-tags></div></div>
    <p class="ds-small ds-muted mg-side-note">${t("노트는 이 브라우저에만 저장돼요.", "Notes are saved in this browser only.")}</p>
  </aside>
  <section class="mg-list" aria-label="${t("노트 목록", "Notes")}">
    <header class="mg-list-head"><b data-list-title>${t("모든 노트", "All notes")}</b><span class="ds-small ds-muted" data-count></span>
      <button class="ds-btn ds-btn--ghost ds-btn--sm" type="button" data-empty-trash hidden>${t("비우기", "Empty")}</button>
    </header>
    <p class="mg-tagbar ds-small" data-tagbar hidden><span data-tagbar-label></span><button class="ds-btn ds-btn--ghost ds-btn--sm" type="button" data-tag-clear>${t("태그 풀기", "Clear tag")}</button></p>
    <ul class="mg-notes" data-list role="listbox" aria-label="${t("노트", "Notes")}">${Array.from({ length: 4 }, () => `<li class="mg-note-skel" aria-hidden="true"><span class="ds-skeleton"></span><span class="ds-skeleton"></span><span class="ds-skeleton"></span></li>`).join("")}</ul>
    <div class="mg-list-empty" data-list-empty hidden><span class="ex-empty-ic" data-empty-ic>${I("search")}</span><p data-empty-msg></p></div>
  </section>
  <section class="mg-editor" aria-label="${t("편집기", "Editor")}">
    <header class="mg-ed-head">
      <button class="ds-btn ds-btn--ghost ds-btn--sm mg-only-phone" type="button" data-back>${icx.back}${t("목록", "Notes")}</button>
      <span class="ds-small ds-muted mg-saved" data-saved aria-live="polite"></span>
      <div class="ds-seg mg-mode" role="radiogroup" aria-label="${t("편집 모드", "Mode")}"><label><input type="radio" name="mode" value="write" checked><span>${t("쓰기", "Write")}</span></label><label><input type="radio" name="mode" value="view"><span>${t("보기", "Preview")}</span></label></div>
      <span class="mg-ed-tools" data-tools>
        <button class="ds-btn ds-btn--ghost ds-btn--icon ds-btn--sm" type="button" data-pin aria-pressed="false" aria-label="${t("고정", "Pin")}" data-ds-tip="${t("고정", "Pin")}">${icx.pin}</button>
        <button class="ds-btn ds-btn--ghost ds-btn--icon ds-btn--sm" type="button" commandfor="share-dlg" command="show-modal" data-share-open aria-label="${t("공유", "Share")}" data-ds-tip="${t("공유", "Share")}">${I("share")}</button>
        <button class="ds-btn ds-btn--ghost ds-btn--icon ds-btn--sm" type="button" data-export aria-label="${t("마크다운으로 내보내기", "Export as Markdown")}" data-ds-tip="${t("내보내기", "Export")}">${I("copy")}</button>
        <button class="ds-btn ds-btn--ghost ds-btn--icon ds-btn--sm" type="button" data-trash aria-label="${t("휴지통으로", "Move to trash")}" data-ds-tip="${t("휴지통으로", "Move to trash")}">${I("trash")}</button>
      </span>
    </header>
    <div class="mg-trashbar" data-trashbar hidden><span>${I("trash")}<span data-trashbar-msg>${t("휴지통에 있는 노트예요. 되살려야 고칠 수 있어요.", "This note is in the trash. Restore it to edit.")}</span></span><span class="ds-row"><button class="ds-btn ds-btn--secondary ds-btn--sm" type="button" data-restore>${t("되살리기", "Restore")}</button><button class="ds-btn ds-btn--ghost ds-btn--sm" type="button" commandfor="del-dlg" command="show-modal" data-forever>${t("완전히 지우기", "Delete forever")}</button></span></div>
    <input class="mg-title" data-title placeholder="${t("제목", "Title")}" aria-label="${t("제목", "Title")}">
    <textarea class="mg-body" data-body placeholder="${t("여기에 적어 보세요… #태그, - [ ] 할 일, ## 소제목을 쓸 수 있어요.", "Start writing… Use #tags, - [ ] to-dos and ## headings.")}" aria-label="${t("본문", "Body")}"></textarea>
    <article class="mg-doc mg-read" data-preview hidden></article>
    <footer class="mg-ed-foot ds-small ds-muted"><span data-words></span><span data-tasks></span><span data-edited></span></footer>
    <div class="mg-ed-empty" data-ed-empty hidden>${icx.note}<p>${t("노트를 고르거나 새로 만들어 보세요.", "Pick a note or start a new one.")}</p></div>
  </section>
  <button class="ds-btn ds-btn--primary mg-fab" type="button" data-new aria-label="${t("새 노트", "New note")}">${I("plus")}</button>
</div>
<dialog class="ds-dialog" id="del-dlg" closedby="any" aria-labelledby="del-dlg-t">
  <h2 id="del-dlg-t" data-del-title>${t("완전히 지울까요?", "Delete forever?")}</h2>
  <p data-del-name></p>
  <div class="ds-dialog-actions"><button class="ds-btn ds-btn--secondary" commandfor="del-dlg" command="close">${t("그대로 두기", "Keep it")}</button><button class="ds-btn ds-btn--danger" commandfor="del-dlg" command="close" data-del>${I("trash")}${t("지우기", "Delete")}</button></div>
</dialog>
<dialog class="ds-dialog mg-share-dlg" id="share-dlg" closedby="any" aria-labelledby="share-dlg-t">
  <h2 id="share-dlg-t">${t("노트 공유", "Share note")}</h2>
  <label class="ds-toggle-row" for="share-on"><span><b>${t("링크로 공유", "Share with a link")}</b><span class="ds-small ds-muted">${t("링크가 있으면 누구나 읽을 수 있어요. 고칠 수는 없어요.", "Anyone with the link can read it, not edit it.")}</span></span><input class="ds-switch" type="checkbox" role="switch" id="share-on" data-share-on></label>
  <div class="mg-share-link"><input class="ds-input" readonly data-share-url aria-label="${t("공유 링크", "Share link")}"><button class="ds-btn ds-btn--secondary" type="button" data-share-copy>${I("copy")}${t("복사", "Copy")}</button></div>
  <p class="ds-small ds-muted">${t("예시라 링크는 이 브라우저에서만 열려요.", "It's a demo, so the link only opens in this browser.")}</p>
  <div class="ds-dialog-actions"><a class="ds-btn ds-btn--ghost" href="${mg(loc, "share.html")}" data-share-view>${t("공유 화면 보기", "View shared page")}</a><button class="ds-btn ds-btn--primary" commandfor="share-dlg" command="close">${t("완료", "Done")}</button></div>
</dialog>` });
};

const mulgyeolShare = (loc) => {
  const t = makeT(loc);
  page({ loc, path: "/examples/mulgyeol/share.html", cls: "br-wave", title: `${t("공유된 노트", "Shared note")} · ${t("물결 노트", "Ripple Notes")}`, css: ["/examples/mulgyeol.css"], js: ["/examples/js/mg-md.js", "/examples/js/mulgyeol-app.js"], bodyCls: "mg",
    body: `<header class="ex-head mg-head">${mgLogo(loc)}<span class="ds-badge ds-badge--accent mg-ro">${I("eye")}${t("읽기 전용", "Read-only")}</span><span class="mg-head-gap"></span><a class="ds-btn ds-btn--primary ds-btn--sm" href="${mg(loc, "app.html")}">${t("나도 써 보기", "Try Ripple")}</a></header>
<main class="ex-wrap mg-share" data-share-page>
  <div class="mg-share-skel" data-sh-loading aria-hidden="true"><span class="ds-skeleton"></span><span class="ds-skeleton"></span><span class="ds-skeleton"></span><span class="ds-skeleton"></span></div>
  <div class="mg-share-grid" data-sh-full hidden>
    <article class="mg-share-main">
      <p class="mg-share-meta ds-small ds-muted" data-sh-meta></p>
      <h1 class="mg-share-h" data-sh-title></h1>
      <p class="mg-share-tags" data-sh-tags></p>
      <div class="mg-doc" data-sh-body></div>
    </article>
    <aside class="mg-toc" data-sh-toc hidden><p class="mg-side-h">${t("이 노트의 목차", "On this page")}</p><nav data-sh-toc-list></nav></aside>
  </div>
  <div class="ex-empty" data-sh-error hidden>
    <span class="ex-empty-ic">${icx.note}</span>
    <h1 class="ex-h3">${t("이 링크로는 노트를 볼 수 없어요", "This link doesn't open a note")}</h1>
    <p class="ds-muted" data-sh-err-msg></p>
    <a class="ds-btn ds-btn--primary" href="${mg(loc, "app.html")}">${t("물결 노트 열기", "Open Ripple Notes")}</a>
  </div>
  <section class="mg-share-cta" data-sh-cta hidden><p><b>${t("물결 노트로 썼어요.", "Written in Ripple Notes.")}</b> ${t("회의록과 메모를 함께 다듬는 노트 앱이에요.", "A notes app for writing minutes and specs together.")}</p><a class="ds-btn ds-btn--secondary" href="${mg(loc, "")}">${t("더 알아보기", "Learn more")}</a></section>
</main>` });
};

// ═════════════════════════════════════════════════════════════════════════
// Hub
// ═════════════════════════════════════════════════════════════════════════
const hub = (loc) => {
  const t = makeT(loc);
  const path = "/examples/";
  const sites = [
    ["br-moss", "sprout/", t("새싹 마켓", "Sprout Market"), "sprout.market", t("농산물 새벽 배송", "Farm-to-door groceries"), t("오늘 딴 채소를 내일 아침 문 앞까지. 검색·정렬부터 장바구니, 쿠폰, 주문, 배송 추적까지 실제로 돌아가요.", "Picked today, at your door by morning. Search and sort, cart, coupons, checkout and live order tracking all work."), `<span class="hub-art-sp">${basket}</span>`, t("홈 · 상품 8 · 장바구니 · 주문 · 배송 추적", "Home · 8 products · Cart · Checkout · Orders")],
    ["br-dusk", "noeul/", t("노을 스테이", "Dusk Stay"), "dusk.stay", t("숙소 예약", "Stays & bookings"), t("노을이 보이는 숙소만 모았어요. 예약 달력, 주말·연박 요금, 예약 요청과 취소까지 이어져요.", "Stays picked for their sunsets. A live availability calendar, weekend and long-stay pricing, booking requests and cancellations."), stayScene(`hub-dusk-${loc}`, STAYS[0].pal, 2), t("홈 · 숙소 9 · 예약 · 내 여행", "Home · 9 stays · Booking · Trips")],
    ["br-wave", "mulgyeol/", t("물결 노트", "Ripple Notes"), "ripple.notes", t("협업 노트 앱", "Team notes app"), t("소개 페이지와 실제로 쓸 수 있는 노트 앱. 태그, 할 일 미리보기, 휴지통, 공유 링크까지 있어요.", "A landing page plus a notes app you can really use: tags, to-do preview, trash and share links."), `<span class="hub-art-mg"><i></i><i></i><i></i><i></i><b></b></span>`, t("소개 · 노트 앱 · 공유 화면", "Landing · Notes app · Shared page")],
  ];
  pages.push([outFile(loc, path), `${head({ loc, path, title: t("예시 사이트 · 이끼", "Examples · Ikki"), desc: t("이끼 디자인 시스템으로 만든 예시 사이트 세 곳.", "Three sites built with the Ikki design system."), css: ["/examples/examples.css"], js: ["/examples/js/ex.js"] })}
<body class="ex hub">
${siteHeader(loc, path, "examples")}
<main class="ex-wrap">
  <section class="hub-hero"><p class="ex-eyebrow">${t("예시 사이트", "Examples")}</p><h1 class="hub-h1">${t("컴포넌트는 그대로,<br>브랜드만 바꿨어요.", "Same components.<br>Three different brands.")}</h1><p class="ds-lead">${t("세 사이트 모두 이끼의 CSS와 JS만으로 만들었어요. 다른 건 강조색 토큰 몇 줄뿐이에요.", "All three run on Ikki's CSS and JS alone. The only difference is a few lines of accent tokens.")}</p></section>
  <div class="hub-list">${sites.map(([br, p, n, dom, kind, pitch, art, pages], i) => `<a class="hub-card ${br} ex-reveal" href="${href(loc, `/examples/${p}`)}" style="--i:${i}">
    <span class="hub-art">${art}</span>
    <span class="hub-txt"><span class="hub-kind">${kind} · <code>${dom}</code></span><b class="hub-name">${n}</b><span class="ds-muted">${pitch}</span><span class="ds-small ds-muted">${pages}</span><span class="ds-btn ds-btn--primary hub-go">${t("사이트 열기", "Open site")}${I("arrow-right")}</span></span>
  </a>`).join("")}</div>
</main>
${siteFooter(loc)}
</body>
</html>
`]);
};

for (const loc of LOCALES) {
  hub(loc);
  sproutHome(loc); PRODUCTS.forEach((p) => sproutProduct(loc, p)); sproutCart(loc); sproutCheckout(loc); sproutOrders(loc);
  noeulHome(loc); STAYS.forEach((s, i) => noeulStay(loc, s, i)); noeulWish(loc); noeulBook(loc); noeulTrips(loc);
  mulgyeolHome(loc); mulgyeolApp(loc); mulgyeolShare(loc);
}
for (const [f, html] of pages) { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, html); }
console.log(pages.length, "example pages");
