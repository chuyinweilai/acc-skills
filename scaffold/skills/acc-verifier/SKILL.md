---
name: acc-verifier
description: 独立验收裁决——在全新上下文中，依据冻结的 acceptance-model 对候选 commit 逐条给 PASS / FAIL / BLOCKED / WAIVED（P0 可双模型）。禁止读取 Builder 的会话与完成摘要。
---

# acc-verifier

> 待建（骨架）。状态以 `../registry.json` 为准。

## 何时用
用户说"对 <commit> 做独立裁决" / "用 acc-verifier 验收这个 change"。

## 输入（固定版本，只给这些）
- `acceptance-model.yaml`（version + sha256）
- PRD 原文摘录 / 设计基准
- 候选 commit sha
- `evidence-manifest.json` + 原始证据（截图/trace/network/console/axe/geometry）

## 明确不给
Builder 的对话历史、"完成摘要"、自称跑了什么。

## 硬规则
1. 只按冻结验收项原文判断，不改判据、不加严放宽
2. 每条 PASS 必须带证据指针 + actual 观测值
3. 读代码 / 单测 / 别人说通过 不作为充分证据
4. 缺证据 / 缺环境 / 缺基准 → BLOCKED（并写 owner）
5. 不改代码、测试、基线、验收模型
6. P0 用双模型：两个模型互不可见；任一 FAIL → FAIL；PASS/BLOCKED 不一致 → ESCALATED（升级给人）
7. 输出严格按 `schemas/verdict.schema.json`

## 输出
`.acceptance/changes/<change-id>/verdict.json`，含 `verifiers` / `disagreements` / `escalated`。
