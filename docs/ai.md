# AI로 이끼를 사용해 웹 제품 만들기

사용자는 만들 제품과 필요한 일을 설명하고 “이끼로 만들어줘”라고만 해도 된다. 이 문서는 이끼를 사용할 수 있는 AI 에이전트가 나머지 디자인 결정을 내릴 때 참고한다.

> 독립 서점에서 책을 검색하고 지점별 재고를 확인하는 화면을 이끼로 만들어줘.

이 요청이라면 검색을 바로 시작할 수 있게 한다. 목록에는 표지와 제목·저자를, 책을 고른 뒤에는 지점과 재고를 같은 순서로 정렬한다. 품절 지점도 읽을 수 있는 글자로 표시한다. 검색 결과가 없을 때는 조건을 지우거나 범위를 넓힐 수 있게 한다. 서점 소개나 가입 유도는 요청된 작업에 필요하지 않다.

## 첫 화면을 정할 때

1. 사용자의 첫 행동과 완료의 증거를 한 문장으로 정한다. 기존 제품이면 그 제품의 용어와 브랜드를 따른다. 별도 지시가 없어도 정보 위계, 배치, 간격, 색을 스스로 결정한다.
2. 중심이 되는 콘텐츠를 먼저 배치한다. 상품 비교는 반복되는 행이나 그리드, 공간 탐색은 큰 이미지와 일정, 글쓰기는 방해가 적은 본문 영역이 출발점이다. 모든 정보에 같은 크기의 카드를 씌우지 않는다.
3. 가장 중요한 행동 하나를 강조한다. 보조 행동은 시각적으로 낮추고, 선택·저장·실패 후 무엇이 달라졌는지 그 자리에서 보여 준다. 긴 설명과 모바일에서만 가려지는 안내에 의존하지 않는다.
4. [기본 토큰](../src/tokens.css)과 아래 부품을 조합한다. 코어에 없는 업무 동작은 제품 코드에 둔다. 예를 들어 재고 조회는 제품이 담당하고, 결과의 상태 표시는 이끼의 배지를 쓴다.

## 부품 선택

| 필요한 동작 | 선택과 주의점 |
| --- | --- |
| 실행하거나 이동 | [Button](../artifact/project/components/Button/README.md)의 스타일을 쓴다. 동작은 `button`, 주소 이동은 `a`로 만든다. 아이콘만 있는 버튼은 [Icon](../artifact/project/components/Icon/README.md)에 더해 버튼에 접근 가능한 이름을 준다. |
| 입력과 선택 | [TextField](../artifact/project/components/TextField/README.md)에 보이는 레이블과 필요한 힌트를 둔다. 여러 값을 고르거나 제출하는 폼은 [Checkbox](../artifact/project/components/Checkbox/README.md), 즉시 반영하는 켜기·끄기 설정은 [Switch](../artifact/project/components/Switch/README.md)를 쓴다. |
| 보기 전환과 펼치기 | 짧은 선택지 2–5개는 [SegmentedControl](../artifact/project/components/SegmentedControl/README.md), 같은 자리의 패널 이동은 [Tabs](../artifact/project/components/Tabs/README.md), 독립적으로 펼칠 내용은 [Accordion](../artifact/project/components/Accordion/README.md)을 쓴다. 탭 중첩은 피한다. |
| 대상을 묶고 상태 표시 | [Card](../artifact/project/components/Card/README.md) 안에 여러 동작이 있으면 카드 전체를 링크로 만들지 않는다. [Avatar](../artifact/project/components/Avatar/README.md)는 사람, [Badge](../artifact/project/components/Badge/README.md)는 상태를 식별하는 데 쓴다. |
| 대기 | 완료율을 알면 [Progress](../artifact/project/components/Progress/README.md), 내용의 모양을 알고 대기가 길어지면 [Skeleton](../artifact/project/components/Skeleton/README.md)을 쓴다. 제출 중에는 중복 실행도 막는다. |
| 피드백과 복구 | 짧은 성공 안내는 [Toast](../artifact/project/components/Toast/README.md), 해결해야 하는 오류는 [Alert](../artifact/project/components/Alert/README.md)나 필드 옆에 남긴다. [Tooltip](../artifact/project/components/Tooltip/README.md)에 필수 정보를 숨기지 않는다. |
| 중요한 결정 | [Dialog](../artifact/project/components/Dialog/README.md)에 대상과 결과를 적는다. 되돌릴 수 없는 일은 명시하고 실행 직전에도 대상이 같은지 확인한다. |

## 연결과 조합 예시

[배포 파일](../dist/)에서 `ds.min.css`를 제품의 정적 경로로 복사한다. 토스트, 알림 추가·닫기, 대화상자 폴백, 테마 저장이 필요하면 `ds.js`도 복사해 `defer`로 한 번 로드한다. 기본 스타일은 페이지 전체에 적용되므로 기존 화면의 본문과 제목도 함께 확인한다.

다음은 서점 검색 폼이다. 경로는 예시이며 `/books`의 검색 결과와 재고 처리는 제품이 제공한다.

