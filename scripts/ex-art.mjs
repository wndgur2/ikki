// Shared icons and flat illustrations for the bento showcase and the example sites. Colours here are artwork.
export const X = (d, cls = "") => `<svg class="ds-icon${cls ? " " + cls : ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ic = {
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
export const basket = `<svg class="sc-art" viewBox="0 0 240 180" aria-hidden="true">
  <circle cx="122" cy="94" r="80" fill="var(--ds-accent-soft)"/>
  <path d="M86 78c-12-26 4-48 30-52-2 26-12 42-30 52z" fill="#6aa35b"/>
  <path d="M120 70c4-28 28-40 54-36-8 24-28 36-54 36z" fill="#3f7a3b"/>
  <path d="M146 70l30 72c3 7-6 11-10 5l-36-64z" fill="#e3843d"/><path d="M150 82l8-4M157 98l8-4M164 114l7-3" stroke="#c96a26" stroke-width="3" stroke-linecap="round"/>
  <circle cx="94" cy="112" r="30" fill="#d4553a"/><circle cx="84" cy="101" r="7" fill="#fff" opacity=".3"/>
  <path d="M82 84l12 7 12-7-5 10H87z" fill="#3f7a3b"/>
  <path d="M50 122h140l-15 46H65z" fill="#cfa86f"/><path d="M50 122h140" stroke="#a9834d" stroke-width="7" stroke-linecap="round"/>
  <path d="M80 134v24M106 134v24M132 134v24M158 134v24" stroke="#a9834d" stroke-width="3" stroke-linecap="round" opacity=".55"/>
</svg>`;
export const veg = {
  tomato: `<svg viewBox="0 0 160 110" aria-hidden="true"><rect width="160" height="110" fill="#f6e3d6"/><circle cx="62" cy="64" r="24" fill="#d4553a"/><circle cx="98" cy="60" r="20" fill="#c94a31"/><circle cx="82" cy="82" r="17" fill="#dd6446"/><circle cx="55" cy="56" r="5" fill="#fff" opacity=".3"/><path d="M60 38l6 6 7-5-3 8M96 38l4 6 6-4-2 7" stroke="#3f7a3b" stroke-width="4" stroke-linecap="round" fill="none"/></svg>`,
  carrot: `<svg viewBox="0 0 160 110" aria-hidden="true"><rect width="160" height="110" fill="#f7ead6"/><path d="M44 34l52 52c4 4 10-2 6-6L50 28z" fill="#e3843d"/><path d="M70 30l46 46c4 4 10-2 6-6L76 24z" fill="#ec9547"/><path d="M38 30c-8-10-4-18 4-20 2 8 0 14-4 20zM46 26c0-12 8-16 16-14-4 8-8 12-16 14zM66 26c-6-10-2-18 6-20 2 8 0 14-6 20zM74 22c2-12 10-14 18-12-4 8-10 11-18 12z" fill="#4f8a43"/></svg>`,
  lettuce: `<svg viewBox="0 0 160 110" aria-hidden="true"><rect width="160" height="110" fill="#e7efdc"/><circle cx="80" cy="62" r="34" fill="#8cbf6a"/><circle cx="62" cy="58" r="22" fill="#a6d07f"/><circle cx="98" cy="56" r="22" fill="#9bc874"/><circle cx="80" cy="70" r="18" fill="#c3e09c"/><path d="M80 52v34M68 64l12 8 12-8" stroke="#6ea250" stroke-width="3" stroke-linecap="round" fill="none"/></svg>`,
};
export const scene = (id, sky, hills, sun = "#fde3c4") => `<svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>
  <rect width="400" height="220" fill="url(#${id})"/><circle cx="280" cy="118" r="34" fill="${sun}"/>
  <path d="M0 140C60 110 120 130 170 118S290 96 400 128V220H0z" fill="${hills[0]}"/>
  <path d="M0 168C80 148 140 176 210 162S330 146 400 166V220H0z" fill="${hills[1]}"/>
  <path d="M0 196C100 184 190 204 260 194S360 186 400 196V220H0z" fill="${hills[2]}"/>
