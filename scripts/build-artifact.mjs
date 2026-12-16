// Generates the Design System artifact's files (artifact/project/**) from this repo's source.
// Tokens are parsed from src/tokens.css so the artifact never drifts from the code.
// Usage: npm run build && node scripts/build-artifact.mjs
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { icons, svg as icon } from "./icons.mjs";

const OUT = "artifact/project";
const NAME = "이끼 (Ikki) 디자인 시스템";
const perf = JSON.parse(readFileSync("docs/perf.json", "utf8"));
const css = readFileSync("src/tokens.css", "utf8");
const files = {};
const put = (p, s) => (files[p] = s);

// ── tokens.json ──────────────────────────────────────────
const decl = {};
for (const m of css.matchAll(/--ds-([a-z0-9-]+):\s*([^;]+);/g)) if (!(m[1] in decl)) decl[m[1]] = m[2].replace(/\s+/g, " ").trim();
const ld = (v) => { const m = v.match(/^light-dark\((.+)\)$/); if (!m) return null; let d = 0, i = 0; for (; i < m[1].length; i++) { const c = m[1][i]; if (c === "(") d++; else if (c === ")") d--; else if (c === "," && !d) break; } return { light: m[1].slice(0, i).trim(), dark: m[1].slice(i + 1).trim() }; };
const rem = (v) => (v.endsWith("rem") ? `${parseFloat(v) * 16}px` : v);

const colorUsage = {
  bg: "페이지 바탕. 따뜻한 종이색. ink, ink-2, accent-ink 글자를 올린다.",
  surface: "구역 바탕(히어로, 표 머리). bg 위에 한 단계 구분할 때.",
  "surface-2": "보조 버튼, 세그먼트 트랙, 스켈레톤, 진행바 트랙.",
  raised: "카드, 입력창, 대화상자처럼 떠 있는 면.",
  border: "카드 테두리, 구분선. 장식용 1px 선.",
  "border-strong": "입력창·체크박스 테두리, 꺼진 스위치 트랙. 컨트롤 경계는 이 값(모든 바탕에서 3:1 이상).",
  ink: "본문과 제목 글자. bg, surface, raised 위.",
  "ink-2": "보조 설명, 비활성 탭 글자. bg 위 4.5:1 이상.",
  "ink-3": "placeholder, 코드 라벨, 입력창 아이콘. 그래도 bg·raised·surface 위 4.5:1을 넘는다.",
  accent: "형광기 없는 이끼색. 주 버튼, 켜진 스위치, 체크, 진행바, 탭 표시. 행동과 상태에만 쓴다.",
  "accent-hover": "accent 면을 눌렀을 때 쓰는 진한 값. 기본 컴포넌트는 덧칠 레이어로 처리해서 직접 쓰지 않는다.",
  "on-accent": "accent 면 위 글자와 체크 표시. 라이트 5.99:1, 다크 8.47:1.",
  "accent-soft": "성공 알림, 강조 배지, soft 버튼, 선택 영역 바탕.",
  "accent-ink": "accent-soft 위 글자, 링크, 큰 수치. bg 위에도 4.5:1 이상.",
  danger: "삭제 버튼, 오류 테두리. 위험한 행동에만.",
  "on-danger": "danger 면 위 글자.",
  "danger-soft": "오류 알림, 실패 배지 바탕.",
  "danger-ink": "danger-soft 위 글자, 입력 오류 안내.",
  "warn-soft": "주의 알림, 대기 배지 바탕.",
  "warn-ink": "warn-soft 위 글자.",
  "info-soft": "안내 알림, 검토 중 배지 바탕.",
  "info-ink": "info-soft 위 글자.",
  focus: "키보드 포커스 링(2px, 2px 간격).",
  scrim: "대화상자 뒤 배경 가림막.",
  inverse: "토스트와 툴팁의 반전 면(라이트에서는 진한 갈색, 다크에서는 밝은 종이색).",
  "on-inverse": "inverse 위 글자.",
  "inverse-ok": "inverse 위 성공 아이콘.",
  "inverse-bad": "inverse 위 오류 아이콘.",
};
const color = [];
for (const [k, usage] of Object.entries(colorUsage)) {
  const v = ld(decl[k]);
  if (!v) throw new Error(`no light-dark for ${k}`);
  color.push({ name: `ds-${k}`, value: v, usage });
}

const spacingUsage = { 1: "아이콘과 글자 사이처럼 아주 좁은 틈.", 2: "레이블과 입력창 사이, 작은 버튼 묶음.", 3: "목록 항목 사이, 배지·체크 간격.", 4: "기본 간격. 카드 안 요소 사이, 화면 좌우 최소 여백.", 5: "버튼 좌우 안쪽 여백.", 6: "카드 안쪽 여백, 대화상자 안쪽 여백.", 8: "섹션 제목과 본문 사이.", 10: "선택 상자 오른쪽 여백(화살표 자리).", 12: "큰 블록 사이.", 16: "섹션 사이." };
const spacing = Object.entries(spacingUsage).map(([n, usage]) => ({ name: `ds-space-${n}`, value: rem(decl[`space-${n}`]), usage }));
const radiusUsage = { xs: "체크박스, 툴팁.", sm: "입력창, 작은 버튼, 세그먼트 항목.", md: "버튼, 알림, 토스트, 세그먼트 트랙.", lg: "카드, 큰 버튼.", xl: "대화상자, 히어로 카드. 휴대폰 바텀 시트의 위쪽 모서리.", full: "배지, 스위치, 아바타, 진행바." };
const radius = Object.entries(radiusUsage).map(([n, usage]) => ({ name: `ds-radius-${n}`, value: decl[`radius-${n}`], usage }));
const shadow = [
  { name: "ds-shadow-sm", value: decl["shadow-sm"], usage: "세그먼트의 선택된 항목처럼 살짝 뜬 요소." },
  { name: "ds-shadow-md", value: decl["shadow-md"], usage: "떠 있는 작은 패널." },
  { name: "ds-shadow-lg", value: decl["shadow-lg"], usage: "대화상자, 토스트, 마우스를 올린 카드. 직접 애니메이션하지 않고 가상 요소의 투명도로 켠다." },
];
const tokens = {
  name: NAME,
  version: 1,
  color: { themes: [{ id: "light", name: "라이트" }, { id: "dark", name: "다크" }], tokens: color },
  type: {
    fonts: [],
    families: {
      sans: decl.font,
      mono: decl.mono,
    },
    groups: [
      { name: "제목", family: "sans", styles: [
        { name: "display", fontSize: "60px", lineHeight: 1.05, fontWeight: 700, letterSpacing: "-0.035em", sample: "Calm by design 차분한 화면", usage: "히어로 제목. 36px(좁은 화면)에서 60px까지 화면 폭에 따라 커진다: --ds-text-4xl." },
        { name: "h1", fontSize: "44px", lineHeight: 1.15, fontWeight: 700, letterSpacing: "-0.03em", sample: "Build faster, 더 빠르게", usage: "페이지 제목. 30–44px: --ds-text-3xl." },
        { name: "h2", fontSize: "32px", lineHeight: 1.15, fontWeight: 700, letterSpacing: "-0.02em", sample: "Project settings · 프로젝트 설정", usage: "섹션 제목. 24–32px: --ds-text-2xl." },
        { name: "h3", fontSize: "24px", lineHeight: 1.15, fontWeight: 700, letterSpacing: "-0.02em", sample: "Deploy on push · 푸시하면 배포", usage: "카드·대화상자 제목. 20–24px: --ds-text-xl." },
      ] },
      { name: "본문", family: "sans", styles: [
        { name: "lead", fontSize: "18px", lineHeight: 1.6, fontWeight: 400, sample: "A small, warm design system. 작은 화면에서도 같은 코드로 동작합니다.", usage: "제목 아래 소개 문단. ink-2 색." },
        { name: "body", fontSize: "16px", lineHeight: 1.6, fontWeight: 400, sample: "본문은 16px, 줄 간격 1.6입니다. Mixed text like “API 키 3개, 99.9% uptime” keeps one baseline.", usage: "기본 본문, 입력창." },
        { name: "label", fontSize: "14px", lineHeight: 1.5, fontWeight: 600, sample: "Email address · 이메일 주소", usage: "입력 레이블, 세그먼트 항목, 작은 버튼." },
        { name: "small", fontSize: "14px", lineHeight: 1.5, fontWeight: 400, sample: "Last deployed 3 min ago · 3분 전 배포", usage: "안내 문구, 표, 알림 본문." },
        { name: "caption", fontSize: "12px", lineHeight: 1.4, fontWeight: 600, sample: "LIVE · 운영 중 · v0.2", usage: "배지, 툴팁. 이보다 작게 쓰지 않는다." },
      ] },
      { name: "코드", family: "mono", styles: [
        { name: "mono", fontSize: "14px", lineHeight: 1.6, fontWeight: 400, sample: "npm run build → dist/ds.min.css", usage: "명령, 파일 이름, 토큰 이름." },
      ] },
    ],
  },
  spacing: { tokens: spacing },
  radius: { tokens: radius },
  shadow: { tokens: shadow },
  meta: { source: "local", repo: "https://github.com/wndgur2/ikki", paths: { tokens: ["src/tokens.css"], components: ["src/components.css", "src/ds.js"] }, synced: perf.date },
};
put("tokens.json", JSON.stringify(tokens, null, 2) + "\n");