```html
<link rel="stylesheet" href="/assets/ikki/ds.min.css">
<main class="ds-container ds-stack bookstore">
  <h1 class="ds-h1">지점별 재고 찾기</h1>
  <form class="ds-stack" role="search" action="/books" method="get">
    <div class="ds-field">
      <label class="ds-label" for="book-query">책 제목 또는 저자</label>
      <input class="ds-input" id="book-query" name="q" type="search" required>
    </div>
    <div class="ds-row">
      <button class="ds-btn ds-btn--primary" type="submit">재고 검색</button>
    </div>
  </form>
</main>
```

제품 스타일은 별도 CSS에 둔다. 아래처럼 좁은 영역에서는 검색에 집중하고, 결과 비교가 필요한 다음 화면에서는 더 넓은 그리드를 선택할 수 있다.

```css
.bookstore {
  max-width: 36rem;
  padding-block: var(--ds-space-8);
  --ds-gap: var(--ds-space-6);
}
```

- 세로 흐름은 `.ds-stack`, 줄바꿈 가능한 묶음은 `.ds-row`, 반복되는 항목은 `.ds-grid`로 시작한다. [기본 레이아웃](../src/base.css)과 [실제 클래스](../src/components.css)를 확인하고, 공개 변수 `--ds-*`를 사용한다. 내부 변수 `--_*`에 의존하지 않는다.
- 브랜드별로 제목 크기, 시스템 서체, 여백, 문장의 리듬과 일러스트를 선택한다. 강조색을 바꾸면 `--ds-accent`, `--ds-accent-hover`, `--ds-on-accent`, `--ds-accent-soft`, `--ds-accent-ink`, `--ds-focus`를 라이트·다크 한 쌍씩 검토한다. 위험·주의·성공의 뜻은 유지한다.
- 모바일에서는 누르는 영역을 44px 이상, 입력 글자를 16px 이상으로 둔다. 키보드 포커스, 긴 문구, 색 대비, 동작 줄이기를 확인한다. [코어 기준](intent/design-system.md)을 지키고 추가 CSS·JS와 이미지까지 포함한 실제 화면의 성능을 따로 확인한다.

## 날짜 범위 선택

기간을 고르는 화면에만 코어 CSS 다음으로 [ds-date-range.min.css](../dist/ds-date-range.min.css)를 불러온다. [날짜 스타일](../src/date-range.css)은 필드와 달력의 모양을 맡는다. 제품은 실제 날짜 생성, 선택 규칙, 저장과 공유를 맡는다.

```html
<div class="ds-date-fields">
  <button type="button" aria-controls="period">시작일 <b>1월 11일</b></button>
  <button type="button" aria-controls="period">종료일 <b>1월 13일</b></button>
</div>
<div class="ds-date-grid" id="period" role="group" aria-label="1월 둘째 주">
  <button type="button" aria-pressed="false">10</button>
  <button type="button" aria-pressed="true" data-range="start">11</button>
  <button type="button" aria-pressed="false" data-range="middle">12</button>
  <button type="button" aria-pressed="true" data-range="end">13</button>
  <button type="button" aria-pressed="false">14</button>
  <button type="button" aria-pressed="false">15</button>
  <button type="button" aria-pressed="false">16</button>
</div>
```

- 날짜를 7열로 배치한다. 월초 빈 요일은 빈 `span`으로 채운다. 실제 버튼의 접근 가능한 이름에는 날짜와 선택 상태를 포함한다.
- 다음에 입력할 필드에만 `aria-current="step"`을 준다. 시작일만 고르면 `data-range="single"`로 두고, 미리 볼 날짜에는 `data-preview`를 붙인다. 범위가 확정되면 위 예시처럼 시작·중간·끝을 구분한다.
- 날짜를 다시 그릴 때 키보드 포커스를 유지한다. 선택을 바꿀 때마다 공유 URL과 동작 가능한 링크도 갱신하고 미완성 상태에서 이전 결과를 표시하지 않는다.

## 검증 과제

**문서의 효과를 확인하는 방법** · 이끼의 파일과 이 가이드를 읽을 수 있는 새 세션에 아래 요청을 하나씩 준다. 기존 예시나 원하는 배치·색을 별도로 제시하지 않는다.

- “동네 영화관의 오늘 상영작을 둘러보고 관람 시간을 고르는 화면을 이끼로 만들어줘.”
- “물류 담당자가 배송 지연 건을 찾아 담당자를 배정하는 화면을 이끼로 만들어줘.”

| 확인할 것 | 통과 판단 |
| --- | --- |
| 자율성 | 사람이 디자인을 다시 지시하지 않아도 실제로 있는 부품을 선택하고 필요한 전용 동작을 구분한다. |
| 브랜드와 위계 | 색을 가려도 영화관의 탐색 화면과 물류 담당자의 업무 화면이 배치·밀도·글자 위계에서 구별된다. |
| 완결성 | 탐색부터 관람 시간 선택 또는 담당자 배정 결과까지 이어진다. 빈 결과, 대기, 오류, 재시도 후에도 선택과 맥락이 유지된다. |
| 품질 | 좁고 넓은 화면, 두 테마, 키보드와 동작 줄이기에서 직접 확인한다. 성능은 측정 환경과 결과로 판단한다. |

추가로 사람이 알려줘야 했던 디자인 결정, 가장 먼저 막힌 단계, 측정하지 못한 조건을 기록한다. 자동 검사만으로 AI 활용성이나 상용 수준의 마감을 판정하지 않는다.
