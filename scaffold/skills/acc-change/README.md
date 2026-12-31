# @antskill/acc-change

AI 验收的 **验收模型轻量变更（01.6 的 5 步）** skill。

## 安装

```bash
tnpm i -g @antskill/acc-change
```

安装器读取 `.claude-skill.json`，把 skill 复制到 `~/.claude/skills/acc-change`（以及 `.codefuse/fuse/skills`）。

## 使用

对 Agent 说：

> 用 acc-change 改验收模型

**输入**：acceptance-model.yaml + 变更原因

**输出**：acceptance-model.yaml（version+1、superseded、changeReason）

## 关联

- 方案总纲：<https://yuque.antfin.com/cx385918/iqbrme/mvmx6wfxi7digof2>
- 09 Skill 登记表：<https://yuque.antfin.com/cx385918/iqbrme/maczofx9fz0ntaiq>

MIT
