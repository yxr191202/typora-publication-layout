# Typora 发布排版

**简体中文** · [English](README.en.md)

在 Typora 右侧实时预览当前 Markdown，切换文章主题，并将排版复制到微信公众号或知乎的富文本编辑器。

![Typora 左侧编辑 Markdown，右侧显示知乎红绯主题的实时预览](docs/images/publication-layout-preview.png)

## 安装与使用

1. 使用 Typora 2.0.0-beta5 或更新的 Typora 2 版本。在 **设置 → 扩展 → 从文件安装** 中选择 [v0.1.2 安装包](https://github.com/yxr191202/typora-publication-layout/releases/download/v0.1.2/typora-publication-layout-0.1.2.typora-extension)，确认安装。
2. 打开一篇 Markdown，在右侧详情面板切换到 **发布排版**。也可以从 Typora 的 **视图** 菜单打开该面板。
3. 选择 **公众号** 或 **知乎**，并切换 **纸白 / 松石 / 墨章 / 红绯**。修改正文时，预览会随当前文档刷新，包含尚未保存的编辑。
4. 点击 **复制到公众号** 或 **复制到知乎**，再到相应平台的文章编辑器粘贴。

## 排版范围

- 支持标题、加粗、斜体、删除线、引用、嵌套列表、任务列表、表格、代码、链接与脚注。YAML 文档属性会从文章正文中省略。公式块保留源码，原始 HTML 以文字显示。
- 公众号版把样式写入 HTML 元素，并把外部网页链接整理到文末。微信公众号文章链接仍可点击。知乎版保留普通链接、列表、表格和代码的语义标签。
- 网络图片在详情面板显示占位符，复制时保留原网址。本地图片显示补传提示，粘贴后可在平台编辑器上传。平台会自行清理 HTML、CSS 和图片地址，最终显示以粘贴结果为准。
- 扩展在本机处理文档，使用只读文档权限。点击复制时写入 HTML 与纯文本两种剪贴板格式。

## GitHub 调研

查到的项目中，[Markdown Nice](https://github.com/mdnice/markdown-nice) 和 [文颜](https://github.com/caol64/wenyan) 覆盖公众号、知乎和主题切换。[Obsidian MarkNice](https://github.com/willmove/obsidian-marknice) 提供与本项目相似的编辑器侧栏预览和富文本复制交互。[obgnail/typora_plugin](https://github.com/obgnail/typora_plugin) 有发布和导出功能，使用另一套插件框架。此次检索未找到已核验的、同时满足这些需求的 Typora 2 原生扩展。

预览和未保存正文同步使用 [Typora Detail Views](https://docs.typora.io/extensions/contributes/detail-views)。公众号的外链和代码块处理参考 [文颜平台适配](https://github.com/caol64/wenyan-core/blob/main/src/core/renderer/wechatPostRender.ts)，主题和插件代码在此项目内实现。

「红绯」按 Markdown Nice 的实际预览调整了居中的红底一级标题、红色竖线二级标题、16 px 正文和红色行内强调。深色引用参考历史主题，装饰标记使用通用引号。 [Markdown Nice 原主题](https://github.com/mdnice/markdown-nice/blob/d9548ebc32292de55d018c1d0972462766bff339/src/template/markdown/red.js)

## 本地构建

需要 Node.js 20 或更新版本，以及 `zip`。

```sh
npm ci
npm test
npm run package
```

安装包为 `dist/typora-publication-layout-0.1.2.typora-extension`。开发时可在 Typora 中从 `dist/local.publication-layout/` 安装解包版，每次构建后通过扩展设置重新加载。
