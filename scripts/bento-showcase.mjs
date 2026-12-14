// "Made with" tiles for the bento layout: three example sites in a browser frame, a phone app and three widgets.
// All brands are fictional. Each one re-themes the system by overriding accent tokens only (see layouts/bento.css).
import { svg as I } from "./icons.mjs";

const X = (d, cls = "") => `<svg class="ds-icon${cls ? " " + cls : ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ic = {
  heart: X('<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>', "i-heart"),
  heartFill: X('<path fill="currentColor" d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>', "i-heart-fill"),
  bag: X('<path d="M5.5 8.5h13l-1 11.5h-11z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/>'),
  star: X('<path fill="currentColor" stroke="none" d="M12 3.6l2.5 5.2 5.7.8-4.1 4 1 5.6L12 16.5l-5.1 2.7 1-5.6-4.1-4 5.7-.8z"/>'),
  play: X('<path fill="currentColor" d="M8.5 5.8v12.4L18.5 12z"/>', "i-play"),
  pause: X('<path d="M9 6v12M15 6v12" stroke-width="2.4"/>', "i-pause"),
  prev: X('<path fill="currentColor" d="M17.5 6.5v11L10 12z"/><path d="M7 6.5v11"/>'),
  next: X('<path fill="currentColor" d="M6.5 6.5v11L14 12z"/><path d="M17 6.5v11"/>'),
  pin: X('<path d="M12 20.5s-6-5.6-6-10.5a6 6 0 0 1 12 0c0 4.9-6 10.5-6 10.5z"/><circle cx="12" cy="10" r="2.2"/>'),
  mountain: X('<path d="M3 19l6.5-11 4 6.5 2.5-3.5L21 19z"/>'),
  chart: X('<path d="M5 19V11M12 19V5M19 19v-5"/>'),
  send: X('<path d="M4.5 11.5L19.5 4.5l-5 15-3-6.5z"/>'),
  sun: X('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/>'),
  wave: X('<path d="M3 9c3-3 6 3 9 0s6 3 9 0M3 15c3-3 6 3 9 0s6 3 9 0"/>'),
  sparkle: X('<path d="M12 3.5l1.8 5.2 5.2 1.8-5.2 1.8L12 17.5l-1.8-5.2L5 10.5l5.2-1.8z"/>'),
  route: X('<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h7.5a3 3 0 0 0 0-6h-7a3 3 0 0 1 0-6H16"/>'),
};

// ── illustrations (flat, warm; fixed colours are artwork, not UI) ─────────
const basket = `<svg class="sc-art" viewBox="0 0 240 180" aria-hidden="true">
  <circle cx="122" cy="94" r="80" fill="var(--ds-accent-soft)"/>
  <path d="M86 78c-12-26 4-48 30-52-2 26-12 42-30 52z" fill="#6aa35b"/>
  <path d="M120 70c4-28 28-40 54-36-8 24-28 36-54 36z" fill="#3f7a3b"/>
  <path d="M146 70l30 72c3 7-6 11-10 5l-36-64z" fill="#e3843d"/><path d="M150 82l8-4M157 98l8-4M164 114l7-3" stroke="#c96a26" stroke-width="3" stroke-linecap="round"/>
  <circle cx="94" cy="112" r="30" fill="#d4553a"/><circle cx="84" cy="101" r="7" fill="#fff" opacity=".3"/>
  <path d="M82 84l12 7 12-7-5 10H87z" fill="#3f7a3b"/>
  <path d="M50 122h140l-15 46H65z" fill="#cfa86f"/><path d="M50 122h140" stroke="#a9834d" stroke-width="7" stroke-linecap="round"/>
  <path d="M80 134v24M106 134v24M132 134v24M158 134v24" stroke="#a9834d" stroke-width="3" stroke-linecap="round" opacity=".55"/>
