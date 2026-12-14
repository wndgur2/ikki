# Dialog

하던 일을 멈추고 확인받아야 할 때 띄우는 창입니다.

- 네이티브 `<dialog class="ds-dialog" closedby="any">`를 씁니다. 여는 버튼은 `commandfor="id" command="show-modal"`, 닫는 버튼은 `command="close"`입니다. 이 속성을 아직 지원하지 않는 브라우저는 `ds.js`가 대신 처리합니다.
- 포커스 가두기, Esc로 닫기, 바깥 누르기로 닫기는 브라우저가 해 줍니다.
- 열릴 때 opacity와 scale로 나타납니다(`@starting-style`). 폭이 600px보다 좁으면 아래에서 올라오는 바텀 시트가 되고, 버튼이 세로로 쌓입니다.
- 제목은 질문으로, 본문은 결과로 씁니다. 되돌릴 수 없으면 그렇게 적습니다. 오른쪽(휴대폰에서는 위) 버튼이 주 행동입니다.
