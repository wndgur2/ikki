# Alert

화면에 머무는 안내 문구입니다. 잠깐 보였다 사라지는 알림은 Toast를 씁니다.

- `<div class="ds-alert ds-alert--success"><strong>제목</strong><span>설명</span></div>`.
- 종류: 기본(info) 안내, `--success` 완료, `--warn` 주의, `--danger` 오류. 바탕은 `*-soft`, 글자는 `*-ink`입니다.
- 제목은 무슨 일인지, 설명은 사용자가 할 일을 씁니다.
- 종류마다 상태 아이콘(info, check-circle, alert-triangle, x-circle)이 앞에 붙습니다. CSS 마스크라서 HTML에 넣지 않아도 됩니다.
- 닫을 수 있게 하려면 `<button class="ds-alert-close" data-ds-dismiss aria-label="닫기">`를 넣습니다(`ds.js` 필요). 닫힌 알림은 흐려진 뒤 빠지고, 아래 알림이 빈자리로 미끄러져 올라옵니다. 코드로는 `ds.dismiss(el)`.
- 새로 넣는 알림에 `.ds-enter`를 붙이면 아래에서 살짝 올라오며 나타납니다.
- 오류는 `role="alert"`(바로 읽힘), 나머지는 `role="status"`.