// ── README (the brand book) ──────────────────────────────
const dur = (k) => decl[`dur-${k}`];
const kb = (n) => (n / 1024).toFixed(1);
const minFps = Math.min(...Object.entries(perf.fps).filter(([k]) => !k.startsWith("__")).map(([, v]) => v.fps));
put("README.md", `# ${NAME}

이끼는 AI 코딩 에이전트와 개발자·디자이너가 함께 쓰는 공개 웹 디자인 시스템입니다. 제품의 핵심 행동을 먼저 정하고 필요한 부품을 조합합니다. 따뜻한 종이색과 이끼색은 기본 테마입니다. 제품마다 배치와 밀도, 글자 위계, 색과 말투를 달리해도 정교한 마감과 일관된 조작감은 유지합니다.

[제품 의도](../../docs/intent/product.md) · [AI 활용 가이드](../../docs/ai.md) · [코어 품질 기준](../../docs/intent/design-system.md)

## 성능과 접근성

성능 기준을 먼저 지키고 그 안에서 디자인을 다듬습니다. 효과가 무거우면 같은 인상을 더 가볍게 구현한 뒤 다시 측정합니다.

| 항목 | 목표 | ${perf.date} 측정 |
|---|---|---|
| 기본 테마 대비 | 본문 4.5:1, 조작 경계·아이콘 3:1 | 라이트·다크 색 조합 ${perf.contrast.filter((c) => c.pass).length}/${perf.contrast.length} 통과 |
| 모션 | 보통 성능의 폰에서 60fps | 시나리오별 중앙값 중 최저 ${minFps}fps |
| 코어 용량 | CSS gzip 15KB 이하 | CSS ${kb(perf.size["dist/ds.min.css"].gzip)}KB, JS(선택 사항) ${kb(perf.size["dist/ds.js"].gzip)}KB (gzip) |
| JS 없이 사용 | 기본 동작 유지 | 검사 항목 ${Object.values(perf.noJs).filter(Boolean).length}/${Object.keys(perf.noJs).length} 통과 |

[측정 기록](../../docs/perf.md)은 Chrome 헤드리스에서 390×844 화면과 CPU ${perf.cpuSlowdown}배 감속으로 휴대폰을 모의한 결과입니다. 시나리오마다 ${perf.runs}회 실행한 중앙값을 사용합니다. 실제 제품에서 바뀐 색 조합과 화면 성능은 별도로 확인합니다.

## 쓰는 법

\`\`\`html
<link rel="stylesheet" href="components/bundle.css">
<script src="components/bundle.js" defer></script>  <!-- 대화상자 폴백, 토스트, 알림 추가·닫기, 테마 저장에 사용 -->
\`\`\`

- 파일은 \`components/bundle.css\`(= \`ds.min.css\`)와 \`components/bundle.js\`(= \`ds.js\`, \`window.ds\`)입니다.
- 모든 스타일은 \`@layer ds.*\` 안에 있습니다. 프로젝트 CSS는 \`!important\` 없이 덮어쓸 수 있습니다.
- 토큰은 \`--ds-*\` CSS 변수입니다. 라이트·다크 값은 \`light-dark()\`로 한 줄에 정의되어 있고, 기기 설정을 따릅니다. \`<html data-theme="light|dark">\`로 고정할 수 있습니다.
- 클래스는 모두 \`ds-\`로 시작합니다. 변형은 \`ds-btn--primary\`처럼 \`--\`를 붙입니다.
- JS API는 \`ds.toast(message, options)\`, \`ds.insert(element, parent, before)\`, \`ds.dismiss(element)\`, \`ds.setTheme(theme)\`입니다. [타입 정의](components/index.d.ts)에서 인수를 확인할 수 있습니다.
- [저장소의 아이콘](../../icons/)은 SVG 파일 ${Object.keys(icons).length}개입니다.

## 기본 UI 말투

- 해요체로 짧게 씁니다. 한 문장에 한 가지만 말합니다. 예: "설정을 저장했어요", "카드 정보를 확인해 주세요".
- 버튼은 동사로 끝냅니다: "저장", "삭제", "초대하기". "확인"보다 무엇이 일어나는지를 씁니다.
- 되돌릴 수 없는 일은 대화상자 본문에 그 사실을 적습니다: "되돌릴 수 없습니다."
- 느낌표, 이모지, 과장된 표현은 쓰지 않습니다.

## 색

- 톤은 따뜻하고 차분합니다. 바탕은 노란 기운이 도는 종이색(\`#FCFAF6\`), 글자는 갈색 기운이 도는 먹색(\`#1F1C17\`), 강조는 채도를 낮춘 이끼색(\`#386F3B\`, 다크 \`#9CC68F\`)입니다. 페이지 바탕과 본문에는 순백과 순흑을 피합니다. 밝은 테마의 카드·입력창은 흰색 raised 면을 씁니다.
- **조작 화면의 강조색(\`ds-accent\`)은 행동과 상태에만 씁니다.** 주 버튼, 켜진 스위치, 체크, 진행바, 포커스 링입니다. 장식이나 큰 배경에는 쓰지 않습니다. 한 화면에 주 버튼은 하나만 둡니다.
- 글자는 \`ds-ink\`(본문) → \`ds-ink-2\`(보조) → \`ds-ink-3\`(placeholder, 아이콘) 순으로 약해집니다. \`ds-ink-3\`은 본문 크기 글자에 쓰지 않습니다.
- 강조색 면 위 글자는 \`ds-on-accent\`입니다. 흰색을 직접 쓰지 않습니다(다크에서는 진한 녹색 글자가 됩니다).
- 상태 색은 \`*-soft\` 바탕과 \`*-ink\` 글자를 짝으로 씁니다: 성공 accent, 주의 warn, 오류 danger, 안내 info.
- 토스트와 툴팁은 반전 면(\`ds-inverse\` / \`ds-on-inverse\`)을 씁니다.
- 기본 토큰의 대비 검사는 제품별 덮어쓰기까지 포함하지 않습니다. 테마를 바꾸면 글자와 바탕, 컨트롤 경계와 포커스를 두 모드에서 다시 확인합니다.

## 모양

- 간격은 4px 단위입니다(\`ds-space-1\` = 4px … \`ds-space-16\` = 64px). 화면 좌우 여백은 최소 \`ds-space-4\`(16px)입니다.
- 모서리는 작은 요소일수록 덜, 큰 면일수록 더 둥글게 합니다: 체크박스 \`ds-radius-xs\`(6) → 툴팁 \`ds-radius-sm\`(10) → 알림·토스트 \`ds-radius-md\`(14) → 카드 \`ds-radius-lg\`(20) → 대화상자 \`ds-radius-xl\`(28). 배지·스위치·아바타는 \`ds-radius-full\`입니다.
- 버튼과 입력창의 모서리는 높이의 34%입니다(36px → 12, 44px → 15, 52px → 18). 크기가 바뀌어도 같은 모양으로 보입니다.
- **연속 곡선 모서리.** 지원하는 브라우저(Chrome 139+)에서는 \`corner-shape: superellipse(1.5)\`로 원호 대신 곡률이 서서히 변하는 곡선을 그리고, 반지름을 1.45배(\`--ds-corner-k\`)로 키웁니다. 직선에서 곡선으로 꺾이는 지점이 보이지 않아 더 부드럽습니다. 지원하지 않는 브라우저는 보통 원호로 그립니다.
- 그림자는 떠 있는 것(대화상자, 토스트, 마우스를 올린 카드)에만 씁니다. 평소 카드는 \`ds-border\` 테두리로 구분합니다.
- 누를 수 있는 것은 최소 44px 높이입니다(\`--ds-control-h\`). 작은 버튼(\`ds-btn--sm\`, 36px)은 촘촘한 데스크톱 화면에만 씁니다.

## 글꼴

- 웹폰트를 내려받지 않습니다. 기기에 있는 글꼴을 쓰고, Pretendard가 설치돼 있으면 Pretendard를 먼저 씁니다. 그래서 글꼴 다운로드가 0KB이고 글꼴 때문에 화면이 흔들리지 않습니다.
- 제목은 굵게(700), 자간을 조금 좁힙니다(-0.02em ~ -0.035em). 큰 제목은 \`clamp()\`로 화면 폭에 따라 부드럽게 줄어듭니다.
- 본문은 16px, 줄 간격 1.6입니다. 입력창 글자는 16px 아래로 내리지 않습니다. 그보다 작으면 iOS가 화면을 확대합니다.

## 아이콘

- 24×24 격자, 선 1.75px, 둥근 끝과 이음으로 그린 ${Object.keys(icons).length}개: ${Object.keys(icons).map((n) => "\`" + n + "\`").join(", ")}.
- 색은 \`currentColor\`를 따르고, \`.ds-icon\`은 글자 크기의 1.25배입니다. 버튼 안에서는 글자 앞에 둡니다(펼침 화살표만 뒤).
- 장식 아이콘은 \`aria-hidden="true"\`. 아이콘만 있는 버튼은 \`aria-label\`을 붙입니다.
- 알림과 토스트의 상태 아이콘은 CSS 마스크 토큰(\`--ds-icon-check-circle\` 등)이라 HTML에 넣지 않아도 됩니다.

## 모션

| 토큰 | 값 | 쓰는 곳 |
|---|---|---|
| \`--ds-dur-1\` | ${dur(1)} | 누르는 순간의 반응 |
| \`--ds-dur-2\` | ${dur(2)} | 색 레이어, 툴팁, 토스트 사라짐 |
| \`--ds-dur-3\` | ${dur(3)} | 스위치 이동, 대화상자, 아코디언 |
| \`--ds-dur-4\` | ${dur(4)} | 들어오는 내용: 탭 패널, 새 알림, 밀려나는 목록 |
| \`--ds-ease\` | \`${decl.ease}\` | 기본 감속 곡선 |
| \`--ds-ease-spring\` | \`${decl["ease-spring"]}\` | 살짝 튀는 곡선. 체크, 누름 복귀 |
| \`--ds-ease-glide\` | \`${decl["ease-glide"]}\` | 스위치 손잡이, 세그먼트와 탭의 선택 표시 |
| \`--ds-ease-out\` | \`${decl["ease-out"]}\` | 길고 부드럽게 멈추는 곡선. 새로 들어오는 내용 |

- 애니메이션에는 \`transform\`과 \`opacity\`를 씁니다. 배경색이나 그림자는 미리 그려 둔 가상 요소의 투명도를 바꿉니다. 입력창 포커스는 예외로 외곽선의 색·간격과 테두리 색을 바꿉니다.
- 높이(\`height\`)나 너비, \`box-shadow\`, \`filter\`는 애니메이션하지 않습니다.
- **탭 전환**: 선택 표시 하나가 \`translateX\`로 다음 항목까지 glide 곡선을 따라 미끄러지고, 새 패널은 아래에서 10px 올라오며 나타납니다.
- **토스트**: 새 토스트는 오른쪽(휴대폰은 아래)에서 들어오고, 떠 있던 토스트는 FLIP 방식으로 위로 밀려 올라갑니다. 최대 4개이고 넘치면 가장 오래된 것이 먼저 나갑니다.
- **알림 추가**: 아래 알림들이 먼저 밀려 내려가 자리를 만들고, 새 알림은 그 밑에서 살짝 작은 크기로부터 나타납니다.
- **알림 닫기**: 닫힌 알림이 흐려진 뒤 빠지고, 아래 알림이 같은 방식으로 빈자리까지 미끄러집니다.
- 나가는 것은 짧게(120–200ms), 들어오는 것은 길게(440ms) 움직입니다. 둘이 동시에 보이지 않게 들어오는 쪽을 조금 늦게 시작합니다.
- 기기에서 "동작 줄이기"를 켜면 모든 전환이 1ms로 끝나고, 스켈레톤 반짝임은 멈춥니다.

## 성능 규칙

- 새 컴포넌트를 더할 때 [측정 절차](../../README.md#빌드와-측정)에 따라 위 네 항목을 다시 확인합니다.
- CSS-in-JS, 런타임 WASM, 웹폰트는 쓰지 않습니다. Rust는 빌드 도구(Lightning CSS)로만 씁니다.
- 기본 동작은 HTML과 CSS로 만듭니다: 탭은 라디오와 \`:has()\`, 아코디언은 \`<details>\`, 대화상자는 \`<dialog>\`와 \`command\` 속성입니다. JS는 토스트와 알림 닫기처럼 꼭 필요한 곳에만 씁니다.

## 접근성

- 키보드 포커스가 모든 바탕에서 구별되는지 확인합니다. 기본 링은 \`ds-focus\` 2px이며 입력창은 별도 포커스 스타일을 씁니다.
- 위험한 알림(\`--danger\`)은 \`role="alert"\`, 나머지는 \`role="status"\`. 닫기 버튼은 \`aria-label="닫기"\`이고 누르는 영역은 44px입니다.
- 스위치는 \`<input type="checkbox" role="switch">\`, 탭은 \`role="radiogroup"\`이라 화살표 키로 움직입니다.
- 툴팁(\`data-ds-tip\`)은 화면 낭독기가 읽지 않습니다. 같은 문구를 \`aria-label\`에도 넣습니다.

## 아직 정하지 않은 것

- 최종 클래스 접두사(지금은 \`ds-\`)
- 이끼색의 밝기(지금은 \`#386F3B\`)
- 로고: 아직 없습니다. 아이콘 \`leaf\`를 임시 표시로 씁니다.

## 출처

[이끼 저장소](https://github.com/wndgur2/ikki)의 코드(\`src/tokens.css\`, \`src/components.css\`, \`src/ds.js\`)에서 만들었습니다. \`scripts/build-artifact.mjs\`가 토큰을 코드에서 직접 읽어 옵니다. 미리보기 카드는 실제 \`ds.min.css\`와 \`ds.js\`로 그립니다.
`);

