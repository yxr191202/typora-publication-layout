import MarkdownIt from "markdown-it";
import footnote from "markdown-it-footnote";
import { themes } from "./themes.js";

const markdown = new MarkdownIt({ html: false, linkify: true }).use(footnote);
function renderMarkdown(source) {
  const env = {};
  const tokens = markdown.parse(source, env);

  // A task marker is meaningful only in the first paragraph of a list item.
  for (let index = 2; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (token.type === "inline" && tokens[index - 1].type === "paragraph_open" &&
        tokens[index - 2].type === "list_item_open") {
      const text = token.children?.[0];
      if (text?.type === "text" && /^\[[ xX]\](?=\s)/.test(text.content)) {
        text.content = (text.content[1] === " " ? "☐" : "☑") + text.content.slice(3);
      }
    }
  }
  return markdown.renderer.render(tokens, markdown.options, env);
}

function styleArticle(article, theme, platform) {
  const { accent, ink, muted, tint, line, font } = theme;
  const wechat = platform === "wechat";
  const articleStyle = `color:${ink};font-family:${font};font-size:16px;line-height:1.8;overflow-wrap:break-word`;
  article.setAttribute("style", theme.articleStyle ? `${articleStyle};${theme.articleStyle}` : articleStyle);
  const styles = {
    p: "margin:0 0 16px",
    h1: `font-weight:700;font-size:27px;line-height:1.4;margin:22px 0 18px;color:${accent}`,
    h2: `font-weight:700;font-size:22px;line-height:1.45;margin:26px 0 15px;color:${accent};${theme.heading}`,
    h3: `font-weight:700;font-size:19px;line-height:1.45;margin:21px 0 12px;color:${accent}`,
    "h4,h5,h6": `font-weight:700;font-size:16px;line-height:1.5;margin:18px 0 10px;color:${ink}`,
    strong: `font-weight:700;color:${ink}`,
    a: `color:${accent};text-decoration:underline`,
    sup: `color:${accent};font-size:11px;vertical-align:super`,
    blockquote: `margin:16px 0;padding:10px 14px;border-left:3px solid ${accent};background-color:${tint};color:${muted}`,
    "blockquote > :last-child,li > :last-child": "margin-bottom:0",
    "ul,ol": "margin:0 0 16px;padding-left:24px",
    li: "margin:4px 0",
    "li ul,li ol": "margin:4px 0",
    code: `font-family:Menlo,Consolas,monospace;font-size:14px;background-color:${tint};color:${accent};border-radius:3px;padding:2px 4px`,
    pre: `margin:15px 0 18px;padding:12px 13px;background-color:${tint};border:1px solid ${line};border-radius:6px;overflow-x:auto;white-space:${wechat ? "pre-wrap" : "pre"};overflow-wrap:normal;line-height:1.55`,
    "pre code": `display:block;padding:0;background-color:transparent;border-radius:0;color:${ink};font-size:13px;line-height:inherit;white-space:inherit`,
    hr: `border:0;border-top:1px solid ${line};margin:24px 0`,
    table: "margin:16px 0;border-collapse:collapse;font-size:14px;line-height:1.5",
    "th,td": `border:1px solid ${line};padding:7px 9px;vertical-align:top`,
    th: `background-color:${tint};font-weight:700;color:${ink}`,
    img: "display:block;max-width:100%;height:auto;margin:12px auto",
    ".image-note": `display:inline-block;color:${muted};font-size:14px;border:1px dashed ${line};padding:4px 8px`,
    ".nested-list": "padding-left:18px;margin:4px 0",
    ".nested-list-item": "margin:4px 0",
    ".link-notes,.footnotes": `font-size:13px;color:${muted};margin:20px 0 0;overflow-wrap:anywhere`,
  };

  for (const [selector, style] of [...Object.entries(styles), ...Object.entries(theme.styles ?? {})]) {
    for (const element of article.querySelectorAll(selector)) {
      const previous = element.getAttribute("style");
      element.setAttribute("style", previous ? `${previous};${style}` : style);
    }
  }
}

function decorateArticle(article, theme, doc) {
  if (theme.headingLabel) {
    for (const heading of article.querySelectorAll("h1")) {
      const label = doc.createElement("span");
      label.className = "heading-label";
      label.append(...heading.childNodes);
      heading.append(label);
    }
  }

  if (theme.quoteMarks) {
    for (const quote of article.querySelectorAll("blockquote")) {
      const first = quote.firstElementChild;
      const last = quote.lastElementChild;
      const open = doc.createElement("span");
      open.className = "quote-mark";
      open.setAttribute("aria-hidden", "true");
      open.textContent = "“";
      const close = open.cloneNode();
      close.textContent = "”";
      (first?.tagName === "P" ? first : quote).prepend(open);
      (last?.tagName === "P" ? last : quote).append(close);
    }
  }
}

