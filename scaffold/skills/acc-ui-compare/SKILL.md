---
name: acc-ui-compare
description: 设计稿 vs 实现对照（08）——用 Figma MCP 取设计稿截图与变量，按 8 条 UI rubric 逐条打分并给证据句；只做可判定的部分，好不好看归 UED。
---

# acc-ui-compare

> 待建（骨架）。

## 输入
Figma frame/URL（`get_screenshot` / `get_variable_defs`）+ 实现页面截图 + 几何测量 + DOM/结构摘要

## 8 条 rubric（见 schemas/ui-rubric.json）
1 留白 2 对齐/间距 3 重叠/裁切/溢出 4 数据↔视觉一致（硬证据）
5 文本截断 6 对比度 7 状态语义 8 token 一致（线索，人复核）

## 输出
`ui-review.json`，经 `scripts/check-ui.mjs` 校验

## 边界
- 不把设计稿截图当 pixel baseline
- 只看截图不够：渲染证据 + 结构证据都要