</svg>`;
export const trail = `<svg class="ph-map" viewBox="0 0 260 130" aria-hidden="true">
  <rect width="260" height="130" fill="var(--ds-accent-soft)"/>
  <g fill="none" stroke="var(--ds-accent)" stroke-opacity=".22" stroke-width="1.5">
    <ellipse cx="170" cy="62" rx="70" ry="42"/><ellipse cx="170" cy="62" rx="50" ry="29"/><ellipse cx="170" cy="62" rx="30" ry="17"/><ellipse cx="172" cy="62" rx="12" ry="7"/>
    <ellipse cx="40" cy="110" rx="60" ry="30"/><ellipse cx="40" cy="110" rx="36" ry="17"/>
  </g>
  <path d="M30 104C60 96 70 70 100 74S140 96 160 78 172 58 172 62" fill="none" stroke="var(--ds-accent)" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="1 8"/>
  <circle cx="30" cy="104" r="6" fill="var(--ds-raised)" stroke="var(--ds-accent)" stroke-width="3"/>
  <circle cx="172" cy="62" r="7" fill="var(--ds-accent)"/><circle cx="172" cy="62" r="2.5" fill="var(--ds-on-accent)"/>
</svg>`;


// ── more produce for 새싹 마켓 (same flat style, 160×110) ──────────────────
export const veg2 = {
  potato: `<svg viewBox="0 0 160 110" aria-hidden="true"><rect width="160" height="110" fill="#f3e9d8"/><ellipse cx="64" cy="64" rx="32" ry="23" fill="#c39a64" transform="rotate(-14 64 64)"/><ellipse cx="104" cy="66" rx="24" ry="18" fill="#b5895a" transform="rotate(10 104 66)"/><circle cx="54" cy="56" r="2.6" fill="#8f6a3e"/><circle cx="72" cy="70" r="2.2" fill="#8f6a3e"/><circle cx="62" cy="74" r="1.8" fill="#8f6a3e"/><circle cx="108" cy="60" r="2.2" fill="#8a643a"/><circle cx="98" cy="72" r="1.8" fill="#8a643a"/><ellipse cx="54" cy="52" rx="9" ry="4" fill="#fff" opacity=".22" transform="rotate(-14 54 52)"/></svg>`,
  cucumber: `<svg viewBox="0 0 160 110" aria-hidden="true"><rect width="160" height="110" fill="#e6efdc"/><rect x="30" y="38" width="96" height="22" rx="11" fill="#8fbf72" transform="rotate(-10 78 49)"/><rect x="38" y="60" width="96" height="22" rx="11" fill="#a7cf86" transform="rotate(6 86 71)"/><path d="M44 44l72-12M50 66l74 8" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M126 34c6-4 12-2 14 2-6 2-10 2-14-2z" fill="#4f8a43"/></svg>`,
  pumpkin: `<svg viewBox="0 0 160 110" aria-hidden="true"><rect width="160" height="110" fill="#e8ecd9"/><ellipse cx="80" cy="66" rx="40" ry="28" fill="#3f6b3a"/><path d="M80 38c-14 0-20 14-20 28s6 28 20 28 20-14 20-28-6-28-20-28z" fill="#4c7c45"/><path d="M60 46c-10 6-14 14-14 20M100 46c10 6 14 14 14 20" stroke="#2f5a2c" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M78 40c0-8 4-12 10-12" stroke="#7a5a2e" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="66" cy="58" r="3" fill="#e2b04a"/><circle cx="94" cy="76" r="2.4" fill="#e2b04a"/></svg>`,
  apple: `<svg viewBox="0 0 160 110" aria-hidden="true"><rect width="160" height="110" fill="#f7e2dc"/><path d="M80 40c-8-6-30-8-34 16-3 20 12 40 26 40 4 0 6-2 8-2s4 2 8 2c14 0 29-20 26-40-4-24-26-22-34-16z" fill="#c9443a"/><path d="M80 40c-2-8 0-14 4-18" stroke="#6b4a2a" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M86 30c8-8 18-8 22-4-6 8-14 8-22 4z" fill="#4f8a43"/><ellipse cx="62" cy="56" rx="6" ry="9" fill="#fff" opacity=".25" transform="rotate(20 62 56)"/></svg>`,
  strawberry: `<svg viewBox="0 0 160 110" aria-hidden="true"><rect width="160" height="110" fill="#f9e0e0"/><path d="M58 40c14-6 30-6 44 0 6 20-6 44-22 52-16-8-28-32-22-52z" fill="#d6453d"/><path d="M56 40c8 4 16 2 24-4 8 6 16 8 24 4-6-8-14-10-24-8-10-2-18 0-24 8z" fill="#4f8a43"/><g fill="#f6d77a"><circle cx="70" cy="54" r="1.8"/><circle cx="86" cy="52" r="1.8"/><circle cx="78" cy="64" r="1.8"/><circle cx="92" cy="66" r="1.8"/><circle cx="66" cy="68" r="1.8"/><circle cx="80" cy="78" r="1.8"/></g><path d="M112 58c10-4 20 0 22 8-10 4-18 2-22-8z" fill="#e3605a" opacity=".85"/></svg>`,
};
export const produce = { ...veg, ...veg2 };

