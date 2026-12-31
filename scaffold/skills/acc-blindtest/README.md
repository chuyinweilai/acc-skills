# @antskill/acc-blindtest

AI 验收的 **盲测校准验收器（04）** skill。

## 安装

```bash
tnpm i -g @antskill/acc-blindtest
```

安装器读取 `.claude-skill.json`，把 skill 复制到 `~/.claude/skills/acc-blindtest`（以及 `.codefuse/fuse/skills`）。

## 使用

对 Agent 说：

> 跑 acc-blindtest

**输入**：有标准答案的盲测集

**输出**：盲测报告（FAR / P0 拦截率 / FRR）

## 关联

- 方案总纲：<https://yuque.antfin.com/cx385918/iqbrme/mvmx6wfxi7digof2>
- 09 Skill 登记表：<https://yuque.antfin.com/cx385918/iqbrme/maczofx9fz0ntaiq>

MIT
