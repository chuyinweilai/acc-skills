---
name: acc-ui-compare
description: 设计稿 vs 实现对照（08）。用 Figma MCP / figma-cli 取设计稿截图与变量，按 8 条 UI rubric 逐条打分并给证据句。只做可判定的部分，好不好看归 UED。
---

# acc-ui-compare — 设计稿 vs 实现

> 只做**可判定**的部分：几何、颜色、文本、可见性、结构。**"好不好看 / 是否符合设计意图"归 UED 人裁。**

## 输入

- Figma：`get_screenshot` / `get_design_context` / `get_variable_defs`（或 `figma-cli`）
- 实现页面：截图 + 几何测量（`getBoundingClientRect`）+ 结构摘要（DOM/组件树/变量）
- 对照：`schemas/ui-rubric.json`

## 8 条 rubric（逐条 0/1/2，必须附"屏幕/区域 + 观察 + 后果"证据句）

| # | 检查项 | 类型 |
| --- | --- | --- |
| 1 | 留白/空白 | 硬证据 |
| 2 | 对齐/间距 | 硬证据 |
| 3 | 重叠/裁切/溢出 | 硬证据 |
| 4 | 数据↔视觉一致 | 硬证据 |
| 5 | 文本截断/换行 | 线索（人复核） |
| 6 | 对比度/可读性 | 线索 |
| 7 | 状态语义 | 线索 |
| 8 | 设计 token 一致 | 线索 |

## 输出

`ui-review.json` → 经 `scripts/check-ui.mjs` 校验（证据句不能太笼统）

## 边界（别做错）

- ❌ 不把设计稿截图当 pixel baseline（字体渲染差 → 假阳性）
- ❌ 只看截图：渲染证据 + 结构证据都要
- ❌ 不用"AI 觉得像"替代设计确认
