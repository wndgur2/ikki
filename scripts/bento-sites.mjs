// Compact storefronts use the same inventory and destinations as the full sites.
import { svg as I } from "./icons.mjs";
import { ic, basket, produce, stayScene } from "./ex-art.mjs";
import { makeT, href } from "./i18n.mjs";
import { PRODUCTS, STAYS } from "./example-data.mjs";

export const demoSites = (loc) => {
  const t = makeT(loc);
  const won = n => `₩${n.toLocaleString("ko-KR")}`;
  const site = (brand, root, icon, title, action, body) => `<section class="bt t-site br-${brand}" data-site="${root}" style="--i:4" aria-label="${title}">
  <header class="sc-nav">
    <h3><a class="sc-logo" href="${root}"><span class="sc-mark">${icon}</span>${title}</a></h3>
    ${action}
  </header>
${body}
  <noscript class="ds-small ds-muted">${t("버튼을 사용하려면 JavaScript를 켜 주세요.", "Enable JavaScript to try the demo.")}</noscript>
</section>`;
  const sp = href(loc, "/examples/sprout/");
  const no = href(loc, "/examples/noeul/");
  const mg = href(loc, "/examples/mulgyeol/");
  const market = site("moss", sp, I("leaf"), t("새싹 마켓", "Sprout Market"),
    `<a class="ds-btn ds-btn--secondary ds-btn--sm" href="${sp}cart.html">${ic.bag}${t("장바구니", "Cart")}<span data-sc-count hidden></span></a>`, `
  <div class="sc-hero sc-harvest">
    <div><span>${t("오늘 새벽 수확", "Harvested today")}</span>
    <p>${t("오늘 딴 채소를<br>내일 아침에", "From the field<br>to your table<br>overnight.")}</p></div>
    ${basket}
  </div>
  <div class="sc-tools"><b>${t("오늘의 상품", "Fresh today")}</b><a href="${sp}">${t("전체 보기", "Shop all")}${I("arrow-right")}</a></div>
  <form class="sc-list" action="${sp}cart.html" data-demo="add">
    ${PRODUCTS.filter(p => p.stock).slice(0, 3).map(p => {
      const name = t(...p.name), unit = (loc === "en" && p.unitsEn || p.units)[0];
      return `<article class="sc-item">
        <a href="${sp}p/${p.id}.html">${produce[p.id]}
          <div><h4>${name} ${unit}</h4><span>${t(...p.farm)}</span><b>${won(p.price)}</b></div>
        </a>
        <button type="submit" value="${p.id}" class="ds-btn ds-btn--soft ds-btn--sm" aria-label="${t(`${name} 장바구니에 담기`, `Add ${name}`)}" disabled>${I("plus")}${t("담기", "Add")}</button>
      </article>`;
    }).join("")}
  </form>`);

  const stays = STAYS.slice(0, 3);
  const options = (max, unit, label) => `<select class="ds-select" aria-label="${label}" name="${unit}">${Array.from({ length: max }, (_, i) => {
    const n = i + 1;
    return `<option value="${n}"${n === 2 ? " selected" : ""}>${unit === "g" ? t(`${n}명`, `${n} guest${i ? "s" : ""}`) : t(`${n}박`, `${n} night${i ? "s" : ""}`)}</option>`;
  }).join("")}</select>`;
  const dusk = site("dusk", no, ic.sun, t("노을 스테이", "Dusk Stay"),
    `<a class="ds-btn ds-btn--secondary ds-btn--sm" href="${no}trips.html">${I("calendar")}${t("내 여행", "Trips")}</a>`, `
  <div class="sc-hero sc-sunset">
    ${stayScene("sc-sky", { sky: ["#f7cfae", "#e98c63"], hills: ["#c8704f", "#9c4f37", "#6e3526"], sun: "#fde3c4", kind: "none", decor: "water", decorColor: "#4f7d92" })}
    <p>${t("이번 주말엔<br>노을 보러 가요", "Head west<br>this weekend.")}</p>
  </div>
  <form class="sc-book" action="${no}book.html" data-demo="book">
    <div class="sc-tools"><b>${t("예약 가능한 첫날", "Next available")}</b>
      <div class="sc-choices">
        ${options(5, "next", t("숙박 일수", "Nights"))}
        ${options(Math.min(...stays.map(s => s.guests)), "g", t("인원", "Guests"))}
      </div>
    </div>
    <div class="sc-list">${stays.map(s => `<article class="sc-item">
      <a href="${no}s/${s.id}.html">${stayScene(`sc-${s.id}`, s.pal).replace(/ +$/gm, "")}
        <div><h4>${t(...s.name)}</h4><span>${t(...s.where)}</span><b>${won(s.price)}</b> ${t("/ 1박", "/ night")}</div>
      </a>
      <button type="submit" value="${s.id}" class="ds-btn ds-btn--primary ds-btn--sm" aria-label="${t(`${s.name[0]} 예약하기`, `Book ${s.name[1]}`)}" disabled>${t("예약하기", "Book")}</button>
    </article>`).join("")}</div>
  </form>`);

  const notes = site("wave", mg, ic.wave, t("물결 노트", "Ripple Notes"),
    `<a class="ds-btn ds-btn--secondary ds-btn--sm" href="${mg}app.html">${t("앱 열기", "Open app")}${I("arrow-right")}</a>`, `
  <div class="sc-hero sc-notes">
    <span>${ic.sparkle}${t("나만의 작업 공간", "Your workspace")}</span>
    <p>${t("메모도 회의록도<br>한곳에 모아 두세요.", "Write the way you think.<br>Polish it together.")}</p>
  </div>
  <form class="sc-write" action="${mg}app.html" data-demo="note">
    <div class="sc-tools"><b>${t("새 노트", "New note")}</b><span class="ds-small ds-muted">${t("이 브라우저에만 저장돼요", "Saved only in this browser")}</span></div>
    <div class="sc-paper">
      <input data-draft-title placeholder="${t("제목", "Title")}" aria-label="${t("노트 제목", "Note title")}">
      <textarea data-draft-body placeholder="${t("여기에 적어 보세요…", "Start writing here…")}" aria-label="${t("노트 내용", "Note body")}"></textarea>
      <button type="submit" class="ds-btn ds-btn--primary" disabled>${t("노트 만들기", "Create note")}${I("arrow-right")}</button>
    </div>
  </form>`);
  return market + dusk + notes;
};
