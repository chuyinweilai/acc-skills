---
name: acc-change
description: 验收模型的轻量变更（01.6）——开发中/测试中发现需求或设计要调整时，5 步内改完 acceptance-model 并留痕，不丢失门禁。
---

# acc-change

> 待建（骨架）。

## 5 步
1. 提：新增/修订/作废验收项，写 `changeReason` + `changedBy` + `changedAt`
2. 标：新增项 `addedAfterDiff: true`；修订项 `supersedes`；作废项 `status: superseded`
3. 升：`version` + 1，`frozenAt` 更新，重算 sha256
4. 批：owner 在 PR 评论里 `approved by @owner`；**不能批自己的**
5. 重：CI 只重跑受影响项

## 不允许
删除失败项、改宽判据、把期望改成实现当前结果、把 P0 降级绕过 FAIL。

## 退回重走 01 的情况
需求范围整体重定义；P0 数量 > 7 或 < 3；砍掉必测状态；PRD 与模型不再对应。
