# 이끼 (Moss) 디자인 시스템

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
| `scripts/measure.mjs` | 성능 측정 |
| `docs/perf.md` | 최근 측정 결과 |

## 빌드와 측정

```bash
npm install
npm run build      # Lightning CSS(Rust)로 묶고 압축
npm run pages      # 홈·문서·예시·레이아웃 시안 HTML 생성
npm run measure    # 저장소 루트를 http://localhost:4173/ 에 띄운 상태에서 실행 (문서 페이지와 홈을 잰다)
```

## 규칙

- 애니메이션은 `transform`과 `opacity`만 씁니다. 그림자나 배경색이 바뀌어야 하면, 미리 그려 둔 가상 요소의 투명도를 바꿉니다.
- 웹폰트는 내려받지 않습니다. 기기에 있는 글꼴을 씁니다(Pretendard가 설치돼 있으면 Pretendard).
- 기본 컴포넌트는 JS 없이 동작해야 합니다.
- `prefers-reduced-motion`을 켜면 전환이 즉시 끝납니다.
- 화면 문구는 `t(한국어, English)`로 두 언어를 함께 쓰고, 각 언어로 자연스럽게 씁니다(직역하지 않기). 한국어는 루트, 영어는 `/en/` 아래에 생성됩니다.
