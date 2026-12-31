# @antskill/acc-review

AI 验收的 **回看功能验收清单（fe-specs / OpenSpec / 任意 spec）** skill。

## 安装

```bash
tnpm i -g @antskill/acc-review
```

安装器读取 `.claude-skill.json`，把 skill 复制到 `~/.claude/skills/acc-review`（以及 `.codefuse/fuse/skills`）。

## 使用

对 Agent 说：

> 用 acc-review 回看这个 spec 的功能验收清单

**输入**：spec.md（功能链路断言/边界/处理规则）+ PRD + Figma

**输出**：.acceptance/changes/<change-id>/acceptance-model.yaml + gap-list.md

## 关联

- 方案总纲：<https://yuque.antfin.com/cx385918/iqbrme/mvmx6wfxi7digof2>
- 09 Skill 登记表：<https://yuque.antfin.com/cx385918/iqbrme/maczofx9fz0ntaiq>

MIT