</svg>`;
const veg = {
  tomato: `<svg viewBox="0 0 160 110" aria-hidden="true"><rect width="160" height="110" fill="#f6e3d6"/><circle cx="62" cy="64" r="24" fill="#d4553a"/><circle cx="98" cy="60" r="20" fill="#c94a31"/><circle cx="82" cy="82" r="17" fill="#dd6446"/><circle cx="55" cy="56" r="5" fill="#fff" opacity=".3"/><path d="M60 38l6 6 7-5-3 8M96 38l4 6 6-4-2 7" stroke="#3f7a3b" stroke-width="4" stroke-linecap="round" fill="none"/></svg>`,
  carrot: `<svg viewBox="0 0 160 110" aria-hidden="true"><rect width="160" height="110" fill="#f7ead6"/><path d="M44 34l52 52c4 4 10-2 6-6L50 28z" fill="#e3843d"/><path d="M70 30l46 46c4 4 10-2 6-6L76 24z" fill="#ec9547"/><path d="M38 30c-8-10-4-18 4-20 2 8 0 14-4 20zM46 26c0-12 8-16 16-14-4 8-8 12-16 14zM66 26c-6-10-2-18 6-20 2 8 0 14-6 20zM74 22c2-12 10-14 18-12-4 8-10 11-18 12z" fill="#4f8a43"/></svg>`,
  lettuce: `<svg viewBox="0 0 160 110" aria-hidden="true"><rect width="160" height="110" fill="#e7efdc"/><circle cx="80" cy="62" r="34" fill="#8cbf6a"/><circle cx="62" cy="58" r="22" fill="#a6d07f"/><circle cx="98" cy="56" r="22" fill="#9bc874"/><circle cx="80" cy="70" r="18" fill="#c3e09c"/><path d="M80 52v34M68 64l12 8 12-8" stroke="#6ea250" stroke-width="3" stroke-linecap="round" fill="none"/></svg>`,
};
const scene = (id, sky, hills, sun = "#fde3c4") => `<svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>
  <rect width="400" height="220" fill="url(#${id})"/><circle cx="280" cy="118" r="34" fill="${sun}"/>
  <path d="M0 140C60 110 120 130 170 118S290 96 400 128V220H0z" fill="${hills[0]}"/>
  <path d="M0 168C80 148 140 176 210 162S330 146 400 166V220H0z" fill="${hills[1]}"/>
  <path d="M0 196C100 184 190 204 260 194S360 186 400 196V220H0z" fill="${hills[2]}"/>
</svg>`;
const trail = `<svg class="ph-map" viewBox="0 0 260 130" aria-hidden="true">
  <rect width="260" height="130" fill="var(--ds-accent-soft)"/>
  <g fill="none" stroke="var(--ds-accent)" stroke-opacity=".22" stroke-width="1.5">
    <ellipse cx="170" cy="62" rx="70" ry="42"/><ellipse cx="170" cy="62" rx="50" ry="29"/><ellipse cx="170" cy="62" rx="30" ry="17"/><ellipse cx="172" cy="62" rx="12" ry="7"/>
    <ellipse cx="40" cy="110" rx="60" ry="30"/><ellipse cx="40" cy="110" rx="36" ry="17"/>
  </g>
  <path d="M30 104C60 96 70 70 100 74S140 96 160 78 172 58 172 62" fill="none" stroke="var(--ds-accent)" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="1 8"/>
  <circle cx="30" cy="104" r="6" fill="var(--ds-raised)" stroke="var(--ds-accent)" stroke-width="3"/>
  <circle cx="172" cy="62" r="7" fill="var(--ds-accent)"/><circle cx="172" cy="62" r="2.5" fill="var(--ds-on-accent)"/>
