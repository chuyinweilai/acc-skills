# @antskill/acc-model

AI 验收的 **生成验收模型（acceptance-model.yaml）** skill。

## 安装

```bash
tnpm i -g @antskill/acc-model
```

安装器读取 `.claude-skill.json`，把 skill 复制到 `~/.claude/skills/acc-model`（以及 `.codefuse/fuse/skills`）。

## 使用

对 Agent 说：

> 用 acc-model，基于这份 PRD（+ Figma / 系分 / UAT）生成验收模型，change-id 叫 <change-id>

**输入**：PRD（必须）、Figma（有 UI 时）、前后端系分（可选）、UAT 问题清单（可选）

**输出**：.acceptance/changes/<change-id>/acceptance-model.yaml + open-questions.md

## 关联

- 方案总纲：<https://yuque.antfin.com/cx385918/iqbrme/mvmx6wfxi7digof2>
- 09 Skill 登记表：<https://yuque.antfin.com/cx385918/iqbrme/maczofx9fz0ntaiq>

MIT
