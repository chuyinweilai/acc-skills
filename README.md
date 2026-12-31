# acc-skills

AI 验收方案（AI Acceptance）的文档、脚手架与 `acc-*` skills。

## 内容

- `docs/` —— 验收方案 13 篇（01–06、附录 A/B、01.5 清单、01.6 变更、03.5 双模型、04.5 分级、08 UI 对照、09 Skill 登记表）
- `scaffold/` —— 可运行脚手架
  - `scripts/`：`tier` / `gate` / `check-evidence` / `check-ui` / `merge-verdicts`（零依赖 Node）
  - `schemas/`：verdict / 单模型输出 / evidence-manifest / ui-rubric
  - `templates/`：verifier prompt、PR 模板、变更请求
  - `skills/acc-*`：6 个验收 skill 包（待建/骨架）
  - `examples/`：完整示例

## 安装 / 使用

```bash
# 装到本地 CLI（Claude Code / Codex / Cursor 等）
npx skills add chuyinweilai/acc-skills
```

详见 [`docs/new/outline.md`](docs/new/outline.md) 与 [`scaffold/README.md`](scaffold/README.md)。

## 文档入口

- 方案总纲：`docs/new/outline.md`
- 脚手架说明：`scaffold/README.md`
- Skill 登记表：`docs/new/skill-registry.md`

> 仓库为私有时，`git clone` / `npx skills add` 需要 GitHub 凭据（见 README 末尾的访问说明）。
