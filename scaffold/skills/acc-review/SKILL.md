---
name: acc-review
description: 回看「功能验收清单」（来自 fe-specs / OpenSpec / 任意 spec 的验收断言：功能链路断言、边界场景、处理规则、requirements/scenarios），按验收判据标准逐条审查：可观察、可判定、连到证据、有边界、可复现、可回溯、有优先级；产出改写后的 acceptance-model.yaml + 缺口清单。开发视角的清单不能直接当最终判据，这个 skill 负责把它翻译成验收视角。
---

# acc-review — 回看功能验收清单（fe-specs / OpenSpec / 任意 spec）

> 输入是**开发视角**的验收清单（`fe-specs` 的 spec、`OpenSpec` 的 changes、或任意 spec 文档），不是最终判据。
> 你把它当作「候选判据」审一遍：**补齐、改写、标缺口**，产出可用的 `acceptance-model.yaml`。

## 何时用

用户说：
- "回看 fe-specs / OpenSpec 的功能验收清单"
- "把这个 spec 的验收断言过一遍 / 把关一下"
- "用这份 spec 的清单生成 acceptance-model"

## 输入

| 输入 | 来源 | 必须 |
| --- | --- | --- |
| spec 清单（任一） | fe-specs：`.fe-specs/changes/<id>/specs/*/spec.md`；OpenSpec：`openspec/changes/<id>/specs/*.md`；或任意 spec.md | ✅ |
| PRD | 语雀/文档 | ✅（判据溯源） |
| Figma 节点（有 UI 时） | figma-cli / MCP | 有 UI 时 ✅ |
| 前后端系分 | 可选 | 否 |
| UAT 问题清单 | 可选 | 否（回归素材） |

## 看什么（逐项检查）

| # | 检查项 | 问什么 | 不通过 → 怎么处理 |
| --- | --- | --- | --- |
| 1 | **可观察** | 断言能写成"数值/文本/可见性"吗？不是"正常显示/符合预期" | 改写成可观察期望 |
| 2 | **可判定** | 有数值/容差/时间/计数吗？ | 补数值与容差 |
| 3 | **证据类型** | 每条有 `requiredEvidence` 吗？（截图/几何/network/axe/trace） | 补证据类型 |
| 4 | **边界/反向** | 有没有失败、空态、权限、溢出、重复点击？ | 标缺口：缺反向用例 |
| 5 | **可复现** | 有前置条件 / 入口 / 数据种子吗？ | 补前置与入口 |
| 6 | **可回溯** | 能指回 PRD 章节 / 设计节点吗？ | 补 `source` |
| 7 | **优先级** | P0 / P1 / P2 分了吗？ | 给 P0 3–5 条 |
| 8 | **不越界** | 是不是把"好不好看/UED 判断"写成了断言？ | 标为"人工(UED)项"，不进机器断言 |

> 同时输出**缺口清单**：spec 里没写、但验收必须有的（例：缺反向用例、缺证据类型、缺 P0 分级）。

## 做什么（步骤）

1. **读 spec.md** → 抽 `功能链路断言` 表、`边界场景`、`处理规则`
2. **逐条过 8 项检查** → 记录每条的问题
3. **改写**成 `acceptance-model.yaml` 的 `acceptancePoints`：
   - `id`（新的 `ACC-xxx`）、`priority`、`scenario`、`assertions`（可观察）、`requiredEvidence`、`source`
4. **补缺口**：PRD 有、spec 没写的 → 追加（标 `added-by-review`）
5. **标 BLOCKED 的**：缺设计稿/基准、缺环境、缺账号 → 这些是 `BLOCKED` 而不是 PASS
6. **产出** `acceptance-model.yaml` 草稿 + `gap-list.md`

## 输出

```
.acceptance/changes/<change-id>/
├── acceptance-model.yaml   # 改写后的判据（草稿，等 owner 确认冻结）
└── gap-list.md             # 缺口：缺什么、怎么补、谁补
```

## 关键边界（不要越界）

- **不要把 spec 的清单原样当 `acceptance-model.yaml`**：它是开发视角（"我会这样验"），不是用户/QA 的"什么算对"
- **不要替人下结论**：改写后标 `status: draft`，等 owner 确认才 `frozen`
- **不要略过"证据类型"**：清单里写"验证通过"但没有证据类型，一律标缺口
- **不要**用"单测过了"当验收通过

## 一句话

> spec 的清单 = **实现者视角**；本 skill = 把它**翻译成验收视角**（可观察 + 有证据 + 有优先级），并指出它还缺什么。
