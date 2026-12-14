# TextField

글자를 입력받는 입력창, 선택 상자, 여러 줄 입력입니다.

- 구조: `.ds-field` 안에 `.ds-label`, 컨트롤(`.ds-input`, `.ds-select`, `.ds-textarea`), `.ds-hint`.
- 레이블은 항상 보이게 둡니다. placeholder는 예시일 뿐 레이블을 대신하지 않습니다.
- 글자 크기는 16px 아래로 내리지 않습니다. iOS가 입력할 때 화면을 확대하기 때문입니다.
- 오류는 HTML 검증(`required`, `type="email"`, `pattern`)과 `:user-invalid`로 표시합니다. 사용자가 입력을 마친 뒤에만 빨갛게 바뀌고, `.ds-hint`도 `ds-danger-ink`로 바뀝니다. JS가 필요 없습니다.
- 포커스되면 테두리가 `ds-accent`로 바뀌고, 옅은 녹색 링이 6px 바깥에서 테두리로 좁혀 들어옵니다(`outline`만 바뀌어 레이아웃은 그대로).
- 앞에 아이콘이 필요하면 `<span class="ds-input-icon"><svg class="ds-icon">…</svg><input class="ds-input"></span>`로 감쌉니다. 아이콘 색은 `ds-ink-3`입니다.
