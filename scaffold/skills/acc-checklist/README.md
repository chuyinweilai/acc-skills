# @antskill/acc-checklist

AI 验收的 **人工验收清单（01.5）** skill。

## 安装

```bash
tnpm i -g @antskill/acc-checklist
```

安装器读取 `.claude-skill.json`，把 skill 复制到 `~/.claude/skills/acc-checklist`（以及 `.codefuse/fuse/skills`）。

## 使用

对 Agent 说：

> 用 acc-checklist 生成清单

**输入**：verdict.json + acceptance-model.yaml + evidence-manifest.json

**输出**：checklist.md（A–F + R 区）

## 关联

- 方案总纲：<https://yuque.antfin.com/cx385918/iqbrme/mvmx6wfxi7digof2>
- 09 Skill 登记表：<https://yuque.antfin.com/cx385918/iqbrme/maczofx9fz0ntaiq>

MIT
