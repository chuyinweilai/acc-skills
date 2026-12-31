# acc-skills

AI 验收方案（AI Acceptance）的文档、脚手架与 `acc-*` skills。

## 内容

- `docs/` —— 验收方案 13 篇（01–06、附录 A/B、01.5 清单、01.6 变更、03.5 双模型、04.5 分级、08 UI 对照、09 Skill 登记表）
- `scaffold/` —— 可运行脚手架
  - `scripts/`：`tier` / `gate` / `check-evidence` / `check-ui` / `merge-verdicts`（零依赖 Node）
  - `schemas/`：verdict / 单模型输出 / evidence-manifest / ui-rubric
  - `templates/`：verifier prompt、PR 模板、变更请求
  - `skills/acc-*`：8 个验收 skill 包（acc-model / acc-review / acc-verifier / acc-change / acc-checklist / acc-ui-compare / acc-blindtest / acc-metrics）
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

### 第 1 步：把材料交给 AI（人只做这个）

你只需要**把验收要用的材料给 Agent**，不要自己写任何文件：

| 材料 | 必须？ | 说明 |
| --- | --- | --- |
| PRD / 需求说明 | ✅ 必须 | 判据主来源（要能指到章节） |
| 设计稿 / Figma 节点 | 有 UI 时 ✅ | 视觉基准（给 node 链接/截图） |
| 前端系分 | 可选 | 组件/路由/状态，让 P0 更具体 |
| 后端系分 | 可选 | 接口契约/异常码（没有就接口项 BLOCKED） |
| UAT 问题清单 | 可选 | **回归素材**，不是判据（"已修 bug 不是'什么算对'"） |
| 改动范围（PR/commit/diff） | 可选 | 开发后补 |

**一句话对 Agent 说**（任何 CLI 里）：

> 用 **acc-model**，基于这份 PRD（+ Figma / 系分 / UAT）生成验收模型，change-id 叫 `<change-id>`：`<链接或正文>`

### 第 2 步：AI 生成「验收模型」（人只确认）

Agent 会自己做两件事：

1. **建目录**：`.acceptance/changes/<change-id>/evidence/`
2. **写 `acceptance-model.yaml`**：从 PRD 里抽 3–5 条 P0，每条带「可观察期望 + 证据类型 + 来源」

你要做的**只有确认**：

- 那些 P0 对不对？（挑错就让它改）
- `owner` 写谁？（**不能是实现代码的人**，一般是 QA / 需求方）
- 确认无误后说「冻结」→ 它在 yaml 里写 `status: frozen` + `version` + `sha256`

> 判据必须**先于代码**冻结；编码后要改，走 `.acceptance/templates/change-request.md`（5 步，见 §1.6）。
> 注意：`owner` 必须是需求方 / QA / UED 中的人，**不能是实现者自己**。

> 想看看生成结果长什么样：`scaffold/examples/order-drawer-refresh/acceptance-model.yaml`。
>
> **已有功能验收清单（fe-specs / OpenSpec / 任意 spec）？** 让 **acc-review** 回看一下：把开发视角的 spec 清单改写成验收视角的 `acceptance-model.yaml` + 缺口清单（可观察/可判定/证据类型/边界/可回溯/优先级）。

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
node .acceptance/scripts/check-evidence.mjs --dir .acceptance/changes/<change-id>   # 证据契约校验（还没 verdict 时只给提示，不算错）
node .acceptance/scripts/gate.mjs --verdict .acceptance/changes/<change-id>/verdict.json
```

`gate.mjs` 退出码：`0` = PASS；`1` = 阻断（FAIL/BLOCKED）；`2` = 格式错（无证据的 PASS、P0 WAIVED 等）。

### 第 6 步：人工验收（照清单勾）

打开 `docs/new/checklist.md`，按 A 先决 → B 证据可信度 → C 逐条 P0 → D 原始证据 → E 机器判不了项 → F 结论 → R 问题记录 勾一遍。
也可以用 `acc-checklist` skill 让它帮你生成填好的清单。

### 什么时候用哪个 skill

| 你想干嘛 | 对 Agent 说 | skill |
| --- | --- | --- |
| 定判据（PRD/Figma → 验收项） | "用 acc-model，基于 PRD 生成验收模型" | `acc-model` |
| 回看功能验收清单 | "用 acc-review 回看这个 spec 的功能验收清单" | `acc-review` |
| 采证据、跑 P0 | "用 Playwright 跑 P0，出证据清单" | `ai-regression-acceptance` 的 Playwright 模板 |
| 独立裁决 | "用 acc-verifier 对这个 commit 做独立裁决" | `acc-verifier` |
| 设计稿 vs 实现对照 | "用 acc-ui-compare 对设计稿" | `acc-ui-compare` |
| 需求变了改判据 | "用 acc-change 改验收模型" | `acc-change` |
| 人工验收清单 | "用 acc-checklist 生成清单" | `acc-checklist` |
| 盲测校准验收器 | "跑 acc-blindtest" | `acc-blindtest` |
| 月度指标 | "出 acc-metrics 月报" | `acc-metrics` |

> 8 个 `acc-*`（+ 入口 `ai-regression-acceptance`）现在是 **0.1.0 可用版**。

### 一次验收会产出什么

```
.acceptance/changes/<change-id>/
├── acceptance-model.yaml     # 判据（acc-model / acc-review 产出）
├── open-questions.md         # 有歧义/缺材料时
├── evidence/                 # 截图 / trace / network / console / axe / geometry
├── evidence-manifest.json    # 证据清单（缺什么 missing）
├── ui-review.json            # UI 对照（有 UI 时）
├── verdict-a.json / verdict-b.json   # 双模型裁决（可选）
├── verdict.json              # 最终裁决
├── checklist.md              # 人工验收清单（A–F + R 区）
└── gap-list.md               # acc-review 的缺口清单（可选）
```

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
