import assert from "node:assert/strict";
import test from "node:test";
import MarkdownIt from "markdown-it";
import footnote from "markdown-it-footnote";
import { documentMarkdown } from "../src/document.js";

const md = new MarkdownIt().use(footnote);

function block(id, type, text, attrs = {}, parent = null, depth = 0) {
  return { id, type, text, attrs, parent, depth };
}

test("serializes a document snapshot without duplicating containers or publishing front matter", () => {
  const input = [
    block("meta", "meta_block", "title: 私有标题"),
    block("heading", "heading", "示例标题\n========", { level: 1 }),
    block("heading2", "heading", "## 小节", { level: 2 }),
    block("quote", "blockquote", ""),
    block("quote-content", "paragraph", "链接 [示例][ref] 和脚注[^1]。", {}, "quote", 1),
    block("fence", "fences", "console.log('```');\n  indented", { lang: "js" }),
    block("definition", "def_link", "[ref]: https://example.com"),
    block("footnote", "def_footnote", "[^1]: 脚注内容"),
  ];

  const output = md.render(documentMarkdown(input));
  assert.match(output, /<h1>示例标题<\/h1>/);
  assert.match(output, /<h2>小节<\/h2>/);
  assert.match(output, /<blockquote>/);
  assert.match(output, /<a href="https:\/\/example.com">示例<\/a>/);
  assert.match(output, /<code class="language-js">console\.log/);
  assert.match(output, /脚注内容/);
  assert.doesNotMatch(output, /私有标题/);
});

test("keeps nested lists, task markers and table cell alignment", () => {
  const input = [
    block("ol", "list", "", { listType: "ol", start: 3 }),
    block("item", "list_item", "", { checked: true }, "ol", 1),
    block("paragraph", "paragraph", "外层", {}, "item", 2),
    block("nested", "list", "", { listType: "ul" }, "item", 2),
    block("nested-item", "list_item", "", {}, "nested", 3),
    block("nested-paragraph", "paragraph", "内层", {}, "nested-item", 4),
    block("table", "table", ""),
    block("header", "table_row", "", {}, "table", 1),
    block("a", "table_cell", "名称", { align: "left" }, "header", 2),
    block("b", "table_cell", "数值", { align: "right" }, "header", 2),
    block("row", "table_row", "", {}, "table", 1),
    block("c", "table_cell", "A||B", {}, "row", 2),
    block("d", "table_cell", "2", {}, "row", 2),
  ];

  const output = md.render(documentMarkdown(input));
  assert.match(output, /<ol start="3">[\s\S]*\[x\] 外层[\s\S]*<ul>\s*<li>内层<\/li>/);
  assert.match(output, /<th style="text-align:right">数值<\/th>/);
  assert.match(output, /<td style="text-align:left">A\|\|B<\/td>/);
});