</svg>`;

// ── 1. 새싹 마켓 ─────────────────────────────────────────
const PRODUCTS = [["tomato", "대추방울토마토 500g", "햇살농원 · 논산", "6,900", "4.9"], ["carrot", "흙당근 1kg", "두메농장 · 제주", "4,500", "4.8"], ["lettuce", "버터헤드 상추 2입", "초록뜰 · 이천", "3,800", "4.9"]];
const sprout = `<div class="sc-site br-moss" aria-label="새싹 마켓 예시">
  <header class="sc-nav">
    <b class="sc-logo"><span class="sc-logo-mark">${I("leaf")}</span>새싹 마켓</b>
    <nav class="sc-links"><a>제철 채소</a><a>과일</a><a>정기 배송</a></nav>
    <button class="sc-cart" type="button" aria-label="장바구니, 0개" data-cart-btn>${ic.bag}<span class="sc-count" data-cart-count>0</span></button>
  </header>
  <div class="sc-hero">
    <div class="sc-hero-txt">
      <p class="sc-kicker">${I("leaf")}오늘 아침 6시 수확</p>
      <h3 class="sc-h">밭에서 식탁까지,<br>하루면 충분해요.</h3>
      <p class="sc-p">근처 농가 32곳의 제철 채소를 다음 날 아침 문 앞에서 받아 보세요.</p>
      <div class="ds-row"><button class="ds-btn ds-btn--primary" type="button" data-ds-toast="정기 배송을 예약했어요" data-ds-tone="success">정기 배송 시작${I("arrow-right")}</button><span class="ds-badge ds-badge--accent ds-badge--dot">첫 주문 무료 배송</span></div>
    </div>
    ${basket}
  </div>
  <div class="sc-products">
    ${PRODUCTS.map(([k, n, f, p, r]) => `<article class="sc-product">
      <div class="sc-thumb">${veg[k]}</div>
      <div class="sc-pmeta"><span class="sc-rate">${ic.star}${r}</span><span class="ds-small ds-muted">${f}</span></div>
      <h4>${n}</h4>
      <div class="sc-buy"><b>₩${p}</b><button class="ds-btn ds-btn--soft ds-btn--sm ds-btn--icon" type="button" aria-label="${n} 담기" data-cart="${n}">${I("plus")}</button></div>
    </article>`).join("")}
  </div>
</div>`;

// ── 2. 노을 스테이 ───────────────────────────────────────
const STAYS = [
  ["sea", "바다 앞 작은 집", "강릉 · 사천진", "4.92", "182,000", ["#bfe0ea", "#f2d2b3"], ["#7fb6c6", "#4f8fa6", "#2f6c82"], "#fff3dc"],
  ["forest", "숲속 흙집", "평창 · 봉평", "4.88", "146,000", ["#dbe8c8", "#f3dcb8"], ["#8fb57a", "#5f8f55", "#3d6b3d"], "#fff1d2"],
  ["town", "돌담 한옥", "경주 · 황남", "4.95", "214,000", ["#f6d4bd", "#f0b28e"], ["#c98a6a", "#a0634a", "#6f3f30"], "#fde6c8"],
];
const dusk = `<div class="sc-site br-dusk" aria-label="노을 스테이 예시">
  <header class="sc-nav">
    <b class="sc-logo"><span class="sc-logo-mark">${ic.sun}</span>노을 스테이</b>
    <nav class="sc-links"><a>국내 숙소</a><a>한 달 살기</a><a>호스트 되기</a></nav>
    <span class="ds-avatar" aria-label="내 계정">나</span>
  </header>
  <div class="sd-hero">
    ${scene("sky-hero", ["#f7cfae", "#ec9a72"], ["#c8704f", "#9c4f37", "#6e3526"])}
    <div class="sd-hero-txt"><h3 class="sc-h">해가 지는 쪽으로,<br>이번 주말.</h3></div>
    <form class="sd-search" onsubmit="return false">
      <label class="sd-f"><span>여행지</span><span class="ds-input-icon">${ic.pin}<input class="ds-input" value="강릉" aria-label="여행지"></span></label>
      <label class="sd-f"><span>날짜</span><span class="ds-input-icon">${I("calendar")}<input class="ds-input" value="12월 20일 – 22일" aria-label="날짜"></span></label>
      <label class="sd-f sd-f--s"><span>인원</span><span class="ds-input-icon">${I("user")}<input class="ds-input" value="2명" aria-label="인원"></span></label>
      <button class="ds-btn ds-btn--primary ds-btn--icon" type="button" aria-label="숙소 찾기" data-ds-toast="숙소 38곳을 찾았어요">${I("search")}</button>
    </form>
  </div>
  <div class="sd-stays">
    ${STAYS.map(([id, n, w, r, p, sky, hills, sun], i) => `<article class="sd-stay">
      <div class="sd-img">${scene(`sky-${id}`, sky, hills, sun)}
        <label class="sd-fav"><input type="checkbox" aria-label="${n} 찜하기"${i === 2 ? " checked" : ""}>${ic.heart}${ic.heartFill}</label>
        ${i === 0 ? '<span class="ds-badge sd-tag">게스트 추천</span>' : ""}
      </div>
      <div class="sd-row"><h4>${n}</h4><span class="sc-rate">${ic.star}${r}</span></div>
      <p class="ds-small ds-muted">${w}</p>
      <p class="sd-price"><b>₩${p}</b> / 박</p>
    </article>`).join("")}
  </div>
