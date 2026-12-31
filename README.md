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

> 仓库为私有时，`git clone` / `npx skills add` 需要 GitHub 凭据（见文末「私有仓库访问说明」）。

## 私有仓库访问说明

本仓库当前为 **private**，外网访问需要 GitHub 凭据。以下任选其一：

### 1) HTTPS + token（最快）

在 GitHub 生成 Personal Access Token（fine-grained，给本仓库 Contents: Read 即可），然后：

```bash
git clone https://<github-username>:<token>@github.com/chuyinweilai/acc-skills.git
# 避免把 token 留在 shell 历史里，可用 credential helper：
git config --global credential.helper store   # 首次 clone 后凭据会存到 ~/.git-credentials
```

`npx skills add` 走的是系统 git 凭据，配好上面任意一种后即可：

```bash
npx skills add chuyinweilai/acc-skills
```

### 2) SSH key（推荐长期用）

```bash
# 把 ~/.ssh/id_ed25519.pub 加到 GitHub → Settings → SSH and GPG keys
git clone git@github.com:chuyinweilai/acc-skills.git
```

### 3) 已有 GitHub 登录态

```bash
gh auth login          # 登录你的 GitHub 账号
npx skills add chuyinweilai/acc-skills
```

### 说明

- 私有仓库对外 **不可发现、不可安装**；公开后才会出现在搜索/`skills.sh` 里。
- `npx skills add` 本身不内置 token 参数，它复用系统 git 凭据（credential helper / SSH / `gh`）。
- 查看仓库内容：浏览器登录自己的 GitHub 账号即可。
