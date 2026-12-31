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

## 使用教程（小白版）

> 目标读者：第一次用这套东西的同学。照着 1→6 走一遍就会了。
> 一句话记住：**冻结判据 → 真浏览器采证据 → 独立上下文裁决 → 门禁**。
> 铁律：**没有证据的 PASS 无效；缺环境/基准 → BLOCKED；P0 不许 WAIVED。**

### 第 0 步：确认装好了

```bash
ls ~/.claude/skills/ | grep acc-      # Claude Code 用户
ls ~/.codex/skills/ | grep acc-       # Codex 用户
```

看到 `acc-verifier`、`acc-checklist`、`acc-change`、`acc-ui-compare`、`acc-blindtest`、`acc-metrics` 就算装好了。

> 没装成功？`npx skills add chuyinweilai/acc-skills` 装完若报 `styleText` / `Map.groupBy` 之类的错，
> 那是 **Node 版本问题**（`npx` 用了旧 Node）。确认 `node -v` ≥ 22.20 后重跑即可，文件本身已经装好。

### 第 1 步：在项目里开一桌（建 change 目录）

打开你要验收的那个项目（例：`iregulation-portal-arch2`），建一个 change 目录：

```bash
mkdir -p .acceptance/changes/<change-id>/evidence
```

`<change-id>` 自己起，例如 `order-drawer-refresh`、`2026-12-31-xxx`。

### 第 2 步：写「验收标准」（3–5 条 P0）

在新目录里建 `acceptance-model.yaml`，照抄示例改：

```yaml
version: 1
changeId: order-drawer-refresh
frozenAt: 2026-12-31T12:00:00+08:00
owner: qa-owner
status: frozen
acceptancePoints:
  - id: ACC-DRAWER-01
    priority: P0
    scenario: 点击行内「编辑」打开订单详情抽屉
    source: PRD §3.2
    assertions:
      - URL 包含 orderId=ORD-1001
      - dialog 名称为「订单详情」且仅出现 1 次
    requiredEvidence: [screenshot, trace]
```

要点：
- 每条写**可观察的期望**（数值/文本/可见性），别写"符合预期"
- `priority` 只标 3–5 条 P0，别全标 P0
- `status: frozen` 表示判据已冻结（之后要改走 `.acceptance/templates/change-request.md`）
- 完整示例：`scaffold/examples/order-drawer-refresh/acceptance-model.yaml`

### 第 3 步：让 AI 去采证据（真浏览器）

在任意 CLI（Claude Code / Codex / Cursor）里对 Agent 说：

> 按 `.acceptance/changes/<change-id>/acceptance-model.yaml` 的 P0，用 Playwright 跑一遍，截图 + trace + 几何测量，写 `evidence-manifest.json`。

产物落在：
```
.acceptance/changes/<change-id>/
  evidence/            # 截图 / trace / network / geometry
  evidence-manifest.json
```

### 第 4 步：另开一个会话做「独立裁决」

**重要**：一定**新开一个会话/CLI**，不要用实现代码的那个会话（否则自己批自己）。

> 按 `.acceptance/templates/verifier-prompt.md` 给这个 commit 做独立裁决，逐条给 PASS / FAIL / BLOCKED / WAIVED，产出 `verdict.json`。

- 每条 PASS 必须带**证据指针 + 实际读数**（没有证据的 PASS 无效）
- P0 可以双模型：两个模型各跑一份 → `node scaffold/scripts/merge-verdicts.mjs --a a.json --b b.json -o verdict.json`
- 两个模型结论不一致 → 会自动标 `ESCALATED`（升级给人）

### 第 5 步：过门禁（脚本）

在项目里（用仓库的脚本）：

```bash
node .acceptance/scripts/tier.mjs --files src/pages/List.tsx          # 这次改动 → L1/L2/L3 分级
node .acceptance/scripts/check-evidence.mjs --dir .acceptance/changes/<change-id>   # 证据契约校验
node .acceptance/scripts/gate.mjs --verdict .acceptance/changes/<change-id>/verdict.json
```

`gate.mjs` 退出码：`0` = PASS；`1` = 阻断（FAIL/BLOCKED）；`2` = 格式错（无证据的 PASS、P0 WAIVED 等）。

### 第 6 步：人工验收（照清单勾）

打开 `docs/new/checklist.md`，按 A 先决 → B 证据可信度 → C 逐条 P0 → D 原始证据 → E 机器判不了项 → F 结论 → R 问题记录 勾一遍。
也可以用 `acc-checklist` skill 让它帮你生成填好的清单。

### 什么时候用哪个 skill

| 你想干嘛 | 对 Agent 说 | skill |
| --- | --- | --- |
| 定判据（PRD → 验收项） | "基于 PRD 生成验收模型和测分" | 入口 `ai-regression-acceptance` |
| 采证据、跑 P0 | "用 Playwright 跑 P0，出证据清单" | `ai-regression-acceptance` 的 Playwright 模板 |
| 独立裁决 | "用 acc-verifier 对这个 commit 做独立裁决" | `acc-verifier` |
| 设计稿 vs 实现对照 | "用 acc-ui-compare 对设计稿" | `acc-ui-compare` |
| 需求变了改判据 | "按变更流程改验收模型" | `acc-change` |
| 人工验收清单 | "生成 acceptance checklist" | `acc-checklist` |
| 盲测校准验收器 | "跑 acc-blindtest" | `acc-blindtest` |
| 月度指标 | "出 acc-metrics 月报" | `acc-metrics` |

> 目前 6 个 `acc-*` 是**骨架**（0.0.1），等跑通一个真实 change 再补全。

### 一键把示例跑一遍

```bash
cd scaffold/examples/order-drawer-refresh
node ../../scripts/merge-verdicts.mjs --a verdict-a.json --b verdict-b.json -o verdict.json
node ../../scripts/gate.mjs --verdict verdict.json       # 非 PASS 退出 1
node ../../scripts/check-evidence.mjs --dir .
node ../../scripts/check-ui.mjs --file ui-review.json --rubric ../../schemas/ui-rubric.json
```

### 常见问题

**Q：这工具是干嘛的？**
AI 写代码，AI 写用例，AI 验收——会自己批自己。这套东西让「判据、证据、裁决」三件独立，并加机械门禁。

**Q：`npx skills add` 报 `styleText` / `Map.groupBy` 错误？**
Node 版本问题（npx 用了旧 Node）。`node -v` 要 ≥ 22.20；用 `which npx` 确认和 `node` 是同一套。

**Q：装完了没生效？**
skill 装到了 `~/.claude/skills/` 或 `~/.codex/skills/`；重启一下 CLI 或重开会话。

**Q：我只要用、不想记一堆命令？**
记住两句就行：
- "用 acc-verifier 对 <commit> 做独立裁决"
- "跑 gate.mjs 看能不能过"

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
