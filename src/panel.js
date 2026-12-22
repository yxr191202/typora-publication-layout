import { copyRichText } from "./clipboard.js";
import { documentMarkdown } from "./document.js";
import { renderArticle } from "./render.js";
import { platforms, themes } from "./themes.js";

const view = window.typora.view;
const themePicker = document.querySelector("#theme");
const platformButtons = document.querySelectorAll("[data-platform]");
const copyButton = document.querySelector("#copy");
const status = document.querySelector("#status");
const imageStatus = document.querySelector("#images");
const scroll = document.querySelector("#scroll");
const preview = document.querySelector("#preview");
const empty = document.querySelector("#empty");

let theme = "paper";
let platform = "wechat";
let source = null;
let result = null;
let dirtySettings = false;
let copying = false;

for (const [id, item] of Object.entries(themes)) {
  themePicker.add(new Option(item.label, id));
}

function showStatus(message, error = false) {
  status.textContent = message;
  status.hidden = !message;
  status.toggleAttribute("data-error", error);
}

function refresh() {
  themePicker.value = theme;
  for (const button of platformButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.platform === platform));
  }

  copyButton.textContent = platform === "wechat" ? "复制到公众号" : "复制到知乎";
  result = source?.trim() ? renderArticle(document, source, theme, platform) : null;
  const hasContent = Boolean(result?.text.trim());
  copyButton.disabled = copying || !hasContent;
  preview.hidden = !hasContent;
  empty.hidden = hasContent;
  empty.textContent = source === null ? "正在读取当前文档…" : "在 Typora 中输入内容，即可预览排版。";

  const notes = [];
  if (result?.remoteImages) notes.push(`${result.remoteImages} 张网络图片以占位符预览，富文本保留原图地址`);
  if (result?.localImages) notes.push(`${result.localImages} 张本地图片需要在平台编辑器补传`);
  if (result?.embeddedImages) notes.push(`${result.embeddedImages} 张内嵌图片由平台决定是否保留`);
  imageStatus.textContent = notes.length ? notes.join("。") + "。" : "";
  imageStatus.hidden = notes.length === 0;
  preview.replaceChildren(...(hasContent ? [result.article] : []));
}

function updateSettings() {
  dirtySettings = true;
  void view.setState({ theme, platform }).catch(() => {});
  showStatus("");
  refresh();
}

for (const button of platformButtons) {
  button.addEventListener("click", () => {
    platform = button.dataset.platform;
    updateSettings();
  });
}

themePicker.addEventListener("change", () => {
  theme = themePicker.value;
  updateSettings();
});

preview.addEventListener("click", event => {
  if (event.target.closest("a")) event.preventDefault();
});

copyButton.addEventListener("click", async () => {
  if (!result?.text || copying) return;
  const copiedPlatform = platform;
  const snapshot = result;
  copying = true;
  copyButton.disabled = true;
  try {
    await copyRichText(document, snapshot);
    if (source !== null && platform === copiedPlatform && snapshot === result) {
      showStatus(`已复制，可粘贴到${platforms[copiedPlatform]}编辑器。`);
    }
  } catch {
    showStatus("无法写入富文本剪贴板，请在 Typora 桌面版重试。", true);
  } finally {
    copying = false;
    copyButton.disabled = !result?.text.trim();
  }
});

view.onDocument(({ blocks, switched }) => {
  const next = documentMarkdown(blocks);
  if (next === source && !switched) return;
  source = next;
  if (switched) scroll.scrollTop = 0;
  showStatus("");
  refresh();
});

void view.getState().then(saved => {
  if (!saved || dirtySettings) return;
  if (Object.hasOwn(themes, saved.theme)) theme = saved.theme;
  if (Object.hasOwn(platforms, saved.platform)) platform = saved.platform;
  refresh();
}).catch(() => {});

refresh();