</div>`;

// ── 3. 물결 노트 ─────────────────────────────────────────
const wave = `<div class="sc-site br-wave" aria-label="물결 노트 예시">
  <header class="sc-nav">
    <b class="sc-logo"><span class="sc-logo-mark">${ic.wave}</span>물결 노트</b>
    <nav class="sc-links"><a>기능</a><a>요금</a><a>팀</a></nav>
    <button class="ds-btn ds-btn--secondary ds-btn--sm" type="button">로그인</button>
  </header>
  <div class="wv-hero">
    <span class="ds-badge ds-badge--accent">${ic.sparkle}새 기능 · 회의록 자동 정리</span>
    <h3 class="sc-h wv-h">생각이 흐르는 대로<br>적고, 함께 다듬어요.</h3>
    <form class="wv-signup" onsubmit="return false">
      <input class="ds-input" type="email" placeholder="work@company.com" aria-label="업무용 이메일">
      <button class="ds-btn ds-btn--primary" type="button" data-ds-toast="초대장을 보냈어요" data-ds-tone="success">무료로 시작</button>
    </form>
  </div>
  <div class="wv-app" aria-hidden="true">
    <aside><i class="on"></i><i></i><i></i><i></i><b></b><i></i><i></i></aside>
    <div class="wv-doc">
      <p class="wv-doc-t">12월 제품 회의</p>
      <i style="--w:92%"></i><i style="--w:78%"></i><i style="--w:85%"></i>
      <div class="wv-callout"><i style="--w:70%"></i><i style="--w:52%"></i></div>
      <i style="--w:88%"></i><i style="--w:64%"></i>
      <span class="wv-cursor c1"><svg viewBox="0 0 16 16"><path d="M2 1l11 6-5 1.5L6 14z"/></svg><em>서연</em></span>
      <span class="wv-cursor c2"><svg viewBox="0 0 16 16"><path d="M2 1l11 6-5 1.5L6 14z"/></svg><em>도윤</em></span>
    </div>
  </div>
  <div class="wv-pricing">
    <label class="ds-toggle-row wv-yearly" for="wv-year"><span>연간 결제 <span class="ds-badge ds-badge--accent">2개월 무료</span></span><input class="ds-switch" type="checkbox" role="switch" id="wv-year"></label>
    <div class="wv-plans">
      <div class="wv-plan"><b>개인</b><p class="wv-price"><span>₩0</span></p><p class="ds-small ds-muted">노트 무제한, 기기 2대</p></div>
      <div class="wv-plan is-pop"><b>팀 <span class="ds-badge ds-badge--accent">인기</span></b><p class="wv-price"><span class="m">₩8,000</span><span class="y">₩6,700</span><small>/ 인 · 월</small></p><p class="ds-small ds-muted">실시간 편집, 회의록 정리</p></div>
    </div>
  </div>
