// Example tiles for the home bento: three linked example sites, a phone app and three widgets.
// All brands are fictional. Each one re-themes the system by overriding accent tokens only (see /site/site.css).
import { svg as I } from "./icons.mjs";
import { ic, basket, veg, stayScene, trail } from "./ex-art.mjs";
import { makeT, href } from "./i18n.mjs";

export const showcase = (loc = "ko") => {
  const t = makeT(loc);
  const card = (brand, slug, icon, title, preview) => `<a class="bt t-site br-${brand}" href="${href(loc, `/examples/${slug}/`)}" data-site style="--i:4">
  <h3 class="sc-title"><span class="sc-mark">${icon}</span>${title}${I("arrow-right")}</h3>
  <div class="sc-preview" aria-hidden="true">${preview}</div>
</a>`;

  const sprout = card("moss", "sprout", I("leaf"), t("새싹 마켓", "Sprout Market"), `
    <div class="sc-harvest">
      <div><span class="sc-kicker">${t("오늘 새벽 수확", "Harvested today")}</span>
        <p>${t("밭에서 식탁까지,<br>하룻밤이면 돼요.", "From the field<br>to your table<br>overnight.")}</p></div>
      ${basket}
    </div>
    <div class="sc-row">${veg.tomato}${veg.carrot}${veg.lettuce}</div>`);

  const dusk = card("dusk", "noeul", ic.sun, t("노을 스테이", "Dusk Stay"), `
    <div class="sc-sunset">
      ${stayScene("sc-sky", { sky: ["#f7cfae", "#e98c63"], hills: ["#c8704f", "#9c4f37", "#6e3526"], sun: "#fde3c4", decor: "water", decorColor: "#4f7d92" })}
      <p>${t("해 지는 쪽으로,<br>이번 주말.", "Head west<br>this weekend.")}</p>
    </div>
    <div class="sc-row">
      ${stayScene("sc-coast", { sky: ["#bfe0ea", "#f2d2b3"], hills: ["#7fb6c6", "#4f8fa6", "#2f6c82"], sun: "#fff3dc", kind: "studio", decor: "water", decorColor: "#508da6" })}
      ${stayScene("sc-forest", { sky: ["#dbe8c8", "#f3dcb8"], hills: ["#8fb57a", "#5f8f55", "#3d6b3d"], sun: "#fff1d2", kind: "cabin", decor: "trees", decorColor: "#35603b" }, 1)}
      ${stayScene("sc-town", { sky: ["#f6d4bd", "#f0b28e"], hills: ["#c98a6a", "#a0634a", "#6f3f30"], sun: "#fde6c8", kind: "hanok", decor: "trees", decorColor: "#844631" }, 2)}
    </div>`);

  const cursor = (id, label) => `<span class="sc-cursor ${id}"><svg viewBox="0 0 16 16"><path d="M2 1l11 6-5 1.5L6 14z"/></svg><em>${label}</em></span>`;
  const notes = card("wave", "mulgyeol", ic.wave, t("물결 노트", "Ripple Notes"), `
    <div class="sc-notes">
      <p>${t("생각이 흐르는 대로 적고,<br>팀과 함께 다듬어요.", "Write the way you think.<br>Polish it together.")}</p>
      <div class="sc-editor">
        <div class="sc-sidebar"><i></i><i></i><i></i><i></i></div>
        <div class="sc-paper">
          <b>${t("12월 제품 회의", "December product sync")}</b>
          <i></i><i></i><i></i><div class="sc-highlight"><i></i><i></i></div><i></i>
          ${cursor("c1", t("서연", "Seoyeon"))}${cursor("c2", t("도윤", "Doyun"))}
        </div>
      </div>
    </div>`);

  // ── phone: trails app ──
  const COURSES = [
    [t("북한산 둘레길 3코스", "Bukhansan Trail, Section 3"), t("4.2km · 1시간 50분", "4.2 km · 1 h 50 min"), t("쉬움", "Easy"), "accent"],
    [t("관악산 연주대", "Gwanaksan Yeonjudae"), t("6.8km · 3시간 20분", "6.8 km · 3 h 20 min"), t("보통", "Moderate"), "warn"],
    [t("설악산 공룡능선", "Seoraksan Dinosaur Ridge"), t("21km · 12시간", "21 km · 12 h"), t("어려움", "Hard"), "danger"],
  ];
  const DAYS = loc === "en" ? ["M", "T", "W", "T", "F", "S", "S"] : ["월", "화", "수", "목", "금", "토", "일"];
  const phone = `<section class="bt t-phone" style="--i:5">
  <h2 class="bt-label">${t("앱 예시 · 숲길", "App · Trails")}</h2>
  <div class="ph-stage">
    <span class="ph-float f1">${I("check-circle")}${t("오늘 8.2km 걸었어요", "8.2 km walked today")}</span>
    <span class="ph-float f2">${ic.mountain}${t("정상까지 640m", "640 m to the summit")}</span>
    <div class="ph" aria-label="${t("숲길 앱 예시", "Trails app example")}">
      <span class="ph-notch" aria-hidden="true"></span>
      <div class="ds-tabs ph-tabs">
        <div class="ds-seg ph-bar" role="radiogroup" aria-label="${t("숲길 메뉴", "Trails menu")}">
          <label><input type="radio" name="ph" checked><span>${I("home")}${t("홈", "Home")}</span></label>
          <label><input type="radio" name="ph"><span>${ic.route}${t("코스", "Trails")}</span></label>
          <label><input type="radio" name="ph"><span>${ic.chart}${t("기록", "Stats")}</span></label>
        </div>
        <div class="ds-panels ph-panels">
          <div class="ph-screen">
            <p class="ds-small ds-muted">${t("토요일 · 맑음 4°", "Saturday · Clear, 4°")}</p>
            <h3 class="ph-h">${t("좋은 아침이에요,<br>지민 님", "Morning,<br>Jimin")}</h3>
            <div class="ph-card">
              ${trail}
              <div class="ph-card-b">
                <div class="sc-wtop"><b>${COURSES[0][0]}</b><span class="ds-badge ds-badge--accent">${COURSES[0][2]}</span></div>
                <div class="ph-stats"><p><b>4.2</b><small>km</small></p><p><b>1:50</b><small>${t("시간", "time")}</small></p><p><b>210</b><small>${t("m 오르막", "m climb")}</small></p></div>
                <button class="ds-btn ds-btn--primary ds-btn--block" type="button" data-ds-toast="${t("기록을 시작했어요", "Tracking started")}" data-ds-tone="success">${ic.play}${t("출발", "Start")}</button>
              </div>
            </div>
          </div>
          <div class="ph-screen">
            <h3 class="ph-h">${t("이번 주 추천 코스", "Picked for this week")}</h3>
            ${COURSES.map(([n, m, d, tone]) => `<div class="ph-row"><span class="ph-ico">${ic.mountain}</span><span class="ph-row-t"><b>${n}</b><small>${m}</small></span><span class="ds-badge ds-badge--${tone}">${d}</span></div>`).join("")}
            <div class="ds-alert ds-alert--warn ph-alert" role="status"><strong>${t("설악산 일부 구간 통제", "Part of Seoraksan is closed")}</strong><span>${t("12월 15일까지 들어갈 수 없어요.", "It reopens on December 15.")}</span></div>
          </div>
          <div class="ph-screen">
            <h3 class="ph-h">${t("12월 기록", "December")}</h3>
            <p class="ph-big"><b>38.6</b><small>km</small></p>
            <div class="ph-week" aria-label="${t("요일별 거리", "Distance by day")}">${[.3, 0, .55, .2, 0, 1, .7].map((h, i) => `<span><i style="--h:${h}"></i><small>${DAYS[i]}</small></span>`).join("")}</div>
            <div class="ph-stats"><p><b>6</b><small>${t("번", "hikes")}</small></p><p><b>14:20</b><small>${t("시간", "hours")}</small></p><p><b>2,140</b><small>${t("m 오르막", "m climb")}</small></p></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>`;

  // ── widgets ──
  const wallet = `<section class="bt t-wallet br-moss" style="--i:6">
  <div class="sc-wtop"><h2 class="bt-label">${t("위젯 · 가계부", "Widget · Spending")}</h2><span class="ds-badge ds-badge--accent">${I("check")}${t("지난달보다 12% 덜 썼어요", "12% less than last month")}</span></div>
  <p class="wl-sum"><small>${t("12월에 쓴 돈", "Spent in December")}</small><b>₩1,284,300</b></p>
  <div class="wl-bars" aria-label="${t("요일별 지출", "Spending by day")}">${[.45, .3, .62, .38, .9, 1, .55].map((h, i) => `<span${i === 5 ? ' class="on"' : ""}><i style="--h:${h};--d:${i}"></i><small>${DAYS[i]}</small></span>`).join("")}</div>
  <ul class="wl-cats">
    ${[[t("식비", "Food"), "₩538,000", .42], [t("생활", "Home"), "₩346,700", .27], [t("교통", "Transport"), "₩231,200", .18]].map(([n, v, p]) => `<li><span>${n}</span><b>${v}</b><div class="ds-progress" role="progressbar" aria-label="${t(`${n} 비중`, `${n} share`)}" aria-valuenow="${Math.round(p * 100)}" aria-valuemin="0" aria-valuemax="100"><span style="--value:${p}"></span></div></li>`).join("")}
  </ul>
</section>`;

  const music = `<section class="bt t-music br-plum" style="--i:7">
  <h2 class="bt-label">${t("위젯 · 음악", "Widget · Music")}</h2>
  <div class="mu">
    <div class="mu-art" aria-hidden="true"><span class="mu-disc"><i></i></span><span class="mu-cover"><b>Slow<br>Morning</b></span></div>
    <div class="mu-meta"><b>Slow Morning</b><span class="ds-small ds-muted">${t("자두 · Orchard Tapes", "Jadu · Orchard Tapes")}</span></div>
    <div class="mu-eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
    <div class="mu-prog" aria-hidden="true"><span></span></div>
    <div class="mu-time ds-small ds-muted" aria-hidden="true"><span>1:12</span><span>3:34</span></div>
    <div class="mu-ctl">
      <button class="ds-btn ds-btn--ghost ds-btn--icon" type="button" aria-label="${t("이전 곡", "Previous")}">${ic.prev}</button>
      <label class="ds-btn ds-btn--primary ds-btn--icon ds-btn--lg mu-play"><input class="mu-toggle" type="checkbox" aria-label="${t("재생", "Play")}">${ic.play}${ic.pause}</label>
      <button class="ds-btn ds-btn--ghost ds-btn--icon" type="button" aria-label="${t("다음 곡", "Next")}">${ic.next}</button>
    </div>
  </div>
</section>`;

  const chat = `<section class="bt t-chat" style="--i:8">
  <div class="sc-wtop"><h2 class="bt-label">${t("위젯 · 팀 채팅", "Widget · Team chat")}</h2><span class="ds-badge ds-badge--accent ds-badge--dot">${t("3명 접속 중", "3 online")}</span></div>
  <p class="cx-ch"># ${t("이끼", "ikki")}</p>
  <div class="cx-list" data-chat aria-live="polite">
    <div class="cx-msg"><span class="ds-avatar">${t("서", "S")}</span><p><b>${t("서연", "Seoyeon")}</b>${t("탭 넘어가는 거 진짜 부드럽네요 👀", "The tab transition feels so smooth 👀")}</p></div>
    <div class="cx-msg"><span class="ds-avatar">${t("도", "D")}</span><p><b>${t("도윤", "Doyun")}</b>${t("폰에서도 60fps 나와요", "Holding 60fps on my phone too")}</p></div>
    <div class="cx-msg me"><p>${t("좋네요. 오늘 main에 올릴게요", "Nice. I'll ship it to main today")}</p></div>
  </div>
  <p class="cx-typing" aria-hidden="true"><span><i></i><i></i><i></i></span><span data-typing-label></span></p>
  <form class="cx-form" data-chat-form>
    <input class="ds-input" placeholder="${t("메시지 입력", "Write a message")}" aria-label="${t("메시지", "Message")}" maxlength="80">
    <button class="ds-btn ds-btn--primary ds-btn--icon" aria-label="${t("보내기", "Send")}">${ic.send}</button>
  </form>
</section>`;

  return `${sprout}${dusk}${notes}${phone}${wallet}${music}${chat}`;
};
