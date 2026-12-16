// Example tiles for the home bento: three interactive sites, a phone app and three widgets.
// All brands are fictional. Each one re-themes the system by overriding accent tokens only (see /site/site.css).
import { svg as I } from "./icons.mjs";
import { ic, trail } from "./ex-art.mjs";
import { makeT } from "./i18n.mjs";
import { demoSites } from "./bento-sites.mjs";

export const showcase = (loc = "ko") => {
  const t = makeT(loc);

  // ── phone: trails app ──
  const courses = [
    ["bukhan", t("북한산 둘레길 3코스", "Bukhansan Loop 3"), 4.2, 110, 210, t("쉬움", "Easy"), "accent"],
    ["gwanak", t("관악산 연주대", "Gwanak Peak"), 6.8, 200, 630, t("보통", "Moderate"), "warn"],
    ["seorak", t("설악산 공룡능선", "Dinosaur Ridge"), 21, 720, 1420, t("어려움", "Hard"), "danger"],
    ["namsan", t("남산 소나무길", "Namsan Pines"), 3.5, 75, 120, t("쉬움", "Easy"), "accent"],
    ["inwang", t("인왕산 성곽길", "Inwang Wall"), 5.1, 140, 370, t("보통", "Moderate"), "warn"],
  ];
  const DAYS = loc === "en" ? ["M", "T", "W", "T", "F", "S", "S"] : ["월", "화", "수", "목", "금", "토", "일"];
  const badge = (label, tone) => `<span class="ds-badge ds-badge--${tone}">${label}</span>`;
  const phone = `<section class="bt t-phone" style="--i:5">
  <h2 class="bt-label">${t("앱 예시 · 숲길", "App · Trails")}</h2>
  <div class="ph-stage">
    <span class="ph-float f1">${I("check-circle")}${t("모의 산행 · GPS 없이", "Simulated hike · No GPS")}</span>
    <span class="ph-float f2">${ic.mountain}${t("추천 코스 5개", "5 featured trails")}</span>
    <div class="ph" role="group" aria-label="${t("숲길 앱 예시", "Trails app example")}">
      <span class="ph-notch" aria-hidden="true"></span>
      <div class="ds-tabs ph-tabs">
        <div class="ds-seg ph-bar" role="radiogroup" aria-label="${t("숲길 메뉴", "Trails menu")}">
          <label><input type="radio" name="ph" checked><span>${I("home")}${t("홈", "Home")}</span></label>
          <label><input type="radio" name="ph"><span>${ic.route}${t("코스", "Trails")}</span></label>
          <label><input type="radio" name="ph"><span>${ic.chart}${t("기록", "Stats")}</span></label>
        </div>
        <div class="ds-panels ph-panels">
          <div class="ph-screen">
            <p class="ds-small ds-muted" data-status role="status">${t("모의 산행 · 30초 완주", "Simulated hike · 30 seconds")}</p>
            <h3 class="ph-h" tabindex="-1">${t("좋은 하루예요, 지민 님", "Hello, Jimin")}</h3>
            <div class="ph-card">
              ${trail}
              <div class="ph-card-b">
                <div class="sc-wtop"><b data-name>${courses[0][1]}</b>${badge(courses[0][5], courses[0][6])}</div>
                <div class="ph-stats"><p><b>4.2</b><small>km</small></p><p><b>1:50</b><small>${t("시간", "hours")}</small></p><p><b>210</b><small>${t("m 오르막", "m climb")}</small></p></div>
                <div class="ph-actions" hidden>
                  <button class="ds-btn ds-btn--primary" type="button" data-toggle>${ic.play}${t("출발", "Start")}</button>
                  <button class="ds-btn" type="button" data-finish hidden>${t("종료", "Finish")}</button>
                </div>
                <noscript>${t("모의 산행은 JavaScript를 켜고 이용하세요.", "Enable JavaScript to simulate a hike.")}</noscript>
              </div>
            </div>
            <small data-storage class="ds-muted"></small>
          </div>
          <div class="ph-screen">
            <h3 class="ph-h">${t("추천 코스", "Featured trails")}</h3>
            <p class="ds-small ds-muted" data-hint>${t("가상 코스 · 예상 소요 시간", "Sample routes · Estimated time")}</p>
            ${courses.map(([id, name, km, minutes, climb, level, tone]) => `<button type="button" class="ph-row" disabled data-id="${id}" data-km="${km}" data-minutes="${minutes}" data-climb="${climb}">
              <span class="ph-ico">${ic.mountain}</span><span class="ph-row-t"><b>${name}</b><small>${km} km · ${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")} · ↑${climb} m</small></span>${badge(level, tone)}
            </button>`).join("")}
          </div>
          <div class="ph-screen">
            <h3 class="ph-h" tabindex="-1">${t("누적 기록", "All hikes")}</h3>
            <p class="ph-big"><b>14.5</b><small>km</small></p>
            <div class="ph-stats"><p><b>3</b><small>${t("번", "hikes")}</small></p><p><b>6:25</b><small>${t("시간", "hours")}</small></p><p><b>960</b><small>${t("m 오르막", "m climb")}</small></p></div>
            <p class="ds-small ds-muted" data-summary>${t("예시 기록 포함", "Includes sample hikes")}</p>
            <div class="ph-history"></div>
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

  return `${demoSites(loc)}${phone}${wallet}${music}${chat}`;
};