</div>`;

const browser = `<section class="bt t-show" style="--i:4">
  <div class="ds-tabs sc-tabs">
    <div class="sc-head">
      <div><h2 class="bt-label">Made with · 예시 사이트</h2><p class="sc-sub">같은 컴포넌트, 강조색 토큰만 바꿨어요.</p></div>
      <div class="ds-seg" role="radiogroup" aria-label="예시 사이트">
        <label><input type="radio" name="site" checked><span><i class="sw" style="--c:#386f3b"></i>새싹 마켓</span></label>
        <label><input type="radio" name="site"><span><i class="sw" style="--c:#a8452b"></i>노을 스테이</span></label>
        <label><input type="radio" name="site"><span><i class="sw" style="--c:#2c6386"></i>물결 노트</span></label>
      </div>
    </div>
    <div class="sc-browser">
      <div class="sc-bar" aria-hidden="true"><span class="sc-dots"><i></i><i></i><i></i></span><span class="sc-url"><span>sprout.market</span><span>noeul.stay</span><span>mulgyeol.app</span></span><span class="sc-bar-end"></span></div>
      <div class="ds-panels">${sprout}${dusk}${wave}</div>
    </div>
  </div>
</section>`;

// ── phone: 숲길 ──────────────────────────────────────────
const COURSES = [["북한산 둘레길 3코스", "4.2km · 1시간 50분", "쉬움", "accent"], ["관악산 연주대", "6.8km · 3시간 20분", "보통", "warn"], ["설악산 공룡능선", "21km · 12시간", "어려움", "danger"]];
const phone = `<section class="bt t-phone" style="--i:5">
  <h2 class="bt-label">앱 · 숲길</h2>
  <div class="ph-stage">
    <span class="ph-float f1">${I("check-circle")}오늘 8.2km 완주</span>
    <span class="ph-float f2">${ic.mountain}정상까지 640m</span>
    <div class="ph" aria-label="숲길 앱 예시">
      <span class="ph-notch" aria-hidden="true"></span>
      <div class="ds-tabs ph-tabs">
        <div class="ds-seg ph-bar" role="radiogroup" aria-label="숲길 메뉴">
          <label><input type="radio" name="ph" checked><span>${I("home")}홈</span></label>
          <label><input type="radio" name="ph"><span>${ic.route}코스</span></label>
          <label><input type="radio" name="ph"><span>${ic.chart}기록</span></label>
        </div>
        <div class="ds-panels ph-panels">
          <div class="ph-screen">
            <p class="ds-small ds-muted">토요일 · 맑음 4°</p>
            <h3 class="ph-h">좋은 아침이에요,<br>지민 님</h3>
            <div class="ph-card">
              ${trail}
              <div class="ph-card-b">
                <div class="sd-row"><b>북한산 둘레길 3코스</b><span class="ds-badge ds-badge--accent">쉬움</span></div>
                <div class="ph-stats"><p><b>4.2</b><small>km</small></p><p><b>1:50</b><small>시간</small></p><p><b>210</b><small>m 오르막</small></p></div>
                <button class="ds-btn ds-btn--primary ds-btn--block" type="button" data-ds-toast="기록을 시작했어요" data-ds-tone="success">${ic.play}출발하기</button>
              </div>
            </div>
          </div>
          <div class="ph-screen">
            <h3 class="ph-h">이번 주 추천 코스</h3>
            ${COURSES.map(([n, m, d, t]) => `<div class="ph-row"><span class="ph-ico">${ic.mountain}</span><span class="ph-row-t"><b>${n}</b><small>${m}</small></span><span class="ds-badge ds-badge--${t}">${d}</span></div>`).join("")}
            <div class="ds-alert ds-alert--warn ph-alert" role="status"><strong>설악산 입산 통제</strong><span>12월 15일까지 일부 구간이 닫혀요.</span></div>
          </div>
          <div class="ph-screen">
            <h3 class="ph-h">12월 기록</h3>
            <p class="ph-big"><b>38.6</b><small>km</small></p>
            <div class="ph-week" aria-label="요일별 거리">${[["월", .3], ["화", 0], ["수", .55], ["목", .2], ["금", 0], ["토", 1], ["일", .7]].map(([d, h]) => `<span><i style="--h:${h}"></i><small>${d}</small></span>`).join("")}</div>
            <div class="ph-stats"><p><b>6</b><small>회</small></p><p><b>14:20</b><small>시간</small></p><p><b>2,140</b><small>m 오르막</small></p></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>`;

// ── widgets ──────────────────────────────────────────────
const wallet = `<section class="bt t-wallet br-moss" style="--i:6">
  <div class="sc-wtop"><h2 class="bt-label">위젯 · 이끼 가계부</h2><span class="ds-badge ds-badge--accent">${I("check")}지난달보다 12% 적게</span></div>
  <p class="wl-sum"><small>12월 지출</small><b>₩1,284,300</b></p>
  <div class="wl-bars" aria-label="요일별 지출">${[["월", .45], ["화", .3], ["수", .62], ["목", .38], ["금", .9], ["토", 1], ["일", .55]].map(([d, h], i) => `<span${i === 5 ? ' class="on"' : ""}><i style="--h:${h};--d:${i}"></i><small>${d}</small></span>`).join("")}</div>
  <ul class="wl-cats">
    ${[["식비", "₩538,000", .42], ["생활", "₩346,700", .27], ["교통", "₩231,200", .18]].map(([n, v, p]) => `<li><span>${n}</span><b>${v}</b><div class="ds-progress" role="progressbar" aria-label="${n} 비중" aria-valuenow="${Math.round(p * 100)}" aria-valuemin="0" aria-valuemax="100"><span style="--value:${p}"></span></div></li>`).join("")}
  </ul>
