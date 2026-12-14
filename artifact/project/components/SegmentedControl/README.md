# SegmentedControl

2–5개 중 하나를 고르는 짧은 선택지입니다. 보기 방식, 기간, 테마처럼 화면 내용을 바로 바꿀 때 씁니다.

- `.ds-seg` 안에 `<label><input type="radio" name="…"><span>문구</span></label>`를 둡니다. `role="radiogroup"`과 `aria-label`을 붙입니다.
- 항목 폭은 모두 같습니다. 선택 표시(`ds-raised` 면 + `ds-shadow-sm`)는 하나뿐이고, 고른 항목까지 `translateX`로 spring 곡선을 따라 미끄러집니다.
- 라디오 기반이라 화살표 키로 움직이고 JS가 필요 없습니다.
- 넘치면 가로로 스크롤됩니다. 항목이 5개를 넘으면 Select를 씁니다.
