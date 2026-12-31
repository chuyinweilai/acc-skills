---
name: acc-checklist
description: 人工验收清单（01.5）——根据 verdict + evidence + 验收模型生成可勾选清单：A 先决 → B 证据可信度 → C 逐条 P0 → D 原始证据 → E 机器判不了项 → F 结论 → R 问题记录。
---

# acc-checklist

> 待建（骨架）。

## 输入
`verdict.json` + `acceptance-model.yaml` + `evidence-manifest.json`

## 输出
填好的 checklist（格式见语雀 01.5）。
每条 P0 两栏：**机器结论** 与 **人复核结论**；`?` 一律按未通过。

## 铁律
- 不重复机器已用证据证明的事
- 发现不一致 → 填 R 区，**不要改 verdict 文本**
- E 区（设计意图 / UED / 业务口径）必须人裁并写理由
