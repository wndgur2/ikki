// Example tiles for the home bento: three example sites in a browser frame, a phone app and three widgets.
// All brands are fictional. Each one re-themes the system by overriding accent tokens only (see /site/site.css).
import { svg as I } from "./icons.mjs";
import { ic, basket, veg, scene, trail } from "./ex-art.mjs";
import { makeT, href } from "./i18n.mjs";

export const showcase = (loc = "ko") => {
  const t = makeT(loc);
  const won = (n) => `₩${n}`;

  // ── 1. Sprout Market ──
  const PRODUCTS = [
    ["tomato", t("대추방울토마토 500g", "Cherry tomatoes, 500g"), t("햇살농원 · 논산", "Haetsal Farm · Nonsan"), "6,900", "4.9"],
    ["carrot", t("흙당근 1kg", "Unwashed carrots, 1kg"), t("두메농장 · 제주", "Dume Farm · Jeju"), "4,500", "4.8"],
    ["lettuce", t("버터헤드 상추 2입", "Butterhead lettuce, 2 heads"), t("초록뜰 · 이천", "Chorok Garden · Icheon"), "3,800", "4.9"],
  ];
  const sprout = `<div class="sc-site br-moss" aria-label="${t("새싹 마켓 예시", "Sprout Market example")}">
  <header class="sc-nav">
    <b class="sc-logo"><span class="sc-logo-mark">${I("leaf")}</span>${t("새싹 마켓", "Sprout Market")}</b>
    <nav class="sc-links"><a>${t("제철 채소", "In season")}</a><a>${t("과일", "Fruit")}</a><a>${t("정기 배송", "Weekly box")}</a></nav>
    <button class="sc-cart" type="button" aria-label="${t("장바구니, 0개", "Cart, 0 items")}" data-cart-btn>${ic.bag}<span class="sc-count" data-cart-count>0</span></button>
  </header>
  <div class="sc-hero">
    <div class="sc-hero-txt">
      <p class="sc-kicker">${I("leaf")}${t("오늘 새벽 6시에 땄어요", "Picked at 6 this morning")}</p>
      <h3 class="sc-h">${t("밭에서 식탁까지<br>하루면 와요.", "From the field<br>to your table overnight.")}</h3>
      <p class="sc-p">${t("근처 농가 32곳에서 기른 제철 채소를 다음 날 아침 문 앞에 놓아 드려요.", "Seasonal produce from 32 nearby farms, on your doorstep the next morning.")}</p>
      <div class="ds-row"><a class="ds-btn ds-btn--primary" href="${href(loc, "/examples/sprout/")}">${t("사이트 열기", "Open the site")}${I("arrow-right")}</a><span class="ds-badge ds-badge--accent ds-badge--dot">${t("첫 주문은 배송비 무료", "Free delivery on your first order")}</span></div>
    </div>
    ${basket}
  </div>
  <div class="sc-products">
    ${PRODUCTS.map(([k, n, f, p, r]) => `<article class="sc-product">
      <div class="sc-thumb">${veg[k]}</div>
      <div class="sc-pmeta"><span class="sc-rate">${ic.star}${r}</span><span class="ds-small ds-muted">${f}</span></div>
      <h4>${n}</h4>
      <div class="sc-buy"><b>${won(p)}</b><button class="ds-btn ds-btn--soft ds-btn--sm ds-btn--icon" type="button" aria-label="${t(`${n} 담기`, `Add ${n}`)}" data-cart="${n}">${I("plus")}</button></div>
    </article>`).join("")}
  </div>
</div>`;

  // ── 2. Dusk Stay ──
  const STAYS = [
    ["sea", t("바다 앞 작은 집", "Little house by the sea"), t("강릉 · 사천진", "Gangneung · Sacheonjin"), "4.92", "182,000", ["#bfe0ea", "#f2d2b3"], ["#7fb6c6", "#4f8fa6", "#2f6c82"], "#fff3dc"],
    ["forest", t("숲속 흙집", "Clay house in the woods"), t("평창 · 봉평", "Pyeongchang · Bongpyeong"), "4.88", "146,000", ["#dbe8c8", "#f3dcb8"], ["#8fb57a", "#5f8f55", "#3d6b3d"], "#fff1d2"],
    ["town", t("돌담 한옥", "Hanok behind stone walls"), t("경주 · 황남", "Gyeongju · Hwangnam"), "4.95", "214,000", ["#f6d4bd", "#f0b28e"], ["#c98a6a", "#a0634a", "#6f3f30"], "#fde6c8"],
  ];
  const dusk = `<div class="sc-site br-dusk" aria-label="${t("노을 스테이 예시", "Dusk Stay example")}">
  <header class="sc-nav">
    <b class="sc-logo"><span class="sc-logo-mark">${ic.sun}</span>${t("노을 스테이", "Dusk Stay")}</b>
    <nav class="sc-links"><a>${t("국내 숙소", "Stays")}</a><a>${t("한 달 살기", "Monthly")}</a><a>${t("호스트 되기", "Host with us")}</a></nav>
    <a class="ds-btn ds-btn--secondary ds-btn--sm" href="${href(loc, "/examples/noeul/")}">${t("사이트 열기", "Open the site")}</a>
  </header>
  <div class="sd-hero">
    ${scene("sky-hero", ["#f7cfae", "#ec9a72"], ["#c8704f", "#9c4f37", "#6e3526"])}
    <div class="sd-hero-txt"><h3 class="sc-h">${t("이번 주말엔<br>해 지는 쪽으로.", "This weekend,<br>chase the sunset.")}</h3></div>
    <form class="sd-search" onsubmit="return false">
      <label class="sd-f"><span>${t("어디로", "Where")}</span><span class="ds-input-icon">${ic.pin}<input class="ds-input" value="${t("강릉", "Gangneung")}" aria-label="${t("여행지", "Destination")}"></span></label>
      <label class="sd-f"><span>${t("언제", "When")}</span><span class="ds-input-icon">${I("calendar")}<input class="ds-input" value="${t("12월 20일 – 22일", "Dec 20 – 22")}" aria-label="${t("날짜", "Dates")}"></span></label>
      <label class="sd-f sd-f--s"><span>${t("인원", "Guests")}</span><span class="ds-input-icon">${I("user")}<input class="ds-input" value="${t("2명", "2")}" aria-label="${t("인원", "Guests")}"></span></label>
      <button class="ds-btn ds-btn--primary ds-btn--icon" type="button" aria-label="${t("숙소 찾기", "Search stays")}" data-ds-toast="${t("숙소 38곳이 있어요", "38 stays found")}">${I("search")}</button>
    </form>
  </div>
  <div class="sd-stays">
    ${STAYS.map(([id, n, w, r, p, sky, hills, sun], i) => `<article class="sd-stay">
      <div class="sd-img">${scene(`sky-${id}`, sky, hills, sun)}
        <label class="sd-fav"><input type="checkbox" aria-label="${t(`${n} 찜하기`, `Save ${n}`)}"${i === 2 ? " checked" : ""}>${ic.heart}${ic.heartFill}</label>
        ${i === 0 ? `<span class="ds-badge sd-tag">${t("게스트 추천", "Guest favourite")}</span>` : ""}
      </div>
      <div class="sd-row"><h4>${n}</h4><span class="sc-rate">${ic.star}${r}</span></div>
      <p class="ds-small ds-muted">${w}</p>
      <p class="sd-price">${t(`<b>${won(p)}</b> / 1박`, `<b>${won(p)}</b> / night`)}</p>
    </article>`).join("")}
  </div>
</div>`;

  // ── 3. Ripple Notes ──
  const wave = `<div class="sc-site br-wave" aria-label="${t("물결 노트 예시", "Ripple Notes example")}">
  <header class="sc-nav">
    <b class="sc-logo"><span class="sc-logo-mark">${ic.wave}</span>${t("물결 노트", "Ripple Notes")}</b>
    <nav class="sc-links"><a>${t("기능", "Features")}</a><a>${t("요금", "Pricing")}</a><a>${t("팀", "Teams")}</a></nav>
    <a class="ds-btn ds-btn--secondary ds-btn--sm" href="${href(loc, "/examples/mulgyeol/app.html")}">${t("앱 열기", "Open the app")}</a>
  </header>
  <div class="wv-hero">
    <span class="ds-badge ds-badge--accent">${ic.sparkle}${t("새 기능 · 회의록을 알아서 정리해요", "New · Meeting notes that tidy themselves")}</span>
    <h3 class="sc-h wv-h">${t("떠오르는 대로 적고,<br>같이 다듬어요.", "Write it down as it comes.<br>Shape it together.")}</h3>
    <form class="wv-signup" onsubmit="return false">
      <input class="ds-input" type="email" placeholder="work@company.com" aria-label="${t("회사 이메일", "Work email")}">
      <button class="ds-btn ds-btn--primary" type="button" data-ds-toast="${t("초대 메일을 보냈어요", "Invite sent")}" data-ds-tone="success">${t("무료로 시작", "Start free")}</button>
    </form>
  </div>
  <div class="wv-app" aria-hidden="true">
    <aside><i class="on"></i><i></i><i></i><i></i><b></b><i></i><i></i></aside>
    <div class="wv-doc">
      <p class="wv-doc-t">${t("12월 제품 회의", "December product sync")}</p>
      <i style="--w:92%"></i><i style="--w:78%"></i><i style="--w:85%"></i>
      <div class="wv-callout"><i style="--w:70%"></i><i style="--w:52%"></i></div>
      <i style="--w:88%"></i><i style="--w:64%"></i>
      <span class="wv-cursor c1"><svg viewBox="0 0 16 16"><path d="M2 1l11 6-5 1.5L6 14z"/></svg><em>${t("서연", "Seoyeon")}</em></span>
      <span class="wv-cursor c2"><svg viewBox="0 0 16 16"><path d="M2 1l11 6-5 1.5L6 14z"/></svg><em>${t("도윤", "Doyun")}</em></span>
    </div>
  </div>
  <div class="wv-pricing">
    <label class="ds-toggle-row wv-yearly"><span>${t("1년 단위로 결제", "Pay yearly")} <span class="ds-badge ds-badge--accent">${t("두 달 무료", "2 months free")}</span></span><input class="ds-switch wv-year" type="checkbox" role="switch"></label>
    <div class="wv-plans">
      <div class="wv-plan"><b>${t("개인", "Personal")}</b><p class="wv-price"><span>₩0</span></p><p class="ds-small ds-muted">${t("노트 무제한, 기기 2대", "Unlimited notes, 2 devices")}</p></div>
      <div class="wv-plan is-pop"><b>${t("팀", "Team")} <span class="ds-badge ds-badge--accent">${t("가장 많이 써요", "Most popular")}</span></b><p class="wv-price"><span class="m">₩8,000</span><span class="y">₩6,700</span><small>${t("/ 1인 · 월", "/ user / mo")}</small></p><p class="ds-small ds-muted">${t("같이 편집, 회의록 정리", "Live editing, meeting summaries")}</p></div>
    </div>
  </div>
</div>`;

  const open = (p) => `<a href="${href(loc, p)}">${t("전체 사이트 열기", "Open full site")}${I("external")}</a>`;
  const browser = `<section class="bt t-show" style="--i:4">
  <div class="ds-tabs sc-tabs">
    <div class="sc-head">
      <div><h2 class="bt-label">${t("예시 사이트", "Example sites")}</h2><p class="sc-sub">${t("부품은 그대로 두고 강조색만 바꿨어요.", "Same components. Only the accent changes.")}</p></div>
      <div class="ds-seg" role="radiogroup" aria-label="${t("예시 사이트", "Example sites")}">
        <label><input type="radio" name="site" checked><span><i class="sw" style="--c:#386f3b"></i>${t("새싹 마켓", "Sprout")}</span></label>
        <label><input type="radio" name="site"><span><i class="sw" style="--c:#a8452b"></i>${t("노을 스테이", "Dusk")}</span></label>
        <label><input type="radio" name="site"><span><i class="sw" style="--c:#2c6386"></i>${t("물결 노트", "Ripple")}</span></label>
      </div>
    </div>
    <div class="sc-browser">
      <div class="sc-bar"><span class="sc-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="sc-url" aria-hidden="true"><span>sprout.market</span><span>dusk.stay</span><span>ripple.notes</span></span>
        <span class="sc-open">${open("/examples/sprout/")}${open("/examples/noeul/")}${open("/examples/mulgyeol/")}</span></div>
      <div class="ds-panels">${sprout}${dusk}${wave}</div>
    </div>
  </div>
</section>`;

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
                <div class="sd-row"><b>${COURSES[0][0]}</b><span class="ds-badge ds-badge--accent">${COURSES[0][2]}</span></div>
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
  <p class="cx-ch"># ${t("디자인-시스템", "design-system")}</p>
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

  return `${browser}${phone}${wallet}${music}${chat}`;
};