// ── bundle ───────────────────────────────────────────────
const bundleCss = readFileSync("dist/ds.min.css", "utf8");
const bundleJs = readFileSync("dist/ds.js", "utf8");
for (const [n, s] of [["bundle.css", bundleCss], ["bundle.js", bundleJs]]) if (/<\/(style|script)|<!--/i.test(s)) throw new Error(`${n} has a tag terminator`);
put("components/bundle.css", bundleCss);
put("components/bundle.js", bundleJs);
put("components/index.d.ts", `// ${NAME}: the optional script (components/bundle.js) assigns window.ds.
// Components themselves are CSS classes (components/bundle.css); see each component's README.

export interface ToastOptions {
  /** Dot colour: "success" (accent), "danger", or "neutral". Default "neutral". */
  tone?: "neutral" | "success" | "danger";
  /** Milliseconds before it leaves. Default 3200. Clicking it closes it at once. */
  timeout?: number;
}

export interface Ds {
  /** Shows a toast in the bottom-right (full width on phones). Returns a function that closes it. */
  toast(message: string, options?: ToastOptions): () => void;
  /** Inserts an element (default: first child) so it enters softly while the elements after it slide down. */
  insert(element: Element, parent: Element, before?: Element | null): Element;
  /** Fades an element out, removes it, and slides its following siblings into the gap (alerts use this). */
  dismiss(element: Element): void;
  /** Fixes the theme ("light" | "dark") and remembers it; null follows the device again. */
  setTheme(theme: "light" | "dark" | null): void;
}

declare global { interface Window { ds: Ds } }
`);

