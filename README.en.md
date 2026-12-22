# Typora Publication Layout

[简体中文](README.md) · **English**

Preview the current Markdown document in Typora’s right sidebar, switch article themes, and copy formatted content into the WeChat Official Accounts or Zhihu rich-text editor.

![Markdown editing on the left and a live Zhihu preview using the 红绯 theme on the right](docs/images/publication-layout-preview.png)

## Installation and use

1. Use Typora 2.0.0-beta5 or a later Typora 2 version. Download the [v0.1.2 extension package](https://github.com/yxr191202/typora-publication-layout/releases/download/v0.1.2/typora-publication-layout-0.1.2.typora-extension), then select it under **Settings → Extensions → Install from File**.
2. Open a Markdown document and select **发布排版** (Publication Layout) in the right sidebar. You can also open the panel from Typora’s **View** menu.
3. Choose **公众号** (WeChat Official Accounts) or **知乎** (Zhihu), then pick a theme from **纸白**, **松石**, **墨章**, and **红绯**. The preview updates as you edit, including unsaved changes.
4. Click **复制到公众号** (Copy for WeChat) or **复制到知乎** (Copy for Zhihu), then paste into the corresponding article editor.

## Formatting and clipboard behavior

- Supports headings, bold, italics, strikethrough, blockquotes, nested lists, task lists, tables, code, links, and footnotes. YAML front matter is omitted from the article. Display math stays in source form, and raw HTML appears as text.
- The WeChat version uses inline styles and collects external web links at the end of the article. Links to WeChat Official Accounts articles remain clickable. The Zhihu version keeps regular links and semantic HTML for lists, tables, and code.
- Remote images appear as placeholders in the preview and keep their original URLs in the copied HTML. The preview flags local images for upload in the destination editor. Each platform may sanitize pasted HTML, CSS, and image URLs, which can affect the published layout.
- The extension processes documents on your device with read-only document access. Copying writes both HTML and plain text to the clipboard.

## Related projects and references

[Markdown Nice](https://github.com/mdnice/markdown-nice) and [Wenyan](https://github.com/caol64/wenyan) support WeChat Official Accounts, Zhihu, and theme switching. [Obsidian MarkNice](https://github.com/willmove/obsidian-marknice) offers a similar sidebar preview and rich-text copy workflow. [obgnail/typora_plugin](https://github.com/obgnail/typora_plugin) provides publishing and export features through its own plugin framework. The project’s initial search did not identify another native Typora 2 extension covering the same workflow.

The preview and unsaved edits use [Typora Detail Views](https://docs.typora.io/extensions/contributes/detail-views). The WeChat handling for external links and code blocks draws on [Wenyan’s WeChat renderer](https://github.com/caol64/wenyan-core/blob/main/src/core/renderer/wechatPostRender.ts). This project implements its own themes and extension code.

The **红绯** theme takes inspiration from Markdown Nice’s preview, including a centered red first-level heading, a red vertical rule on second-level headings, 16 px body text, and red inline accents. The dark blockquotes draw on a historical version of the theme and use standard quotation marks. [Original Markdown Nice theme](https://github.com/mdnice/markdown-nice/blob/d9548ebc32292de55d018c1d0972462766bff339/src/template/markdown/red.js)

## Build locally

Requires Node.js 20 or later and the `zip` command.

```sh
npm ci
npm test
npm run package
```

The installable package is `dist/typora-publication-layout-0.1.2.typora-extension`. For development, install the unpacked extension from `dist/local.publication-layout/` and reload it in Typora’s extension settings after rebuilding.