// ── more icons for the example sites ──────────────────────────────────────
export const icx = {
  wifi: X('<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.8 16a5 5 0 0 1 6.4 0"/><circle cx="12" cy="19.2" r=".9" fill="currentColor"/>'),
  car: X('<path d="M5 16.5V12l2-5h10l2 5v4.5"/><path d="M3.5 16.5h17M7 19.5v-3M17 19.5v-3"/><circle cx="8" cy="13.5" r=".8" fill="currentColor"/><circle cx="16" cy="13.5" r=".8" fill="currentColor"/>'),
  kitchen: X('<path d="M7 3.5v7a2 2 0 0 0 2 2v8M11 3.5v7a2 2 0 0 1-2 2M17 20.5V3.5c-2 1-3 4-3 8h3"/>'),
  flame: X('<path d="M12 21c-3.6 0-6-2.4-6-5.6 0-3.6 3-5.2 3.6-9.4 2.4 1.6 3.6 3.6 3.6 6 1-.6 1.6-1.8 1.8-3 1.8 1.6 3 3.8 3 6.2C18 18.6 15.6 21 12 21z"/>'),
  bath: X('<path d="M4 12h16v2.5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM6 12V6a2 2 0 0 1 3.6-1.2M7 19.5l-1 1.5M17 19.5l1 1.5"/>'),
  snow: X('<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5"/>'),
  coffee: X('<path d="M4.5 9h12v5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5zM16.5 10.5h1.5a2.5 2.5 0 0 1 0 5h-1.5M8 3.5v2M11 3.5v2M14 3.5v2"/>'),
  tree: X('<path d="M12 3.5l6 8h-3l4 6H5l4-6H6zM12 17.5V21"/>'),
  waves: X('<path d="M2.5 8c2.5-2 4.5 2 7 0s4.5 2 7 0 4.5 2 5 0M2.5 13c2.5-2 4.5 2 7 0s4.5 2 7 0 4.5 2 5 0M2.5 18c2.5-2 4.5 2 7 0s4.5 2 7 0 4.5 2 5 0"/>'),
  key: X('<circle cx="8" cy="15" r="4"/><path d="M11 12l8.5-8.5M16 7l2.5 2.5M14 9l2 2"/>'),
  truck: X('<path d="M2.5 6.5h11v10h-11zM13.5 10h4l3 3v3.5h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>'),
  box: X('<path d="M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.5zM3.5 7.5L12 12l8.5-4.5M12 12v9"/>'),
  clock: X('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  pinFill: X('<path fill="currentColor" d="M15 3.5l5.5 5.5-2.5 1-3 3 .5 4-1.5 1.5-3.5-3.5L6 19.5l-1.5-1.5L9 13.5 5.5 10 7 8.5l4 .5 3-3z"/>'),
  pin: X('<path d="M15 3.5l5.5 5.5-2.5 1-3 3 .5 4-1.5 1.5-3.5-3.5L6 19.5l-1.5-1.5L9 13.5 5.5 10 7 8.5l4 .5 3-3z"/>'),
  note: X('<path d="M6 3.5h9l4 4v13H6zM15 3.5v4h4M9 12h7M9 15.5h7M9 9h3"/>'),
  back: X('<path d="M15 5l-7 7 7 7"/>'),
  minus: X('<path d="M5 12h14"/>'),
  quote: X('<path fill="currentColor" stroke="none" d="M5 11.5C5 8 7 5.5 10 5v2.2c-1.6.6-2.4 1.8-2.5 3.3H10V17H5zm9 0C14 8 16 5.5 19 5v2.2c-1.6.6-2.4 1.8-2.5 3.3H19V17h-5z"/>'),
};

// ── stay scenes for 노을 스테이: palette + building kind, 5 variants per stay ─
const BUILD = {
  house: '<rect x="-20" y="-24" width="40" height="24" fill="#fff4e6"/><path d="M-27 -22L0 -44 27 -22z" fill="#7a3b2a"/><rect x="-5" y="-13" width="10" height="13" fill="#7a3b2a"/><rect x="-15" y="-18" width="7" height="7" fill="#f4b06e"/>',
  cabin: '<path d="M-26 0L0 -46 26 0z" fill="#6b3f2a"/><path d="M-12 0L0 -22 12 0z" fill="#ffd9a0"/><path d="M14 -30v-12h6v20" fill="#5a3322"/>',
  hanok: '<rect x="-30" y="-20" width="60" height="20" fill="#f3e4cc"/><path d="M-14 -20v20M0 -20v20M14 -20v20" stroke="#8a6a48" stroke-width="2"/><path d="M-44 -18C-28 -24 -20 -40 0 -40S28 -24 44 -18L34 -16H-34z" fill="#3d3a36"/>',
  studio: '<rect x="-30" y="-30" width="60" height="30" fill="#fff7ee"/><rect x="-24" y="-24" width="30" height="16" fill="#f3b48a"/><rect x="12" y="-24" width="12" height="24" fill="#c98466"/>',
  village: '<g><rect x="-44" y="-16" width="24" height="16" fill="#f6e9d6"/><path d="M-48 -14L-32 -28-16-14z" fill="#3e5f7a"/></g><g><rect x="-10" y="-22" width="28" height="22" fill="#fff4e6"/><path d="M-15 -20L4 -38 23 -20z" fill="#b8553c"/></g><g><rect x="26" y="-14" width="20" height="14" fill="#f6e9d6"/><path d="M22 -12L36 -24 50 -12z" fill="#3e5f7a"/></g>',
};
const DECOR = {
  water: (c) => `<rect y="196" width="400" height="64" fill="${c}"/><path d="M40 214h34M150 230h44M262 208h26M318 240h40M96 248h24" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>`,
  trees: (c) => [40, 70, 340, 372, 98].map((x, i) => `<path d="M${x} ${196 - (i % 2) * 8}l${12 + (i % 3) * 2} 0-${6 + (i % 3)}-${30 + (i % 3) * 6}z" fill="${c}"/>`).join(""),
  citrus: (c) => [50, 90, 320, 356].map((x, i) => `<circle cx="${x}" cy="${198 - (i % 2) * 6}" r="16" fill="${c}"/><circle cx="${x - 5}" cy="${194 - (i % 2) * 6}" r="3" fill="#f39a3a"/><circle cx="${x + 6}" cy="${201 - (i % 2) * 6}" r="3" fill="#f39a3a"/>`).join(""),
  snow: () => [60, 110, 300, 350].map((x, i) => `<path d="M${x} ${200 - (i % 2) * 10}l14 0-7-32z" fill="#3f5c52"/><path d="M${x + 7} ${168 - (i % 2) * 10}l4 10h-8z" fill="#fff"/>`).join(""),
  islands: (c) => `<rect y="186" width="400" height="74" fill="${c}"/><path d="M60 192c20-26 60-26 80 0zM250 196c16-18 44-18 60 0zM330 190c10-12 26-12 36 0z" fill="#4c6a5a"/>`,
  none: () => "",
};
const SUN = [[284, 112, 34], [110, 92, 24], [326, 132, 44], [204, 78, 20], [64, 108, 30]];
export const stayScene = (id, p, v = 0) => {
  const [sx, sy, sr] = SUN[v % 5], dx = [0, -40, 30, -20, 46][v % 5], bx = [210, 150, 250, 300, 120][v % 5];
  const deco = DECOR[p.decor || "none"](p.decorColor);
  return `<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.sky[0]}"/><stop offset="1" stop-color="${p.sky[1]}"/></linearGradient></defs>
  <rect width="400" height="260" fill="url(#${id})"/><circle cx="${sx}" cy="${sy}" r="${sr}" fill="${p.sun}"/>
  <path transform="translate(${dx} 0)" d="M-60 150C20 116 100 138 170 124S300 100 460 134V260H-60z" fill="${p.hills[0]}"/>
  <path transform="translate(${-dx / 2} 0)" d="M-60 180C40 158 120 188 210 172S340 154 460 176V260H-60z" fill="${p.hills[1]}"/>
  <g transform="translate(${bx} ${p.decor === "water" || p.decor === "islands" ? 188 : 194})">${BUILD[p.kind] || ""}</g>
  <path d="M-10 214C90 200 190 222 260 210S360 202 410 212V260H-10z" fill="${p.hills[2]}"/>
  ${deco}
</svg>`;
};
