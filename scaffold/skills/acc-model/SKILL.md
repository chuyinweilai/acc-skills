---
name: acc-model
description: 从 PRD / Figma / 前后端系分 / UAT 问题清单生成验收模型 acceptance-model.yaml（3–5 条 P0 + 可观察期望 + 证据要求 + 来源回溯）。人只提供材料并确认；不要自己手写 YAML。
---

# acc-model — 生成验收模型

> 使用者**只提供材料**：PRD（必须）、Figma（有 UI 时）、前后端系分（可选）、UAT 问题清单（可选）。
> 验收模型由你来写。

## 何时用

用户说：—"基于这份 PRD 生成验收模型" / "用这个 PRD + Figma + UAT 出 acceptance-model" / "在 <change-id> 开一个验收"

## 输入（有啥给啥，缺的说清楚）

| 输入 | 必须 | 说明 |
| --- | --- | --- |
| PRD / 需求文档 | ✅ | 判据主来源（要能指到章节） |
| 设计稿 / Figma 节点 | 有 UI 时 ✅ | 视觉基准（给 node 链接/截图） |
| 前端系分 | 可选 | 组件/路由/状态 → P0 更具体 |
| 后端系分 | 可选 | 接口契约/异常码（有更好；没有 → 接口项标 BLOCKED） |
| UAT 问题清单 | 可选 | 当**回归素材**，不是判据 |

## 做法

1. 建目录 `.acceptance/changes/<change-id>/evidence/`
2. 读 PRD → 抽 3–5 条 **P0**（主流程 / 资金 / 数据正确性 / 权限 / 不可恢复操作）
3. 每条写五要素：条件 / 触发 / **可观察期望（有数值就用数值）** / 证据类型 / 来源（PRD 章节或 Figma 节点）
4. 有 Figma → 补视觉项（尺寸/对齐/状态）；有系分 → 补接口/状态项
5. 写 `acceptance-model.yaml`：`status: draft` → 等 owner 确认 → `status: frozen` + `version` + `sha256`
6. 有歧义/缺材料 → 写 `open-questions.md`（不要猜）

## 硬规则

- 只从 PRD/Figma 推导，**不从实现反推**（不能照代码写"应该是什么"）
- 不写"正常显示""符合预期""体验流畅"这种不可判定的词
- P0 数量 3–7 条（别全标 P0）
- `owner` 不能是实现代码的人（需求方 / QA / UED）
- 每条必须有 `requiredEvidence`（screenshot / geometry / network / console / axe / trace）
- 缺材料 → 该条 `BLOCKED`，不写成 PASS

## 输出

```
.acceptance/changes/<change-id>/
├── acceptance-model.yaml   # 草稿（等 owner 确认 → frozen）
└── open-questions.md       # 有歧义 / 缺材料时
```

## 干完后的下一步

- 让人确认 → 冻结
- 然后走 `acc-verifier`（独立裁决）
