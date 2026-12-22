export function documentMarkdown(blocks) {
  const roots = [];
  const parents = new Map();

  for (const block of blocks) {
    const entry = { ...block, children: [] };
    const parent = parents.get(block.parent);
    (block.depth > 0 && parent ? parent.children : roots).push(entry);
    parents.set(block.id, entry);
  }

  return joinBlocks(roots);
}

function joinBlocks(blocks, separator = "\n\n") {
  return blocks.map(serialize).filter(Boolean).join(separator);
}

function prefixLines(content, first, next) {
  return content.split("\n").map((line, index) => {
    if (index === 0) return first + line;
    return line ? next + line : next.trimEnd();
  }).join("\n");
}

function fencedCode(text, attrs) {
  const language = String(attrs.lang ?? "").match(/^[\w+#.-]+/)?.[0] ?? "";
  const width = (text.match(/`+/g) ?? []).reduce((max, run) => Math.max(max, run.length + 1), 3);
  const fence = "`".repeat(width);
  return `${fence}${language}\n${text}\n${fence}`;
}

function serializeList(children, attrs) {
  const ordered = attrs.listType === "ol";
  const loose = attrs.loose || children.some(item => item.children.filter(child => child.type !== "list").length > 1);
  const start = Number.isSafeInteger(attrs.start) ? attrs.start : 1;

  return children.map((item, index) => {
    const number = start + index;
    const marker = ordered ? `${number}.` : "-";
    const checked = item.attrs?.checked;
    const task = typeof checked === "boolean" ? (checked ? "[x] " : "[ ] ") : "";
    const indent = " ".repeat(marker.length + 1);
    const content = item.children.reduce((result, child) => {
      const value = serialize(child);
      if (!value) return result;
      const separator = child.type === "list" ? "\n" : "\n\n";
      return result ? result + separator + value : (child.type === "list" ? "\n" + value : value);
    }, "");
    return prefixLines(content, marker + " " + task, indent);
  }).join(loose ? "\n\n" : "\n");
}

function tableCell(text) {
  return String(text ?? "").replace(/\\*\|/g, match => match.length % 2 === 0 ? match : "\\" + match).replace(/\r?\n/g, " ");
}

function serializeTable(rows) {
  const cells = rows[0]?.children ?? [];
  if (cells.length === 0) return "";
  const line = values => "| " + values.join(" | ") + " |";
  const row = entry => line(entry.children.map(cell => tableCell(cell.text)));
  const alignment = { left: ":---", right: "---:", center: ":---:" };
  return [row(rows[0]), line(cells.map(cell => alignment[cell.attrs?.align] ?? "---")), ...rows.slice(1).map(row)].join("\n");
}

function serialize(block) {
  const { type, text = "", attrs = {}, children } = block;
  switch (type) {
    case "meta_block":
      return "";
    case "heading": {
      const level = Math.min(6, Math.max(1, Number(attrs.level) || 1));
      const title = text
        .replace(/\n {0,3}(?:=+|-+)[ \t]*$/, "")
        .replace(/^ {0,3}#{1,6}(?:[ \t]+|$)/, "")
        .replace(/\r?\n/g, " ");
      return "#".repeat(level) + " " + title;
    }
    case "blockquote":
      return prefixLines(joinBlocks(children), "> ", "> ");
    case "custom_container":
      return [attrs.title, joinBlocks(children)].filter(Boolean).join("\n\n") || text;
    case "list":
      return serializeList(children, attrs);
    case "table":
      return serializeTable(children);
    case "fences":
      return fencedCode(text, attrs);
    case "math_block":
      return fencedCode(text, { lang: "math" });
    case "hr":
    case "page_break":
      return "---";
    default:
      return children.length ? joinBlocks(children) : text;
  }
}