// ── components ───────────────────────────────────────────
const doc = (title, body, { style = "" } = {}) => `<!doctype html>
<html lang="ko">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title>
<style>body{margin:0}.pv{padding:20px 24px;display:flex;flex-wrap:wrap;gap:12px;align-items:center}.col{flex-direction:column;align-items:stretch}${style}</style>
</head>
<body>
${body}
</body>
</html>
`;
const comps = [
  { name: "Icon", group: "Foundations", height: 350,
    body: `<div class="pv" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:4px;align-items:start">
${Object.keys(icons).map((n) => `  <div style="display:grid;justify-items:center;gap:8px;padding:12px 4px;color:var(--ds-ink)">${icon(n, 'style="width:24px;height:24px"')}<span style="font:12px var(--ds-mono);color:var(--ds-ink-3)">${n}</span></div>`).join("\n")}
</div>`,
    readme: `# Icon

24×24 격자에 선 1.75px, 둥근 끝으로 그린 아이콘 ${Object.keys(icons).length}개입니다.

- \`<svg class="ds-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">…</svg>\`. 원본은 저장소의 \`icons/<이름>.svg\`입니다.
- 색은 글자색을 따르고, 크기는 글자 크기의 1.25배입니다. 다른 크기가 필요하면 \`width\`/\`height\`만 바꿉니다(선 굵기는 그대로).
- 버튼, 탭, 배지, 입력창 안에서 자동으로 크기와 간격이 맞춰집니다.
- 장식이면 \`aria-hidden="true"\`, 아이콘만 있는 버튼은 \`aria-label\`을 붙입니다.
- 이름: ${Object.keys(icons).map((n) => "\`" + n + "\`").join(", ")}.
` },
  { name: "Button", group: "Actions", height: 150,
    body: `<div class="pv col" style="gap:16px">
  <div class="ds-row">
    <button class="ds-btn ds-btn--primary">${icon("check")}저장하기</button>
    <button class="ds-btn ds-btn--soft">${icon("plus")}초대하기</button>
    <button class="ds-btn ds-btn--secondary">취소</button>
    <button class="ds-btn">${icon("copy")}복제</button>
    <button class="ds-btn ds-btn--ghost">더 보기${icon("chevron-right")}</button>
    <button class="ds-btn ds-btn--danger">${icon("trash")}삭제</button>
  </div>
  <div class="ds-row">
    <button class="ds-btn ds-btn--primary ds-btn--sm">작게</button>
    <button class="ds-btn ds-btn--primary ds-btn--lg">크게</button>
    <button class="ds-btn ds-btn--secondary ds-btn--icon" aria-label="추가">${icon("plus")}</button>
    <button class="ds-btn ds-btn--secondary ds-btn--icon" aria-label="공유">${icon("share")}</button>
    <button class="ds-btn ds-btn--primary" aria-busy="true">저장 중</button>
    <button class="ds-btn ds-btn--primary" disabled>비활성</button>
  </div>
</div>`,
    readme: `# Button

행동을 실행하는 버튼입니다. 누르면 살짝 작아졌다가 spring 곡선으로 돌아옵니다.

- 모서리는 높이의 34%이고, 지원하는 브라우저에서는 연속 곡선(superellipse)으로 그립니다. 그래서 직선과 곡선이 이어지는 지점에 꺾임이 보이지 않습니다.
- 아이콘은 \`<svg class="ds-icon">\`로 글자 앞에 둡니다. 펼침·이동 화살표만 뒤에 둡니다.
- \`<button class="ds-btn ds-btn--primary">\`. 링크로 이동하면 \`<a class="ds-btn">\`을 씁니다.
- 변형: \`--primary\`(화면당 하나, 그 화면의 목적), \`--soft\`(긍정적인 보조 행동), \`--secondary\`(취소, 되돌리기), 기본(회색), \`--ghost\`(덜 중요한 행동), \`--danger\`(삭제처럼 되돌릴 수 없는 일).
- 크기: \`--sm\`(36px, 촘촘한 데스크톱 화면만), 기본(44px), \`--lg\`(52px). \`--icon\`은 정사각형이고 \`aria-label\`이 필요합니다. \`--block\`은 폭을 꽉 채웁니다.
- 처리 중에는 \`aria-busy="true"\`로 스피너를 표시합니다. 키보드로도 중복 실행되지 않게 실제 버튼을 비활성화하거나 제출 동작을 제어합니다.
- 문구는 동사로 끝냅니다: "저장", "삭제", "초대하기".
- hover 색은 배경을 다시 칠하지 않고 \`::before\` 레이어의 투명도만 바꿉니다.
` },
  { name: "TextField", group: "Forms", height: 480,
    body: `<div class="pv col" style="gap:16px;max-width:420px">
  <div class="ds-field">
    <label class="ds-label" for="email">이메일</label>
    <input class="ds-input" id="email" type="email" placeholder="name@example.com" required>
    <p class="ds-hint">잘못된 형식을 넣고 다른 곳을 누르면 오류로 표시됩니다.</p>
  </div>
  <div class="ds-field">
    <label class="ds-label" for="q">검색</label>
    <span class="ds-input-icon">${icon("search")}<input class="ds-input" id="q" type="search" placeholder="Search projects"></span>
  </div>
  <div class="ds-field">
    <label class="ds-label" for="plan">요금제</label>
    <select class="ds-select" id="plan"><option>무료</option><option>프로</option><option>팀</option></select>
  </div>
  <div class="ds-field">
    <label class="ds-label" for="memo">메모</label>
    <textarea class="ds-textarea" id="memo" placeholder="자유롭게 적어 주세요"></textarea>
  </div>
</div>`,
    readme: `# TextField

글자를 입력받는 입력창, 선택 상자, 여러 줄 입력입니다.

- 구조: \`.ds-field\` 안에 \`.ds-label\`, 컨트롤(\`.ds-input\`, \`.ds-select\`, \`.ds-textarea\`), \`.ds-hint\`.
- 레이블은 항상 보이게 둡니다. placeholder는 예시일 뿐 레이블을 대신하지 않습니다.
- 글자 크기는 16px 아래로 내리지 않습니다. iOS가 입력할 때 화면을 확대하기 때문입니다.
- 오류는 HTML 검증(\`required\`, \`type="email"\`, \`pattern\`)과 \`:user-invalid\`로 표시합니다. 사용자가 입력을 마친 뒤에만 빨갛게 바뀌고, \`.ds-hint\`도 \`ds-danger-ink\`로 바뀝니다. JS가 필요 없습니다.
- 포커스되면 테두리가 \`ds-accent\`로 바뀌고, 옅은 강조색 링이 6px 바깥에서 테두리로 좁혀 들어옵니다. 외곽선의 색과 간격, 테두리 색을 바꿉니다.
- 앞에 아이콘이 필요하면 \`<span class="ds-input-icon"><svg class="ds-icon">…</svg><input class="ds-input"></span>\`로 감쌉니다. 아이콘 색은 \`ds-ink-3\`입니다.
` },
  { name: "Checkbox", group: "Forms", height: 190,
    body: `<div class="pv col" style="gap:12px">
  <label class="ds-check"><input type="checkbox" checked>주간 리포트 받기</label>
  <label class="ds-check"><input type="checkbox">마케팅 소식 받기</label>
  <label class="ds-check"><input type="checkbox" disabled>사용할 수 없는 옵션</label>
  <div role="radiogroup" aria-label="배송 방법" class="ds-row" style="gap:20px">
    <label class="ds-check"><input type="radio" name="ship" checked>일반 배송</label>
    <label class="ds-check"><input type="radio" name="ship">빠른 배송</label>
  </div>
</div>`,
    readme: `# Checkbox

여러 개를 고르는 체크박스와 하나만 고르는 라디오입니다.

- \`<label class="ds-check"><input type="checkbox">문구</label>\`. 라디오는 \`type="radio"\`이고 같은 \`name\`으로 묶습니다.
- 레이블 전체를 눌러도 선택됩니다.
- 체크 표시와 라디오 점은 \`transform: scale\`로 spring 곡선을 따라 나타납니다.
- 즉시 켜고 끄는 설정에는 Switch를 씁니다. 여러 조건을 고르는 필터나 제출할 폼의 동의 항목에는 체크박스를 씁니다.
` },
  { name: "Switch", group: "Forms", height: 130,
    body: `<div class="pv col" style="gap:0;max-width:420px">
  <label class="ds-toggle-row" for="s1"><span>main 브랜치에 푸시하면 자동 배포</span><input class="ds-switch" type="checkbox" role="switch" id="s1" checked></label>
  <label class="ds-toggle-row" for="s2"><span>배포 실패 알림 받기</span><input class="ds-switch" type="checkbox" role="switch" id="s2"></label>
</div>`,
    readme: `# Switch

누르는 즉시 켜지고 꺼지는 설정입니다.

- \`<input class="ds-switch" type="checkbox" role="switch">\`. 한 줄 설정은 \`<label class="ds-toggle-row">\`로 감싸 문구 전체를 누를 수 있게 합니다.
- 손잡이는 \`translateX\`로 glide 곡선을 따라 움직이고, 강조색 트랙은 미리 그린 레이어의 투명도로 나타납니다.
- 꺼진 트랙은 \`ds-border-strong\`, 켜진 트랙은 \`ds-accent\`입니다.
- "저장"을 눌러야 반영되는 값에는 Checkbox를 씁니다.
` },
  { name: "SegmentedControl", group: "Forms", height: 90,
    body: `<div class="pv">
  <div class="ds-seg" role="radiogroup" aria-label="기간">
    <label><input type="radio" name="p" checked><span>Day</span></label>
    <label><input type="radio" name="p"><span>Week</span></label>
    <label><input type="radio" name="p"><span>Month</span></label>
    <label><input type="radio" name="p"><span>Year</span></label>
  </div>
</div>`,
    readme: `# SegmentedControl

2–5개 중 하나를 고르는 짧은 선택지입니다. 보기 방식, 기간, 테마처럼 화면 내용을 바로 바꿀 때 씁니다.

- \`.ds-seg\` 안에 \`<label><input type="radio" name="…"><span>문구</span></label>\`를 둡니다. \`role="radiogroup"\`과 \`aria-label\`을 붙입니다.
- 항목 폭은 모두 같습니다. 선택 표시(\`ds-raised\` 면 + \`ds-shadow-sm\`)는 하나뿐이고, 고른 항목까지 \`translateX\`로 glide 곡선을 따라 미끄러집니다.
- 라디오 기반이라 화살표 키로 움직이고 JS가 필요 없습니다.
- 넘치면 가로로 스크롤됩니다. 항목이 5개를 넘으면 Select를 씁니다.
` },
  { name: "Tabs", group: "Navigation", height: 150,
    body: `<div class="pv col">
  <div class="ds-tabs">
    <div class="ds-seg" role="radiogroup" aria-label="프로젝트 보기">
      <label><input type="radio" name="t" checked><span>${icon("home")}개요</span></label>
      <label><input type="radio" name="t"><span>${icon("bell")}활동</span></label>
      <label><input type="radio" name="t"><span>${icon("settings")}설정</span></label>
    </div>
    <div class="ds-panels">
      <p class="ds-muted">개요 탭입니다. 선택한 탭의 내용이 아래에서 살짝 올라오며 나타납니다.</p>
      <p class="ds-muted">활동 탭입니다. 라디오 기반이라 키보드 화살표로도 이동합니다.</p>
      <p class="ds-muted">설정 탭입니다. JavaScript 없이 :has() 선택자로 동작합니다.</p>
    </div>
  </div>
</div>`,
    readme: `# Tabs

같은 자리에서 내용을 바꿔 보여 주는 탭입니다.

- \`.ds-tabs\` 안에 SegmentedControl(\`.ds-seg\`)과 \`.ds-panels\`를 둡니다. n번째 라디오가 n번째 패널을 보여 줍니다(최대 5개).
- 탭을 바꾸면 선택 표시가 새 탭까지 미끄러져 갑니다(\`translateX\`, glide 320ms). 이전 패널은 제자리에서 120ms 만에 사라지고, 새 패널은 그 뒤에 10px 아래에서 440ms 동안 천천히 올라옵니다. 키보드 포커스도 같은 표시 위에 링으로 보입니다.
- 패널은 한 칸에 겹쳐 있어서 탭을 바꿔도 높이가 변하지 않습니다(가장 긴 패널이 높이를 정함). 길이 차이가 큰 내용은 탭 대신 페이지를 나누세요.
- JS 없이 \`:has()\`로 동작합니다. 화살표 키로 탭 사이를 움직입니다.
- 탭 사이를 오가도 입력한 값이 사라지지 않습니다(숨길 뿐 지우지 않음).
- 페이지 이동이 필요하면 탭 대신 링크를 씁니다.
` },
  { name: "Accordion", group: "Navigation", height: 260,
    body: `<div class="pv col">
  <div class="ds-acc-group">
    <details class="ds-acc" open><summary>요금은 언제 청구되나요?</summary><p>매달 1일에 지난달 사용량만큼 청구됩니다.</p></details>
    <details class="ds-acc"><summary>팀원을 몇 명까지 초대할 수 있나요?</summary><p>프로 요금제는 10명, 팀 요금제는 제한이 없습니다.</p></details>
    <details class="ds-acc"><summary>해지하면 데이터는 어떻게 되나요?</summary><p>30일 동안 보관한 뒤 삭제합니다.</p></details>
  </div>
</div>`,
    readme: `# Accordion

자주 묻는 질문처럼 접어 둘 수 있는 내용입니다.

- \`<details class="ds-acc"><summary>질문</summary><p>답</p></details>\`, 여러 개는 \`.ds-acc-group\`으로 감쌉니다.
- 화살표는 \`rotate\`로 돌고, 내용은 opacity와 translateY로 나타납니다. 높이는 애니메이션하지 않습니다.
- 한 번에 하나만 열려야 하면 같은 \`name\` 속성을 줍니다(\`<details name="faq">\`).
` },
  { name: "Card", group: "Display", height: 230,
    body: `<div class="pv" style="align-items:stretch">
  <div class="ds-card" style="flex:1 1 220px">
    <strong>기본 카드</strong>
    <span class="ds-muted ds-small">테두리로 구분하고 그림자는 쓰지 않습니다.</span>
  </div>
  <a class="ds-card ds-card--interactive" href="#" style="flex:1 1 220px">
    <span class="ds-badge ds-badge--accent" style="align-self:flex-start">새 기능</span>
    <strong>마우스를 올리면 떠오르는 카드</strong>
    <span class="ds-muted ds-small">그림자는 미리 그려 두고 투명도만 바꿉니다.</span>
  </a>
</div>`,
    readme: `# Card

관련된 내용을 한 덩어리로 묶는 면입니다.

- \`.ds-card\`: \`ds-raised\` 면, \`ds-border\` 테두리, \`ds-radius-lg\`, 안쪽 여백 \`ds-space-6\`.
- \`--flat\`: 테두리 없이 \`ds-surface\` 바탕. 카드 안의 카드에 씁니다.
- \`--interactive\`: 전체가 링크나 버튼일 때. 마우스를 올리면 3px 떠오르고 \`ds-shadow-lg\`가 나타납니다. 그림자는 가상 요소의 투명도로 켭니다.
- 카드 안에 누를 수 있는 것이 여러 개면 \`--interactive\`를 쓰지 않습니다.
` },
  { name: "Badge", group: "Display", height: 80,
    body: `<div class="pv">
  <span class="ds-badge ds-badge--accent ds-badge--dot">운영 중</span>
  <span class="ds-badge">초안</span>
  <span class="ds-badge ds-badge--info">검토 중</span>
  <span class="ds-badge ds-badge--warn">대기</span>
  <span class="ds-badge ds-badge--danger">실패</span>
  <span class="ds-badge ds-badge--accent">${icon("check")}Verified</span>
</div>`,
    readme: `# Badge

상태를 한두 단어로 보여 주는 표시입니다.

- \`<span class="ds-badge ds-badge--accent">\`. 색은 뜻이 있습니다: accent 정상·성공, info 검토 중, warn 대기·주의, danger 실패, 기본 회색은 초안·중립.
- \`--dot\`은 앞에 점을 붙여 "지금 살아 있는" 상태를 나타냅니다.
- 장식으로 쓰지 않습니다. 누를 수 있는 것처럼 보이게 만들지 않습니다.
` },
  { name: "Avatar", group: "Display", height: 100,
    body: `<div class="pv" style="gap:24px">
  <span class="ds-avatars"><span class="ds-avatar">지</span><span class="ds-avatar">민</span><span class="ds-avatar">서</span><span class="ds-avatar" style="background:var(--ds-surface-2);color:var(--ds-ink-2)">+4</span></span>
  <span class="ds-avatar" style="--ds-avatar:3.5rem">한</span>
</div>`,
    readme: `# Avatar

사람을 나타내는 원입니다. 사진이 없으면 이름의 첫 글자를 씁니다.

- \`<span class="ds-avatar">지</span>\` 또는 안에 \`<img alt="…">\`.
- 크기는 \`--ds-avatar\`로 바꿉니다(기본 2.5rem). 글자 크기는 자동으로 맞춰집니다.
- 여러 명은 \`.ds-avatars\`로 겹쳐 놓고, 남은 수는 회색 아바타 "+N"으로 보여 줍니다.
` },
  { name: "Alert", group: "Feedback", height: 440,
    body: `<div class="pv col" style="gap:12px">
  <div class="ds-row" style="--ds-gap:6px">
    <button class="ds-btn ds-btn--sm ds-btn--secondary" data-add="success">${icon("check-circle")}성공 추가</button>
    <button class="ds-btn ds-btn--sm ds-btn--secondary" data-add="info">${icon("info")}안내</button>
    <button class="ds-btn ds-btn--sm ds-btn--secondary" data-add="warn">${icon("alert-triangle")}주의</button>
    <button class="ds-btn ds-btn--sm ds-btn--secondary" data-add="danger">${icon("x-circle")}오류</button>
  </div>
  <div class="ds-stack" id="alerts" style="--ds-gap:10px">
    <div class="ds-alert ds-alert--success" role="status"><strong>배포를 마쳤어요</strong><span>새 버전이 모든 리전에 적용되었습니다.</span><button class="ds-alert-close" data-ds-dismiss aria-label="닫기"></button></div>
    <div class="ds-alert" role="status"><strong>점검 예정</strong><span>12월 20일 오전 2시에 10분간 점검합니다.</span><button class="ds-alert-close" data-ds-dismiss aria-label="닫기"></button></div>
    <div class="ds-alert ds-alert--warn" role="status"><strong>사용량 80% 도달</strong><span>요금제를 올리거나 사용량을 줄여 주세요.</span><button class="ds-alert-close" data-ds-dismiss aria-label="닫기"></button></div>
    <div class="ds-alert ds-alert--danger" role="alert"><strong>결제 실패</strong><span>카드 정보를 확인해 주세요.</span><button class="ds-alert-close" data-ds-dismiss aria-label="닫기"></button></div>
  </div>
</div>
<script>
  // Test bench: × closes (ds.dismiss slides the rest up); the buttons add one at the top.
  const copy = { success: ["배포를 마쳤어요", "새 버전이 모든 리전에 적용되었습니다."], info: ["점검 예정", "12월 20일 오전 2시에 10분간 점검합니다."], warn: ["사용량 80% 도달", "요금제를 올리거나 사용량을 줄여 주세요."], danger: ["결제 실패", "카드 정보를 확인해 주세요."] };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-add]"); if (!b) return;
    const t = b.dataset.add, box = document.getElementById("alerts"), el = document.createElement("div");
    el.className = "ds-alert" + (t === "info" ? "" : " ds-alert--" + t);
    el.setAttribute("role", t === "danger" ? "alert" : "status");
    el.innerHTML = "<strong>" + copy[t][0] + "</strong><span>" + copy[t][1] + "</span><button class=\\"ds-alert-close\\" data-ds-dismiss aria-label=\\"닫기\\"></button>";
    window.ds.insert(el, box);
  });
</script>`,
    readme: `# Alert

화면에 머무는 안내 문구입니다. 잠깐 보였다 사라지는 알림은 Toast를 씁니다.

- \`<div class="ds-alert ds-alert--success"><strong>제목</strong><span>설명</span></div>\`.
- 종류: 기본(info) 안내, \`--success\` 완료, \`--warn\` 주의, \`--danger\` 오류. 바탕은 \`*-soft\`, 글자는 \`*-ink\`입니다.
- 제목은 무슨 일인지, 설명은 사용자가 할 일을 씁니다.
- 종류마다 상태 아이콘(info, check-circle, alert-triangle, x-circle)이 앞에 붙습니다. CSS 마스크라서 HTML에 넣지 않아도 됩니다.
- 닫을 수 있게 하려면 \`<button class="ds-alert-close" data-ds-dismiss aria-label="닫기">\`를 넣습니다(\`ds.js\` 필요). 닫힌 알림은 흐려진 뒤 빠지고, 아래 알림이 빈자리로 미끄러져 올라옵니다. 코드로는 \`ds.dismiss(el)\`.
- 새 알림은 \`ds.insert(el, list)\`로 넣습니다. 아래 알림들이 먼저 미끄러져 내려가 자리를 만들고(440ms), 새 알림은 그 밑에서 살짝 작은 크기로부터 천천히 나타납니다.
- 오류는 \`role="alert"\`(바로 읽힘), 나머지는 \`role="status"\`.
` },
  { name: "Progress", group: "Feedback", height: 130,
    body: `<div class="pv col" style="gap:16px">
  <div class="ds-progress" role="progressbar" aria-valuenow="64" aria-valuemin="0" aria-valuemax="100" aria-label="이번 달 사용량"><span style="--value:.64"></span></div>
  <div class="ds-progress ds-progress--indeterminate" role="progressbar" aria-label="불러오는 중"><span></span></div>
  <div class="ds-row"><span class="ds-spinner" style="color:var(--ds-accent)" role="status" aria-label="불러오는 중"></span><span class="ds-muted ds-small">스피너</span></div>
</div>`,
    readme: `# Progress

얼마나 진행됐는지, 또는 기다리는 중임을 보여 줍니다.

- 진행률: \`<div class="ds-progress" role="progressbar" aria-valuenow="64"><span style="--value:.64"></span></div>\`. 값은 0–1입니다. 막대는 \`translateX\`로 움직여 둥근 끝이 찌그러지지 않습니다.
- 끝을 모를 때: \`.ds-progress--indeterminate\`.
- 짧은 대기(버튼 안, 작은 영역): \`.ds-spinner\`. 버튼은 Button의 \`aria-busy\`를 씁니다.
- 내용 모양을 미리 알면 Skeleton이 더 낫습니다.
` },
  { name: "Skeleton", group: "Feedback", height: 100,
    body: `<div class="pv" style="gap:16px;flex-wrap:nowrap">
  <span class="ds-skeleton" style="width:2.75rem;height:2.75rem;border-radius:50%;flex:none"></span>
  <span class="ds-stack" style="--ds-gap:8px;flex:1"><span class="ds-skeleton" style="width:55%"></span><span class="ds-skeleton" style="width:85%"></span></span>
</div>`,
    readme: `# Skeleton

내용이 들어올 자리를 미리 보여 주는 회색 틀입니다.

- \`<span class="ds-skeleton" style="width:60%"></span>\`. 실제 내용과 같은 크기로 둬서, 내용이 들어와도 화면이 흔들리지 않게 합니다(CLS 0).
- 반짝임은 가상 요소의 \`translateX\`입니다. "동작 줄이기"를 켜면 멈춥니다.
- 1초 안에 끝나는 로딩에는 쓰지 않습니다. 깜빡임만 늘어납니다.
` },
  { name: "Tooltip", group: "Feedback", height: 120,
    body: `<div class="pv" style="padding-top:52px">
  <button class="ds-btn ds-btn--secondary ds-btn--icon" aria-label="복사" data-ds-tip="복사">${icon("copy")}</button>
  <button class="ds-btn ds-btn--secondary ds-btn--icon" aria-label="공유" data-ds-tip="공유">${icon("share")}</button>
  <button class="ds-btn ds-btn--secondary ds-btn--icon" aria-label="새 창에서 열기" data-ds-tip="새 창에서 열기">${icon("external")}</button>
  <span class="ds-muted ds-small">마우스를 올리거나 Tab으로 포커스하세요</span>
</div>`,
    readme: `# Tooltip

아이콘 버튼의 이름을 짧게 알려 주는 말풍선입니다.

- \`data-ds-tip="복사"\`를 붙이고, 같은 문구를 \`aria-label\`에도 넣습니다. 말풍선 글자는 화면 낭독기가 읽지 않습니다.
- 마우스를 올리거나 키보드로 포커스하면 250ms 뒤에 나타납니다.
- 휴대폰에는 마우스 올리기가 없습니다. 꼭 알아야 하는 정보는 툴팁에 넣지 않습니다.
` },
  { name: "Dialog", group: "Overlays", height: 340,
    body: `<div class="pv">
  <button class="ds-btn ds-btn--danger" commandfor="dlg" command="show-modal">${icon("trash")}프로젝트 삭제</button>
  <span class="ds-muted ds-small">눌러서 열어 보세요. 폭이 600px보다 좁으면 아래에서 올라옵니다.</span>
</div>
<dialog class="ds-dialog" id="dlg" closedby="any" aria-labelledby="dlg-t">
  <h2 id="dlg-t">프로젝트를 삭제할까요?</h2>
  <p>‘새싹 마켓’과 배포 기록이 모두 삭제됩니다. 되돌릴 수 없습니다.</p>
  <div class="ds-dialog-actions">
    <button class="ds-btn ds-btn--secondary" commandfor="dlg" command="close">취소</button>
    <button class="ds-btn ds-btn--danger" commandfor="dlg" command="close">삭제</button>
  </div>
</dialog>`,
    readme: `# Dialog

하던 일을 멈추고 확인받아야 할 때 띄우는 창입니다.

- 네이티브 \`<dialog class="ds-dialog" closedby="any">\`를 씁니다. 여는 버튼은 \`commandfor="id" command="show-modal"\`, 닫는 버튼은 \`command="close"\`입니다. 이 속성을 아직 지원하지 않는 브라우저는 \`ds.js\`가 대신 처리합니다.
- 포커스 가두기, Esc로 닫기, 바깥 누르기로 닫기는 브라우저가 해 줍니다.
- 열릴 때 opacity와 scale로 나타납니다(\`@starting-style\`). 폭이 600px보다 좁으면 아래에서 올라오는 바텀 시트가 되고, 버튼이 세로로 쌓입니다.
- 제목은 질문으로, 본문은 결과로 씁니다. 되돌릴 수 없으면 그렇게 적습니다. 오른쪽(휴대폰에서는 위) 버튼이 주 행동입니다.
` },
  { name: "Toast", group: "Feedback", height: 330,
    body: `<div class="pv">
  <button class="ds-btn ds-btn--primary" data-ds-toast="설정을 저장했어요" data-ds-tone="success">${icon("check")}저장</button>
  <button class="ds-btn ds-btn--secondary" data-ds-toast="링크를 복사했어요">${icon("copy")}링크 복사</button>
  <button class="ds-btn ds-btn--secondary" data-ds-toast="연결이 끊겼어요" data-ds-tone="danger">오류</button>
  <button class="ds-btn ds-btn--soft" id="burst">3개 연속</button>
  <span class="ds-muted ds-small" style="flex-basis:100%">여러 번 눌러 보세요. 새 토스트가 들어오면 떠 있던 것은 위로 밀려 올라갑니다.</span>
</div>
<script>
  document.getElementById("burst").addEventListener("click", () =>
    ["업로드를 시작했어요", "파일 3개를 올렸어요", "미리보기를 만들었어요"].forEach((m, i) =>
      setTimeout(() => window.ds.toast(m, { tone: i === 2 ? "success" : "neutral" }), i * 350)));
</script>`,
    readme: `# Toast

방금 한 일의 결과를 잠깐 알려 주는 알림입니다. 3.2초 뒤에 사라지고, 누르면 바로 닫힙니다.

- 토스트에는 선택 스크립트가 필요합니다. 저장 성공을 확인한 뒤 \`ds.toast("저장했어요", { tone: "success" })\`를 호출합니다. 버튼을 누르는 즉시 안내하려면 \`data-ds-toast="문구"\`를 지정합니다.
- 데스크톱은 오른쪽 아래, 휴대폰은 아래쪽 전체 폭에 쌓입니다. 열린 대화상자 위에도 보입니다(popover 최상위 레이어).
- 새 토스트는 오른쪽(휴대폰은 아래)에서 미끄러져 들어오고, 이미 떠 있던 토스트는 FLIP 방식(\`transform\`만 사용)으로 위로 밀려 올라갑니다. 최대 4개이고, 넘치면 가장 오래된 것이 먼저 나갑니다.
- 반전 면(\`ds-inverse\`)에 상태 아이콘이 붙습니다: 성공 check-circle, 오류 x-circle, 기본 info.
- 화면 낭독기가 읽도록 \`role="status"\`, \`aria-live="polite"\` 영역에 넣습니다.
- 사용자가 꼭 처리해야 하는 오류는 토스트로 끝내지 않습니다. Alert나 입력창 오류로 남깁니다.
` },
];
for (const c of comps) {
  put(`components/${c.name}/preview.html`, `<!-- @dsCard group="${c.group}" height=${c.height} -->\n` + doc(`${c.name} — preview`, c.body));
  put(`components/${c.name}/README.md`, c.readme);
}

