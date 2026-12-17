# Geomantia 星图工作台

这是策划仓库的本地阅读和修订工具。星图、案子书架和阵列演示共用当前检出的文档。它不依赖 Mod 或模型服务。

## 启动

安装 Python 3.10 或更新版本。Windows 双击 [Start.cmd](Start.cmd)，保持终端打开。也可以在本目录运行 `python -X utf8 server.py 17648`，访问 [本机工作台](http://127.0.0.1:17648/)。按 Ctrl+C 停止。旧预览使用 17646，两个实例互不影响。

## 给 Rin 和吉酱

- 先看 [星图索引](index.json)。第一部分是五大方向、分组及功能，第二部分将功能键映射到 [docs](../../docs/) 下的相对路径。可直接阅读对应 Markdown，无需启动服务。新增或更名后同步修改此索引。
- 书架刷新时列出 docs 下的 Markdown，打开时读取当前正文。未编入星图的文件也能在书架找到。原案身份以原文为准。
- 单击看详情，双击靠近。编辑时可以选句改写或修改 Markdown，保存后用对比查看差异。批注分类只表示核对意图。
- 代码和正式文档可以通过 Git 共享。草稿、批注默认只在本机，按仓库路径和端口隔离，Windows 存在 `%LOCALAPPDATA%/Geomantia/Observatory/` 下。旧预览的草稿不会自动迁入。导出的 MD 仅含正文，需另行核对后再合入原案。工具没有自动提交、远程协作或正式回写功能。

## 源码

- [server.py](server.py) 仅读取仓库文档，保存本机草稿并计算差异。仅监听本机回环地址。
- [main.js](main.js)、[style.css](style.css) 管理星图、书架和阅读编辑界面。Markdown 使用随附的 [Marked](marked-LICENSE.md)。
- [array.js](array.js) 是候选点与概念演示。配图含学院岛实验的离线预览和阵列案参考图。插画、模拟和实机验收应分别记录。

## Mermaid 流程图

使用 mermaid 围栏代码块。阅读和编辑预览会在本机按需加载 Mermaid 11.12.2（mermaid.min.js，见 mermaid-LICENSE.txt）。点击图示放大，滚轮或按钮缩放，拖动平移，Esc 关闭。可切换源码，渲染失败时自动保留源码。
