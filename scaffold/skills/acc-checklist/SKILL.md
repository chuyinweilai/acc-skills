---
name: acc-checklist
description: 人工验收清单（01.5）。根据 verdict + evidence + 验收模型生成可勾选清单：A 先决 → B 证据可信度 → C 逐条 P0 → D 原始证据 → E 机器判不了项 → F 结论 → R 问题记录。
---

# acc-checklist — 人工验收清单

## 输入

`verdict.json` + `acceptance-model.yaml` + `evidence-manifest.json`

## 输出（填好的 checklist）

按 `checklist.md` 的 A–F + R 区，逐条给出：

| 区 | 内容 |
| --- | --- |
| A 先决 | 判据 frozen、commit 一致、环境一致、没被偷偷改宽 |
| B 证据可信度 | 每条 PASS 有证据指针 + actual；没有 L0/L1 单独支撑；基线有人批 |
| C 逐条 P0 | **机器结论 + 人复核结论**两栏（人只判"同意/不同意/?"） |
| D 原始证据 | 人亲眼看过截图/失败态/几何 |
| E 机器判不了项 | 设计意图 / UED / 业务口径（人裁，写理由） |
| F 结论 | 放行 / 退回 / 待补证据 |
| R 问题记录 | 不一致 → 归类并填 owner |

## 铁律

- **不重复**机器已用证据证明的事（人只看"要不要信"）
- 发现不一致 → 填 **R 区**，**不要改 verdict 文本**
- E 区必须人裁并写理由
- `?` 一律按未通过
