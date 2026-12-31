# @antskill/acc-verifier

AI 验收的**独立裁决** skill。在全新上下文里依据冻结的 `acceptance-model.yaml`，对候选 commit 逐条给 `PASS / FAIL / BLOCKED / WAIVED`；每条 PASS 必须带证据指针与实测值。P0 可双模型，禁止读取 Builder 的会话与完成摘要。

## 安装

```bash
tnpm i -g @antskill/acc-verifier
```

安装器读取 `.claude-skill.json`，把 skill 复制到 `~/.claude/skills/acc-verifier`（以及 `.codefuse/fuse/skills`）。

## 使用

对 Agent 说：

> 用 acc-verifier 对 `<commit>` 做独立裁决

**前提**：
- 必须**新开会话**（fresh context），不能是写代码的同一个会话
- 要给出：`acceptance-model.yaml`（frozen）、PRD 摘录、commit sha、`evidence-manifest.json` + 原始证据

输出：`.acceptance/changes/<change-id>/verdict.json`

## 硬规则

- 只按冻结验收项原文判断；不改判据、不加严放宽
- 每条 PASS 必须带证据指针 + **实际读数**（数值/文本/计数/可见性之一）；"符合预期"无效
- 读代码 / 单测 / 别人说通过 不构成充分证据
- 缺证据 / 缺环境 / 缺基准 → `BLOCKED`（写 owner）
- 不改代码、测试、基线、验收模型
- P0 双模型：任一 FAIL → FAIL；PASS/BLOCKED 不一致 → `ESCALATED`（升级给人）
- **不允许"多数表决"覆盖确定的 FAIL**

## 目录

```
SKILL.md                      # 主入口
references/verifier-prompt.md # 双模型各自的 Verifier prompt
schemas/
  verdict.schema.json         # 合并后的 verdict 结构
  verdict-verifier.schema.json# 单模型输出结构
```

## 关联文档

- 方案总纲：<https://yuque.antfin.com/cx385918/iqbrme/mvmx6wfxi7digof2>
- 09 Skill 登记表：<https://yuque.antfin.com/cx385918/iqbrme/maczofx9fz0ntaiq>

MIT