// ── cover ────────────────────────────────────────────────
put("components/Cover/preview.html", `<!-- @dsCard height=288 -->
<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>${NAME}</title>
<style>
  html, body { margin:0; height:100%; }
  body { background:var(--ds-bg); color:var(--ds-ink); font-family:var(--ds-font); overflow:hidden; }
  .cover { position:relative; width:960px; height:288px; overflow:hidden; }
  .art { position:absolute; top:0; left:480px; width:480px; height:288px; overflow:hidden; }
  .art svg { display:block; width:480px; height:288px; }
  .a { fill:var(--ds-accent); }
  .k { fill:var(--ds-ink); }
  .i { fill:var(--ds-accent-soft); }
  .s { fill:var(--ds-surface-2); }
  .off { fill:var(--ds-border-strong); }
  .t { fill:var(--ds-bg); }
  .xl { rx:var(--ds-radius-xl); }
  .lg { rx:var(--ds-radius-lg); }
  .words { position:absolute; left:40px; bottom:36px; max-width:440px; }
  .name { margin:0; font-size:68px; line-height:.95; font-weight:700; letter-spacing:-.035em; color:var(--ds-ink); white-space:nowrap; }
  .tag { margin:12px 0 0 2px; font-size:14px; line-height:20px; color:var(--ds-ink-2); }
</style>
</head>
<body>
<div class="cover">
<div class="art" aria-hidden="true">
<svg viewBox="0 0 480 288" width="480" height="288">
<!--
  blocks      ds-accent 192x192 bled off the top (the identity, largest) · ds-ink 240x136 bled off the right · ds-surface-2 pill 432x80 along the bottom · ds-accent-soft disc r40 on the ink block (light on dark in both themes) — about a third of 960x288
  arrangement one big accent tile with a dark satellite to its right, a long pill under both; gutters ds-space-4 (16)
  pattern     pills and discs, from "넉넉한 둥근 모서리 + 스위치는 spring으로 움직인다": six switch pills (48x28, rx 14) on the long pill, on/off alternating like a row of settings
  scales      sides in ds-space-4 multiples; corners ds-radius-xl (28) and ds-radius-lg (20); pills rx = half their height (ds-radius-full)
-->
<rect class="a xl" x="32" y="-28" width="192" height="192" rx="28"/>
<rect class="k lg" x="240" y="24" width="256" height="140" rx="20"/>
<circle class="i" cx="400" cy="94" r="40"/>
<rect class="s" x="32" y="180" width="464" height="80" rx="40"/>
<rect class="a" x="64" y="206" width="48" height="28" rx="14"/><circle class="t" cx="98" cy="220" r="10"/>
<rect class="off" x="128" y="206" width="48" height="28" rx="14"/><circle class="t" cx="142" cy="220" r="10"/>
<rect class="a" x="192" y="206" width="48" height="28" rx="14"/><circle class="t" cx="226" cy="220" r="10"/>
<rect class="a" x="256" y="206" width="48" height="28" rx="14"/><circle class="t" cx="290" cy="220" r="10"/>
<rect class="off" x="320" y="206" width="48" height="28" rx="14"/><circle class="t" cx="334" cy="220" r="10"/>
<rect class="a" x="384" y="206" width="48" height="28" rx="14"/><circle class="t" cx="418" cy="220" r="10"/>
</svg>
</div>
<div class="words">
<h1 class="name">${NAME}</h1>
<p class="tag">깔끔하고 빠른 웹을 위한 따뜻한 디자인 시스템</p>
</div>
</div>
</body>
</html>
`);

// ── write ────────────────────────────────────────────────
rmSync(OUT, { recursive: true, force: true });
for (const [p, s] of Object.entries(files)) {
  const f = join(OUT, p);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, s);
}
console.log(Object.keys(files).length + " files →", OUT);
console.log(Object.keys(files).join("\n"));
