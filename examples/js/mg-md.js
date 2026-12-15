// Ripple Notes: the small Markdown subset notes are written in. Shared by the app and the shared-note page.
// Headings (#, ##, ###), lists (-, 1.), to-dos (- [ ] / - [x]), quotes (>), **bold**, `code` and #tags.
(() => {
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const TAG = /(^|[\s(])#([\p{L}\p{N}_-]{1,30})/gu;
  const inline = (s) => esc(s)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(TAG, '$1<button type="button" class="mg-tag" data-tag="$2">#$2</button>');
  const slug = (s, i) => "h-" + i + "-" + s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 40);

  // returns { html, heads: [{ id, text, level }] }; to-do checkboxes carry the source line they toggle
  const render = (src, { readonly = false } = {}) => {
    const lines = src.replace(/\r/g, "").split("\n"), out = [], heads = [];
    let list = null, para = [];
    const flushPara = () => { if (para.length) { out.push(`<p>${para.map(inline).join("<br>")}</p>`); para = []; } };
    const close = () => { if (list) { out.push(`</${list}>`); list = null; } };
    const open = (kind) => { if (list !== kind) { close(); out.push(kind === "ul.todo" ? '<ul class="mg-todo">' : `<${kind}>`); list = kind; } };
    lines.forEach((line, i) => {
      let m;
      if (!line.trim()) { flushPara(); close(); return; }
      if ((m = /^(#{1,3})\s+(.+)$/.exec(line))) {
        flushPara(); close();
        const level = m[1].length + 1, id = slug(m[2], heads.length);
        heads.push({ id, text: m[2], level });
        out.push(`<h${level} id="${id}">${inline(m[2])}</h${level}>`);
      } else if ((m = /^\s*[-*]\s+\[( |x|X)\]\s*(.*)$/.exec(line))) {
        flushPara(); open("ul.todo");
        const done = m[1] !== " ";
        out.push(`<li class="${done ? "is-done" : ""}"><label class="ds-check"><input type="checkbox" data-line="${i}"${done ? " checked" : ""}${readonly ? " disabled" : ""}><span>${inline(m[2])}</span></label></li>`);
      } else if ((m = /^\s*[-*]\s+(.*)$/.exec(line))) { flushPara(); open("ul"); out.push(`<li>${inline(m[1])}</li>`); }
      else if ((m = /^\s*\d+[.)]\s+(.*)$/.exec(line))) { flushPara(); open("ol"); out.push(`<li>${inline(m[1])}</li>`); }
      else if ((m = /^>\s?(.*)$/.exec(line))) { flushPara(); close(); out.push(`<blockquote>${inline(m[1])}</blockquote>`); }
      else { close(); para.push(line); }
    });
    flushPara(); close();
    return { html: out.join("").replace(/<\/blockquote><blockquote>/g, "<br>"), heads };
  };
  const tags = (src) => [...new Set([...src.matchAll(TAG)].map((m) => m[2]))];
  const tasks = (src) => { const all = src.match(/^\s*[-*]\s+\[( |x|X)\]/gm) || []; return { all: all.length, done: all.filter((x) => !/\[ \]/.test(x)).length }; };
  // flip the to-do on one source line
  const toggle = (src, line) => src.split("\n").map((l, i) => (i === line ? l.replace(/\[( |x|X)\]/, (_, c) => (c === " " ? "[x]" : "[ ]")) : l)).join("\n");
  window.mgmd = { render, tags, tasks, toggle, esc };
})();
