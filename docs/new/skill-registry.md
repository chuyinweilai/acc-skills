# 09 环节 · Skill 登记表（Skill Registry）

> 所属方案：[AI 验收方案](https://yuque.antfin.com/cx385918/iqbrme/mvmx6wfxi7digof2) · 落地方式
> 目标读者：前端、QA、验收 Agent 设计者、负责人
> 定位：**每个环节用什么 skill、还缺哪个 skill、谁负责、什么时候做**——一张能直接照着建/照着装的表

## 1\. 怎么读这张表

- **状态**：`已有`（团队里已存在、可直接用）/ `待建`（还没有，需要设计开发）/ `改造`（有雏形，要补能力）
- **形态**：`skill`（SKILL.md + references）/ `脚本`（Node 脚本，已在脚手架）/ `外部`（第三方工具，不自己写）
- **命名**：我们自定一套，与 `fe-spec-*` 等别人的工具无关（见第 1.5 节）

> 命名约定：我们自己定规范，不跟随 `fe-spec-*` 等他人工具。验收这条线统一用 `acc-*` 前缀；入口沿用已发布的 `ai-regression-acceptance`（不重命名）。

## 1.5 我们的命名规范

不与 `fe-spec-*`、`pc-regression-verification` 等他人工具对齐，自定一套：

| 规则 | 内容 |
| --- | --- |
| 前缀 | `acc-*`（acceptance 的缩写）——一眼认出是"验收"类 |
| 结构 | `acc-<环节/动词>`，如 `acc-verifier`、`acc-change`、`acc-ui-compare` |
| 已有入口 | `ai-regression-acceptance` 不改名（已发布、有试跑）；后续新 skill 一律 `acc-*` |
| 脚本/模板 | 放 `scaffold/`，不叫 skill；`tier.mjs`、`gate.mjs`、`check-ui.mjs`、`merge-verdicts.mjs`、`check-evidence.mjs` |
| 避开 | 不新建 `pc-*`、`fe-*` 之类；不重复造第二个入口 |

> 只用一个前缀，避免"名字一堆、没人知道该用哪个"。

## 2\. 六个环节的总表

| 环节 | 需要什么 | skill | 状态 | 说明 |
| --- | --- | --- | --- | --- |
| **① 判据前置与冻结** | PRD/Figma/系分 → 可判定验收项 | `acc-model` | **已有 0.1.0** | 从 PRD/Figma/系分/UAT 生成 `acceptance-model.yaml`；人只给材料 + 确认 |
| | 回看功能验收清单（fe-specs / OpenSpec / 任意 spec） | `acc-review` | **已有 0.1.0** | 把开发视角 spec 改写成验收视角 + 缺口清单 |
| | 验收项评审 / 变更 5 步 | `acc-change` | **已有 0.1.0** | 01.6：新增/修订/作废、changeReason、受影响重跑 |
| | 清单驱动人工验收 | `acc-checklist` | **已有 0.1.0** | 01.5：A 先决 → B 证据可信度 → C 逐条 P0 → D 原始证据 → E 机器判不了 → F 结论 → R 问题记录 |
| **② 证据采集** | 真浏览器跑 P0、截图/几何/axe/trace | `ai-regression-acceptance` 的 Playwright 模板 | **已有** | 复用；`toHaveScreenshot` 基线 |
| | 设计稿对照（设计稿 vs 页面） | `acc-ui-compare` | **已有 0.1.0** | Figma MCP / figma-cli + 8 条 UI rubric（08） |
| | 证据契约校验 | `check-evidence.mjs` / `check-ui.mjs` | **已有** | 脚本，CI 里跑 |
| **③ 独立裁决** | 新上下文、逐条 PASS/FAIL/BLOCKED/WAIVED | `acc-verifier` | **已有 0.1.0** | 03 协议 + 03.5 双模型；**禁止读 Builder 会话** |
| | 双模型合并 / 升级 | `merge-verdicts.mjs` | **已有** | `ESCALATED` 出口 |
| **④ 盲测校准** | 有答案的盲测集、漏检率、缺陷注入 | `acc-blindtest` | **已有 0.1.0** | 04：seed defects、FAR/FRR、Wilson CI |
| **⑤ CI 门禁** | required check、失败路由 | `gate.mjs` + CI 配置 | **已有** | 05 协议 |
| | 分级触发 | `tier.mjs` + `tier-rules.json` | **已有** | 04.5 规则表 |
| **⑥ 度量复盘** | 指标、成本口径、逃逸缺陷回流 | `acc-metrics` | **已有 0.1.0** | 06：月度报告、成本一行、逃逸缺陷归因 |

### 输入材料（给 acc-model 的）

| 材料 | 必须？ | 说明 |
| --- | --- | --- |
| PRD / 需求 | ✅ 必须 | 判据主来源 |
| Figma / 设计稿 | 有 UI 时 ✅ | 视觉基准 |
| 前端系分 | 可选 | 组件/路由/状态 |
| 后端系分 | 可选 | 接口契约/异常码（没有 → 接口项 BLOCKED） |
| UAT 问题清单 | 可选 | **回归素材**，不是判据 |

> **前端系分不是本工具产出**（它是开发前设计，由前端/fe-spec-spec 产出）；本工具产出的是**验收模型 / verdict / checklist**。

## 3\. 逐个 skill 的登记

### 3.1 `ai-regression-acceptance`（已有 · 改造）

- **做什么**：PRD → 测分 → `acceptance-model.yaml` → 回归计划 → Playwright 执行 → 验收报告
- **为什么是入口**：已发布（`@antskill/ai-regression-acceptance@0.1.0`），有真实试跑（intl-icms-portal 6 条 P0 全过），有 schema/模板
- **要补的两处**：① 冻结字段 `status: frozen` + `version/sha256`；② 变更后只重跑受影响项（接 04.5）
- **别做的**：不要和 `fe-spec-*` 合并；不要重做一个新入口

### 3.1b `acc-model`（已有 0.1.0）

- **做什么**：从 PRD / Figma / 前后端系分 / UAT 问题清单 生成 `acceptance-model.yaml`（3–5 条 P0 + 可观察期望 + 证据类型 + 来源回溯）
- **谁做**：人只**给材料 + 确认**；YAML 由 AI 写
- **硬件规则**：不从实现反推；不写"符合预期"；P0 3–7；owner 不能是实现者；缺材料 → 该条 BLOCKED
- **输出**：`acceptance-model.yaml`（draft → owner 确认 → frozen）+ `open-questions.md`

### 3.1c `acc-review`（已有 0.1.0）

- **做什么**：回看 **功能验收清单**（fe-specs 的 spec.md / OpenSpec 的 changes / 任意 spec：功能链路断言、边界场景、处理规则），按验收判据标准逐条审查
- **查什么**：可观察 / 可判定 / 有证据类型 / 有边界反向 / 可复现 / 可回溯 / 有优先级 / 不越界（UED）
- **为什么**：spec 的清单是**开发视角**，不能直接当最终判据
- **输出**：改写后的 `acceptance-model.yaml` + `gap-list.md`（缺口清单）

### 3.2 `acc-change`（已有 0.1.0）

- **做什么**：走 01.6 的 5 步变更——新增/修订/作废验收项、写 `changeReason`、`version+1`、sha256 重算、标记 `superseded`
- **硬规则**：不允许删除失败项、不许改宽判据、不许把 P0 降级绕过 FAIL；owner 不能批自己
- **最小可用**：一个 SKILL.md + 一个 yaml 字段片段 + 一条 "5 分钟内走完" 的示例

### 3.3 `acc-checklist`（已有 0.1.0）

- **做什么**：按 01.5 生成/填充一份可勾选清单
- **输入**：verdict.json + acceptance-model + evidence-manifest
- **输出**：填好的 checklist（A–F + R 区），验收人只勾不重写
- **要点**：每条 P0 必须有两栏"机器结论 + 人复核结论"；R 区不一致要归类到 01/02/03/没执行

### 3.4 `acc-verifier`（已有 0.1.0 · 核心）

- **做什么**：fresh context 的独立裁决（03），P0 用双模型（03.5），输出 `verdict.json`
- **必须**：新上下文、只给冻结验收模型 + PRD 原文 + 候选 commit + 原始证据；**禁止读 Builder 的会话/总结**；PASS 必须带证据指针与 actual
- **附带**：`verifiers` / `disagreements` / `ESCALATED`；可选 3 pass 一致性
- **危险点**：如果它和 Builder 在同一个会话里跑，就不叫独立，等于白做

### 3.5 `acc-ui-compare`（已有 0.1.0）

- **做什么**：设计稿 vs 实现的对照（08）：Figma MCP 取 `get_screenshot` + `get_variable_defs`，按 8 条 rubric 打分并给证据句
- **明确边界**：只做"可判定的设施"；"好不好看/是否符合设计意图"留 UED 人裁
- **证据**：渲染证据（截图/几何/axe）+ 结构证据（DOM/token）两份都要
- **注意**：不要把设计稿截图当 pixel baseline

### 3.6 `acc-blindtest`（已有 0.1.0）

- **做什么**：04 盲测——样本集、seed defects、计分（FAR/P0 拦截率/FRR）、Wilson CI、报告
- **输入**：盲测集（有标准答案）；缺陷注入（可借 FigmaEval 的缺陷类别做参照）
- **输出**：盲测报告 + 漏检归类（缺验收项 / 缺证据 / 裁决错 / 没执行）
- **准入**：n ≥ 20–30，含 ≥3 条 P0；P0 拦截率 100%

### 3.7 `acc-metrics`（已有 0.1.0）

- **做什么**：把 verdict/manifest/盲测/人工复核/CI 数据汇成月度报告
- **指标**：FAR、P0 拦截率、FRR、可判定率、逃逸缺陷、平均人工分钟、拦截/验收次数、不一致率
- **成本口径**：每次验收落一行（级别、机器分钟、人工分钟、拦截数）

## 4\. 已有的外部工具（不自己写）

| 工具 | 用在哪 | 备注 |
| --- | --- | --- |
| Playwright | ② 证据采集 | 必备底座；`toHaveScreenshot` 基线 |
| Figma MCP（`get_screenshot` / `get_design_context` / `get_variable_defs`） | ② + 08 UI 对照 | 官方文档：Tools and prompts |
| axe-core | ② 无障碍 | serious/critical 阻断 |
| StrykerJS | ④ 测试质量 | 只对 P0 核心模块 |
| Applitools Dev Comparison | ② UI 对照（可选） | 有 Figma 设计稿且已用 Applitools 时；基线人批 |
| Chromatic / Argos / Percy | ② 视觉回归（可选） | 有 Storybook 优先 Chromatic |

## 5\. 建 skill 的顺序（按价值/依赖）

1. **`acc-verifier`** —— 整条链的"裁决"心脏，没有它其余都白搭；也最难（fresh context 硬约束）
2. **`acc-ui-compare`** —— 现在最缺的"设计稿 vs 页面"能力（第 8 条）
3. **`acc-change`** —— 让 01.6 的 5 分钟流程真的落地（否则会被绕过）
4. **`acc-checklist`** —— 人工验收只有在有清单时才高效
5. **`acc-blindtest`** —— 有数据才能证明"验收器可信"
6. **`acc-metrics`** —— 长期的效果全靠它

> 前三件事就能覆盖试点需要；后三件可以等在试点跑完再做。

## 5.5 发布与安装（怎么给团队用）

### 渠道（已对接）

我们已经有现成的内网发布渠道，不用另找平台：

| 渠道 | 做法 | 说明 |
| --- | --- | --- |
| **内网 npm（registry.antgroup-inc.cn）** | `tnpm publish --access public` | 现有 `@antskill/*` 包（如 `@antskill/ai-regression-acceptance`、`@antskill/antcode-skill`）就是这条路 |
| **安装器** | `tnpx @antskill/agentic-installer @antskill/acc-verifier` | 团队现有安装方式 |
| **直接装** | `tnpm i -g @antskill/acc-verifier` | postinstall 会自动放到 `~/.claude/skills/`、`~/.codefuse/fuse/skills/` |
| **仓库** | 推到团队仓库 | 不用 npm 时 `git clone` 也可 |

### 一个可发布 skill 包的结构

```
acc-verifier/
  SKILL.md                 # 必须：--- frontmatter（name + description）---
  package.json             # name @antskill/<skill>，publishConfig.registry 内网
  .claude-skill.json       # targets + files（装到哪、装什么）
  postinstall.js           # 安装时复制到目标目录
  preuninstall.js          # 卸载
  references/ schemas/     # 可选
```

### 发布命令

```bash
# 1) 校验（会检查 frontmatter、package.json、files 是否存在）
node scaffold/skills/publish.mjs --skill acc-verifier --plan --force
# 2) 发布（需先 tnpm login）
node scaffold/skills/publish.mjs --skill acc-verifier --publish
# 3) 校验确在 registry
tnpm view @antskill/acc-verifier version --registry=https://registry.antgroup-inc.cn/
```

> 当前机器 `tnpm whoami` 返回未登录（ENEEDAUTH），发布前需 `tnpm login`。

### 外部平台（要装到个人/其它 Agent 时）

| 平台 | 说明 |
| --- | --- |
| 公开 skill 目录（agentskills.io 等） | 把 `SKILL.md` 放进去即可被发现；对齐开源 **Agent Skills** 格式 |
| GitHub 分发 | 仓库里放 skill 目录，别人 clone / `npx skills add` |
| 公司内私域 registry | 就是上面的内网 npm + 安装器 |

> 结论：团队内部就用内网 npm + `@antskill/agentic-installer`，不要另起一个私域平台；对外若需分享，按 Agentskills 格式另发一份即可。

## 6\. 每个 skill 的最小形态

```
acc-verifier/
  SKILL.md                  # 入口：何时用、输入、输出、硬规则
  references/
    verdict-protocol.md     # 03 + 03.5
    verifier-prompt.md      # 双模型各自一份
  schemas/
    verdict.schema.json
```

- SKILL.md 里必须原文保留这几条硬约束：不许无证据宣称通过、不许把 AI 自述当最终证据、不许自动 `--update-snapshots`、不许裁决看 Builder 总结
- 所有产物固定落 `.acceptance/changes/<change-id>/`，不发明新路径

## 6.5 两个 change 的区别（spec 工具的 change vs 验收的 change）

同名不同物。**它们不是一回事，也不互相取代**，只是可以**共用同一个 `<change-id>`** 互相引用。

| | **spec 工具的 change**（fe-specs / OpenSpec） | **验收的 change**（本工具） |
| --- | --- | --- |
| 中文说法 | 一次需求变更 / 迭代 | 一次「验收单元」 |
| 是什么 | 开发的过程产物：`spec.md` / `design.md` / `tasks.md` / `apis` / `figma-dsl` | 验收的产物：`acceptance-model.yaml` / `evidence` / `verdict` / `checklist` |
| 谁在看 | 开发：怎么实现、改哪些文件、任务清单 | QA / 验收人：判据是什么、证据在哪、过没过 |
| 生命周期 | 需求开始 → 实现 → 收尾（归档） | 判据冻结 → 采证据 → 裁决 → 门禁 |
| 路径 | fe-specs：`.fe-specs/changes/<change>/`；OpenSpec：`openspec/changes/<change>/` | `.acceptance/changes/<change-id>/` |
| 关系 | 开发视角（"我打算怎么实现"） | 验收视角（"按什么判它对不对"） |

> 一个 spec 工具的 change 通常对应 1 个验收 change；**用同一个 `<change-id>` 对齐**，两边能对上。
> `acc-review` 就是把前者（开发视角清单）翻成后者（验收视角判据）的桥。

### 完整开发流程怎么用（一条链）

```plain
① 需求：PRD / Figma / 前后端系分
        ↓
② spec 工具（fe-specs / OpenSpec）或人工 → changes/<change-id>/   （spec.md / design.md / tasks.md）
        ↓
③ 开发（fe-spec-run / 编码）
        ↓
④ 【验收 · 本工具】
   acc-review  → 回看功能验收清单（spec 工具产出）→ acceptance-model.yaml + gap-list
   （或 acc-model 直接拿 PRD 生成 · 可选）
        ↓  owner 确认 → frozen
   采证据（Playwright）→ evidence/ + evidence-manifest.json
        ↓
   acc-verifier（新会话）→ verdict.json
        ↓
   gate.mjs → 非 PASS 阻断
        ↓
   acc-checklist → 人工验收（A–F + R 区）
```

**要点**：
- spec 工具的 change 是「开发怎么写」；验收的 change 是「按什么判它对不对」——**两套产物，不互相替代**。
- 用**同一个 change-id** 对齐（`.fe-specs/changes/x` 或 `openspec/changes/x` ↔ `.acceptance/changes/x`）。
- 没有 spec 工具也能跑：用 `acc-model` 直接拿 PRD + Figma 生成验收模型（`acc-review` 是可选的加速/转换）。
- 本工具**不产出**前端系分；前端系分属于开发前的设计，由前端 / fe-spec 工具产出、作为输入给验收。

## 7\. 不要做的事

| 做法 | 后果 |
| --- | --- |
| 新起别的命名（`pc-*`、`fe-*` 之类） | 三套并行、没人知道用哪个 |
| 把 `fe-spec-*` 和 `acceptance-*` 合并 | 混淆两种职责（需求→spec vs 验收→verdict） |
| 把"证据采集 + 裁决"做成一个 skill | 不独立，回到自己批自己 |
| 建一堆 skill 但没一条入口触发语 | 装了不会用 |
| 先做 `acc-metrics` 再做 `acc-verifier` | 没有 data 源头，指标无从来 |

## 8\. 完成定义（DoD）

- [ ] 上表 6 个环节的每个 skill 都有：名字、状态、负责人、触发语
- [ ] 至少前 3 个（verifier / ui-compare / change）有 SKILL.md 或脚手架
- [ ] 每个循环的触发语是两句话能背下来的
- [ ] 状态从 `待建` 变成 `已有` 的都有发布日期 + 试跑记录
- [ ] 没有第四个命名体系

---

[← 返回大纲](https://yuque.antfin.com/cx385918/iqbrme/mvmx6wfxi7digof2)
