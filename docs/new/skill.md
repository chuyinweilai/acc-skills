# 验收 Skill 整合方案（Skill Integration）

> 所属方案：[AI 验收方案](https://yuque.antfin.com/cx385918/iqbrme/mvmx6wfxi7digof2) · 落地方式
> 目标读者：前端、验收 Agent 使用者
> 定位：把 01–06 的协议收进**一个 Skill + 三个脚本**，让团队"一句话"就能跑起来

## 1\. 现状与问题

团队已有两个验收相关资产（写作时）：

- `fe-visual-acceptance`：证据强度表、参考截图几何契约、冻结与盲测协议
- `ai-regression-acceptance`（`@antskill/ai-regression-acceptance`）：PRD → 测分 → `acceptance-model.yaml` → 回归测试 → 验收报告
- 另有 `pc-regression-verification`（PC 中后台 AI 验收助手的早期版本）

问题：**三个名字、三套文档、谁该在什么时候用**没人说得清。团队会同时装两个，或者不知道该跑哪个。

## 2\. 决策：两个 skill，一条链

> 命名：我们自定一套——验收类 skill 用 `acc-*` 前缀；入口 `ai-regression-acceptance` 已发布不改名。完整登记见 [09 环节 · Skill 登记表](https://yuque.antfin.com/cx385918/iqbrme/maczofx9fz0ntaiq)。

不合并成一个大而全的 skill（难维护、命名冲突），而是**一个入口 + 一个裁决 + 一个门禁**：

```
ai-regression-acceptance   ← 入口：a. 生成 acceptance model（来自 PRD/系分）
                                  b. 生成并执行 Playwright P0
                                  c. 输出 evidence + 报告
        │
        ▼   产出 acceptance-model.yaml / evidence / manifest
acc-verifier       ← 新：独立裁决（fresh context + 双模型）
        │   产出 verdict.json（03 协议 + 双模型）
        ▼
gate.mjs           ← 已有：机械门禁（05）
        │   读 verdict.json，非 PASS 退出非 0
        ▼
CI required check
```

- **入口 skill**：沿用 `ai-regression-acceptance`，**不新建**。它在 11 月已发布、有真实试跑（6 条 P0 全过）、有 schema 与 Playwright 模板。只补两处：① 支持"编码前冻结"（加 `status: frozen` 与 `version/hash` 的写法）；② 支持"变更后只重跑受影响项"（接 [04 验收分级与触发策略](https://yuque.antfin.com/cx385918/iqbrme/vux0x6u78qmdgfhh)）。
- **证据层 skill**：`fe-visual-acceptance` 不单独存在为"另一个入口"，**把它的证据强度表和几何契约并入 `ai-regression-acceptance` 的 references**；另建 `acc-verifier`（新），职责是"只看证据、逐条裁决"。
- **`pc-regression-verification`**：停止维护，文档里注明"已并入 ai-regression-acceptance"，避免三套并行。

> 一句话：**装一个入口（ai-regression-acceptance）+ 一个裁决（acc-verifier）就够；`pc-regression-verification` 退场。**

## 3\. 使用便利度（一句话触发）

| 场景 | 对 Agent 说 | 做什么 |
| --- | --- | --- |
| 需求阶段定判据 | "用 ai-regression-acceptance，基于 PRD 生成验收模型和测分" | 出 `acceptance-model.yaml`（draft） |
| 编码前冻结 | "冻结这个验收模型，owner 是 @qa-owner" | 写 `frozen` + version/hash |
| 开发完成 | "基于当前 diff 生成并执行 P0 回归验收" | 跑 Playwright，出 evidence + manifest |
| 独立裁决 | "用 acc-verifier 对这个 commit 做独立裁决" | 双模型跑 verdict.json |
| 过门禁 | "跑 gate.mjs" | 读 verdict，非 PASS 退出非 0 |
| 需求变更 | "需求变了，按变更流程改验收模型" | 走 03 变更流程（5 步） |

**便利度规则**：
1. 默认只让开发记两个触发语（"生成/执行验收"、"做独立裁决"），其余由 skill 自己串联
2. 所有产物固定落 `.acceptance/changes/<change-id>/`，不发明新路径
3. skill 缺输入时**输出计划 + 阻塞项**，不猜、不造结论（延续 `pc-regression-verification` 的 `Plan-only` 模式）
4. 每次执行前后各打印一次"这次用了哪个版本、哪个 commit、哪个模型"，方便追溯

## 4\. 质量（验收质量不能因为"便利"而降）

| 质量要求 | 落在哪 |
| --- | --- |
| 判据先于代码、不许改宽 | 入口 skill 的 schema + 变更流程 |
| 证据必须可重放、带数值 | 入口 skill 的 Playwright 模板 + 证据阶梯 |
| 裁决必须新上下文、不给总结 | `acc-verifier` 的 profile：**禁止读 Builder 的会话/摘要** |
| 双模型不一致升级 | verdict.json 的 `verifiers/disagreements`（见 [双模型裁决协议](https://yuque.antfin.com/cx385918/iqbrme/ichpxi7ed749dung)） |
| 门禁机械执行 | gate.mjs 脚本，非 PASS 退非 0 |
| 基线人批、CI 不自动 accept | 05 章节 + CODEOWNERS；skill 里明确"不得自动更新基线" |

**硬约束写进 skill 的 SKILL.md（必须原文保留）**：

- 不许在没有执行验证时宣称通过
- 不许把 AI 自述 / 代码阅读当最终证据
- 不许自动 `--update-snapshots` / 自动接受新基线
- 缺环境 / 登录态 / 基准时输出 `BLOCKED` 或 `Plan-only`，不输出 PASS
- 裁决不看 Builder 的总结

## 5\. 与现有 skill 的关系（一张图收口）

```
之前：fe-visual-acceptance   +   ai-regression-acceptance   +   pc-regression-verification
                     ↓                    ↓                          ↓
现在：        （并入 references）  ←  入口（沿用）        acc-verifier（新，替代）
```

| 旧 | 处置 |
| --- | --- |
| `ai-regression-acceptance` | **保留并补两处**：冻结字段 + 增量重跑 |
| `fe-visual-acceptance` | 并入 `ai-regression-acceptance/references/`，名称不再作为入口 |
| `pc-regression-verification` | 停止维护，标注"已并入" |

## 5.5 随附脚手架（本地可直接跑）

配套文档包里有 `scaffold/`，零依赖 Node 脚本，拷进项目即可用：

| 文件 | 作用 |
| --- | --- |
| `scripts/tier.mjs` + `tier-rules.json` | diff → L1/L2/L3 分级 |
| `scripts/merge-verdicts.mjs` | 双模型合并，产出 `verdict.json`（不一致标 `ESCALATED`） |
| `scripts/gate.mjs` | 机械门禁，非 PASS 退出非 0 |
| `scripts/check-evidence.mjs` | 证据契约校验（PASS 必须有指针、commit 一致、禁止自动接受基线） |
| `templates/verifier-prompt.md` | 双模型各自的 Verifier prompt |
| `templates/pr-template.md` / `change-request.md` | PR 模板 / 变更请求 |
| `schemas/*.json` | verdict / 单模型输出 / evidence-manifest 结构 |

```
# 一句话跑完示例
cd examples/order-drawer-refresh
node ../../scripts/merge-verdicts.mjs --a verdict-a.json --b verdict-b.json -o verdict.json
node ../../scripts/gate.mjs --verdict verdict.json   # 非 PASS 退出 1
```

## 6\. 完成定义（DoD）

- [ ] 入口 skill（ai-regression-acceptance）能产出冻结的 acceptance model 与证据
- [ ] `acc-verifier` 有独立 profile，禁止读取 Builder 会话
- [ ] `gate.mjs` 能读 verdict.json 并在非 PASS 时退出非 0
- [ ] `pc-regression-verification` 已标注"并入"，不再新增引用
- [ ] 文档里只有两条入口触发语，开发者不需要记住三套
- [ ] 每次执行都打印版本 / commit / 模型，可追溯
