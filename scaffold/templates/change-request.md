# 验收模型变更请求（Change Request）

> 走 [变更与冻结轻量流程](https://yuque.antfin.com/cx385918/iqbrme/taciwtbix0ae8edq)，5 步内完成。

- change-id: _____
- 类型: A 追加 / B 修订 / C 紧急热修
- 提出人: @_____  时间: _____

## 变更内容
- 涉及验收项: ACC-_____
- 变更前: _____
- 变更后: _____
- changeReason: _____

## 审批
- [ ] owner @_____ 在 PR 评论里回复 `approved by @owner`（不能是自己）
- [ ] version 已 +1，`frozenAt` 已更新，sha256 已重算
- [ ] 受影响项已在 CI 重跑通过
- [ ] 旧项保留为 `superseded`（未删除）
- [ ] P0 数量仍在 3–7 之间（否则退回 01 重走）
