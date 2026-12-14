# 디자인 시스템 (v0.1 시안)

깔끔한 톤, 둥근 모서리, 녹색 강조색, 부드러운 모션을 가진 웹 디자인 시스템입니다. 모바일과 데스크톱 모두 지원합니다.
목표와 범위는 [docs/intent/design-system.md](docs/intent/design-system.md)에 있습니다.

## 쓰는 법

```html
<link rel="stylesheet" href="dist/ds.min.css">
<script src="dist/ds.js" defer></script> <!-- 선택: 대화상자 폴백, 토스트, 테마 저장 -->
```

- 모든 스타일은 `@layer ds.*` 안에 있습니다. 그래서 프로젝트 CSS가 `!important` 없이 덮어씁니다.
- 토큰은 `--ds-*` CSS 변수입니다. 라이트/다크는 `light-dark()`로 한 줄에 정의합니다. `<html data-theme="dark">`로 테마를 고정할 수 있습니다.
- 컴포넌트 예시는 `index.html`(레퍼런스 페이지)에 있습니다.

## 파일

| 경로 | 내용 |
|---|---|
| `src/tokens.css` | 색, 타이포, 간격, 라운드, 그림자, 모션 토큰 |
| `src/base.css` | 리셋, 기본 요소, 레이아웃 유틸리티 |
| `src/components.css` | 버튼, 입력, 체크·라디오·스위치, 탭, 아코디언, 카드, 배지, 아바타, 알림, 진행, 스켈레톤, 툴팁, 대화상자, 토스트 |
| `src/ds.js` | 선택 JS (약 1KB) |
| `dist/` | 빌드 결과 |
| `scripts/measure.mjs` | 성능 측정 |
| `docs/perf.md` | 최근 측정 결과 |

## 빌드와 측정

```bash
npm install
npm run build      # Lightning CSS(Rust)로 묶고 압축
npm run measure    # 레퍼런스 페이지를 http://localhost:4173/ 에 띄운 상태에서 실행
```

## 규칙

- 애니메이션은 `transform`과 `opacity`만 씁니다. 그림자나 배경색이 바뀌어야 하면, 미리 그려 둔 가상 요소의 투명도를 바꿉니다.
- 웹폰트는 내려받지 않습니다. 기기에 있는 글꼴을 씁니다(Pretendard가 설치돼 있으면 Pretendard).
- 기본 컴포넌트는 JS 없이 동작해야 합니다.
- `prefers-reduced-motion`을 켜면 전환이 즉시 끝납니다.
