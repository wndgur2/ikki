# Accordion

자주 묻는 질문처럼 접어 둘 수 있는 내용입니다.

- `<details class="ds-acc"><summary>질문</summary><p>답</p></details>`, 여러 개는 `.ds-acc-group`으로 감쌉니다.
- 화살표는 `rotate`로 돌고, 내용은 opacity와 translateY로 나타납니다. 높이는 애니메이션하지 않습니다.
- 한 번에 하나만 열려야 하면 같은 `name` 속성을 줍니다(`<details name="faq">`).
