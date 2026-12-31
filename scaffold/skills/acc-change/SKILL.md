---
name: acc-change
description: 验收模型的轻量变更（01.6）。开发中/测试中发现需求或设计要调整时，5 步内改完 acceptance-model 并留痕，不丢门禁。不允许删除失败项、改宽判据、把 P0 降级绕过 FAIL。
---

# acc-change — 验收模型轻量变更

> 需求边做边变是常态。走这条 **5 步 / 5 分钟**的路，改得快、门禁不丢。

## 何时用

用户说："需求变了，改一下验收模型" / "这条验收项要修订" / "这个验收项作废"

## 5 步

1. **提**：在 `acceptance-model.yaml` 里新增/修订/作废验收项，写 `changeReason` + `changedBy` + `changedAt`
2. **标**：新增项 `addedAfterDiff: true`；修订项 `supersedes: ACC-xxx`；作废项 `status: superseded`
3. **升**：`version` + 1，更新 `frozenAt`，重算 `sha256`
4. **批**：owner 在 PR 评论里 `approved by @owner`；**不能批自己提的**
5. **重**：CI 只重跑受影响项

## 最小记录（5 个字段）

```yaml
- id: ACC-DRAWER-03
  priority: P0
  status: active
  addedAfterDiff: true
  changeReason: "测试发现空态未定义，与需求方确认后补充"
  changedBy: "@qa-owner"
  changedAt: 2026-12-31T15:00:00+08:00
  supersedes: ACC-DRAWER-02
```

## 不允许（红线）

- ❌ 删除失败项
- ❌ 把失败项**改宽**（放宽容差 / 把期望改成实现现在的结果）
- ❌ 把 P0 降级绕过 FAIL
- ❌ 改完不重跑受影响项

## 退回重走 01 的情况

- 需求范围**整体重定义**
- P0 数量 > 7 或 < 3
- 砍掉"必测状态"（整套空态/异常态）
- PRD 与模型不再对应

## 何时用「受影响重跑」

- 新增项 → 只验新增项 + 它引用的前置项
- 修订项 → 该项 + 依赖它的前置/后继项
- 作废项 → 该项不验，但其代码路径仍要被其余验收项覆盖
- 改优先级 → 写原因；P0 数量变化影响"3–7 条 P0"的平衡