function adaptWechat(article, doc) {
  const links = new Map();
  for (const link of article.querySelectorAll("a[href]")) {
    const url = webUrl(link.getAttribute("href"));
    if (!url || url.hostname === "mp.weixin.qq.com") continue;
    if (!links.has(url.href)) links.set(url.href, links.size + 1);
    const reference = doc.createElement("sup");
    reference.textContent = `[${links.get(url.href)}]`;
    link.replaceWith(...link.childNodes, reference);
  }

  if (links.size) {
    const notes = doc.createElement("section");
    notes.className = "link-notes";
    const title = doc.createElement("strong");
    title.textContent = "外部链接";
    notes.append(title);
    for (const [url, number] of links) {
      const row = doc.createElement("div");
      row.textContent = `[${number}] ${url}`;
      notes.append(row);
    }
    article.append(notes);
  }

  // Keep the outer list semantic and use visible markers for deeper levels.
  for (const list of Array.from(article.querySelectorAll("li > ul,li > ol")).reverse()) {
    const group = doc.createElement("section");
    group.className = "nested-list";
    for (const [index, item] of Array.from(list.children).entries()) {
      const row = doc.createElement("section");
      row.className = "nested-list-item";
      const marker = list.tagName === "OL" ? `${list.start + index}.` : "•";
      const paragraph = item.firstElementChild;
      if (paragraph?.tagName === "P") {
        paragraph.prepend(marker + " ");
      } else {
        row.append(marker + " ");
      }
      row.append(...item.childNodes);
      group.append(row);
    }
    list.replaceWith(group);
  }

  for (const code of article.querySelectorAll("pre code")) {
    const lines = code.textContent.replace(/\n$/, "").split("\n");
    code.replaceChildren();
    for (const [index, line] of lines.entries()) {
      if (index > 0) code.append(doc.createElement("br"));
      code.append(doc.createTextNode(line.replace(/\t/g, "    ").replace(/ /g, "\u00a0")));
    }
  }
}

function webUrl(value) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url : null;
  } catch {
    return null;
  }
}

function imageNote(doc, label) {
  const note = doc.createElement("span");
  note.className = "image-note";
  note.textContent = label;
  return note;
}

function imageLabel(image) {
  const alt = image.getAttribute("alt")?.trim();
  return alt ? `图片 · ${alt}` : "图片";
}

function textContent(node) {
  if (node.nodeType === 3) return node.data;
  if (node.nodeType !== 1 || node.getAttribute("aria-hidden") === "true") return "";
  if (node.tagName === "BR") return "\n";
  if (node.tagName === "IMG") return `[${imageLabel(node)}]`;
  const text = Array.from(node.childNodes, child => textContent(child)).join("");
  if (node.tagName === "LI") {
    const list = node.parentElement;
    const index = Array.from(list.children).indexOf(node);
    const marker = list.tagName === "OL" ? `${list.start + index}.` : "•";
    return `${marker} ${text.trimEnd()}\n`;
  }
  if (["TD", "TH"].includes(node.tagName)) return text + "\t";
  return /^(P|H[1-6]|PRE|BLOCKQUOTE|DIV|HR|TR|UL|OL|SECTION)$/.test(node.tagName) ? text + "\n" : text;
}

export function renderArticle(doc, source, themeId, platform) {
  const theme = themes[themeId];
  const template = doc.createElement("template");
  template.innerHTML = renderMarkdown(source);
  const article = doc.createElement("section");
  article.append(template.content);

  let localImages = 0;
  let embeddedImages = 0;
  for (const image of article.querySelectorAll("img")) {
    const src = image.getAttribute("src") ?? "";
    if (webUrl(src)) continue;
    if (/^data:image\/(?:png|gif|jpe?g|webp);/i.test(src)) {
      embeddedImages += 1;
      continue;
    }
    localImages += 1;
    image.replaceWith(imageNote(doc, `[${imageLabel(image)}，粘贴后补传]`));
  }

  if (platform === "wechat") adaptWechat(article, doc);
  decorateArticle(article, theme, doc);
  styleArticle(article, theme, platform);
  const text = textContent(article).replace(/\u00a0/g, " ").replace(/\t+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  const html = article.outerHTML;

  let remoteImages = 0;
  for (const image of article.querySelectorAll("img")) {
    if (!webUrl(image.getAttribute("src"))) continue;
    remoteImages += 1;
    const note = imageNote(doc, `[${imageLabel(image)}，网络地址已保留]`);
    note.setAttribute("style", `color:${theme.muted};border:1px dashed ${theme.line};padding:4px 8px;font-size:14px`);
    image.replaceWith(note);
  }

  return { article, html, text, localImages, remoteImages, embeddedImages };
}
