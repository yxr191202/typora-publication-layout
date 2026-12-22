export async function copyRichText(document, { html, text }) {
  const clipboard = document.defaultView?.navigator.clipboard;
  const ClipboardItem = document.defaultView?.ClipboardItem;

  // This path also works where the sandboxed view has no async Clipboard API.
  // The copy event must run synchronously inside the user's button click.
  let populated = false;
  const copy = (event) => {
    if (!event.clipboardData) return;
    event.clipboardData.setData("text/html", html);
    event.clipboardData.setData("text/plain", text);
    event.preventDefault();
    populated = true;
  };

  const focused = document.activeElement;
  const selection = document.getSelection();
  const ranges = selection ? Array.from({ length: selection.rangeCount }, (_, index) => selection.getRangeAt(index).cloneRange()) : [];
  const input = document.createElement("textarea");
  input.className = "clipboard-input";
  input.value = text || " ";
  input.readOnly = true;
  input.tabIndex = -1;
  document.body.append(input);
  document.addEventListener("copy", copy, true);

  try {
    input.select();
    if (document.execCommand?.("copy") && populated) return;
  } catch {
    // Some webviews implement only the async clipboard.
  } finally {
    document.removeEventListener("copy", copy, true);
    input.remove();
    focused?.focus({ preventScroll: true });
    if (selection && ranges.length) {
      selection.removeAllRanges();
      for (const range of ranges) selection.addRange(range);
    }
  }

  if (!clipboard?.write || !ClipboardItem) throw new Error("Rich clipboard unavailable");
  await clipboard.write([new ClipboardItem({
    "text/html": new Blob([html], { type: "text/html" }),
    "text/plain": new Blob([text], { type: "text/plain" }),
  })]);
}
