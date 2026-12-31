# AI 验收脚手架

配套 [AI 验收方案](https://yuque.antfin.com/cx385918/iqbrme/mvmx6wfxi7digof2) v1.1 的最小可运行骨架。
**零依赖**（只用 Node 内置模块），拷进项目就能跑。

## 目录

```
scripts/
  tier.mjs             # 验收分级：diff -> L1/L2/L3
  tier-rules.json      # 分级规则（高风险关键词、生成文件、历史）
  merge-verdicts.mjs   # 双模型裁决合并 -> verdict.json（ESCALATED 机制）
  gate.mjs             # 机械门禁：非 PASS 退出非 0
  check-evidence.mjs   # 证据契约校验（PASS 必须有指针、commit 一致、禁止自动接受基线；还没有 verdict 时只提示不算错）
  check-ui.mjs         # UI 对照 rubric 校验（逐条锚定证据、G0 前置闸）
schemas/
  verdict.schema.json
  verdict-verifier.schema.json
  evidence-manifest.schema.json
  ui-rubric.json       # UI 对照 rubric v0（8 条，0/1/2）——来自 Figma 做法借鉴
skills/
  registry.json        # Skill 登记表（与语雀 09 同步）
  acc-model/SKILL.md         # 从 PRD/Figma/系分 生成 acceptance-model.yaml
  acc-review/SKILL.md        # 回看功能验收清单（fe-specs / OpenSpec / 任意 spec）
  acc-verifier/SKILL.md      # 独立裁决（fresh context + 双模型）
  acc-change/SKILL.md        # 验收模型轻量变更 5 步
  acc-checklist/SKILL.md     # 人工验收清单
  acc-ui-compare/SKILL.md    # 设计稿 vs 实现（8 条 UI rubric）
  acc-blindtest/SKILL.md     # 盲测校准
  acc-metrics/SKILL.md       # 度量与成本
templates/
  pr-template.md       # PR 模板片段（acceptance / requiredEvidence / 级别）
  verifier-prompt.md   # Verifier prompt（03 协议，双模型各自跑一份）
  change-request.md    # 变更请求（轻量变更流程 5 步）
examples/order-drawer-refresh/   # 完整示例：acceptance-model + 双模型 verdict + manifest
```

## 快速开始（本地跑一遍示例）

```bash
cd examples/order-drawer-refresh

# 1. 合并双模型裁决（V-A PASS / V-B FAIL -> 升级 / FAIL）
node ../../scripts/merge-verdicts.mjs --a verdict-a.json --b verdict-b.json -o verdict.json

# 2. 机械门禁（非 PASS 退出 1）
node ../../scripts/gate.mjs --verdict verdict.json

# 3. 证据契约校验
node ../../scripts/check-evidence.mjs --dir .

# 3b. UI 对照 rubric 校验（逐条锚定证据）
node ../../scripts/check-ui.mjs --file ui-review.json --rubric ../../schemas/ui-rubric.json

# 4. 分级：给一个 diff 或文件列表
node ../../scripts/tier.mjs --diff-file /tmp/xxx.patch
node ../../scripts/tier.mjs --files src/pages/List.tsx
```

## 接入真实项目

1. 拷贝 `scripts/`、`schemas/`、`templates/` 到项目（或做成内部包 `@antskill/acceptance-gate`）。
2. `.acceptance/changes/<change-id>/` 放 `acceptance-model.yaml`、`evidence/`、`verdict.json`。
3. CI：

```yaml
acceptance:
  steps:
    - run: node scripts/tier.mjs --diff-file ${{ diff_file }} --json   # 决定级别
    - run: node scripts/check-evidence.mjs --dir .acceptance/changes/$CHANGE_ID
    - run: node scripts/gate.mjs --verdict .acceptance/changes/$CHANGE_ID/verdict.json
```

4. `acceptance/**` 与基线图片走 CODEOWNERS；CI 禁止 `--update-snapshots`（`check-evidence.mjs` 会拦）。

## 与文档的对应

| 脚本 | 文档 |
| --- | --- |
| `tier.mjs` | [04 验收分级与触发策略](https://yuque.antfin.com/cx385918/iqbrme/vux0x6u78qmdgfhh) |
| `merge-verdicts.mjs` | [双模型裁决协议](https://yuque.antfin.com/cx385918/iqbrme/ichpxi7ed749dung) |
| `gate.mjs` | [05 CI 门禁](https://yuque.antfin.com/cx385918/iqbrme/okpat0sg7tilocby) |
| `check-evidence.mjs` | [02 证据采集](https://yuque.antfin.com/cx385918/iqbrme/fqaq41kla46glu4m) + [03 裁决](https://yuque.antfin.com/cx385918/iqbrme/asxvkxgx1idweqlp) |
| `check-ui.mjs` + `ui-rubric.json` | [08 UI 对照校准与线索](https://yuque.antfin.com/cx385918/iqbrme/pcri3v2554ygsmhl) |
| `skills/registry.json` | [09 环节 · Skill 登记表](https://yuque.antfin.com/cx385918/iqbrme/maczofx9fz0ntaiq) |
| `change-request.md` | [变更与冻结轻量流程](https://yuque.antfin.com/cx385918/iqbrme/taciwtbix0ae8edq) |
| `pr-template.md` | [01 验收标准前置](https://yuque.antfin.com/cx385918/iqbrme/hgakdyxa805n6crk) + [05 门禁](https://yuque.antfin.com/cx385918/iqbrme/okpat0sg7tilocby) |

## 注意

- 说话算数靠**结构**，不靠提醒：门禁脚本是机械的，不解释、不通融。
- 没有执行验证就不许宣称通过；缺环境/基准输出 BLOCKED 或 Plan-only。
- 不许自动更新基线、不许把 P0 标 WAIVED。
