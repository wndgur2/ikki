# 이끼 (Ikki) 디자인 시스템

이끼는 AI 코딩 에이전트와 개발자·디자이너가 함께 쓰는 공개 웹 디자인 시스템입니다. 제품을 설명하고 **“이끼로 만들어줘”**라고 요청하면, AI가 화면 구성부터 부품 선택까지 맡을 수 있도록 디자인 원칙과 HTML·CSS를 함께 제공합니다.

[사이트](https://design-system-lime-zeta.vercel.app/) · [English](https://design-system-lime-zeta.vercel.app/en/) · [컴포넌트 문서](https://design-system-lime-zeta.vercel.app/docs/) · [예시 사이트](https://design-system-lime-zeta.vercel.app/examples/)

## AI와 시작하기

에이전트가 이 저장소와 [AI 활용 가이드](docs/ai.md)를 읽을 수 있게 하고, 만들 제품과 사용자가 할 일을 알려 주세요.

> 동네 서점에서 책을 검색하고 지점별 재고를 확인하는 화면을 이끼로 만들어줘.

따뜻한 종이색과 이끼색, 둥근 모서리는 기본 테마입니다. 제품마다 배치, 정보 밀도, 타이포그래피, 색과 말투를 다르게 설계할 수 있습니다. 깔끔한 마감, 예측 가능한 조작과 빠른 반응은 공통으로 지킵니다.

예시 세 곳은 같은 기본 부품을 조합한 결과입니다. 새싹의 주문 처리, 노을의 예약 가능일과 요금 계산, 물결의 노트 편집기는 각각 별도로 구현한 데모입니다.

[제품 의도](docs/intent/product.md) · [코어 품질 기준](docs/intent/design-system.md) · [예시의 범위와 완료 기준](docs/intent/example-sites.md) · [저장소 작업 지침](AGENTS.md)

## 쓰는 법

저장소 루트에서 아래 경로를 쓸 수 있습니다. 다른 프로젝트에서는 [배포 파일](dist/)을 복사하고 경로를 맞춰 주세요.

```html
<link rel="stylesheet" href="dist/ds.min.css">
<script src="dist/ds.js" defer></script> <!-- 대화상자 폴백, 토스트, 알림 추가·닫기, 테마 저장에만 필요 -->
```

- 모든 스타일은 `@layer ds.*` 안에 있습니다. 그래서 프로젝트 CSS가 `!important` 없이 덮어씁니다.
- 토큰은 `--ds-*` CSS 변수입니다. 라이트/다크는 `light-dark()`로 한 줄에 정의합니다. `<html data-theme="dark">`로 테마를 고정할 수 있습니다.
- [디자인 지침](artifact/project/README.md)과 [각 컴포넌트의 예제](artifact/project/components/)에서 조합 방법을 확인할 수 있습니다.
- 날짜 범위를 선택하는 화면은 코어 다음에 [선택형 날짜 범위 스타일](dist/ds-date-range.min.css)을 추가합니다. [사용 예시](docs/ai.md#날짜-범위-선택)에서 선택과 포커스 표시 방법을 확인할 수 있습니다.

## 파일

| 경로 | 내용 |
|---|---|
| `src/tokens.css` | 색, 타이포, 간격, 라운드, 그림자, 모션 토큰 |
| `src/base.css` | 리셋, 기본 요소, 레이아웃 유틸리티 |
| `src/components.css` | 버튼, 입력, 체크·라디오·스위치, 탭, 아코디언, 카드, 배지, 아바타, 알림, 진행, 스켈레톤, 툴팁, 대화상자, 토스트 |
| `src/date-range.css` | 선택형 날짜 범위 표시와 시작·종료 필드. 코어 CSS와 별도 빌드 |
| `src/ds.js` | 선택 기능을 제공하는 JS |
| `dist/` | 빌드 결과 |
| `scripts/build-site.mjs` | 홈(`/`)과 문서(`/docs/`)를 한국어·영어로 생성 |
| `scripts/build-examples.mjs` | 예시 사이트(`/examples/**`)를 한국어·영어로 생성 |
| `scripts/build-artifact.mjs` | `artifact/project/`의 디자인 지침, 토큰, 부품별 README와 미리보기 생성 |
| `scripts/i18n.mjs` | 언어별 경로, 공통 머리글·바닥글 |
| `site/` | 사이트 공통 CSS·JS (언어 전환, 테마, 브랜드 색) |
| `scripts/asset.mjs` | CSS·JS 주소에 내용 해시(`?v=`)를 붙이고, 미리 불러오기 규칙을 만듦 |
| `scripts/measure.mjs` | 성능 측정 |
| `scripts/measure-nav.mjs` | 링크를 누른 뒤 다음 페이지가 보이기까지 걸린 시간 측정 |
| `docs/perf.md` | 최근 측정 결과 |

## 빌드와 측정

```bash
npm ci
npm run build      # Lightning CSS(Rust)로 묶고 압축
npm run pages      # 홈·문서·예시·레이아웃 시안 HTML 생성
python3 scripts/serve.py  # vercel.json의 캐시 헤더를 적용해 측정
```

다른 터미널에서 다음 명령을 실행합니다. Chrome 실행 파일이 macOS 기본 경로와 다르면 `CHROME` 환경 변수로 경로를 지정합니다. 배포본 측정 시에는 `DS_URL`을 해당 주소로 바꿉니다.

```bash
export DS_URL=http://127.0.0.1:4173/
npm run measure
npm run measure:nav
node scripts/check-date-range.mjs  # 날짜 범위, 키보드, 예약 카드와 URL 상태
```

- [측정 기록](docs/perf.md)은 홈·문서의 모의 환경 결과입니다. `npm run measure`는 `docs/perf.json`과 `docs/perf.md`를 갱신합니다. 코어 CSS gzip 15KB 이하, 기본 동작의 JS 비의존성, 색 대비와 애니메이션 60fps를 확인합니다.
- `npm run measure:nav`에서 데스크톱 경로별 중앙값이 100ms 미만인지 확인합니다. 휴대폰 전환 시간은 별도로 보고합니다.

### 병합 전 검사

[`main` 대상 CI](.github/workflows/ci.yml)는 다음 검사를 독립적으로 실행합니다. 위의 서버를 실행한 뒤 `npm run check:검사명`으로 각각 재현할 수 있습니다.

| 검사 | 통과 기준 |
| --- | --- |
| `routing` | 데스크톱에서 클릭부터 다음 화면이 보일 때까지 경로별 5회 중앙값 100ms 미만 |
| `frames` | CPU 4배 감속 모바일 환경에서 60fps 목표. 시나리오별 5회 중앙값이 58fps 이상이고 p95 프레임 간격은 17ms 이하. CSS 크기, 색 대비, JS 없는 기본 동작도 검사 |
| `code` | JS·CSS·JSON 구문 검사, 페이지 로드 중 예외·콘솔 오류·HTTP 오류 검사. CI에서 라이브러리·페이지·artifact를 다시 생성해 커밋과 비교 |
| `design` | 320·390·768·1440px에서 가로 넘침, 빈 화면, 누락된 스타일과 이미지, 버튼 및 제목 넘침 검사. 날짜 선택과 카드 hover 동작도 검증 |
| `structure` | Git이 추적하는 UTF-8 텍스트 파일당 1,000줄 이하. 글자 수는 참고용으로 표시 |

## 페이지 이동

- 페이지마다 같은 사이트 링크의 HTML을 바로 미리 받아 두고(Chromium의 speculation rules), 포인터가 올라간 링크는 미리 렌더링해 둡니다. Safari·Firefox는 링크에 포인터나 손가락이 닿을 때 HTML을 받아 둡니다.
- CSS·JS 주소에는 내용 해시(`?v=`)가 붙고 1년 동안 캐시됩니다. 그래서 페이지를 옮겨도 다시 확인하는 요청이 없습니다. HTML은 60초 동안 캐시됩니다.
- 화면 밖 섹션은 `content-visibility: auto`로 두어, 첫 화면에 보이는 부분만 계산합니다.
- 일반 페이지 이동은 이전 화면을 캡처하지 않고 새 본문만 살짝 움직입니다. 뒤로 가면 반대 방향으로 움직입니다. 상품·숙소 사진에 `data-vt="그 페이지 경로"`를 달면 화면에 보이는 목록 사진이 상세 페이지 사진으로 이어집니다.
- 홈의 예시 사이트 카드는 어디를 눌러도 해당 사이트로 이동합니다. 페이지 간 View Transition을 지원하면 카드가 화면 전체로 확대되고 뒤로 가면 원래 자리로 돌아옵니다. 동작 줄이기를 켜거나 JS를 끄면 바로 이동합니다.
- 미리 렌더링된 페이지는 방문자가 누르기 전에 만들어집니다. 그래서 장바구니처럼 저장된 값을 읽는 스크립트는 `window.ex.ready()` 안에서 시작해, 실제로 보여질 때 값을 읽습니다.
- 한국어와 영어를 전환하면 같은 경로의 다른 언어 HTML에서 `<body>`를 가져와 바꾸고 주소를 갱신합니다. JS가 없으면 링크로 이동합니다. 전환과 뒤로 가기 후 스크롤 위치, 입력값, 선택과 장바구니가 유지되는지 확인합니다.
- 그래서 페이지 스크립트는 `site.mount((signal) => …)`(예시 사이트는 `window.ex.ready`)로 시작합니다. 언어를 바꾸면 같은 문서에서 다시 시작되므로, `document`·`window`에 다는 리스너와 타이머는 `signal`에 묶어 둡니다.

- 화면 문구는 `t(한국어, English)`로 두 언어를 함께 쓰고, 각 언어로 자연스럽게 씁니다(직역하지 않기). 한국어는 루트, 영어는 `/en/` 아래에 생성됩니다.
