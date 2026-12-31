# @antskill/acc-ui-compare

AI 验收的 **设计稿 vs 实现对照（8 条 UI rubric）** skill。

## 安装

```bash
tnpm i -g @antskill/acc-ui-compare
```

安装器读取 `.claude-skill.json`，把 skill 复制到 `~/.claude/skills/acc-ui-compare`（以及 `.codefuse/fuse/skills`）。

## 使用

对 Agent 说：

> 用 acc-ui-compare 对设计稿

**输入**：Figma（get_screenshot / get_variable_defs）+ 实现截图/几何/结构

**输出**：ui-review.json

## 关联

- 方案总纲：<https://yuque.antfin.com/cx385918/iqbrme/mvmx6wfxi7digof2>
- 09 Skill 登记表：<https://yuque.antfin.com/cx385918/iqbrme/maczofx9fz0ntaiq>

MIT
