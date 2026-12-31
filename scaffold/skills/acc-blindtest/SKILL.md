---
name: acc-blindtest
description: 盲测校准验收器（04）——用有标准答案的样本测验收器的漏检率/P0 拦截率/误报率，并按 01/02/03/没执行 归类漏检。
---

# acc-blindtest

> 待建（骨架）。

## 流程
定范围 → 取样本（有答案）→ 冻结候选 → 独立 context 盲跑 → 计分（TP/FN/FP/TN）→ 复盘归类 → 修复重测

## 指标
FAR ≤ 10%、P0 拦截 100%、FRR ≤ 15%、样本 ≥ 20–30 且含 ≥3 条 P0；报告带分母与 Wilson CI

## 样本来源
历史逃逸缺陷、人工注入 seed defects（参照 FigmaEval 的缺陷类别）、历史正确对照
