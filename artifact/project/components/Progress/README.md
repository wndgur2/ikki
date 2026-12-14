# Progress

얼마나 진행됐는지, 또는 기다리는 중임을 보여 줍니다.

- 진행률: `<div class="ds-progress" role="progressbar" aria-valuenow="64"><span style="--value:.64"></span></div>`. 값은 0–1입니다. 막대는 `translateX`로 움직여 둥근 끝이 찌그러지지 않습니다.
- 끝을 모를 때: `.ds-progress--indeterminate`.
- 짧은 대기(버튼 안, 작은 영역): `.ds-spinner`. 버튼은 Button의 `aria-busy`를 씁니다.
- 내용 모양을 미리 알면 Skeleton이 더 낫습니다.