</section>`;

const music = `<section class="bt t-music br-plum" style="--i:7">
  <h2 class="bt-label">위젯 · 자두 플레이어</h2>
  <div class="mu">
    <div class="mu-art" aria-hidden="true"><span class="mu-disc"><i></i></span><span class="mu-cover"><b>Slow<br>Morning</b></span></div>
    <div class="mu-meta"><b>Slow Morning</b><span class="ds-small ds-muted">자두 · Orchard Tapes</span></div>
    <div class="mu-eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
    <div class="mu-prog" aria-hidden="true"><span></span></div>
    <div class="mu-time ds-small ds-muted" aria-hidden="true"><span>1:12</span><span>3:34</span></div>
    <div class="mu-ctl">
      <button class="ds-btn ds-btn--ghost ds-btn--icon" type="button" aria-label="이전 곡">${ic.prev}</button>
      <label class="ds-btn ds-btn--primary ds-btn--icon ds-btn--lg mu-play"><input class="mu-toggle" type="checkbox" aria-label="재생">${ic.play}${ic.pause}</label>
      <button class="ds-btn ds-btn--ghost ds-btn--icon" type="button" aria-label="다음 곡">${ic.next}</button>
    </div>
  </div>
</section>`;

const chat = `<section class="bt t-chat" style="--i:8">
  <div class="sc-wtop"><h2 class="bt-label">위젯 · 팀 채팅</h2><span class="ds-badge ds-badge--accent ds-badge--dot">3명 접속</span></div>
  <p class="cx-ch"># 디자인-시스템</p>
  <div class="cx-list" data-chat aria-live="polite">
    <div class="cx-msg"><span class="ds-avatar">서</span><p><b>서연</b>탭 전환 모션 너무 좋아요 👀</p></div>
    <div class="cx-msg"><span class="ds-avatar">도</span><p><b>도윤</b>모바일에서도 60fps 나와요</p></div>
    <div class="cx-msg me"><p>좋아요, 오늘 main에 배포할게요</p></div>
  </div>
  <p class="cx-typing" aria-hidden="true"><span><i></i><i></i><i></i></span><em data-typing>지민</em> 님이 입력 중</p>
  <form class="cx-form" data-chat-form>
    <input class="ds-input" placeholder="메시지 보내기" aria-label="메시지" maxlength="80">
    <button class="ds-btn ds-btn--primary ds-btn--icon" aria-label="보내기">${ic.send}</button>
  </form>
</section>`;

export const showcase = () => `${browser}${phone}${wallet}${music}${chat}`;
