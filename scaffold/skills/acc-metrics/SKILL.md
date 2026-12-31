---
name: acc-metrics
description: 度量与成本（06）。把 verdict / manifest / 盲测 / 人工复核 / CI 汇总成月度报告，记成本一行与逃逸缺陷回流。
---

# acc-metrics — 度量与成本

## 输入

`.acceptance/changes/*/verdict.json`、`evidence-manifest.json`、盲测报告、人工复核、CI 记录

## 输出（月度）

FAR、P0 拦截率、FRR、可判定率、逃逸缺陷、平均人工分钟、拦截/验收次数、P0 不一致率

## 成本一行

`level(L1/L2/L3) | 机器分钟 | 人工分钟 | 拦截缺陷数`

## 逃逸缺陷回流

线上/提测后发现的问题：归因 → 补验收项（回 01）/ 补证据（回 02）/ 改裁决（回 03）/ 查环境 → 加入盲测集
