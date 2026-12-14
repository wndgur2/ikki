# 이끼 (Ikki) 디자인 시스템

따뜻한 종이색 바탕에 이끼색 강조 하나, 부드러운 모션을 쓰는 웹 디자인 시스템이에요. 폰과 데스크톱에서 같은 코드로 동작해요.

- 사이트: https://design-system-lime-zeta.vercel.app (한국어) · /en/ (English)
- 문서: /docs/ · 예시 사이트: /examples/
목표와 범위는 [docs/intent/design-system.md](docs/intent/design-system.md)에 있습니다.

## 쓰는 법

```html
<link rel="stylesheet" href="dist/ds.min.css">
<script src="dist/ds.js" defer></script> <!-- 선택: 대화상자 폴백, 토스트, 테마 저장 -->
```

- 모든 스타일은 `@layer ds.*` 안에 있습니다. 그래서 프로젝트 CSS가 `!important` 없이 덮어씁니다.
- 토큰은 `--ds-*` CSS 변수입니다. 라이트/다크는 `light-dark()`로 한 줄에 정의합니다. `<html data-theme="dark">`로 테마를 고정할 수 있습니다.
- 컴포넌트 사용법과 미리보기는 문서 페이지(`/docs/`)에 있어요.

## 파일

| 경로 | 내용 |
|---|---|
| `src/tokens.css` | 색, 타이포, 간격, 라운드, 그림자, 모션 토큰 |
| `src/base.css` | 리셋, 기본 요소, 레이아웃 유틸리티 |
| `src/components.css` | 버튼, 입력, 체크·라디오·스위치, 탭, 아코디언, 카드, 배지, 아바타, 알림, 진행, 스켈레톤, 툴팁, 대화상자, 토스트 |
| `src/ds.js` | 선택 JS (약 1KB) |
| `dist/` | 빌드 결과 |
| `scripts/build-site.mjs` | 홈(`/`)과 문서(`/docs/`)를 한국어·영어로 생성 |
| `scripts/build-examples.mjs` | 예시 사이트(`/examples/**`)를 한국어·영어로 생성 |
| `scripts/i18n.mjs` | 언어별 경로, 공통 머리글·바닥글 |
| `site/` | 사이트 공통 CSS·JS (언어 전환, 테마, 브랜드 색) |
| `scripts/asset.mjs` | CSS·JS 주소에 내용 해시(`?v=`)를 붙이고, 미리 불러오기 규칙을 만듦 |
| `scripts/measure.mjs` | 성능 측정 |
| `scripts/measure-nav.mjs` | 링크를 누른 뒤 다음 페이지가 보이기까지 걸린 시간 측정 |
| `docs/perf.md` | 최근 측정 결과 |

## 빌드와 측정

```bash
npm install
npm run build      # Lightning CSS(Rust)로 묶고 압축
npm run pages      # 홈·문서·예시·레이아웃 시안 HTML 생성
npm run measure    # 저장소 루트를 http://localhost:4173/ 에 띄운 상태에서 실행 (문서 페이지와 홈을 잰다)
npm run measure:nav  # 페이지 이동 시간. DS_URL=https://design-system-lime-zeta.vercel.app/ 로 배포본도 잰다
```

## 페이지 이동

- 페이지마다 같은 사이트 링크의 HTML을 바로 미리 받아 두고(Chromium의 speculation rules), 포인터가 올라간 링크는 미리 렌더링해 둡니다. Safari·Firefox는 링크에 포인터나 손가락이 닿을 때 HTML을 받아 둡니다.
- CSS·JS 주소에는 내용 해시(`?v=`)가 붙고 1년 동안 캐시됩니다. 그래서 페이지를 옮겨도 다시 확인하는 요청이 없습니다. HTML은 60초 동안 캐시됩니다.
- 화면 밖 섹션은 `content-visibility: auto`로 두어, 첫 화면에 보이는 부분만 계산합니다.
- 이동할 때 머리글은 그대로 두고 본문만 살짝 밀리며 바뀝니다. 뒤로 가면 반대 방향으로 움직입니다. 상품·숙소 사진에 `data-vt="그 페이지 경로"`를 달면 목록의 사진이 상세 페이지 사진으로 이어집니다.
- 미리 렌더링된 페이지는 방문자가 누르기 전에 만들어집니다. 그래서 장바구니처럼 저장된 값을 읽는 스크립트는 `window.ex.ready()` 안에서 시작해, 실제로 보여질 때 값을 읽습니다.
- 한국어/English 전환은 페이지를 다시 불러오지 않습니다. 같은 경로의 다른 언어 HTML을 미리 받아 두었다가 `<body>`만 바꿉니다. 두 언어가 같은 템플릿이라 스크롤 위치, 입력값, 장바구니 같은 상태가 그대로 남고, 선택 표시(알약)가 새 언어로 미끄러집니다. 주소도 `/en/…`으로 바뀌고 뒤로 가기로 되돌아옵니다. JS가 없으면 그냥 링크로 이동합니다.
- 그래서 페이지 스크립트는 `site.mount((signal) => …)`(예시 사이트는 `window.ex.ready`)로 시작합니다. 언어를 바꾸면 같은 문서에서 다시 시작되므로, `document`·`window`에 다는 리스너와 타이머는 `signal`에 묶어 둡니다.

## 규칙

- 애니메이션은 `transform`과 `opacity`만 씁니다. 그림자나 배경색이 바뀌어야 하면, 미리 그려 둔 가상 요소의 투명도를 바꿉니다. 예외는 입력창 포커스 링 하나입니다. `<input>`에는 가상 요소를 둘 수 없어서 `outline`의 색과 간격을 바꾸는데, 외곽선은 레이아웃에 영향을 주지 않아 그 칸만 다시 칠합니다.
- 웹폰트는 내려받지 않습니다. 기기에 있는 글꼴을 씁니다(Pretendard가 설치돼 있으면 Pretendard).
- 기본 컴포넌트는 JS 없이 동작해야 합니다.
- `prefers-reduced-motion`을 켜면 전환이 즉시 끝납니다.
- 화면 문구는 `t(한국어, English)`로 두 언어를 함께 쓰고, 각 언어로 자연스럽게 씁니다(직역하지 않기). 한국어는 루트, 영어는 `/en/` 아래에 생성됩니다.
